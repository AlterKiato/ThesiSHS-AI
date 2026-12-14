"use client";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { getStudentEvaluationAction } from "@/lib/actions/student-evaluation.action";
import type { StudentEvaluationRequest, StudentEvaluationResult } from "@/lib/student-evaluation";
import styles from "./student-ui.module.css";
import StudentEvaluationContent from "./student-evaluation-content";
import resultStyles from "./student-evaluation.module.css";

export default function StudentEvaluationDialog({ request, onClose }: {
    request: StudentEvaluationRequest; onClose: () => void;
}) {
    const ref = useRef<HTMLDialogElement>(null), heading = useId();
    const [result, setResult] = useState<StudentEvaluationResult | null>(null);
    const [pending, startTransition] = useTransition();
    useEffect(() => {
        const dialog = ref.current!, previous = document.activeElement as HTMLElement | null;
        const overflow = document.body.style.overflow;
        dialog.showModal(); document.body.style.overflow = "hidden";
        let active = true;
        startTransition(async () => {
            try {
                const response = await getStudentEvaluationAction(request);
                if (active) setResult(response);
            } catch { if (active) setResult({ success: false, message: "Evaluation unavailable. Reload this submission and try again." }); }
        });
        return () => { active = false; dialog.close(); document.body.style.overflow = overflow; previous?.focus(); };
    }, [request]);
    return <dialog ref={ref} className={`${styles.feedbackDialog} ${resultStyles.dialog}`} aria-labelledby={heading}
        onCancel={event => { event.preventDefault(); onClose(); }} onKeyDown={event => {
            if (event.key !== "Tab") return;
            const controls = Array.from(ref.current!.querySelectorAll<HTMLElement>("button, summary, [tabindex='0']"))
                .filter(element => element.getClientRects().length > 0);
            const first = controls[0], last = controls.at(-1);
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
        }}>
        <div className={styles.dialogHeader}><h2 id={heading}>Official evaluation · {request.version}</h2>
            <button type="button" className={styles.toggle} onClick={onClose} aria-label="Close evaluation">Close</button></div>
        <div className={styles.feedbackScroll} tabIndex={0} aria-label="Official evaluation results" aria-busy={pending}>
            <StudentEvaluationContent result={result} />
        </div>
    </dialog>;
}
