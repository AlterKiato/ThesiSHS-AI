"use client";
import { useEffect, useRef, useState } from "react";
import ResearchDialog from "./research-dialog";
import { initiateSubmissionUploadAction, renewSubmissionUploadAction, getSubmissionUploadStatusAction,
    cancelSubmissionUploadAction, finalizeSubmissionUploadAction } from "@/lib/actions/submission-upload.action";
import { UPLOAD_MAX_BYTES, safeUploadFileName, uploadIdSchema } from "@/lib/uploads/contract";
import type { UploadResult } from "@/lib/uploads/contract";
import type { RevisionPrecondition } from "@/lib/revision-workflow";
import { uploadPdfDirect } from "@/lib/uploads/browser-upload";
import NavigationIcon from "./navigation-icon";
import styles from "./submission-upload-dialog.module.css";

type Phase = "choose" | "uploading" | "retry" | "ready" | "finalizing" | "unknown";
export default function SubmissionUploadForm({ project, revision, selectedFile, requirementsBlocked = false, onLockedChange, onSuccess, onClose }: {
    project: { id: number; title: string }; revision?: RevisionPrecondition; selectedFile: File; requirementsBlocked?: boolean; onLockedChange?: (locked: boolean) => void; onSuccess: (submissionId?: number) => void; onClose: () => void;
}) {
    const storageKey = `thesishs.pending-upload.${project.id}`;
    const [intentId, setIntentId] = useState<string | undefined>(() => {
        try { const saved = sessionStorage.getItem(storageKey); return saved && uploadIdSchema.safeParse(saved).success ? saved : undefined; }
        catch { return undefined; }
    });
    const [phase, setPhase] = useState<Phase>(intentId ? "unknown" : "choose"), [percent, setPercent] = useState<number>();
    const [message, setMessage] = useState(intentId ? "An unfinished upload is available. Check its status before continuing." : "");
    const [fileLabel, setFileLabel] = useState("");
    const [canStop, setCanStop] = useState(false), [cancelPending, setCancelPending] = useState(false);
    const [confirmNew, setConfirmNew] = useState(false);
    const file = useRef<File | null>(selectedFile), requestKey = useRef<string | null>(null);
    const completedSubmission = useRef<number | undefined>(undefined);
    const currentId = useRef<string | undefined>(intentId), transfer = useRef<AbortController | null>(null), cancelling = useRef(false);
    const expected = useRef<{ size?: number; fileName?: string }>({});
    const busy = phase === "uploading" || phase === "finalizing" || cancelPending;
    useEffect(() => () => transfer.current?.abort(), []);
    useEffect(() => { onLockedChange?.(Boolean(intentId) || busy); }, [intentId, busy, onLockedChange]);
    function remember(result: UploadResult) {
        if (!result.intentId) return;
        currentId.current = result.intentId; setIntentId(result.intentId);
        expected.current = { size: result.size ?? expected.current.size, fileName: result.fileName ?? expected.current.fileName };
        if (result.fileName) setFileLabel(result.fileName);
        try { sessionStorage.setItem(storageKey, result.intentId); } catch { /* Never store capabilities or files. */ }
    }
    function forget() {
        currentId.current = undefined; setIntentId(undefined); requestKey.current = null; file.current = selectedFile; expected.current = {}; setFileLabel("");
        try { sessionStorage.removeItem(storageKey); } catch { /* Locator only, never an authorization credential. */ }
    }
    function resultState(result: UploadResult) {
        if (result.success && result.code === "completed") { completedSubmission.current = result.submissionId; forget(); return { success: true, message: result.message }; }
        remember(result);
        if (result.code === "closed") { forget(); setPhase("choose"); }
        else if (result.uploaded || result.code === "ready") setPhase("ready");
        else if (result.success) setPhase("retry");
        else setPhase(currentId.current ? "unknown" : "choose");
        return { success: result.success, message: result.message, keepOpen: true };
    }
    async function submit(data: FormData) {
        if (requirementsBlocked) return { success: false, message: "Check submission requirements before uploading.", keepOpen: true };
        setMessage(""); cancelling.current = false;
        try {
            if (phase === "unknown" && currentId.current) return resultState(await getSubmissionUploadStatusAction(currentId.current));
            if (phase === "ready" && currentId.current) {
                setPhase("finalizing"); return resultState(await finalizeSubmissionUploadAction(currentId.current, revision));
            }
            const selected = file.current ?? data.get("file");
            if (!(selected instanceof File) || selected.type !== "application/pdf" || selected.size < 1 || selected.size > UPLOAD_MAX_BYTES) {
                return { success: false, message: "Choose a nonempty PDF no larger than 10 MiB.", keepOpen: true };
            }
            if (intentId && (expected.current.size !== undefined && selected.size !== expected.current.size ||
                expected.current.fileName !== undefined && safeUploadFileName(selected.name) !== expected.current.fileName))
                return { success: false, message: "Select the original file, or cancel this upload before choosing a different PDF.", keepOpen: true };
            file.current = selected; setPhase("uploading"); setPercent(undefined);
            requestKey.current ??= crypto.randomUUID();
            const result = currentId.current ? await renewSubmissionUploadAction(currentId.current) : await initiateSubmissionUploadAction({
                requestKey: requestKey.current, paperId: project.id, fileName: selected.name, size: selected.size,
                contentType: selected.type, remarks: String(data.get("remarks") ?? ""),
            });
            remember(result);
            if (!result.success || !result.capability) return resultState(result);
            transfer.current = new AbortController();
            setCanStop(true);
            await uploadPdfDirect(selected, result.capability, transfer.current.signal, setPercent);
            setPhase("ready");
            return { success: true, keepOpen: true, message: "PDF uploaded. Select Submit research to create the submission." };
        } catch {
            if (!cancelling.current) { setPhase(currentId.current ? "unknown" : "choose"); }
            return { success: false, keepOpen: true, message: cancelling.current ? "Transfer stopped." : "The result could not be confirmed. Check upload status before retrying." };
        } finally { transfer.current = null; setCanStop(false); }
    }
    async function cancel() {
        setCancelPending(true);
        try {
        cancelling.current = true; transfer.current?.abort();
        if (!currentId.current) return;
        const result = await cancelSubmissionUploadAction(currentId.current).catch(() => null);
        if (result?.success && result.code === "completed") { forget(); onSuccess(result.submissionId); return; }
        if (result?.success) { forget(); setPhase("choose"); setMessage(result.message); }
        else { setPhase("unknown"); setMessage("Cancellation could not be confirmed. Check upload status before continuing."); }
        } finally { setCancelPending(false); }
    }
    const sizeLabel = selectedFile.size < 1048576 ? `${Math.ceil(selectedFile.size / 1024)} KiB` : `${(selectedFile.size / 1048576).toFixed(2)} MiB`;
    const label = phase === "ready" ? "Submit research" : phase === "unknown" ? "Check upload status" : phase === "retry" ? "Retry PDF upload" : "Submit PDF";
    return <ResearchDialog embedded title="Submission" className={`${styles.dialog} ${styles.finalStage}`} submitLabel={label} submitDisabled={requirementsBlocked} action={submit} onSuccess={() => onSuccess(completedSubmission.current)} onClose={onClose} initialFocus="none"
        busy={busy} transferControls={intentId && phase !== "finalizing" ? <div className={styles.transferActions}>
            {phase !== "unknown" && phase !== "uploading" && <button type="button" onClick={cancel} disabled={busy}>Change PDF or remarks</button>}
            <button type="button" onClick={cancel} disabled={cancelPending || phase === "uploading" && !canStop}>Cancel upload</button>
            {phase === "unknown" && (confirmNew ? <div aria-label="Confirm new upload"><p role="alert">Check Submission History first if the previous result was uncertain.</p>
                <p>Starting a new upload discards access to the unfinished upload. The unfinished upload will expire separately.</p>
                <button type="button" disabled={busy} onClick={() => { forget(); setConfirmNew(false); setPhase("choose"); setMessage("Choose a PDF for the new upload."); }}>Start new upload</button>
                <button type="button" disabled={busy} onClick={() => setConfirmNew(false)}>Keep unfinished upload</button>
            </div> : <button type="button" disabled={busy} onClick={() => setConfirmNew(true)}>Start new upload</button>)}
        </div> : undefined}>
        <p className={styles.fileName}><NavigationIcon name="document" size={18} /><span>{fileLabel || selectedFile.name}</span><small>PDF / {sizeLabel}</small></p>
        <div className={styles.remarks}><label htmlFor="direct-research-remarks">Remarks <span>(optional)</span></label><textarea id="direct-research-remarks" name="remarks" maxLength={500} rows={4} disabled={!!intentId} aria-describedby={intentId ? "direct-upload-edit-help" : undefined} /></div>
        <label className={styles.confirmOriginal}><input type="checkbox" required disabled={!!intentId} defaultChecked={!!intentId} /><span>I confirm that I want to submit this PDF.</span></label>
        {intentId && <p id="direct-upload-edit-help" className={styles.help}>{phase === "unknown"
            ? "Check upload status to recover this unfinished upload before changing the PDF or remarks."
            : "The PDF and remarks were saved when this upload started. Choose Change PDF or remarks to cancel this unfinished upload and edit them, then upload again. No research submission has been created yet."}</p>}
        {phase === "uploading" && <p><label htmlFor="direct-upload-progress">{percent === undefined ? canStop ? "Uploading PDF…" : "Preparing PDF upload…" : `Uploading PDF: ${percent}%`}</label><progress id="direct-upload-progress" max={100} value={percent} /></p>}
        <p className={styles.status} role="status" aria-live="polite">{phase === "finalizing" ? "Validating and finalizing your PDF. This may take up to a minute." : phase === "ready" ? "" : message}</p>
    </ResearchDialog>;
}
