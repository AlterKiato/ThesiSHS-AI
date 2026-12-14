"use server";
import { requireRole } from "@/lib/auth/authorization";
import { readStudentPdfContext } from "@/lib/services/student-pdf.service";
import { createSubmissionDocumentUrl } from "@/lib/services/submission-document.service";

export async function getStudentPdfSourceAction(input: unknown) {
    const actor = await requireRole([3]);
    const context = await readStudentPdfContext(input, actor.userId);
    if (!context) return null;
    if (context.mode === "local") return { context, url: null };
    const url = await createSubmissionDocumentUrl(context.submissionId, actor.userId);
    if (!url) return null;
    return { context, url };
}
