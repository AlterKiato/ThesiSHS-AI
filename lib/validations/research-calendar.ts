import { z } from "zod";
export const calendarQuerySchema = z.object({
    year: z.number().int().min(1900).max(9998).optional(),
    month: z.number().int().min(1).max(12).optional(),
    groupId: z.number().int().positive().max(2147483647).optional(),
    view: z.enum(["month", "widget"]).default("month"),
}).strict().refine(value => (value.year === undefined) === (value.month === undefined), "Provide both year and month.");
