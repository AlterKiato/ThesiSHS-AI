import "server-only";
import { researchChatScopeSchema, researchChatRequestSchema } from "@/lib/validations/research-chat";
import { chatUnavailable, createResearchChatTransport, prepareResearchChatBody, researchChatInputDigest, researchChatReceipt, verifyResearchChatExchange } from "@/lib/ai/research-chat";
import { headers } from "next/headers";
import { FLEXIBLE_SYNTHETIC_SUBMISSION_IDS, permitsNonPersonalSyntheticText } from "@/lib/ai/synthetic-input";
import { createSyntheticAdminAnalysisTransport } from "@/lib/ai/synthetic-admin-analysis";
import { getDeveloperEvaluationConfiguration } from "@/lib/ai/developer-evaluation-config";
import { getCurrentAccount } from "@/lib/auth/current-account";
import { getCurrentMainAdviser } from "@/lib/auth/main-adviser";
import { getCurrentReviewAdviser } from "@/lib/auth/research-adviser";
import { canAccessResearchDemoSubmission } from "@/lib/repositories/adviser-submission.repository";
import { reserveAIPilotAttempt } from "@/lib/auth/ai-pilot-limits";
import { getPilotDailyUsage } from "@/lib/repositories/ai-pilot-quota.repository";
import { createGroqResearchPilotTransport } from "@/lib/ai/groq-research-pilot";
import { configurationSchema, createGroqRESTTransport } from "@/lib/ai/groq-rest";
import { getSyntheticPilotPayload } from "@/lib/ai/pilot-fixtures";
import { bandSchema } from "@/lib/validations/ai-foundation";
import { developerEvaluationRequestSchema, type DeveloperEvaluationRequest } from "@/lib/validations/developer-ai-evaluation";

const unavailable: { mode: "unavailable"; message: string } = {
    mode: "unavailable", message: "AI evaluation unavailable or request limit reached. No generated answer is shown. No automatic retry; Demo/static guidance remains separate.",
};
type Configuration = NonNullable<ReturnType<typeof getDeveloperEvaluationConfiguration>>;

async function authorize(request: DeveloperEvaluationRequest, config: Configuration) {
    // Next also enforces same-origin Server Actions. Missing Origin is explicitly denied here.
    const incoming = await headers();
    if (incoming.get("origin") !== config.origin ||
        (incoming.get("sec-fetch-site") && incoming.get("sec-fetch-site") !== "same-origin")) return null;
    const actor = await getCurrentAccount();
    const expectedRole = request.feature === "admin" ? 1 : 2;
    if (!actor || actor.roleId !== expectedRole || !config.allowedUserIds.includes(actor.userId)) return null;
    let main = false;
    if (request.feature === "adviser") {
        // Operator-reviewed exact synthetic versions only. This does not grant
        // access: current MRA/RA and current group scope are still mandatory.
        if (!config.approval.syntheticSubmissionIds.includes(request.submissionId)) return null;
        if (config.approval.conversation?.scope === "operator-reviewed-synthetic-flexible-v1" &&
            !FLEXIBLE_SYNTHETIC_SUBMISSION_IDS.includes(request.submissionId)) return null;
        main = !!await getCurrentMainAdviser(actor.userId);
        const allowed = !!await getCurrentReviewAdviser(actor.userId) && request.assignmentId === undefined &&
            await canAccessResearchDemoSubmission(request.submissionId, actor.userId);
        if (!allowed) return null;
    }
    return { userId: actor.userId, roleId: actor.roleId, main };
}

