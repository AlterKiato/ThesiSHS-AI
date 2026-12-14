import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth/authorization";
import { readStudentSubmissionDetail } from "@/lib/services/student-submission-detail.service";
import StudentSubmissionDetail from "@/components/dashboard/student-submission-detail";

export const runtime = "nodejs";
export default async function StudentSubmissionDetailPage({ params }: { params: Promise<{ submissionId: string }> }) {
    const actor = await requireRole([3]), { submissionId } = await params;
    if (!/^[1-9]\d*$/.test(submissionId)) notFound();
    const detail = await readStudentSubmissionDetail(Number(submissionId), actor.userId);
    if (!detail) notFound();
    return <main className="dashboard-page research-workspace"><StudentSubmissionDetail key={detail.submission.id} detail={detail} /></main>;
}
