import "server-only";
import { z } from "zod";
import { minimizedAIDtoSchema } from "@/lib/validations/ai-foundation";
import { GROQ_ENDPOINT, GROQ_MODEL, configurationSchema, readBounded, scheduleTimer, wireSchema } from "./groq-rest";

const metricId = z.enum(["totalUsers", "totalGroups", "totalResearchPapers", "totalPublishedPapers"]);
const insight = z.strictObject({ text: z.string().trim().min(1).max(600)
    .refine(text => !/[<>]|https?:|www\.|javascript:|\b(?:grade|grading|approve|reject|rank)\b/i.test(text)),
    metricIds: z.array(metricId).max(4) });
export const syntheticAdminAnalysisSchema = z.strictObject({
    observations: z.array(insight).min(1).max(3), attention: z.array(insight).min(1).max(3),
    actions: z.array(insight).min(1).max(3), limitations: z.array(insight).min(1).max(3),
});
const section = { type: "array", minItems: 1, maxItems: 3, items: {
    type: "object", additionalProperties: false, required: ["text", "metricIds"], properties: {
        text: { type: "string" }, metricIds: { type: "array", maxItems: 4, items: { type: "string", enum: metricId.options } },
    },
} };
const instructions = "Analyze only the supplied FICTIONAL, minimized aggregate bands for a synthetic ThesiSHS demonstration. Return observations, attention, actions and limitations as arrays of text with supporting metricIds. Give useful, conditional administrative suggestions for human review, not just metric definitions. Distinguish observed band relationships from possible concerns. Overlapping bands cannot establish differences. Publication is a subset of papers; a gap does not establish overdue work or pending reviews. No exact counts, rates, percentages, approval rates, individual workloads, quality judgments, priorities, causal explanations, overdue milestones, progress distributions or historical trends can be inferred from these inputs. Explicitly name these missing data in limitations. Reference only supplied metricIds. Numbers in text may repeat only supplied band labels. No personal data, URLs, HTML, tools or academic decisions. Suggested actions must request verification rather than claim an unobserved bottleneck exists.";

// Separate synthetic-only consumer of the existing Groq wire/model/deadline contracts.
// Existing institutional/neutral aggregate transport and its restrictions are untouched.
export function createSyntheticAdminAnalysisTransport(transport: typeof fetch, schedule = scheduleTimer) {
    return async (input: unknown, configuration: unknown) => {
        const controller = new AbortController(); let cancel = () => {};
        const unavailable = { mode: "unavailable", message: "Synthetic analysis unavailable. No answer confirmed; do not retry automatically." } as const;
        try {
            const payload = minimizedAIDtoSchema.parse(input), key = configurationSchema.parse(configuration);
            if (payload.feature !== "admin" || !Object.keys(payload.metrics).length) return unavailable;
            const body = JSON.stringify({ model: GROQ_MODEL, messages: [{ role: "system", content: instructions }, { role: "user", content: JSON.stringify(payload) }],
                reasoning_effort: "low", max_completion_tokens: 1536, stream: false,
                response_format: { type: "json_schema", json_schema: { name: "synthetic_admin_analysis", strict: true, schema: {
                    type: "object", additionalProperties: false, required: ["observations", "attention", "actions", "limitations"],
                    properties: { observations: section, attention: section, actions: section, limitations: section },
                } } } });
            if (Buffer.byteLength(body, "utf8") > 6144) return unavailable;
            const deadline = new Promise<never>((_, reject) => { cancel = schedule(10000, () => { controller.abort(); reject(new Error("timeout")); }); });
            const analysis = await Promise.race([(async () => {
                const response = await transport(GROQ_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${key.token}` }, body,
                    redirect: "error", cache: "no-store", signal: controller.signal });
                if (response.status !== 200 || response.redirected || response.url && response.url !== GROQ_ENDPOINT || !response.headers.get("content-type")?.startsWith("application/json")) throw Error("provider");
                const wire = wireSchema.parse(JSON.parse(await readBounded(response, controller.signal)));
                const parsed = syntheticAdminAnalysisSchema.parse(JSON.parse(wire.choices[0].message.content));
                const bands = Object.values(payload.metrics).filter((value): value is NonNullable<typeof value> => !!value);
                for (const item of Object.values(parsed).flat()) {
                    let text = item.text;
                    for (const band of bands) text = text.split(band).join("");
                    if (item.metricIds.some(id => !payload.metrics[id]) || /\p{N}|%/u.test(text) || item.text.includes(key.token)) throw Error("unsupported");
                }
                if (controller.signal.aborted) throw Error("timeout");
                return parsed;
            })(), deadline]);
            return { mode: "generated", analysis } as const;
        } catch { return unavailable; }
        finally { cancel(); controller.abort(); }
    };
}
