export type CalendarEntry = {
    id: string; source: "official";
    title: string; date: string; groupId: number; groupName: string;
};
export type OfficialCalendarEvent = CalendarEntry & {
    source: "official"; originalDate: string; completed: boolean; overdue: boolean;
    paperId: number; milestoneId: number; paperTitle: string;
};
export type CalendarEvent = OfficialCalendarEvent;
export function orderCalendarEvents(events: CalendarEvent[]) {
    return [...events].sort((a, b) => a.date.localeCompare(b.date) || a.paperId - b.paperId || a.milestoneId - b.milestoneId);
}
export type CalendarData = {
    today: string; events: CalendarEvent[]; upcoming: CalendarEvent[]; upcomingHasMore: boolean;
    overdueCount: number; groups: { id: number; name: string }[];
};
export type CalendarResult = { success: true; data: CalendarData } | { success: false; message: string };
export type CalendarInput = { year?: number; month?: number; groupId?: number; view?: "month" | "widget" };

/** Date-only arithmetic uses UTC as a neutral calendar, never the browser's zone. */
export function addCalendarDays(date: string, days: number) {
    const value = new Date(`${date}T00:00:00Z`);
    value.setUTCDate(value.getUTCDate() + days);
    return value.toISOString().slice(0, 10);
}
export function calendarMonth(year: number, month: number) {
    const start = `${year}-${String(month).padStart(2, "0")}-01`;
    const count = new Date(Date.UTC(year, month, 0)).getUTCDate();
    return { start, end: addCalendarDays(start, count - 1), count, offset: new Date(`${start}T00:00:00Z`).getUTCDay() };
}
export function calendarDateLabel(date: string, options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" }) {
    return new Intl.DateTimeFormat("en-PH", { ...options, timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}
export function calendarTrackerHref(event: OfficialCalendarEvent, adviser: boolean) {
    return `/dashboard/${adviser ? "adviser" : "student"}/tracker?paper=${event.paperId}${adviser ? `&milestone=${event.milestoneId}` : ""}`;
}
