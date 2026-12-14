# AI-CHAT - conversational research assistant

Updated: 2026-12-12 (Asia/Manila). AI-CHAT local implementation accepted by the owner. AI-CHAT.1 scoped usage-policy adjustment implemented locally; owner review pending. No provider request, hosted configuration, database/Storage connection, migration, commit, push or deployment in this assignment. Baseline: `feature/development`, HEAD `374e0c321876ec139fdcefecbd787087fd2314fd`; pre-existing dirty work preserved. This handoff supersedes the fixed-input Adviser interface description in AI-DEMO. Admin evaluation and institutional activation rules are unchanged.

## Capabilities and policy

The existing floating Adviser assistant now has one conversation interface: free-text questions, optional manually pasted excerpts, research-related prompt suggestions, copy response, clear conversation, loading, safe errors, availability refresh and quota feedback. It uses actual supplied text and temporary prior exchanges rather than the bundled fictional excerpt. Guidance includes methodology, academic writing/grammar, summaries, critique and constructive feedback. Output is advisory plain text, rendered as text rather than HTML. There is no grading, clearance, publication or official-feedback action.

**Conversational mechanics are implemented; unrestricted institutional processing is not enabled.** Synthetic Preview dispatch requires an independently approved digest of each exact question/excerpt pair. Suggested prompts are editable and are not automatic permission to send content. Editing a reviewed pair requires fresh operator review/configuration; pasting text or asserting that it is synthetic grants no permission. This restriction also applies to questions without excerpts, since a question can contain private information. General real-content use remains blocked pending institutional eligibility, finalized versioned research consent/fresh acceptance, purpose/material authority and provider/privacy approval. Existing institutional hard-off flags and draft terms are unchanged. No Student generative AI is added.

The optional `conversation` object in the existing server-only `GROQ_DEMO_APPROVAL_JSON` is a new, separate scope. Omitting it retains the legacy fixed-fixture demonstration and Admin behavior but cannot activate chat. Current active account, current MRA/RA designation, current submission/group access, approved account/submission roster, canonical same-origin request, trusted Preview identity and maximum 24-hour approval window remain mandatory. Retired Co-Adviser assignment parameters are rejected by chat's strict schema. Checks run before quota/provider dispatch and before answer delivery.

## Architecture and bounds

The existing Adviser Server Action file delegates conversational availability/generation to the existing synthetic Preview service, which reuses its authority/configuration resolver, PostgreSQL quota adapter and Groq transport primitives. No new database access path, storage system, dependency or provider is introduced.

| Boundary | Implemented limit |
| --- | --- |
| Current question | 1-1,000 trimmed characters |
| Optional excerpt | 0-6,000 trimmed characters |
| Temporary history | At most four exchanges; each carries its own question/excerpt and up to 4,000 characters of assistant output |
| Application request/context | 24 KiB UTF-8 request cap; messages plus 512 bytes conservative framing must also fit 24 KiB |
| Provider output | 1,536 completion tokens, validated JSON response string up to 4,000 characters; existing bounded wire/32 KiB response reader |
| Provider request | Existing model/endpoint, no tools/streaming, no redirects, no-store, 10-second timeout, no automatic retry |
| History lifetime | 30 minutes maximum, capped by activation expiry; cleared on clear, workspace unmount, changed identity/version, or unavailable activation |
| Synthetic input review | 1-32 unique SHA-256 input digests and an operator privacy-review reference |

Conversation text is held only in component memory and sent transiently for each turn. No transcript, receipt or draft is written to sessionStorage, localStorage, cookies, database, telemetry or logs. Existing quota records retain attempt metadata only. Prior assistant/user text is untrusted; the application accepts only strict schemas and server-issued HMAC receipts bound to actor, submission and exact activation/configuration. Receipt signing is domain-separated using the existing server-only `JWT_SECRET`, not the authentication JWT format. History is not a system-message channel and grants no authority. Altering a signed turn, replaying it in another context or presenting expired history fails closed. No private manuscript, student record or institutional report is fetched for the provider.

Application non-persistence is not a claim about Groq retention. Provider terms/settings, processing location and any retention guarantees still require operator/privacy approval. Account access rechecks do not make real pasted text eligible for synthetic processing.

## Quota review

**AI-CHAT.1 (2026-12-12):** temporary synthetic conversational requests use **15 attempts per eligible adviser account per UTC day, 50 shared daily attempts and a 10-second per-account cooldown**. One shared in-flight request remains mandatory. These are fixed server policy values, selected only by the conversational service after current Preview/account/MRA-or-RA/submission authority and reviewed synthetic input/history checks. No browser field, arbitrary numeric limit or environment variable can raise them.

Admin AI, institutional pilots, legacy fixed-fixture evaluation and other provider callers retain the default **3/account/day, 10/shared/day and 120-second cooldown**. The legacy separately approved two-hour pilot window still has its two-attempt window cap and global 120-second spacing. Conversational reservations use the existing approved maximum 24-hour demo window; start and exclusive expiry are checked inside the atomic SQL insert in addition to the existing service rechecks. The conversational path never inherits the legacy two-attempt window cap.

