import "server-only";
import { db } from "@/lib/db";
import { findUserById } from "@/lib/repositories/user.repository";
import { findResearchPaperById } from "@/lib/repositories/research-paper.repository";
import { findGroupMember } from "@/lib/repositories/group-member.repository";
import { findSubmissionById } from "@/lib/repositories/submission.repository";
import { createSubmissionUploadRepository } from "@/lib/repositories/submission-upload.repository";
import { authorizeUploadContext, nextUploadVersion } from "@/lib/uploads/contract";
import { studentPdfEntrySchema, type StudentPdfContext } from "@/lib/validations/student-pdf";

/** Read-only access/preparation gate. Reuses upload scope locks, never creates an intent or writes a document. */
export async function readStudentPdfContext(input: unknown, actorId: number): Promise<StudentPdfContext | null> {
    const parsed = studentPdfEntrySchema.safeParse(input);
    if (!parsed.success) return null;
    const entry = parsed.data;
    try {
        if (entry.mode === "view") {
            const actor = await findUserById(actorId);
            if (!actor?.isActive || actor.roleId !== 3) return null;
            const paper = await findResearchPaperById(entry.paperId);
            if (!paper || !await findGroupMember(paper.groupId, actorId)) return null;
            const submission = await findSubmissionById(entry.submissionId);
            return submission?.paperId === paper.id ? { ...entry, title: paper.title, version: submission.version } : null;
        }
        return await createSubmissionUploadRepository(db).locked(actorId, entry.paperId, async tx => {
            authorizeUploadContext(tx.context);
            nextUploadVersion(tx.context.submissions); // First version or latest Revision Required; archived/ineligible denied above.
            return { ...entry, title: tx.context.paper!.title };
        }, AbortSignal.timeout(10000));
    } catch { return null; } // Fail closed without leaking private identifiers or signed URLs.
}
