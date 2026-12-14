"use server";
import { analyzeResearchDemo, getResearchDemoAvailability } from "@/lib/services/adviser-research-assistant.service";
import { getResearchChatAvailability, runResearchChat } from "@/lib/services/developer-ai-evaluation.service";

export async function getResearchChatAvailabilityAction(input: unknown) { return getResearchChatAvailability(input); }
export async function runResearchChatAction(input: unknown) { return runResearchChat(input); }

export async function getResearchDemoAvailabilityAction(input: unknown) { return getResearchDemoAvailability(input); }
export async function analyzeResearchDemoAction(input: unknown) { return analyzeResearchDemo(input); }
