import "server-only";
import { getCurrentAccount } from "@/lib/auth/current-account";
import { db } from "@/lib/db";
import { createResearchCalendarRepository } from "@/lib/repositories/research-calendar.repository";
import { calendarQuerySchema } from "@/lib/validations/research-calendar";
import { manilaToday } from "@/lib/research-progress";
import { addCalendarDays, calendarMonth, type CalendarResult } from "@/lib/research-calendar";

export function createResearchCalendarService(repository: Pick<ReturnType<typeof createResearchCalendarRepository>, "read">, account = getCurrentAccount, today = manilaToday) {
    return { async read(input: unknown): Promise<CalendarResult> {
        try {
            const actor = await account(), parsed = calendarQuerySchema.safeParse(input);
            if (!actor || !parsed.success || ![2, 3].includes(actor.roleId)) return { success: false, message: "Research Calendar is unavailable for this account or filter." };
            const date = today(), query = parsed.data;
            const month = calendarMonth(query.year ?? Number(date.slice(0, 4)), query.month ?? Number(date.slice(5, 7)));
            const widget = query.view === "widget";
            const data = await repository.read(actor.userId, actor.roleId, { ...month, today: date, groupId: query.groupId, widget,
                upcomingEnd: addCalendarDays(date, widget ? 6 : 89), limit: widget ? 5 : 10 });
            return data ? { success: true, data } : { success: false, message: "Research Calendar is unavailable for this account or filter." };
        } catch { return { success: false, message: "Research Calendar could not be loaded. Refresh or contact your administrator to check calendar availability." }; }
    } };
}
export const readResearchCalendar = createResearchCalendarService(createResearchCalendarRepository(db)).read;