export async function getDeveloperEvaluationAvailability(input: unknown) {
    try {
        const config = getDeveloperEvaluationConfiguration(), parsed = developerEvaluationRequestSchema.safeParse(input);
        if (!config || !parsed.success) return { available: false } as const;
        const actor = await authorize(parsed.data, config);
        if (!actor) return { available: false } as const;
        let budget: Awaited<ReturnType<typeof getPilotDailyUsage>> | null = null;
        let message: string | null = null;
        if (!configurationSchema.safeParse({ token: process.env.GROQ_API_KEY }).success)
            message = "Groq configuration is unavailable. Generate is disabled.";
        else {
            try { budget = await getPilotDailyUsage(actor.userId); }
            catch { message = "Request budget is unavailable. Generate is disabled."; }
        }
        if (JSON.stringify(config) !== JSON.stringify(getDeveloperEvaluationConfiguration()) ||
            JSON.stringify(actor) !== JSON.stringify(await authorize(parsed.data, config))) return { available: false } as const;
        const syntheticBands = parsed.data.feature === "admin" ? getSyntheticPilotPayload("admin-overview-v1")?.metrics : undefined;
        return { available: true, budget, message, syntheticBands } as const;
    } catch { return { available: false } as const; }
}

export async function runDeveloperEvaluation(input: unknown) {
    let release: (() => Promise<void>) | null = null;
    try {
        const config = getDeveloperEvaluationConfiguration(), parsed = developerEvaluationRequestSchema.safeParse(input);
        if (!config || !parsed.success) return unavailable;
        const request = parsed.data, actor = await authorize(request, config);
        if (!actor) return unavailable;
        const unchanged = async () => JSON.stringify(config) === JSON.stringify(getDeveloperEvaluationConfiguration()) &&
            JSON.stringify(actor) === JSON.stringify(await authorize(request, config)) &&
            JSON.stringify(config) === JSON.stringify(getDeveloperEvaluationConfiguration());
        const key = configurationSchema.safeParse({ token: process.env.GROQ_API_KEY });
        if (!key.success) return unavailable;
        // Existing PostgreSQL reservation owns the global slot through response delivery.
        release = await reserveAIPilotAttempt(actor.userId);
        if (!release || !await unchanged()) return unavailable;
        if (request.feature === "admin" && config.approval.conversation?.scope === "operator-reviewed-synthetic-flexible-v1") {
            const result = await createSyntheticAdminAnalysisTransport(fetch)(getSyntheticPilotPayload("admin-overview-v1"), key.data);
            if (!await unchanged() || result.mode !== "generated") return unavailable;
            return { mode: "generated", feature: "admin", analysis: result.analysis } as const;
        }
        const result = request.feature === "adviser"
            ? await createGroqResearchPilotTransport(fetch)({ submissionId: request.submissionId,
                fixtureId: "bundled-fictional-v1", task: "writing", questionId: request.questionId }, key.data)
            : await createGroqRESTTransport(fetch)(getSyntheticPilotPayload("admin-overview-v1"), key.data);
        if (!await unchanged() || result.mode !== "generated" || JSON.stringify(result).includes(key.data.token)) return unavailable;
        if ("answer" in result) return { mode: "generated", feature: "adviser", answer: result.answer } as const;
        const explanations = result.output.explanations.map(item => ({ ...item,
            band: bandSchema.parse("band" in item ? item.band : undefined) }));
        return { mode: "generated", feature: "admin", output: { ...result.output, explanations } } as const;
    } catch { return unavailable; }
    finally { try { await release?.(); } catch { /* Leave failed release blocked. Never log payloads/errors. */ } }
}
export type DeveloperEvaluationResult = Awaited<ReturnType<typeof runDeveloperEvaluation>>;

// Conversational extension of the existing synthetic Preview gate. Institutional
// content remains unavailable; the old fixed-fixture approval cannot enable chat.
export async function getResearchChatAvailability(input: unknown) {
    try {
        const scope = researchChatScopeSchema.safeParse(input), config = getDeveloperEvaluationConfiguration();
        if (!scope.success || !config?.approval.conversation) return { available: false } as const;
        const request = { feature: "adviser", ...scope.data, questionId: "primary" } as const;
        const initial = await authorize(request, config);
        if (!initial) return { available: false } as const;
        const budget = await getPilotDailyUsage(initial.userId, "synthetic-conversation");
        if (!configurationSchema.safeParse({ token: process.env.GROQ_API_KEY }).success || !process.env.JWT_SECRET ||
            JSON.stringify(config) !== JSON.stringify(getDeveloperEvaluationConfiguration()) ||
            JSON.stringify(initial) !== JSON.stringify(await authorize(request, config))) return { available: false } as const;
        return { available: true, accountId: initial.userId, budget, expiresAt: config.approval.expiresAt,
            inputMode: config.approval.conversation.scope === "operator-reviewed-synthetic-flexible-v1" ? "flexible-synthetic" : "reviewed-pairs" } as const;
    } catch { return { available: false } as const; }
}

