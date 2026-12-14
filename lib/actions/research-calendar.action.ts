"use server";
import { readResearchCalendar } from "@/lib/services/research-calendar.service";
export async function readResearchCalendarAction(input: unknown) { return readResearchCalendar(input); }
