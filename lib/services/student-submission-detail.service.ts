import "server-only";
import { submissionDocumentIdSchema } from "@/lib/validations/submission-document";
import { findSubmissionById } from "@/lib/repositories/submission.repository";
import { studentWorkspaceRepository } from "@/lib/repositories/student-workspace.repository";
import { studentSubmissionDetailRepository } from "@/lib/repositories/student-submission-detail.repository";
import { readStudentPdfContext } from "./student-pdf.service";

export async function readStudentSubmissionDetail(input: unknown, actorId: number) {
    const id = submissionDocumentIdSchema.safeParse(input);
    if (!id.success) return null;
    try {
        const submission = await findSubmissionById(id.data);
        if (!submission) return null;
        const context = await readStudentPdfContext({ mode: "view", paperId: submission.paperId, submissionId: submission.id }, actorId);
        if (!context) return null;
        const released = ["Approved", "Revision Required"].includes(submission.status);
        const [feedback, revisions] = await Promise.all([
            released ? studentWorkspaceRepository.feedback(actorId, [submission.id]).catch(() => null) : Promise.resolve([]),
            submission.status === "Revision Required" ? studentSubmissionDetailRepository.revisions(actorId, submission.paperId, submission.id).catch(() => null) : Promise.resolve([]),
        ]);
        return {
            context, submission: { id: submission.id, paperId: submission.paperId, version: submission.version, status: submission.status,
                submittedAt: submission.submittedAt.toISOString(), remarks: submission.remarks },
            feedbackUnavailable: feedback === null, revisionsUnavailable: revisions === null,
            feedback: (feedback ?? []).filter(row => row.submissionId === submission.id && row.id !== null && row.decision === submission.status && row.comments !== null && row.createdAt !== null)
                .map(row => ({ id: row.id!, decision: row.decision!, comments: row.comments!, createdAt: row.createdAt!.toISOString(), evaluationState: row.evaluationState })),
            revisions: revisions ?? [],
        };
    } catch { return null; }
}
export type StudentSubmissionDetail = NonNullable<Awaited<ReturnType<typeof readStudentSubmissionDetail>>>;
