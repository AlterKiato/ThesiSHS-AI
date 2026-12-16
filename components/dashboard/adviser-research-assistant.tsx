"use client";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { getResearchDemoAvailabilityAction, getResearchChatAvailabilityAction, runResearchChatAction } from "@/lib/actions/adviser-research-assistant.action";
import type { ResearchChatExchange } from "@/lib/validations/research-chat";
import NavigationIcon from "./navigation-icon";
import styles from "./adviser-research-assistant.module.css";
import { FloatingLauncher, floatingPanelClass, useFloatingPanels } from "./floating-panels";

type Props = { submissionId: number; assignmentId?: number; enabled?: boolean; children?: ReactNode };
const prompts = ["How can I align a research question with a suitable method?", "Improve the grammar and academic clarity of this excerpt.", "Summarize this excerpt and identify its limitations.", "Suggest constructive adviser feedback on this excerpt."];
const mobileQuery = "(max-width: 767px)";
const subscribe = (notify: () => void) => { const media = window.matchMedia(mobileQuery); media.addEventListener("change", notify); return () => media.removeEventListener("change", notify); };
const isMobile = () => window.matchMedia(mobileQuery).matches;
type Position = { x: number; y: number };
type WindowBounds = Position & { width: number; height: number };
type Availability = Awaited<ReturnType<typeof getResearchChatAvailabilityAction>>;

