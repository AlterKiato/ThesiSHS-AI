"use client";
import { useEffect, useId, useRef, useState } from "react";
import type { DirectorySort } from "@/lib/directory-sort";
import NavigationIcon from "./navigation-icon";
import styles from "./directory-sort-header.module.css";

/** Direct Tracker toggle for simple columns; existing native Popover pattern for combined columns. */
export default function DirectorySortHeader<Field extends string>({ label, choices, sort, onSort, numeric = false }: {
    label: string; choices: readonly { field: Field; label: string }[];
    sort: DirectorySort<Field> | null; onSort: (field: Field, direction?: "asc" | "desc") => void; numeric?: boolean;
}) {
    const [choice, setChoice] = useState(choices[0].field);
    const [open, setOpen] = useState(false);
    const trigger = useRef<HTMLButtonElement>(null), menu = useRef<HTMLDivElement>(null);
    const options = useRef<(HTMLButtonElement | null)[]>([]);
    const initialFocus = useRef(0);
    const id = useId();
    const combined = choices.length > 1;
    const active = sort && choices.some(item => item.field === sort.field) ? sort : null;
    const field = active?.field ?? choice;
    const criterion = choices.find(item => item.field === field)!.label;
    const order = active?.direction === "asc" ? "descending" : "ascending";

    useEffect(() => {
        const note = menu.current;
        if (!note) return;
        let frame = 0;
        function position() {
            if (!note!.matches(":popover-open") || !trigger.current) return;
            const anchor = trigger.current.getBoundingClientRect(), size = note!.getBoundingClientRect();
            const viewport = window.visualViewport;
            const left = viewport?.offsetLeft ?? 0, top = viewport?.offsetTop ?? 0;
            const width = viewport?.width ?? innerWidth, height = viewport?.height ?? innerHeight;
            const edge = 8, gap = 4;
            const below = anchor.bottom + gap, above = anchor.top - size.height - gap;
            const preferred = below + size.height <= top + height - edge ? below : above;
            note!.style.left = `${Math.max(left + edge, Math.min(anchor.right - size.width, left + width - size.width - edge))}px`;
            note!.style.top = `${Math.max(top + edge, Math.min(preferred, top + height - size.height - edge))}px`;
        }
        function schedule() { cancelAnimationFrame(frame); frame = requestAnimationFrame(position); }
        function toggle() {
            const shown = note!.matches(":popover-open");
            setOpen(shown);
            if (shown) { position(); options.current[initialFocus.current]?.focus(); schedule(); }
        }
        function outsideFocus(event: FocusEvent) {
            if (event.target instanceof Node && !note!.contains(event.target) && event.target !== trigger.current && note!.matches(":popover-open")) note!.hidePopover();
        }
        note.addEventListener("toggle", toggle);
        document.addEventListener("focusin", outsideFocus);
        window.addEventListener("scroll", schedule, true);
        window.addEventListener("resize", schedule);
        window.visualViewport?.addEventListener("resize", schedule);
        window.visualViewport?.addEventListener("scroll", schedule);
        const observer = new ResizeObserver(schedule); observer.observe(note);
        if (trigger.current) observer.observe(trigger.current);
        return () => {
            cancelAnimationFrame(frame); observer.disconnect(); note.removeEventListener("toggle", toggle);
            document.removeEventListener("focusin", outsideFocus);
            window.removeEventListener("scroll", schedule, true); window.removeEventListener("resize", schedule);
            window.visualViewport?.removeEventListener("resize", schedule); window.visualViewport?.removeEventListener("scroll", schedule);
        };
    }, [combined]);
    function close() { menu.current?.hidePopover(); trigger.current?.focus(); }
    function apply(nextField: Field, direction: "asc" | "desc") {
        setChoice(nextField); onSort(nextField, direction); close();
    }
    return <th scope="col" className={styles.cell} aria-sort={active ? active.direction === "asc" ? "ascending" : "descending" : "none"}>
        <div className={styles.heading}><span>{label}</span><button ref={trigger} type="button" className={styles.button}
            aria-label={combined ? `Sort ${label}` : `Sort by ${criterion}, ${order}`} title={combined ? `Sort ${label}` : `Sort ${order}`}
            aria-haspopup={combined ? "menu" : undefined} aria-expanded={combined ? open : undefined}
            aria-controls={combined ? id : undefined} popoverTarget={combined ? id : undefined}
            onClick={() => { if (combined) initialFocus.current = choices.findIndex(item => item.field === field); else onSort(field); }}
            onKeyDown={event => {
                if (combined && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
                    event.preventDefault(); initialFocus.current = event.key === "ArrowDown" ? 0 : choices.length + 1;
                    menu.current?.showPopover();
                }
            }}>
            <span className={styles.indicators} aria-hidden="true">{active
                ? <span className={active.direction === "asc" ? styles.up : styles.down}><NavigationIcon name="arrow-right" size={16} /></span>
                : <><span className={styles.up}><NavigationIcon name="arrow-right" size={10} /></span><span className={styles.down}><NavigationIcon name="arrow-right" size={10} /></span></>}
            </span>
        </button></div>
        {combined && <div ref={menu} id={id} popover="auto" role="menu" aria-label={`Sort ${label}`} className={styles.menu}
            onKeyDown={event => {
                const index = options.current.indexOf(document.activeElement as HTMLButtonElement), count = choices.length + 2;
                let next: number | undefined;
                if (event.key === "ArrowDown") next = (index + 1) % count;
                if (event.key === "ArrowUp") next = (index + count - 1) % count;
                if (event.key === "Home") next = 0;
                if (event.key === "End") next = count - 1;
                if (next !== undefined) { event.preventDefault(); options.current[next]?.focus(); }
                if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(); }
                if (event.key === "Tab") close();
            }}>
            <div role="group" aria-label="Sort by"><p className={styles.label}>Sort by</p>
                {choices.map((item, index) => <button key={item.field} ref={node => { options.current[index] = node; }} type="button" role="menuitemradio" tabIndex={-1}
                    aria-checked={active?.field === item.field} className={styles.option} onClick={() => apply(item.field, active?.field === item.field ? active.direction : "asc")}>
                    <span>{item.label}</span><Check selected={active?.field === item.field} />
                </button>)}
            </div>
            <div role="group" aria-label="Direction" className={styles.direction}><p className={styles.label}>Direction</p>
                {(["asc", "desc"] as const).map((direction, index) => <button key={direction} ref={node => { options.current[choices.length + index] = node; }} type="button" role="menuitemradio" tabIndex={-1}
                    aria-checked={active?.direction === direction} className={styles.option} onClick={() => apply(field, direction)}>
                    <span>{numeric ? direction === "asc" ? "Lowest to highest" : "Highest to lowest" : direction === "asc" ? "A to Z" : "Z to A"}</span><Check selected={active?.direction === direction} />
                </button>)}
            </div>
        </div>}
    </th>;
}

function Check({ selected }: { selected: boolean }) {
    return <svg className={styles.check} style={{ visibility: selected ? "visible" : "hidden" }} viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false"><path d="m5 12 4 4L19 6" /></svg>;
}