No schema or ledger split is needed: **all existing AI attempt rows count toward both policies**. Limits are thresholds applied by each calling path, not independent buckets or an additional 50-attempt allowance. Earlier Admin/other attempts reduce conversational headroom; conversational attempts can exhaust an Admin/legacy budget sooner but cannot increase it. The shared single-flight slot and the same transaction advisory lock cover both policies. Counters are never reset on activation, renewal, clear conversation or deployment.

Successful and failed reserved attempts count. Release remains token-bound/idempotent and never refunds quota. Missing quota state, lock contention, uncertain reservation results and failed slot release fail closed. The database reservation commits before the provider request; no database transaction is held open while waiting on Groq. All input/output/context limits, exact reviewed question/excerpt authorization, signed-history lifetime, institutional eligibility/consent restrictions and activation expiry remain unchanged.

UTC rollover is 08:00 Manila; per-account cooldown crosses midnight. The four-exchange context cap is independent of the 15-attempt daily budget. A new request may start after 10 seconds only if the previous shared request has finished and all other gates still pass. Provider rate limits may be stricter and still produce safe failure. This source change does not establish current provider capacity, reset history or activate any environment.

## Changed files

| Files | Decision |
| --- | --- |
| `components/dashboard/adviser-research-assistant.tsx` and `.module.css` | Reuse floating desktop/mobile shell, focus, resizing and shared-panel coordination; replace Demo/Live/evaluation surfaces with one conversation; no transcript recovery storage |
| `lib/actions/adviser-research-assistant.action.ts` | Add thin conversational availability/generation actions; retain old exports for compatibility |
| `lib/validations/research-chat.ts` | Strict scope, current input, signed exchange and output contracts |
| `lib/ai/research-chat.ts` | Actual-input message construction, bounded injected transport, digest and receipt helpers |
| `lib/ai/developer-evaluation-config.ts` | Optional separate operator-reviewed chat approval; old approval does not enable arbitrary text |
| `lib/services/developer-ai-evaluation.service.ts` | Reuse current synthetic MRA/RA/Preview gates; select the conversational quota only for chat, passing the approved window to reservation; legacy/Admin retain defaults |
| `lib/auth/ai-pilot-policy.ts`, `lib/auth/ai-pilot-limits.ts`, `lib/repositories/ai-pilot-quota.repository.ts`, `lib/validations/ai-pilot.ts` | Fixed internal policy selector, validated conversational window and parameterized thresholds/status; preserve the shared ledger, atomic reservation and concurrency guard |
| `tests/ai-chat.unit.cjs`, `tests/ai-chat.browser.cjs` | Offline service/transport and synthetic responsive UI checks |
| `tests/phase8-pilot-quota.unit.cjs`, `tests/developer-ai-evaluation.unit.cjs` | AI-CHAT.1 fixed-policy SQL/accounting model and updated read-only quota-status contract |
| This handoff, `AI_CHAT_REVIEW_INPUTS.json`, `CURRENT.md`, `SOURCE_OF_TRUTH.md`, `AI_DEMO_TEMPORARY_ACTIVATION.md` | Current status, durable boundary, draft input-review candidates and activation routing |

## AI-CHAT.1 focused policy evidence (2026-12-12)

Focused offline quota verification PASS: 15th/16th account and 50th/51st shared-attempt boundaries, 9,999/10,000 ms cooldown, UTC rollover, restart accounting, shared concurrency/stuck-slot protection, token-bound release, storage/commit failure and exact activation bounds. Generated SQL is compiled with the actual Drizzle dialect and executed against the existing synthetic transaction model; there is no database connection or provider dispatch.

- `node --require tsx/cjs tests/phase8-pilot-quota.unit.cjs`: legacy and scoped-conversation SQL/accounting model PASS.
- `node --require tsx/cjs --test --test-name-pattern "conversational quota policy" tests/ai-chat.unit.cjs`: 1/1 PASS; selector/window propagation, pre-quota authorization denials and unchanged legacy/Admin defaults, with provider dispatch forbidden by quota denial.
- `node --require tsx/cjs --test --test-name-pattern "durable quota status" tests/developer-ai-evaluation.unit.cjs`: 1/1 PASS; read-only parameterized status SQL/counters and invalid-row rejection.
- Affected-file ESLint and whitespace checks PASS; unrelated dirty-file hash preservation and empty index verified. Unchanged conversational/provider/UI suites, full TypeScript/build and broad checks were not repeated.

This is offline/model evidence, not live PostgreSQL concurrency, provider capacity or hosted acceptance. The prior accepted AI-CHAT evidence below is retained with its original provenance.

## Accepted AI-CHAT evidence

