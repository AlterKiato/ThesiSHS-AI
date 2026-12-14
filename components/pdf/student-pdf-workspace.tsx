"use client";
import { useEffect, useRef, useState } from "react";
import { getStudentPdfSourceAction } from "@/lib/actions/student-pdf.action";
import type { StudentPdfContext, StudentPdfEntry } from "@/lib/validations/student-pdf";
import { UPLOAD_MAX_BYTES } from "@/lib/uploads/contract";
import DownloadSubmissionButton from "@/app/dashboard/student/submissions/DownloadSubmissionButton";
import PdfReader from "./pdf-reader";
import styles from "./pdf-reader.module.css";

async function readResponse(response: Response) {
    if (!response.ok || !response.body) throw Error("unavailable");
    const reader = response.body.getReader(), parts: Uint8Array[] = []; let length = 0;
    try {
        while (true) { const { value, done } = await reader.read(); if (done) break; length += value.length; if (length > UPLOAD_MAX_BYTES) throw Error("size"); parts.push(value); }
    } finally { await reader.cancel(); }
    const bytes = new Uint8Array(length); let offset = 0;
    for (const part of parts) { bytes.set(part, offset); offset += part.length; }
    return bytes;
}
function pdfHeader(bytes: Uint8Array) { return new TextDecoder("ascii").decode(bytes.slice(0, 1024)).includes("%PDF-"); }
export default function StudentPdfWorkspace({ context, showDownload = true }: { context: StudentPdfContext; showDownload?: boolean }) {
    const [bytes, setBytes] = useState<Uint8Array | null>(null), [error, setError] = useState(""), [busy, setBusy] = useState(false), [readerId, setReaderId] = useState(0);
    const request = useRef(0), abort = useRef<AbortController | null>(null);
    const entry: StudentPdfEntry = context.mode === "local" ? { mode: context.mode, paperId: context.paperId } : { mode: context.mode, paperId: context.paperId, submissionId: context.submissionId };
    useEffect(() => () => { request.current++; abort.current?.abort(); }, []);
    async function load(file?: File) {
        const generation = ++request.current; abort.current?.abort(); const controller = new AbortController(); abort.current = controller;
        setBusy(true); setError(""); setBytes(null);
        try {
            if (context.mode === "local" && (!file || !/\.pdf$/i.test(file.name) || file.size === 0 || file.size > UPLOAD_MAX_BYTES)) throw Error("Choose a PDF no larger than 10 MiB.");
            const authorized = await getStudentPdfSourceAction(entry);
            if (generation !== request.current) return;
            if (!authorized) throw Error("Access is unavailable or your permissions/project state changed. Return to Research Submissions and reload.");
            const data = file ? new Uint8Array(await file.arrayBuffer()) : authorized.url ? await readResponse(await fetch(authorized.url, { signal: controller.signal, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" })) : null;
            if (!data || !pdfHeader(data)) throw Error("This file is not a supported PDF. Choose another file or open the original.");
            if (generation === request.current) { setReaderId(generation); setBytes(data); }
        } catch (failure) {
            if (generation === request.current) setError(failure instanceof Error && !["Failed to fetch", "unavailable", "size"].includes(failure.message) && failure.name !== "AbortError" ? failure.message : "The PDF could not be loaded. Check your connection, then request access again or download the original. PDFs must be no larger than 10 MiB.");
        } finally { if (generation === request.current) setBusy(false); }
    }
    return <div className={styles.workspace} aria-busy={busy}>
        <div className={styles.source}>
            <div><strong>{context.mode === "view" ? `Submitted ${context.version}` : "Selected PDF"}</strong></div>
            {context.mode === "local" ? <label className={styles.file}>Choose local PDF<input type="file" accept="application/pdf,.pdf" disabled={busy} onChange={event => { const file = event.target.files?.[0]; if (file) void load(file); event.target.value = ""; }} /></label> : <div className={styles.sourceActions}><button type="button" disabled={busy} onClick={() => void load()}>{busy ? "Loading PDF…" : bytes ? "Refresh PDF" : "Open PDF"}</button>{showDownload && <DownloadSubmissionButton submissionId={context.submissionId} />}</div>}
        </div>
        {busy && <p role="status">Checking current access and loading the PDF…</p>}
        {error && <p role="alert" className={styles.message}>{error}</p>}
        {bytes ? <PdfReader key={readerId} bytes={bytes} /> : !busy && !error && <p className={styles.message}>Choose {context.mode === "local" ? "a local PDF to preview before submission" : "Open PDF above to request temporary document access"}. No submitted file will be changed.</p>}
    </div>;
}
