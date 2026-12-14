import "server-only";
import { and, asc, count, eq, gte, isNull, lte, not, sql } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "@/db/schema";
import { adviserGroupPredicate, currentResearchAdviserPredicate } from "./research-adviser.repository";
import { currentMainAdviserPredicate } from "./research-supervision.repository";
import { milestoneCompletionSql } from "./research-progress-predicate";
import { orderCalendarEvents, type CalendarData, type OfficialCalendarEvent } from "@/lib/research-calendar";

const { users, groupMembers, researchGroups: g, researchPapers: p, researchMilestones: m } = schema;
export type CalendarRead = { start: string; end: string; today: string; upcomingEnd: string; limit: number; groupId?: number; widget: boolean };
export function createResearchCalendarRepository(database: PostgresJsDatabase<typeof schema>) {
    return { async read(actorId: number, roleId: number, query: CalendarRead): Promise<CalendarData | null> {
        return database.transaction(async tx => {
            const [actor] = await tx.select({ id: users.id }).from(users).where(and(eq(users.id, actorId), eq(users.roleId, roleId), eq(users.isActive, true),
                roleId === 2 ? sql`(${currentMainAdviserPredicate(actorId)} or ${currentResearchAdviserPredicate(actorId)})` : roleId === 3 ? sql`true` : sql`false`));
            if (!actor || query.widget && roleId !== 3) return null;
            const authority = roleId === 2 ? adviserGroupPredicate(actorId, sql`research_groups.id`) : sql`exists (
                select 1 from ${groupMembers} where ${groupMembers.groupId} = ${g.id} and ${groupMembers.userId} = ${actorId})`;
            const groups = await tx.select({ id: g.id, name: g.groupName }).from(g)
                .where(and(eq(g.status, "active"), authority)).orderBy(asc(g.groupName), asc(g.id));
            if (query.groupId !== undefined && !groups.some(group => group.id === query.groupId)) return null;
            const scope = and(eq(g.status, "active"), isNull(p.archivedAt), authority, query.groupId === undefined ? undefined : eq(g.id, query.groupId));
            const date = sql<string>`coalesce(${m.effectiveDueDate}, ${m.dueDate})`;
            const completed = milestoneCompletionSql();
            const fields = { milestoneId: m.id, paperId: p.id, title: m.title, date: sql<string>`${date}::text`,
                originalDate: sql<string>`coalesce(${m.baselineDueDate}, ${m.dueDate})::text`, completed,
                overdue: sql<boolean>`${date} < ${query.today}::date`, paperTitle: p.title, groupId: g.id, groupName: g.groupName };
            const range = (start: string, end: string, unfinished = false) => tx.select(fields).from(m).innerJoin(p, eq(p.id, m.paperId)).innerJoin(g, eq(g.id, p.groupId))
                .where(and(scope, gte(date, start), lte(date, end), unfinished ? not(completed) : undefined)).orderBy(asc(date), asc(p.id), asc(m.id));
            // Fail explicitly on exceptional density instead of presenting a silently incomplete month.
            const visible = query.widget ? [] : await range(query.start, query.end).limit(2001);
            if (visible.length > 2000) throw new Error("Calendar range is too dense.");
            const upcoming = await range(query.today, query.upcomingEnd, true).limit(query.limit + 1);
            const [overdue] = await tx.select({ total: count() }).from(m).innerJoin(p, eq(p.id, m.paperId)).innerJoin(g, eq(g.id, p.groupId))
                .where(and(scope, not(completed), sql`${date} < ${query.today}::date`));
            const event = (row: typeof visible[number]): OfficialCalendarEvent => ({ ...row, source: "official", id: `milestone:${row.paperId}:${row.milestoneId}` });
            const events = orderCalendarEvents(visible.map(event));
            const next = orderCalendarEvents(upcoming.map(event));
            return { today: query.today, events, upcoming: next.slice(0, query.limit),
                upcomingHasMore: next.length > query.limit, overdueCount: Number(overdue?.total ?? 0), groups };
        }, { isolationLevel: "repeatable read", accessMode: "read only" });
    } };
}