function useFloatingWindow(mobile: boolean, open: boolean) {
    const panel = useRef<HTMLDivElement>(null);
    const drag = useRef<{ pointerId: number; start: Position; origin: WindowBounds; kind: "drag" | "resize" } | null>(null);
    const [bounds, setBounds] = useState<WindowBounds | null>(null), [gesture, setGesture] = useState<"drag" | "resize" | null>(null);
    function measure(): WindowBounds | null {
        const bounds = panel.current?.getBoundingClientRect();
        return bounds ? { x: bounds.left, y: bounds.top, width: bounds.width, height: bounds.height } : null;
    }
    function clamp(next: WindowBounds): WindowBounds {
        const maxWidth = Math.max(0, Math.min(680, window.innerWidth - 24));
        const maxHeight = Math.max(0, Math.min(window.innerHeight * .85, window.innerHeight - 24));
        const width = Math.max(Math.min(340, maxWidth), Math.min(next.width, maxWidth));
        const height = Math.max(Math.min(380, maxHeight), Math.min(next.height, maxHeight));
        return { width, height, x: Math.max(12, Math.min(next.x, window.innerWidth - width - 12)),
            y: Math.max(12, Math.min(next.y, window.innerHeight - height - 12)) };
    }
    function start(event: PointerEvent<HTMLElement>, kind: "drag" | "resize") {
        if (mobile || !event.isPrimary || event.button !== 0 ||
            (kind === "drag" && event.target instanceof Element && event.target.closest('button, a, input, textarea, select, summary, [role="button"]'))) return;
        const origin = measure(); if (!origin) return;
        event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { pointerId: event.pointerId, start: { x: event.clientX, y: event.clientY }, origin, kind };
        setGesture(kind);
    }
    function endDrag(event: PointerEvent<HTMLElement>) {
        if (drag.current?.pointerId !== event.pointerId) return;
        drag.current = null; setGesture(null);
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    }
    useEffect(() => {
        function resize() {
            drag.current = null; setGesture(null);
            if (mobile || isMobile()) return;
            setBounds(previous => previous ? clamp(previous) : null);
        }
        window.addEventListener("resize", resize);
        return () => { window.removeEventListener("resize", resize); drag.current = null; };
    }, [mobile, open]);
    return { panel, dragging: gesture === "drag", resizing: gesture === "resize",
        style: !mobile && bounds ? { left: bounds.x, top: bounds.y, width: bounds.width, height: bounds.height, right: "auto", bottom: "auto" } : undefined,
        resetPosition: () => { setBounds(null); },
        onOpen: () => { if (!mobile) setBounds(previous => previous ? clamp(previous) : null); },
        onPointerDown: (event: PointerEvent<HTMLElement>) => start(event, "drag"),
        onResizeStart: (event: PointerEvent<HTMLElement>) => start(event, "resize"),
        onResizeKeyDown: (event: KeyboardEvent<HTMLElement>) => {
            const current = measure();
            if (mobile || !current || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
            event.preventDefault();
            setBounds(clamp({ ...current, width: current.width + (event.key === "ArrowLeft" ? -20 : event.key === "ArrowRight" ? 20 : 0),
                height: current.height + (event.key === "ArrowUp" ? -20 : event.key === "ArrowDown" ? 20 : 0) }));
        },
        onPointerMove: (event: PointerEvent<HTMLElement>) => {
            const active = drag.current;
            if (!active || active.pointerId !== event.pointerId || mobile) return;
            const dx = event.clientX - active.start.x, dy = event.clientY - active.start.y;
            setBounds(clamp(active.kind === "resize" ? { ...active.origin, width: active.origin.width + dx, height: active.origin.height + dy }
                : { ...active.origin, x: active.origin.x + dx, y: active.origin.y + dy }));
        }, onPointerUp: endDrag, onPointerCancel: endDrag, onLostPointerCapture: endDrag };
}

export default function AdviserResearchAssistant(props: Props) {
    return <ResearchChat key={`${props.submissionId}:${props.assignmentId ?? "review"}`} {...props} />;
}
function ResearchChat({ submissionId, assignmentId, enabled = true, children }: Props) {
    const floatingPanels = useFloatingPanels(), mobile = useSyncExternalStore(subscribe, isMobile, () => false);
    const id = useId(), heading = useRef<HTMLHeadingElement>(null), end = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false), [authorized, setAuthorized] = useState(false);
    const [availability, setAvailability] = useState<Availability>({ available: false });
    const [question, setQuestion] = useState(""), [excerpt, setExcerpt] = useState("");
    const [syntheticConfirmed, setSyntheticConfirmed] = useState(false);
    const [exchanges, setExchanges] = useState<ResearchChatExchange[]>([]);
    const [pending, setPending] = useState(false), [checking, setChecking] = useState(true), [message, setMessage] = useState("");
    const [revision, setRevision] = useState(0);
    const sequence = useRef(0), busy = useRef(false), context = useRef<string | null>(null), account = useRef<number | null>(null);
    const { panel: windowPanel, dragging, resizing, style: windowStyle, onOpen, onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onLostPointerCapture, onResizeStart, onResizeKeyDown } = useFloatingWindow(mobile, open);
    function clear() {
        sequence.current++; setExchanges([]); setQuestion(""); setExcerpt(""); setMessage(""); setSyntheticConfirmed(false);
        // A pending provider call retains the busy guard until it settles.
    }
    useEffect(() => {
        let mounted = true;
        const clearContent = () => { setExchanges([]); setQuestion(""); setExcerpt(""); setSyntheticConfirmed(false); };
        async function verify() {
            if (busy.current) return;
            const current = ++sequence.current; setChecking(true);
            try {
                const scope = { submissionId, ...(assignmentId === undefined ? {} : { assignmentId }) };
                const access = enabled ? await getResearchDemoAvailabilityAction(scope) : null;
                if (!mounted || current !== sequence.current) return;
                if (!access?.success) { clearContent(); context.current = null; account.current = null; setAuthorized(false); setOpen(false); setAvailability({ available: false }); return; }
                const nextContext = JSON.stringify(access.recoveryContext);
                if (context.current && context.current !== nextContext) clearContent();
                context.current = nextContext; account.current = access.recoveryContext.accountId; setAuthorized(true);
                const next = await getResearchChatAvailabilityAction({ submissionId });
                if (!mounted || current !== sequence.current) return;
                if (!next.available || next.accountId !== account.current) { setAvailability({ available: false }); clearContent(); }
                else setAvailability(next);
            } catch { if (mounted) { clearContent(); setAvailability({ available: false }); setAuthorized(false); setOpen(false); } }
            finally { if (mounted) setChecking(false); }
        }
        void verify();
        const visible = () => { if (document.visibilityState === "visible") void verify(); };
        window.addEventListener("focus", visible); document.addEventListener("visibilitychange", visible);
        const timer = window.setInterval(() => { void verify(); }, 30000);
        return () => { mounted = false; window.clearInterval(timer); window.removeEventListener("focus", visible); document.removeEventListener("visibilitychange", visible); };
    }, [submissionId, assignmentId, enabled, revision]);
    useEffect(() => {
        const expiry = exchanges.length ? Math.min(...exchanges.map(turn => turn.expiresAt)) : null;
        if (expiry === null) return;
        const timer = window.setTimeout(() => { clear(); setMessage("Temporary conversation expired. Start a new conversation."); }, Math.max(0, expiry - Date.now()));
        return () => window.clearTimeout(timer);
    }, [exchanges]);
    useEffect(() => { if (open) end.current?.scrollIntoView({ block: "nearest" }); }, [open, exchanges, pending, message]);
    async function send(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy.current || checking || !authorized || !availability.available || !question.trim() || availability.inputMode === "flexible-synthetic" && !syntheticConfirmed) return;
        busy.current = true; const current = ++sequence.current; setPending(true); setMessage("");
        try {
            const result = await runResearchChatAction({ submissionId, question, excerpt, history: exchanges.slice(-4), syntheticContentConfirmed: syntheticConfirmed });
            if (current !== sequence.current) return;
            if (result.success && result.accountId === account.current) {
                setExchanges(previous => [...previous, result.exchange].slice(-4)); setQuestion("");
            } else if (!result.success) {
                setMessage(result.message);
                if (result.mode === "unavailable") { setExchanges([]); setExcerpt(""); setAvailability({ available: false }); }
            }
        } catch { if (current === sequence.current) setMessage("The response could not be confirmed. Refresh availability before trying again. No automatic retry."); }
        finally { busy.current = false; setPending(false); setRevision(value => value + 1); }
    }
    async function copy(answer: string) {
        try { await navigator.clipboard.writeText(answer); setMessage("Response copied."); }
        catch { setMessage("Copy is unavailable. Select and copy the response manually."); }
    }
    const budget = availability.available ? availability.budget : null;
    const flexible = availability.available && availability.inputMode === "flexible-synthetic";
    const disabled = !enabled || !authorized || checking || pending || !availability.available || flexible && !syntheticConfirmed;
    const limited = !budget || budget.remaining === 0 || budget.busy || budget.waitSeconds > 0;
    return <div className={styles.context} data-research-assistant-context="">
        {children}
        <Dialog.Root open={open && authorized && (!floatingPanels || floatingPanels.visible("assistant"))}
            onOpenChange={value => { setOpen(value); if (value) floatingPanels?.open("assistant"); else floatingPanels?.close("assistant"); }} modal={mobile && !floatingPanels}>
            {authorized && <FloatingLauncher panel="assistant"><Dialog.Trigger asChild><button type="button" className={styles.launcher} aria-label="Open AI Research Assistant" title="Open AI Research Assistant"><NavigationIcon name="feedback" /></button></Dialog.Trigger></FloatingLauncher>}
            <Dialog.Portal>
                {mobile && !floatingPanels && <Dialog.Overlay className={styles.overlay} />}
                <Dialog.Content ref={windowPanel} className={styles.panel + (floatingPanels ? " " + floatingPanelClass : "")}
                    data-floating-panel={floatingPanels ? "assistant" : undefined} data-paired={floatingPanels?.paired} data-mobile={mobile}
                    style={floatingPanels ? undefined : windowStyle}
                    onOpenAutoFocus={event => { event.preventDefault(); onOpen(); heading.current?.focus(); }}
                    onCloseAutoFocus={event => { if (floatingPanels?.foreground === "messages") event.preventDefault(); }}
                    onEscapeKeyDown={event => {
                        const modal = document.querySelector<HTMLDialogElement>("dialog:modal");
                        if (!modal) return;
                        event.preventDefault();
                        if (typeof modal.requestClose === "function") modal.requestClose();
                        else if (modal.dispatchEvent(new Event("cancel", { cancelable: true }))) modal.close();
                    }}
                    onInteractOutside={event => { if (floatingPanels || (!mobile && !(event.target instanceof Element && event.target.closest('dialog, [popover], [aria-haspopup="dialog"]')))) event.preventDefault(); }}>
                    <header className={styles.header} data-dragging={dragging}
                        onPointerDown={floatingPanels ? undefined : onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp}
                        onPointerCancel={onPointerCancel} onLostPointerCapture={onLostPointerCapture}>
                        <div><Dialog.Title ref={heading} tabIndex={-1}>AI Research Assistant</Dialog.Title><Dialog.Description>Research guidance / Advisory only</Dialog.Description></div>
                        <div className={styles.headerActions}>
                            <button type="button" className={styles.iconButton} onClick={clear} disabled={pending} aria-label="Clear conversation" title="Clear conversation"><NavigationIcon name="trash" /></button>
                            <Dialog.Close asChild><button type="button" className={styles.iconButton} aria-label="Close AI Research Assistant" title="Close"><NavigationIcon name="close" /></button></Dialog.Close>
                        </div>
                    </header>
                    <div className={styles.scroll}>
                        <details className={styles.info}><summary>Operating policy and privacy</summary>
                            <p>External provider: Groq. This temporary Preview is for fictional, non-personal research content only. Do not paste real manuscripts, student identities, contact details or confidential records. No PDF or database manuscript content is attached automatically. Institutional Live processing remains disabled.</p>
                            <p>No automatic manuscript access, attachments or web search. Up to four exchanges are kept in memory for at most 30 minutes or until activation expires; clear or leave this workspace to discard them. Transcripts are not saved by this application. Provider handling is governed by the approved provider policy.</p>
                            <p>AI may be inaccurate. Verify suggestions and references. AI has no grading, approval, clearance or publication authority.</p>
                        </details>
                        <p className={styles.notice}>{checking ? "Checking access..." : flexible ? "Flexible synthetic demonstration: fictional, non-personal research content only." : availability.available ? "Synthetic Preview conversation enabled for approved inputs." : "Conversation unavailable: an approved activation window, reviewed inputs, account access and provider configuration are required."}</p>
                        <button type="button" disabled={pending || checking} onClick={() => setRevision(value => value + 1)} aria-label="Refresh availability" title="Refresh availability"><NavigationIcon name="refresh" /></button>
                        {budget && <p className={styles.notice}>UTC day: {budget.accountRemaining}/15 account attempts, {budget.globalRemaining}/50 shared. {budget.waitSeconds > 0 ? `Cooldown: ${budget.waitSeconds}s. Refresh when it ends.` : "10-second cooldown per attempt."}{budget.busy ? " A shared request is in progress." : ""}{budget.remaining === 0 ? " Daily quota exhausted." : ""}</p>}
                        {!exchanges.length && <div className={styles.welcome}><h3>What are you working on?</h3><p>Ask about methods, academic writing, grammar, summaries or research critique.</p><div className={styles.starters}>{prompts.map(prompt => <button type="button" key={prompt} disabled={pending} onClick={() => setQuestion(prompt)}>{prompt}</button>)}</div></div>}
                        <div className={styles.conversation} aria-label="Conversation">
                            {exchanges.map((turn, index) => <article className={styles.exchange} key={index}>
                                <div className={styles.user}><h3>You</h3><p className={styles.excerpt}>{turn.question}</p>{turn.excerpt && <details><summary>Supplied excerpt</summary><p className={styles.excerpt}>{turn.excerpt}</p></details>}</div>
                                <div className={styles.answer}><h3>AI Research Assistant</h3><p className={styles.excerpt}>{turn.answer}</p><button type="button" onClick={() => void copy(turn.answer)} aria-label={`Copy response ${index + 1}`} title="Copy response"><NavigationIcon name="copy" /></button></div>
                            </article>)}
                        </div>
                        <div className={styles.status} role="status" aria-live="polite" aria-busy={pending}>{pending ? "Preparing research guidance..." : message}</div><div ref={end} />
                    </div>
                    <form className={styles.composer} onSubmit={send} autoComplete="off" aria-busy={pending}>
                        {flexible && <label><input type="checkbox" checked={syntheticConfirmed} disabled={pending} onChange={event => setSyntheticConfirmed(event.target.checked)} /> I am using fictional, non-personal research content only.</label>}
                        <details><summary>Paste a research excerpt (optional)</summary><label htmlFor={`${id}-excerpt`}>Research excerpt / 6,000 characters maximum</label><textarea id={`${id}-excerpt`} rows={3} maxLength={6000} value={excerpt} disabled={pending} onChange={event => setExcerpt(event.target.value)} /></details>
                        <label htmlFor={`${id}-question`}>Research question <span>1,000 characters maximum</span></label>
                        <div className={styles.composerInput}><textarea id={`${id}-question`} rows={2} maxLength={1000} value={question} disabled={pending} placeholder="Ask a research question..." onChange={event => setQuestion(event.target.value)} />
                            <button type="submit" disabled={disabled || limited || !question.trim()} aria-label="Send message" title="Send"><NavigationIcon name="send" size={18} /></button></div>
                    </form>
                    {!mobile && !floatingPanels && <button type="button" className={styles.resizeHandle} aria-label="Resize AI chat window" title="Drag or use arrow keys to resize" data-resizing={resizing}
                        onPointerDown={onResizeStart} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerCancel}
                        onLostPointerCapture={onLostPointerCapture} onKeyDown={onResizeKeyDown}><NavigationIcon name="expand" /></button>}
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    </div>;
}
