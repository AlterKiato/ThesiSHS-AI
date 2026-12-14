import "server-only";
import { reservePilotAttempt, releasePilotAttempt } from "@/lib/repositories/ai-pilot-quota.repository";
import { pilotWindowSchema, syntheticConversationWindowSchema, type PilotWindow } from "@/lib/validations/ai-pilot";
import { getAIPilotLimits, type AIPilotPolicy } from "./ai-pilot-policy";
export { AI_PILOT_LIMITS } from "./ai-pilot-policy";
// Internal service supplies the independently authorized account, never client identity/counters.
// Missing migration, lock contention or DB errors deny permission; no memory fallback.
export async function reserveAIPilotAttempt(accountId: number, window?: PilotWindow, policy: AIPilotPolicy = "pilot"): Promise<(() => Promise<void>) | null> {
    if (!Number.isSafeInteger(accountId) || accountId <= 0) return null;
    try {
        getAIPilotLimits(policy); // Unknown policies fail closed even at runtime.
        if (policy === "synthetic-conversation" ? !syntheticConversationWindowSchema.safeParse(window).success
            : window !== undefined && !pilotWindowSchema.safeParse(window).success) return null;
        const id = await reservePilotAttempt(accountId, window, policy);
        if (!id) return null;
        return async () => {
            try { await releasePilotAttempt(id); }
            catch { /* Leave the global slot blocked; recover only after confirming the worker stopped. */ }
        };
    } catch { return null; }
}
