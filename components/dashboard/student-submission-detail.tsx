"use client";
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import DashboardHeader from "./dashboard-header";
import NavigationIcon from "./navigation-icon";
import SubmissionStatus from "./submission-status";
import FeedbackContent from "@/components/feedback-content";
import StudentEvaluationContent from "./student-evaluation-content";
import { getStudentEvaluationAction } from "@/lib/actions/student-evaluation.action";
import type { StudentEvaluationRequest, StudentEvaluationResult } from "@/lib/student-evaluation";
import type { StudentSubmissionDetail as Detail } from "@/lib/services/student-submission-detail.service";
import StudentPdfWorkspace from "@/components/pdf/student-pdf-workspace";
import DownloadSubmissionButton from "@/app/dashboard/student/submissions/DownloadSubmissionButton";
import styles from "./student-submission-detail.module.css";

function Evaluation({ request }: { request: StudentEvaluationRequest }) {
    const [result, setResult] = useState<StudentEvaluationResult | null>(null);
    const { paperId, submissionId, feedbackId, version } = request;
    useEffect(() => {
        let active = true;
        void getStudentEvaluationAction({ paperId, submissionId, feedbackId, version }).then(value => { if (active) setResult(value); })
            .catch(() => { if (active) setResult({ success: false, message: "Evaluation unavailable. Return to Submission History and reload." }); });
        return () => { active = false; };
    }, [paperId, submissionId, feedbackId, version]);
    return <StudentEvaluationContent result={result} />;
}
const labels = ["Manuscript", "Feedback", "Evaluation", "Revisions"];
export default function StudentSubmissionDetail({ detail }: { detail: Detail }) {
    const { submission, context, feedback } = detail;
    const [selected, setSelected] = useState(0), [visited, setVisited] = useState([true, false, false, false]);
    const id = useId(), tabs = useRef<(HTMLButtonElement | null)[]>([]);
    function select(index: number) { setSelected(index); setVisited(previous => previous.map((value, position) => value || position === index)); }
    const history = `/dashboard/student/submissions?project=${submission.paperId}&submission=${submission.id}`;
    const revisions = `/dashboard/student/submissions?project=${submission.paperId}&tab=revisions#revision-checklist`;
    const available = feedback.filter(item => item.evaluationState === "available");
    return <>
        <Link href={history} className="context-back"><NavigationIcon name="arrow-left" size={18} />Back to Submission History</Link>
        <DashboardHeader title={context.title} description="Submission details" />
        <div className={styles.summary}><strong>{submission.version}</strong><SubmissionStatus status={submission.status} /><time dateTime={submission.submittedAt}>{new Date(submission.submittedAt).toLocaleString("en-PH", { timeZone: "Asia/Manila" })}</time><DownloadSubmissionButton submissionId={submission.id} /></div>
        <div className={styles.remarks}><h2>Submission remarks</h2><p>{submission.remarks?.trim() || "No remarks provided for this version."}</p></div>
        <div className={styles.tabs} role="tablist" aria-label="Submission details">{labels.map((label, index) => <button key={label} ref={node => { tabs.current[index] = node; }} type="button" role="tab" id={`${id}-tab-${index}`} aria-selected={selected === index} aria-controls={`${id}-panel-${index}`} tabIndex={selected === index ? 0 : -1} onClick={() => select(index)} onKeyDown={event => {
            const next = event.key === "ArrowRight" ? (index + 1) % 4 : event.key === "ArrowLeft" ? (index + 3) % 4 : event.key === "Home" ? 0 : event.key === "End" ? 3 : null;
            if (next !== null) { event.preventDefault(); select(next); tabs.current[next]?.focus(); }
        }}>{label}</button>)}</div>
        {labels.map((label, index) => <section key={label} id={`${id}-panel-${index}`} role="tabpanel" aria-labelledby={`${id}-tab-${index}`} hidden={selected !== index} tabIndex={0} className={styles.panel}>{visited[index] && (index === 0 ? <>
            <StudentPdfWorkspace context={context} showDownload={false} />
        </> : index === 1 ? <>
            <h2>Adviser feedback · {submission.version}</h2>
            {detail.feedbackUnavailable ? <p role="alert">Feedback could not be retrieved. Return to Submission History and reload.</p> : !feedback.length ? <p>No released feedback is available for this version.</p> : feedback.map(item => <article className={styles.feedback} key={item.id}><p><strong>{item.decision}</strong> · <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString("en-PH", { timeZone: "Asia/Manila" })}</time></p><FeedbackContent value={item.comments} /></article>)}
        </> : index === 2 ? <>
            <h2>Official evaluation · {submission.version}</h2>
            {detail.feedbackUnavailable ? <p role="alert">Evaluation availability could not be verified. Reload this submission.</p> : available.length ? available.map(item => <Evaluation key={item.id} request={{ paperId: submission.paperId, submissionId: submission.id, feedbackId: item.id, version: submission.version }} />) : <p>{feedback.some(item => item.evaluationState === "none") ? "No criteria-based evaluation for this review." : "No evaluation is available for this account and version."}</p>}
        </> : <>
            <h2>Revision requirements · {submission.version}</h2>
            {detail.revisionsUnavailable ? <p role="alert">Revision requirements could not be retrieved. Return to Submission History and reload.</p> : !detail.revisions.length ? <p>No released revision requirements for this version.</p> : <ol className={styles.requirements}>{detail.revisions.map(item => <li key={item.id}><p>{item.correction}</p>{item.reference && <p className="form-help">Reference: {item.reference}</p>}</li>)}</ol>}
            <Link className="context-section" href={revisions}>Open Revisions management<NavigationIcon name="arrow-right" size={18} /></Link><p className="form-help">Manage official responses there. A saved response does not approve the manuscript.</p>
        </>)}</section>)}
    </>;
}
