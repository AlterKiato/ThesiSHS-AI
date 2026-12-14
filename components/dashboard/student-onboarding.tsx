"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { onboardingKey, onboardingSteps } from "@/lib/student-onboarding";
import styles from "./student-onboarding.module.css";
import NavigationIcon from "./navigation-icon";
import { confirmResearchNavigation } from "@/lib/utils/research-navigation";

const ReplayContext = createContext<(() => void) | null>(null);

export function StudentTourReplay() {
    const replay = useContext(ReplayContext);
    return replay ? <section className="dashboard-panel"><h2>Explore your Student workspace</h2>
        <p>Find your group, plan your work and follow submissions from feedback to academic status.</p>
        <button type="button" onClick={replay}>Replay Student tour</button>
    </section> : null;
}

export default function StudentOnboarding({ accountId, children }: { accountId: number; children: ReactNode }) {
    const [stage, setStage] = useState<"closed" | "welcome" | "tour">("closed");
    const [step, setStep] = useState(0);
    const [storageFailed, setStorageFailed] = useState(false);
    const [minimized, setMinimized] = useState(false);
    const [targetAvailable, setTargetAvailable] = useState(false);
    const card = useRef<HTMLElement>(null);
    const returnFocus = useRef<HTMLElement | null>(null);
    const pathname = usePathname();
    const router = useRouter();
    // The dashboard layout survives route transitions; progress stays account scoped.
    function goToStep(next: number) {
        const destination = onboardingSteps[next].href;
        if (pathname !== destination && !confirmResearchNavigation()) return;
        setStep(next);
        if (pathname !== destination) router.push(destination);
    }
    useEffect(() => {
        // Delay until hydration; no automatic focus or localStorage access during SSR.
        const timer = window.setTimeout(() => {
            let completed = false;
            try { completed = ["finished", "dismissed"].includes(localStorage.getItem(onboardingKey(accountId)) ?? ""); }
            catch { setStorageFailed(true); }
            if (!completed) {
                returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
                setStage("welcome");
            }
        }, 0);
        return () => clearTimeout(timer);
    }, [accountId]);

    function dismiss(result: "finished" | "dismissed") {
        try { localStorage.setItem(onboardingKey(accountId), result); } catch { setStorageFailed(true); }
        setStage("closed");
        const target = returnFocus.current?.isConnected && returnFocus.current !== document.body
            ? returnFocus.current : document.getElementById("workspace-content");
        target?.focus({ preventScroll: true });
    }
    function replay() {
        returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        setStep(0); setMinimized(false); setStage("welcome");
    }
    useEffect(() => {
        if (stage !== "tour") return;
        if (minimized) { card.current?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true }); return; }
        const heading = card.current?.querySelector<HTMLElement>("h2");
        heading?.focus({ preventScroll: true });
        const current = onboardingSteps[step];
        const selector = "target" in current ? current.target : "h1";
        let highlighted: HTMLElement | undefined;
        let revealed = false;
        const update = () => {
            const page = pathname === current.href ? document.querySelector(`[data-onboarding-page="${current.href}"]`) : null;
            const scope = current.title === "Notifications" ? (page ? document : null) : page;
            const target = Array.from(scope?.querySelectorAll<HTMLElement>(selector) ?? []).find(element => {
                if (!revealed && element.getClientRects().length && !element.closest('[inert], [aria-hidden="true"]')) {
                    revealed = true;
                    element.scrollIntoView({ block: "start", behavior: "instant" });
                }
                const rect = element.getBoundingClientRect();
                const style = getComputedStyle(element);
                return rect.width > 0 && rect.height > 0 && rect.top >= 0 && rect.bottom <= window.innerHeight && style.visibility !== "hidden" && !element.closest('[inert], [aria-hidden="true"]');
            });
            highlighted?.removeAttribute("data-student-tour-highlight");
            highlighted = target;
            target?.setAttribute("data-student-tour-highlight", "true");
            setTargetAvailable(Boolean(target));
        };
        update();
        // Targets may appear after responsive navigation or a route transition.
        const observer = new MutationObserver(update);
        observer.observe(document.body, { childList: true, subtree: true });
        window.addEventListener("resize", update);
        window.addEventListener("scroll", update, true);
        return () => {
            observer.disconnect(); highlighted?.removeAttribute("data-student-tour-highlight");
            window.removeEventListener("resize", update); window.removeEventListener("scroll", update, true);
        };
    }, [stage, step, pathname, minimized]);

    const current = onboardingSteps[step];
    return <ReplayContext.Provider value={replay}>{children}
        <Dialog.Root open={stage === "welcome"} onOpenChange={open => { if (!open) dismiss("dismissed"); }}>
            <Dialog.Portal><Dialog.Overlay className={styles.overlay} />
                <Dialog.Content className={styles.welcome} onCloseAutoFocus={event => event.preventDefault()}>
                    <Dialog.Title>Welcome to your Student workspace</Dialog.Title>
                    <Dialog.Description>Keep your group&apos;s research organized, from first ideas to Adviser feedback. Take a short tour, even if you don&apos;t have a group yet.</Dialog.Description>
                    <p className="form-help">You can skip anytime. No uploads or academic actions are needed. Replay from System Guide.</p>
                    {storageFailed && <p role="status">Browser storage is unavailable. Your tour choice may not be remembered next time.</p>}
                    <div className={styles.actions}><button type="button" onClick={() => dismiss("dismissed")}>Skip</button><button type="button" onClick={() => { setStage("tour"); goToStep(0); }}>Start tour</button></div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
        {stage === "tour" && createPortal(<aside ref={card} className={styles.tour} aria-label="Student workspace tour" onKeyDown={event => {
            if (event.key === "Escape") { event.stopPropagation(); dismiss("dismissed"); }
        }}>
            {minimized ? <button type="button" onClick={() => setMinimized(false)}>Resume Student tour</button> : <>
            <p className={styles.progress}>Step {step + 1} of {onboardingSteps.length}</p>
            <h2 tabIndex={-1}>{current.title}</h2><p>{current.text}</p>
            <p className="form-help">{targetAvailable ? "The highlighted control is available on this screen." : "This feature is not visible on this screen. Find it through navigation when available; group tools need an assigned group and current permissions."} You can continue without opening it.</p>
            {storageFailed && <p role="status">Browser storage is unavailable. Your choice may not be remembered next time.</p>}
            <div className={styles.actions}>
                <button type="button" aria-label="Minimize tour" title="Minimize tour" onClick={() => setMinimized(true)}><NavigationIcon name="minus" size={18} /></button>
                <button type="button" onClick={() => dismiss("dismissed")}>Skip</button>
                <button type="button" disabled={step === 0} onClick={() => goToStep(step - 1)}>Back</button>
                <button type="button" onClick={() => step === onboardingSteps.length - 1 ? dismiss("finished") : goToStep(step + 1)}>{step === onboardingSteps.length - 1 ? "Finish" : "Next"}</button>
            </div></>}
        </aside>, document.body)}
    </ReplayContext.Provider>;
}
