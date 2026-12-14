import "server-only";
import { and, asc, eq, inArray, isNotNull, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { submissions, researchPapers, feedbacks, revisionItems, users } from "@/db/schema";
import { studentFeedbackGroupIds } from "./student-feedback-access";

export function createStudentSubmissionDetailRepository(database: Pick<typeof db, "select">) {
    return {
        revisions(studentId: number, paperId: number, submissionId: number) {
            // Only this version's released requirements. No project-wide cycles, responses or private notes.
            return database.select({ id: revisionItems.id, feedbackId: feedbacks.id, correction: revisionItems.correction,
                reference: revisionItems.reference, position: revisionItems.position,
            }).from(revisionItems).innerJoin(feedbacks, eq(feedbacks.id, revisionItems.feedbackId))
                .innerJoin(submissions, eq(submissions.id, feedbacks.submissionId))
                .innerJoin(researchPapers, eq(researchPapers.id, submissions.paperId))
                .innerJoin(users, eq(users.id, studentId))
                .where(and(eq(submissions.id, submissionId), eq(submissions.paperId, paperId),
                    eq(submissions.status, "Revision Required"), eq(feedbacks.decision, "Revision Required"),
                    or(eq(users.emailVerificationRequired, false), isNotNull(users.emailVerifiedAt)),
                    inArray(researchPapers.groupId, studentFeedbackGroupIds(studentId))))
                .orderBy(asc(feedbacks.id), asc(revisionItems.position), asc(revisionItems.id));
        },
    };
}
export const studentSubmissionDetailRepository = createStudentSubmissionDetailRepository(db);
