"use client";
import { startTransition, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import NavigationIcon from "./navigation-icon";
import { readResearchCalendarAction } from "@/lib/actions/research-calendar.action";
import { addCalendarDays, calendarDateLabel, calendarMonth, calendarTrackerHref, type CalendarEvent, type CalendarResult } from "@/lib/research-calendar";
import styles from "./research-calendar.module.css";

export function CalendarEventList({ events, adviser }: { events: CalendarEvent[]; adviser: boolean }) {
    return <ul className={styles.events}>{events.map(event => <li key={event.id}>
        <div className={styles.eventHeading}><time dateTime={event.date}>{calendarDateLabel(event.date, { month: "short", day: "numeric" })}</time>
            <span className={styles[event.completed ? "completed" : event.overdue ? "overdue" : "pending"]}>{event.completed ? "Completed" : "Pending"}{event.overdue ? " - Past deadline" : ""}</span></div>
        <Link className={styles.eventTitle} href={calendarTrackerHref(event, adviser)}>{event.title}</Link>
        <p>{event.paperTitle}{adviser ? ` - ${event.groupName}` : ""}</p>
        {event.originalDate !== event.date && <p className={styles.extension}>Extended from {calendarDateLabel(event.originalDate)}</p>}
    </li>)}</ul>;
}

export default function ResearchCalendar({ initial, today, adviser = false }: { initial: CalendarResult; today: string; adviser?: boolean }) {
    const [result, setResult] = useState(initial);
    const [month, setMonth] = useState(today.slice(0, 7));
    const [selected, setSelected] = useState(today);
    const [group, setGroup] = useState("");
    const [pending, setPending] = useState(false);
    const serial = useRef(0), grid = useRef<HTMLDivElement>(null);
    const currentToday = result.success ? result.data.today : today;
    const data = result.success ? result.data : null;
    const groups = data?.groups ?? [];
    const year = Number(month.slice(0, 4)), monthNumber = Number(month.slice(5, 7));
    const range = calendarMonth(year, monthNumber);
    const events = pending ? [] : data?.events ?? [];
    const onDay = events.filter(event => event.date === selected);
    function load(targetMonth: string, targetGroup = group, goToday = false) {
        const request = ++serial.current;
        setPending(true);
        startTransition(() => fetchMonth(targetMonth, targetGroup, request, goToday));
    }
    async function fetchMonth(targetMonth: string, targetGroup: string, request: number, goToday: boolean) {
        try {
            const value = await readResearchCalendarAction({ ...(goToday ? {} : { year: Number(targetMonth.slice(0, 4)), month: Number(targetMonth.slice(5, 7)) }),
                ...(targetGroup ? { groupId: Number(targetGroup) } : {}) });
            if (request === serial.current) { setResult(value); if (!value.success) setGroup(""); else if (goToday) { setMonth(value.data.today.slice(0, 7)); setSelected(value.data.today); } }
        } catch { if (request === serial.current) setResult({ success: false, message: "Research Calendar could not be loaded. Reload to try again." }); }
        finally { if (request === serial.current) setPending(false); }
    }
    function changeMonth(direction: number) {
        const next = addCalendarDays(direction < 0 ? range.start : range.end, direction < 0 ? -1 : 1).slice(0, 7);
        setMonth(next); setSelected(`${next}-01`); void load(next);
    }
    function keyDate(event: KeyboardEvent<HTMLButtonElement>, date: string) {
        const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
        let next: string;
        if (delta !== undefined) next = addCalendarDays(date, delta);
        else if (event.key === "Home") next = range.start;
        else if (event.key === "End") next = range.end;
        else return;
        event.preventDefault();
        if (next.slice(0, 7) === month) { setSelected(next); grid.current?.querySelector<HTMLButtonElement>(`button[data-date="${next}"]`)?.focus(); }
    }
    return <div className={styles.root}>
        <div className={styles.toolbar}>
            {adviser && <label className={styles.filter}>Research group<select value={group} onChange={event => { setGroup(event.target.value); void load(month, event.target.value); }}>
                <option value="">All authorized research groups</option>{groups.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select></label>}
            <div className={styles.toolbarContext}><p className="form-help">Official Research Tracker deadlines &middot; Asia/Manila</p>
                <div className={styles.status}>
                    {pending && <p role="status">Loading calendar...</p>}
                    {!pending && !result.success && <p role="alert">{result.message}</p>}
                </div>
            </div>
            <button type="button" className={styles.refresh} aria-label="Refresh calendar" title="Refresh calendar" aria-busy={pending} disabled={pending} onClick={() => void load(month)}><NavigationIcon name="refresh" size={18} /></button>
        </div>
        <div className={styles.layout} aria-busy={pending}>
            <section className={styles.calendar} aria-labelledby="calendar-month">
                <div className={styles.monthHeader}><h2 id="calendar-month" aria-live="polite">{calendarDateLabel(range.start, { month: "long", year: "numeric" })}</h2>
                    <div className={styles.monthActions}><button type="button" aria-label="Previous month" disabled={month === "1900-01"} onClick={() => changeMonth(-1)}><NavigationIcon name="chevron-left" /></button>
                        <button type="button" onClick={() => load(currentToday.slice(0, 7), group, true)}>Today</button>
                        <button type="button" aria-label="Next month" disabled={month === "9998-12"} onClick={() => changeMonth(1)}><NavigationIcon name="chevron-right" /></button></div></div>
                <div className={styles.weekdays} aria-hidden="true">{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => <span key={day}>{day}</span>)}</div>
                <div ref={grid} className={styles.grid} role="group" aria-label="Choose a date. Arrow keys move within the month; Home and End select its first and last dates.">
                    {Array.from({ length: range.offset }, (_, i) => <span key={`blank-${i}`} aria-hidden="true" />)}
                    {Array.from({ length: range.count }, (_, i) => {
                        const date = addCalendarDays(range.start, i), dayEvents = events.filter(event => event.date === date);
                        const kinds = [...new Set(dayEvents.map(event => event.completed ? "completed" : event.overdue ? "overdue" : "pending"))];
                        return <button key={date} type="button" data-date={date} data-selected={date === selected || undefined} aria-pressed={date === selected}
                            aria-current={date === currentToday ? "date" : undefined} aria-label={`${calendarDateLabel(date, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}${date === currentToday ? ", today" : ""}, ${pending ? "loading events" : `${dayEvents.length} events`}`}
                            onClick={() => setSelected(date)} onKeyDown={event => keyDate(event, date)}>
                            <span className={styles.dayNumber}>{i + 1}</span><span className={styles.indicators} aria-hidden="true">{kinds.map(kind => <span key={kind} className={styles[kind]} />)}</span>
                        </button>;
                    })}
                </div>
                <p className={styles.legend}><span className={styles.pending}>Pending</span><span className={styles.overdue}>Past deadline</span><span className={styles.completed}>Completed</span></p>
                <p className="form-help">Completion and deadline lateness are separate. Open a deadline to view its Research Tracker.</p>
            </section>
            <div className={styles.agendaFrame}><aside className={styles.agenda} aria-label="Research calendar agenda">
                <section className={styles.agendaSection} aria-labelledby="selected-calendar-day"><h2 id="selected-calendar-day">{calendarDateLabel(selected, { weekday: "short", month: "long", day: "numeric" })}</h2>
                    <div className={styles.agendaScroll} tabIndex={0} role="region" aria-label="Selected-day events">
                        {!pending && data && (onDay.length ? <CalendarEventList events={onDay} adviser={adviser} /> : <p className="form-help">No official deadlines on this date.</p>)}
                    </div></section>
                <section className={styles.agendaSection} aria-labelledby="upcoming-calendar"><h2 id="upcoming-calendar">Upcoming deadlines</h2><p className="form-help">Upcoming deadlines &middot; next 90 days</p>
                    <div className={styles.agendaScroll} tabIndex={0} role="region" aria-label="Upcoming deadline list">
                        {!pending && data && (data.upcoming.length ? <CalendarEventList events={data.upcoming} adviser={adviser} /> : <p className="form-help">No upcoming deadlines.</p>)}
                    </div></section>
                <footer className={styles.agendaFooter}>
                    {!pending && data && <>{data.upcomingHasMore && <p className="form-help">Showing the next 10 deadlines. Browse the calendar for later dates.</p>}
                        {data.overdueCount > 0 && <p className={styles.overdue}>{data.overdueCount} unfinished {data.overdueCount === 1 ? "requirement is" : "requirements are"} past deadline. Browse earlier dates or open Research Tracker.</p>}</>}
                </footer>
            </aside></div>
        </div>
        {!pending && data && !data.groups.length && <p className="research-notice">No active authorized research group. Deadlines will appear when an active group and project requirements are available.</p>}
    </div>;
}
