# ONBOARD-UX — Student onboarding and shared mobile polish

Updated: 2026-12-12 (Asia/Manila). Local implementation; owner review pending. No publication authorized.

UI-POLISH.2A supersedes the original dashboard-only step navigation, heading spacing and Light presentation described below. [The current handoff](UI_POLISH_2A.md) owns page-aware navigation, destination highlighting and focused evidence; the original persistence, optionality and academic boundaries remain.

Students receive a welcome dialog on their first workspace visit for this tutorial version in a browser. A non-modal, minimizable twelve-step tour covers navigation, group assignment, projects, Tasks/Notes, submissions, revisions, Tracker, Academic Status, Messages, Announcements, notifications and System Guide. Next, Back, Skip, Finish and Escape work without research actions or navigation. Visible targets are outlined; hidden or unavailable targets receive explanatory cards. Group-less Students can finish every step. Copy follows the existing static System Guide workflows and links; its question-and-answer interface remains available alongside replay.

The existing installed Radix dialog package supplies welcome focus containment and Escape handling. The tour moves focus to each step heading, allows ordinary workspace interaction and restores focus on dismissal. Presentation is static (including reduced motion), uses existing Paper/Midnight tokens, and bounds scrolling to the viewport. System Guide exposes Student-only replay independently of guide-question loading success.

Completion/dismissal stores only `finished` or `dismissed` under `thesishs-student-onboarding-v1:<verified account ID>`. The server layout supplies the existing verified account ID and mounts a keyed provider only for Students. This is a browser preference, not evidence of academic completion or a server first-login record. Clearing storage, another browser/device, or a new tutorial version shows it again. Storage denial leaves the tour usable and explains that the choice may not be remembered. No backend, migration or new dependency.

Shared corrections: safe-area offsets now apply to ordinary browser shell content/sticky navigation as well as standalone presentation; shared ResearchDialog dimensions subtract safe areas while retaining native scrolling. Existing dynamic viewport sizing, messaging keyboard handling, optional installation instructions/browser fallback, and platform-based MRA/RA/Admin feature restrictions are retained. Corrected current landing-page authority wording and the Student-visible Group Summary's obsolete Co-Adviser scope explanation. Historical recommendation terminology/attribution remains unchanged.

## Changed files

- Onboarding: `lib/student-onboarding.ts`, `components/dashboard/student-onboarding.tsx`, `student-onboarding.module.css`.
- Integration: `app/dashboard/layout.tsx`, `app/dashboard/guide/page.tsx`, `components/dashboard/student-academic-status.tsx`.
- Shared polish: `components/dashboard/dashboard-shell.module.css`, `student-ui.module.css`, `group-permissions.tsx`, `app/page.tsx`.
- Evidence/status: `tests/onboard-ux.browser.cjs`, this report, CURRENT, INDEX and SOURCE_OF_TRUTH.

## Focused evidence

TypeScript, affected ESLint and nine focused synthetic browser scenarios PASS. Whitespace check PASS; all 30 unrelated baseline dirty files retain their original SHA-256 hashes, and the three existing status/contract files retain their prior content with scoped additions. Index empty; branch/HEAD unchanged. Scoped Impeccable mechanical detector returned no findings; no broad audit or historical-warning remediation. The focused browser harness uses actual onboarding, shell/navigation, Radix Sheet and ResearchDialog, with synthetic identity, platform, routing and notification controls. It blocks all non-fixture requests; local fonts and branding are served from an exact allowlist. No authenticated runtime, provider or database connection.

Representative Light/Dark screenshots at desktop 1440×900 and mobile 390×844, 390×640 and 320×480 are under ignored `test-results/onboard-ux`. Checks cover group/no-group fixtures, welcome keyboard containment, skip/completion/replay, account isolation, Back/Next, minimize/resume, missing/visible target handling, dialog scrolling/dismissal, navigation drawer, both mobile display profiles and current Admin/Adviser restrictions. Storage-denial and dismissal-focus checks are included. The harness initially needed sandbox runtime access and corrections to its routing/environment doubles and static asset allowlist; these were harness limitations, not product findings.

Authenticated Next transport, real account/group data, actual virtual keyboards/browser address bars/notches, installation, physical devices and owner visible acceptance are **NOT TESTED**. Responsive and standalone-style emulation are bounded browser evidence. No full regression, load or PWA suite repeated. AI-CHAT/AI-CHAT.1 and unrelated dirty files preserved. No database/Storage/hosted/provider operation, commit, push or deployment. SYNC-01 remains deferred. Stop for owner review.
