# UI-POLISH.2F - Streamlined MRA Research Group Setup

Date: 2026-12-13 (Asia/Manila). Local implementation complete; owner acceptance pending. No publication or next phase authorized. FINAL-QA/RELEASE remain on hold.

## Implementation

Creation returns the actual group ID through the existing action and dialog callback. Creation closes, directory filters clear, and the correct group's Members modal opens when its refreshed entry arrives. Matching never uses group names. Until then, a created-group notice provides Refresh directory and manual reload/Members recovery; creation is not repeated. Empty groups and deferred setup remain valid. An uncertain creation disables repeat submission and directs directory verification.

The existing Manage Group modal grows to at most 72rem with viewport-bounded height. Current confirmed members are in an expandable section; Available Students and Selected Students are distinct panels with bounded scrolling. Search and academic filters reuse existing candidates. Pending identities retain name, email and available affiliation; selection persists across filters and tabs, prevents duplicates and supports individual removal/Clear selection. One Add N Students button stays outside body scrolling in the footer. In-progress confirmation, dismissal and mutations are guarded. Closing with pending selection asks once before discarding it; tab changes retain it. Existing member removal, Leadership and Permissions remain.

Compact setup guidance uses directory and permission readback, including confirmed members, eligible leader presence and current RA assignment. Successful membership assignment offers Continue to Leadership, Add more Students and Done. Existing leadership appointment is reused; after appointment the existing Research Adviser control is available when no RA is assigned. RA remains optional and direct MRA management remains valid. Groups with members and an eligible leader retain ordinary management without the setup strip. No persisted wizard state exists.

## Bulk strategy and failure semantics

The client calls the existing addGroupMemberAction sequentially under one confirmation lock. Each request invokes the unchanged service/repository transaction, rechecking current MRA authority, group state, Student role, duplicate membership and membership in another active group. Existing account/group locks, audit/history and ordinary-member versus leader eligibility remain unchanged; no cohort matching policy is added.

This is not atomic: confirmed successes remain committed and leave pending selection, while known failures remain selected with individual reasons. Counts report confirmed additions and selections not confirmed as added. On an exception/uncertain action result, later Students are not attempted and further membership saves are blocked until close/reload verification. No automatic retry occurs. Confirmed membership and eligible candidates are refreshed after the loop, including partial/uncertain outcomes. Post-success revalidation errors retain the confirmed mutation result rather than inviting a duplicate retry.

## Changed paths

- `components/dashboard/adviser-groups.tsx` and `.module.css`: creation reconciliation, modal, dual-panel assignment, footer and contextual continuation.
- `components/dashboard/create-research-group-dialog.tsx`: created ID callback and uncertain-creation guard.
- `lib/actions/research-group.action.ts`: created ID and explicit uncertainty; confirmed success survives revalidation failure.
- `lib/actions/group-member.action.ts`: explicit uncertainty; confirmed success survives revalidation failure.
- `tests/ui-polish2f.unit.cjs` and `tests/ui-polish2f.browser.cjs`: bounded offline and synthetic component coverage.
- `docs/CURRENT.md`, `docs/INDEX.md` and this handoff: checkpoint and acceptance evidence.

## Verification and screenshots

PASS: TypeScript; affected ESLint; three offline service/action groups; synthetic browser workflow; scoped Impeccable detector (no findings); changed-path diff checks and pre-existing unrelated file hash preservation. Index remains empty.

Offline coverage executes actual actions and the existing membership service with mocked transaction boundaries: exact creation ID, revalidation failures, explicit uncertain writes, duplicate/conflicting membership, archived group, non-Student and revoked MRA rejection. It also verifies ordinary membership does not acquire a new active-account/cohort/leader requirement.

The browser bundles actual directory, creation, membership, leadership and RA controls with synthetic action/directory adapters and intercepted network requests. It covers same-name groups with exact-ID delayed handoff and recovery, empty/deferred setup, selection/removal/clear/search/academic filters/tab persistence, duplicate selection, repeated confirmation protection, confirmed member refresh, partial rejection, stop-on-uncertainty, leadership appointment, optional RA assignment, pending dismissal, existing groups and desktop gate. Initial harness failures were corrected (shared mutable fixture state and locators for existing wrapped select labels/button copy); these were not product defects.

Synthetic screenshots, visually inspected:

- [Desktop Light, pending selection](../test-results/ui-polish2f/desktop-light.png)
- [Desktop Dark, settled partial success](../test-results/ui-polish2f/desktop-dark.png)
- [Short desktop Light, filters open and visible footer](../test-results/ui-polish2f/desktop-short-light.png)

Browser checks use 1440x1000 and 1440x800 viewports. They establish component behavior, not actual authenticated Next/PostgreSQL transaction/concurrency or hosted acceptance. No database connection or test-data mutation was needed. Project 173, dedicated Student QA membership and development accounts were untouched. No hosted/provider/Storage request, dependency, schema/migration, staging, commit, push or deployment.

## Owner acceptance (NOT TESTED)

1. As current MRA on desktop, create an empty synthetic group; confirm its exact Members modal opens and close/reopen for deferred setup.
2. Select multiple permitted synthetic Students, search/filter, remove/clear selections and check Light/Dark readability and footer visibility.
3. Add Students; verify confirmed members and accurate partial/conflict feedback if applicable. Preserve Project 173 and dedicated Student QA membership.
4. Continue to Leadership, appoint an eligible member, then optionally use Assign Research Adviser or retain direct MRA management.
5. Reopen an existing group; verify individual removal confirmation, Leadership/Permissions, keyboard focus, Escape/Done and pending-selection dismissal.

Real authenticated local/database/concurrency, hosted and physical-device/installed-PWA acceptance remain NOT TESTED. Existing mobile/PWA management restrictions are retained. Owner acceptance is the next action; no automatic FINAL-QA/RELEASE follows.

## Cascading filter correction (2F.1)

2026-12-13: corrected independent full-dataset Strand/Section options in `components/dashboard/adviser-groups.tsx`. Choices now cascade School Year -> Strand -> Section from eligible affiliations only. Name/email search and pending selection do not affect those choices. Parent handlers validate downstream values against the new parent scope, preserving valid values and resetting invalid ones to All. Missing-value options are scoped to matching rows, and All choices remain available. No new cohort membership restriction, backend/mutation change or styling change.

Focused verification: TypeScript and affected ESLint PASS. `node tests/ui-polish2f.browser.cjs --filters` exercises the actual modal with read-only synthetic adapters in Light/Dark: STEM/A (4), HUMSS/B (3), ABM/C (3), additional years/combinations and missing affiliation. It verifies dependent options/counts, valid selections across parent changes, invalid resets, All/Not provided, search-independent dropdowns, empty search, pending count and enabled footer. No assignment action is invoked; real local accounts/database are untouched. Existing full-workflow evidence above is reused rather than rerun. Owner acceptance remains pending; FINAL-QA/RELEASE remain on hold.
