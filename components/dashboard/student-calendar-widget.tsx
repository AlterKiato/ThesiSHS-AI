import Link from "next/link";
import NavigationIcon from "./navigation-icon";
import { calendarDateLabel, calendarTrackerHref, type CalendarResult } from "@/lib/research-calendar";
import styles from "./research-calendar.module.css";

export default function StudentCalendarWidget({ result }: { result: CalendarResult }) {
    const upcoming = result.success ? result.data.upcoming : [];
    return <section className={`dashboard-panel ${styles.widget}`} aria-labelledby="calendar-widget-heading">
        <h2 id="calendar-widget-heading" className="dashboard-label"><NavigationIcon name="calendar" size={18} />Upcoming Research Deadlines</h2>
        {result.success ? <>{upcoming.length ? <ul className={styles.preview}>{upcoming.slice(0, 2).map(event => {
            const needsContext = upcoming.some(other => other.paperId !== event.paperId && other.title === event.title && other.date === event.date);
            return <li key={event.id}><div><Link href={calendarTrackerHref(event, false)}>{event.title}</Link>
                {needsContext && <small>{event.paperTitle}</small>}</div>
                <time dateTime={event.date} title={calendarDateLabel(event.date)}>{calendarDateLabel(event.date, { month: "short", day: "numeric" })}</time></li>;
        })}</ul> : <p className="form-help">No deadlines in the next seven days.</p>}
            {result.data.overdueCount > 0 && <p className={styles.overdue}>{result.data.overdueCount} unfinished past deadline</p>}</>
            : <p role="status">Deadlines could not be loaded. Open Research Calendar to check availability.</p>}
        <Link href="/dashboard/student/calendar">View Calendar <NavigationIcon name="arrow-right" size={16} /></Link>
    </section>;
}
