"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getStudentPdfSourceAction } from "@/lib/actions/student-pdf.action";
import { readRevisionsAction } from "@/lib/actions/revision.action";
import { revisionPrecondition, type RevisionPrecondition } from "@/lib/revision-workflow";
import { UPLOAD_MAX_BYTES } from "@/lib/uploads/contract";
import SubmissionUploadForm from "@/components/dashboard/submission-upload-dialog";
import PdfReader from "./pdf-reader";
import styles from "./manuscript-preparation.module.css";

type Source = { file: File; bytes: Uint8Array; id: number };
export default function ManuscriptPreparation({ paperId, title }: { paperId: number; title: string }) {
    const router = useRouter();
    const [source, setSource] = useState<Source>(), [mode, setMode] = useState<"preview" | "confirm">("preview");
    const [busy, setBusy] = useState(false), [locked, setLocked] = useState(false), [message, setMessage] = useState(""), [completed, setCompleted] = useState(false);
    const [requirementError, setRequirementError] = useState("");
    const [revision, setRevision] = useState<RevisionPrecondition>();
    const [compact, setCompact] = useState(true);
    const input = useRef<HTMLInputElement>(null), confirmation = useRef<HTMLDialogElement>(null), continueButton = useRef<HTMLButtonElement>(null), request = useRef(0);
    useEffect(() => () => { request.current++; }, []);
    useEffect(() => {
        const unload = (event: BeforeUnloadEvent) => { if (source && !completed) { event.preventDefault(); event.returnValue = ""; } };
        window.addEventListener("beforeunload", unload); return () => window.removeEventListener("beforeunload", unload);
    }, [source, completed]);
    useEffect(() => {
        const media = window.matchMedia("(max-width: 1099px)");
        const update = () => setCompact(media.matches);
        update(); media.addEventListener("change", update);
        return () => media.removeEventListener("change", update);
    }, []);
    useEffect(() => {
        const dialog = confirmation.current;
        if (!dialog || !source || completed) return;
        const overflow = document.body.style.overflow;
        if (!compact) dialog.show();
        else if (mode === "confirm" || locked) {
            dialog.showModal(); document.body.style.overflow = "hidden";
            // Focus the close control, avoiding an unsolicited mobile keyboard.
            dialog.querySelector<HTMLButtonElement>('[aria-label="Close submission"]')?.focus();
        } else continueButton.current?.focus({ preventScroll: true });
        return () => { dialog.close(); document.body.style.overflow = overflow; };
    }, [compact, mode, source, locked, completed]);
    function submissionCompleted(submissionId?: number) {
        setCompleted(true);
        const selected = submissionId ? `&submission=${submissionId}` : "";
        // Navigate from the finalization callback even if server revalidation has replaced this workspace.
        router.replace(`/dashboard/student/submissions?project=${paperId}${selected}&tab=history&submitted=1#research-history`);
    }
    async function checkRevisions() {
        if (!await getStudentPdfSourceAction({ mode: "local", paperId })) throw Error("PDF submission is unavailable. Your permissions or project state may have changed. Check Submission History for current access.");
        const result = await readRevisionsAction({ paperId });
        if (!result.success || !result.data) throw Error(result.message || "Revision requirements could not be checked. Try again.");
        if (!result.data.gate.eligible) throw Error("Another manuscript cannot be submitted in the current academic state. A revised version requires the latest submission to be marked Revision Required.");
        if (!result.data.gate.complete) throw Error("Save an official group response for every applicable correction in Revisions before submitting.");
        return revisionPrecondition(result.data.gate);
    }
    function closeConfirmation() {
        if (!locked && !busy) setMode("preview"); // Keep the mounted form and its remarks for reopening.
    }
    async function choose(file: File) {
        if (locked) return;
        const id = ++request.current; setBusy(true); setMessage("");
        try {
            if (file.type !== "application/pdf" || !/\.pdf$/i.test(file.name) || file.size < 1 || file.size > UPLOAD_MAX_BYTES) throw Error("Choose a nonempty PDF no larger than 10 MiB.");
            if (!await getStudentPdfSourceAction({ mode: "local", paperId })) throw Error("Preparation is unavailable. Your permissions or project state may have changed. Return to Submission History and reload.");
            const bytes = new Uint8Array(await file.arrayBuffer());
            if (!new TextDecoder("ascii").decode(bytes.slice(0, 1024)).includes("%PDF-")) throw Error("This file is not a supported PDF. Choose another PDF.");
            if (request.current !== id) return;
            setSource({ file, bytes, id }); setMode("preview"); setRevision(undefined); setRequirementError("");
            try {
                const next = await checkRevisions();
                if (request.current === id) setRevision(next);
            } catch (error) { if (request.current === id) setRequirementError(error instanceof Error ? error.message : "Submission requirements could not be checked. Try again."); }
        } catch (error) { if (request.current === id) setMessage(error instanceof Error ? error.message : "The PDF could not be opened. Your previous local copy is unchanged."); }
        finally { if (request.current === id) setBusy(false); }
    }
    async function continueOriginal() {
        if (!source || busy || locked) return;
        setBusy(true); setRequirementError(""); setMode("confirm");
        try {
            setRevision(await checkRevisions()); setMode("confirm");
        } catch (error) { setRequirementError(error instanceof Error ? error.message : "Submission requirements could not be checked. Your local PDF is unchanged."); }
        finally { setBusy(false); }
    }
    if (completed) return <section className={styles.preparation}><p role="status">Research submitted successfully.</p><Link href={`/dashboard/student/submissions?project=${paperId}`}>View Submission History</Link></section>;
    return <section className={styles.preparation} aria-label="Manuscript preparation" aria-busy={busy} data-research-dirty={Boolean(source)} data-research-pending={busy}>
        <input ref={input} tabIndex={-1} className={styles.fileInput} type="file" aria-label="Choose research PDF" accept="application/pdf,.pdf" disabled={busy || locked} onChange={event => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void choose(file); }} />
        {message && <p role="alert">{message}</p>}
        {!source ? <div className={styles.selection}><h2>Select a manuscript</h2><p>PDF / Up to 10 MiB.</p><button type="button" disabled={busy} onClick={() => input.current?.click()}>{busy ? "Checking PDF..." : "Choose PDF"}</button></div> : <div className={styles.workspace}>
            <div className={styles.document}>
                <div className={styles.source}><strong title={source.file.name}>{source.file.name}</strong><div className={styles.fileActions}><button type="button" disabled={busy || locked} onClick={() => input.current?.click()}>Replace PDF</button><button ref={continueButton} className={styles.continue} type="button" disabled={busy || locked} onClick={() => void continueOriginal()}>{busy ? "Checking..." : "Continue"}</button></div></div>
                <PdfReader key={source.id} bytes={source.bytes} />
            </div>
            <dialog ref={confirmation} className={styles.confirmation} role={compact ? "dialog" : "group"} aria-label={compact ? "Submission" : "Submission panel"} aria-modal={compact && (mode === "confirm" || locked) ? true : undefined} onCancel={event => { event.preventDefault(); closeConfirmation(); }} onClick={event => {
                if (event.target !== confirmation.current) return;
                const bounds = event.currentTarget.getBoundingClientRect();
                if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeConfirmation();
            }}>
                <button className={styles.close} type="button" aria-label="Close submission" disabled={locked || busy} onClick={closeConfirmation}>Close</button>
                {!revision && <h2>Submission</h2>}
                {busy ? <p role="status">Checking submission requirements...</p> : requirementError ? <p role="alert">{requirementError} <Link href={`/dashboard/student/submissions?project=${paperId}&tab=revisions`}>View Revisions / Submission History</Link></p> : revision ? <p role="status">Submission requirements satisfied.</p> : <p>Check the submission requirements before continuing.</p>}
                {(!revision || requirementError) && <button type="button" disabled={busy || locked} onClick={() => void continueOriginal()}>{busy ? "Checking requirements..." : "Check requirements"}</button>}
                {revision && <SubmissionUploadForm key={source.id} project={{ id: paperId, title }} selectedFile={source.file} revision={revision} requirementsBlocked={busy || Boolean(requirementError)} onLockedChange={setLocked} onSuccess={submissionCompleted} onClose={closeConfirmation} />}

            </dialog>
        </div>}
    </section>;
}