export async function runResearchChat(input: unknown) {
    let release: (() => Promise<void>) | null = null;
    try {
        const parsed = researchChatRequestSchema.safeParse(input);
        if (!parsed.success || !prepareResearchChatBody(parsed.data)) return {
            success: false, mode: "invalid", message: "Use a question up to 1,000 characters, an excerpt up to 6,000 and at most four exchanges within the 24 KiB context budget. Clear or shorten the conversation if needed.",
        } as const;
        const config = getDeveloperEvaluationConfiguration();
        if (!config?.approval.conversation) return chatUnavailable;
        const request = parsed.data;
        const scope = { feature: "adviser", submissionId: request.submissionId, questionId: "primary" } as const;
        const actor = await authorize(scope, config);
        if (!actor) return chatUnavailable;
        const binding = JSON.stringify({ actor, scope, config });
        const conversation = config.approval.conversation;
        const flexible = conversation.scope === "operator-reviewed-synthetic-flexible-v1";
        const approved = (question: string, excerpt: string) => flexible ? permitsNonPersonalSyntheticText(question, excerpt)
            : conversation.scope === "operator-reviewed-synthetic-chat-v1" && conversation.inputDigests.includes(researchChatInputDigest(question, excerpt));
        if (flexible && !request.syntheticContentConfirmed || !approved(request.question, request.excerpt) || request.history.some(turn =>
            !approved(turn.question, turn.excerpt) || !verifyResearchChatExchange(turn, binding))) return {
            success: false, mode: "privacy", message: flexible ? "Confirm fictional, non-personal research content only. Remove identities, contact details and links. Institutional manuscripts remain unavailable."
                : "This synthetic Preview window permits only operator-reviewed question/excerpt pairs and verified temporary history. This text is not approved. Real or unreviewed content requires separate institutional privacy approval.",
        } as const;
        const unchanged = async () => JSON.stringify(config) === JSON.stringify(getDeveloperEvaluationConfiguration()) &&
            JSON.stringify(actor) === JSON.stringify(await authorize(scope, config)) &&
            JSON.stringify(config) === JSON.stringify(getDeveloperEvaluationConfiguration());
        const key = configurationSchema.safeParse({ token: process.env.GROQ_API_KEY });
        if (!key.success || !process.env.JWT_SECRET) return chatUnavailable;
        release = await reserveAIPilotAttempt(actor.userId, {
            startsAt: new Date(config.approval.startsAt), endsAt: new Date(config.approval.expiresAt),
        }, "synthetic-conversation");
        if (!release) return { success: false, mode: "quota", message: "Request budget is unavailable: daily quota, 10-second cooldown, expired approval or shared concurrency limit. Refresh availability before trying again; no automatic retry.", } as const;
        if (!await unchanged()) return chatUnavailable;
        const result = await createResearchChatTransport(fetch)(request, key.data);
        if (!result.success || !await unchanged()) return chatUnavailable;
        const content = { question: request.question, excerpt: request.excerpt, answer: result.answer,
            expiresAt: Math.min(Date.now() + 30 * 60 * 1000, Date.parse(config.approval.expiresAt)) };
        return { success: true, mode: "generated", accountId: actor.userId,
            exchange: { ...content, receipt: researchChatReceipt(content, binding) } } as const;
    } catch { return chatUnavailable; }
    finally { try { await release?.(); } catch { /* Never log transcripts or automatically retry uncertain writes. */ } }
}
