import { z } from "zod";
import { submissionDocumentIdSchema } from "./submission-document";

export const studentPdfEntrySchema = z.discriminatedUnion("mode", [
    z.strictObject({ mode: z.literal("local"), paperId: submissionDocumentIdSchema }),
    z.strictObject({ mode: z.literal("view"), paperId: submissionDocumentIdSchema, submissionId: submissionDocumentIdSchema }),
]);
export type StudentPdfEntry = z.infer<typeof studentPdfEntrySchema>;
export type StudentPdfContext = StudentPdfEntry & { title: string; version?: string };
