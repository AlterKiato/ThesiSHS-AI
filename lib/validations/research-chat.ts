import { z } from "zod";

const text = (max: number) => z.string().trim().min(1).max(max)
    .refine(value => !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value));
export const researchChatScopeSchema = z.strictObject({ submissionId: z.number().int().positive().max(2147483647) });
export const researchChatTurnSchema = z.strictObject({
    question: text(1000), excerpt: z.string().trim().max(6000)
        .refine(value => !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value)),
});
export const researchChatExchangeSchema = researchChatTurnSchema.extend({
    answer: text(4000), receipt: z.string().regex(/^[a-f0-9]{64}$/), expiresAt: z.number().int().positive(),
});
export const researchChatRequestSchema = researchChatScopeSchema.extend({
    syntheticContentConfirmed: z.boolean().default(false),
    ...researchChatTurnSchema.shape, history: z.array(researchChatExchangeSchema).max(4),
});
export const researchChatOutputSchema = z.strictObject({ response: text(4000) });
export type ResearchChatExchange = z.infer<typeof researchChatExchangeSchema>;
export type ResearchChatRequest = z.infer<typeof researchChatRequestSchema>;
