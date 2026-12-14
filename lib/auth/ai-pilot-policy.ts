import "server-only";

export const AI_PILOT_LIMITS = Object.freeze({ perUserPerUTCDay: 3, globalPerUTCDay: 10, cooldownMs: 120000, concurrency: 1 });
export const AI_CHAT_DEMO_LIMITS = Object.freeze({ perUserPerUTCDay: 15, globalPerUTCDay: 50, cooldownMs: 10000, concurrency: 1 });
export type AIPilotPolicy = "pilot" | "synthetic-conversation";

// Internal fixed selector, never caller-supplied numeric limits or a browser field.
export function getAIPilotLimits(policy: AIPilotPolicy) {
    if (policy === "pilot") return AI_PILOT_LIMITS;
    if (policy === "synthetic-conversation") return AI_CHAT_DEMO_LIMITS;
    throw new Error("Unknown AI usage policy");
}
