import Link from "next/link";
import DashboardHeader from "@/components/dashboard/dashboard-header";
import StudentPdfWorkspace from "@/components/pdf/student-pdf-workspace";
import ManuscriptPreparation from "@/components/pdf/manuscript-preparation";
import { requireRole } from "@/lib/auth/authorization";
import { readStudentPdfContext } from "@/lib/services/student-pdf.service";

export const runtime = "nodejs";
export default async function StudentPdfPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
    const actor = await requireRole([3]), query = await searchParams;
    const id = (value: string | string[] | undefined) => typeof value === "string" && /^[1-9]\d*$/.test(value) ? Number(value) : undefined;
    const input = { mode: query.mode, paperId: id(query.paper), ...(query.mode === "local" ? {} : { submissionId: id(query.submission) }) };
    const context = await readStudentPdfContext(input, actor.userId);
    return <main className="dashboard-page">
        <DashboardHeader title={context?.mode === "local" ? "Manuscript preparation" : "Manuscript workspace"} description={context?.title ?? "Student PDF preview and preparation"} />
        <Link href={context ? `/dashboard/student/submissions?project=${context.paperId}` : "/dashboard/student/submissions"}>Back to Research Submissions</Link>
        {context ? context.mode === "local" ? <ManuscriptPreparation key={context.paperId} paperId={context.paperId} title={context.title} /> : <StudentPdfWorkspace key={`${context.mode}-${context.paperId}-${context.submissionId}`} context={context} /> : <p role="alert">This workspace is unavailable. Viewing requires current group access. Preparation also requires Submit PDFs permission, an active project and an eligible submission state. Return to Research Submissions to check current access.</p>}
    </main>;
}