- Eight offline test groups PASS: actual input propagation; signed follow-up context; current MRA/assigned RA success; Student/Admin/inactive/retired-authority/foreign-scope denial; activation/privacy gates; field/history/UTF-8 validation; quota/failure/revocation; real Preview configuration/expiry validation. Provider responses and persistence boundaries are mocked.
- Four synthetic Chromium scenarios PASS: 1440x900 Light, 390x844 Light, 390x640 Dark and 768x900 Dark. Actual component/CSS with mocked actions: input/excerpt, follow-up, loading, copy clipboard, clear, privacy error, quota exhaustion, no overflow and no browser-storage writes. Zero unexpected browser requests or page errors. Small mobile Dark and desktop Light screenshots visually inspected. Captures/results are in ignored `test-results/ai-chat/`.
- TypeScript `--noEmit --incremental false`, affected-file ESLint, whitespace checks and Impeccable mechanical detector PASS. Initial icon and hook-destructuring errors and a Windows text-encoding display defect were corrected before the successful checks.
- Initial sandboxed esbuild resolution failed before rendering; one authorized offline execution outside that filesystem sandbox enabled Chromium. No real application, account, database, provider or hosted environment was contacted by browser verification.

NOT TESTED: real provider response quality/availability, authenticated Next Server Action transport, live PostgreSQL quota behavior, hosted origin/runtime identity, installed PWA/physical keyboard/safe areas, screen-reader speech or owner visual/workflow acceptance. No production build or broad regression suite was run; existing Admin transport/source behavior is retained, not newly certified.

## Minimum Preview activation for December 13

These are later operator steps requiring separate owner approval. This document does not authorize execution.

1. Review this source and the draft [synthetic input candidates](AI_CHAT_REVIEW_INPUTS.json). Confirm each exact question/excerpt pair is fictional, contains no personal/institutional content and is permitted for external processing. Choose a short December 13 window, adult synthetic MRA/RA accounts and current approved synthetic submission contexts. Verify current authority and private Storage protection independently; old IDs/receipts are historical. No new fixtures are needed merely to use manual text.
2. Approve an exact-path commit/push and protected branch Preview publication through the existing [playbook](THESISHS_PREVIEW_DEPLOYMENT_PLAYBOOK.md) and [baseline](VERCEL_PREVIEW_BASELINE.md). Preserve unrelated dirty work, Deployment Protection, branch identity and Production separation. Use the canonical branch origin, not an immutable deployment origin, for existing AI same-origin checks.
3. Under a separately scoped Preview/`feature/development` configuration approval, retain the existing server-only Groq key and normal session secret; set `GROQ_DEMO_ENABLED=1`, the reviewed `GROQ_DEMO_ALLOWED_USER_IDS`, and the existing approval JSON with fresh `startsAt`, `expiresAt` (maximum 24 hours), `adultSyntheticAccountsConfirmed: true`, approved `syntheticSubmissionIds`, plus:

   ```json
   "conversation": {
     "scope": "operator-reviewed-synthetic-chat-v1",
     "privacyReviewRef": "OWNER_APPROVED_REVIEW_REFERENCE",
     "inputDigests": ["REPLACE_WITH_REVIEWED_64_CHARACTER_SHA256_HEX"]
   }
   ```

   This is an illustrative fragment, not valid approval. Digests are SHA-256 of UTF-8 `JSON.stringify({ question: question.trim(), excerpt: excerpt.trim() })`, with exactly that property order and no extra whitespace. Both fields are required for hashing; an absent excerpt is `""`. Draft candidate digests are supplied in the linked JSON for owner review, not installed by this assignment. The entire approval JSON must remain within the existing 4,096-character configuration limit. Do not change institutional flags or install these values in Production. Apply through one reviewed Preview deployment and independently read back target identity/window without exposing secrets.
4. In the canonical protected Preview, check availability and existing daily quota. After separate provider-request approval, perform one approved MRA question, wait for the displayed cooldown, then one approved follow-up; use one assigned RA within remaining shared limits. Accept one action at a time. Confirm output reflects supplied text, copy/clear, unreviewed input denial, Student denial and expiry. A provider HTTP success alone does not certify answer quality. Respect the displayed 10-second per-account cooldown and shared in-flight slot; avoid unnecessary quota-consuming diagnostics. Existing attempts in every AI path still consume shared headroom.
5. Disable `GROQ_DEMO_ENABLED` after the demonstration under the same scoped configuration approval, or let the independently verified server expiry fail closed. Do not promise cancellation revokes an already dispatched provider request; authorization is rechecked before answer delivery.

No implementation migration blocker was identified. Remaining gates are owner acceptance of AI-CHAT.1, input/privacy review, exact protected Preview release, fresh activation window and real provider/hosted acceptance. The synthetic-only approved-input restriction, bounded shared quota and missing institutional processing authority remain material limitations. AI-CHAT.1 adds no new activation variable: the 15/50/10-second policy is code-selected only through the existing separately approved conversation scope. Every listed release, reviewed-input/account/window, provider-request and hosted-acceptance gate is still required. Stop for owner review; no automatic next phase.
