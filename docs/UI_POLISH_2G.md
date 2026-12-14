# UI-POLISH.2G - Readability, sorting and Activity Logs

2026-12-13 (Asia/Manila). Local implementation complete; owner visual/workflow acceptance pending. FINAL-QA and RELEASE remain on hold. No automatic next phase.

## Findings and changes

Paper Scholar already used shared semantic colors, but its small navigation secondary text (#36535F) reached only 3.97:1 on the active navigation surface (#9FB9BD). Small Student navigation captions also reduced text opacity. Primary and supporting colors passed several existing pairs but appeared comparatively faint to the owner. Shared Light foregrounds are now #18333D (primary), #40565E (muted/supporting), #18333D (navigation primary) and #2D4650 (navigation secondary), with full-opacity small Light navigation captions. Brand/action remains #0B4A59. Backgrounds, typography, spacing, dark feature panels and Midnight Scholar tokens are unchanged. No active Tailwind text-opacity utility was found requiring a separate override; disabled controls retain their existing treatment.

Contrast uses the WCAG relative-luminance method and [WCAG 2.2 contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum): 4.5:1 for normal text and 3:1 for large text. This is a representative theme check, not accessibility certification.

| Pair | Before | After |
| --- | --- | --- |
| Primary / reading surface #F1F2EC | 11.04:1 | 11.81:1 |
| Muted / tinted surface #D7E2E3 | 5.24:1 | 5.86:1 |
| Navigation secondary / active #9FB9BD | 3.97:1 | 4.82:1 |
| Action #0B4A59 / active #9FB9BD | 4.75:1 | 4.75:1 |
| Success #25635E / tint #D7E2E3 | 5.25:1 | 5.25:1 |

Computed foreground/background samples in current-source Research Groups, Users and Activity Logs passed their applicable thresholds; minimum sampled ratios were respectively 5.86, 5.86 and 6.40. The original Dark root-token block is byte-identical, and Light caption overrides exclude Dark. Existing screenshots embedded as product images are retained unchanged.

## Sorting

Both directories load their entire authorized dataset. Sorting is client-side after search/filter and before Admin Users pagination; no server query parameters or SQL ordering were added. Default ordering remains unchanged until an explicit sort. The shared header reuses Tracker's arrow icons/toggle, 44px keyboard-operable buttons, active direction and aria-sort. Combined columns have one compact criterion selector. Actions remain unsortable.

- Research Groups: group name; cohort (school year, strand, section); numeric member count; numeric project count; Group Leader name.
- Users: account name; role label; Active/Inactive status; affiliation (school year, strand, section); email verification label; institutional confirmation label. Non-Student verification and absent affiliation are missing values.

Text uses an en-PH numeric-aware, case-insensitive collator. Counts use arithmetic comparison. Missing whole values remain last for ASC and DESC; equal values use ascending account/group ID. Users reset to page 1 when the sort criterion/direction changes. Group sorting also applies to its compact shared listing without changing any role visibility. Existing searches, 2F/2F.1 selection/management, eligibility, actions and server authority are retained.

## Activity descriptions and times

The repository deliberately projects only descriptions matching anchored reviewed metadata patterns, and the service validates again. The two synthetic QA verification formats were missing from that allowlist; they were withheld before the formatter could see them. Other historical or free-form payloads can lack sufficient safe metadata. The allowlist now recognizes exactly the two stored QA formats, classifies that event as User Management and renders its stored Student ID. Existing account creation/role messages omit redundant role IDs. Affiliation and institutional confirmation messages explain the recorded operation using IDs and recorded transitions, without joining current academic labels into historical claims.

Known email verification, account creation, affiliation and institutional events receive safe event-specific fallbacks when metadata is absent/unsupported. Unknown events retain Description unavailable. Free-form names, credentials, arbitrary payloads and unreviewed historical details stay withheld. The current normal OTP verification repository does not produce a separate email-verification audit row; none was added or backfilled. No audit producers, records or raw metadata were changed.

Activity created_at is timestamp without time zone, defaulting to the writer's session wall clock. The actual regular-local database reported Asia/Kuala_Lumpur (UTC+8), equal to Manila for these current dates. Existing raw history cannot prove every historical writer's timezone. Display/export therefore truncates naive wall clocks to YYYY-MM-DD HH:mm:ss without assuming UTC or adding eight hours; explicitly zoned instants convert once to Asia/Manila. Invalid/missing values show Timestamp unavailable. The UI/export note states the historical limitation. Raw microseconds, returned metadata, descending timestamp/ID query order and audit integrity remain unchanged.

## Paths

- `app/globals.css`, `components/dashboard/dashboard-shell.module.css`: scoped shared Light ink/caption correction.
- `components/dashboard/directory-sort-header.tsx` and `.module.css`, `lib/directory-sort.ts`: shared controls and deterministic comparator.
- `components/dashboard/adviser-groups.tsx`, `components/dashboard/admin-users.tsx`: directory sorting before display/pagination.
- `lib/validations/admin-activity.ts`: reviewed metadata, safe descriptions and timestamp presentation.
- `components/dashboard/admin-activity-logs.tsx`, `lib/reporting/activity-log-export.ts`: consistent UI/export description/time display and provenance note.
- `tests/ui-polish2g.unit.cjs`, `tests/wp1c-essential-activity.unit.cjs`: focused sorting/formatting regressions and updated intentional display expectations.
- `DESIGN.md`, `docs/CURRENT.md`, `docs/INDEX.md`, this handoff: shared palette/status/evidence.

## Verification

PASS: TypeScript and affected ESLint; three new focused offline groups for default/paged/numeric/text/missing/tie sorting, strict descriptions/fallbacks and timestamp precision/Manila/midnight/invalid inputs; one affected legacy category/description rendering check. The prior accepted academic workflow suites were not replayed.

PASS: actual current-source Next runtime on loopback port 3002, using the repository's existing separate verification output directory. Browser sessions were locally signed for existing active accounts; this is current authorization/read evidence, not password-login evidence. Checks exercised group text/count sorting, combined criteria, search/cohort filter, keyboard and aria-sort, all 26 Users across three pages, sort/page reset, missing/equal-value behavior via offline cases, opening/closing existing Manage Group/Manage Account, and 11 real QA verification descriptions with whole-second timestamps. No save, export, upload or academic action was triggered.

Representative current-source Light/Dark captures cover public/login, Student dashboard, MRA Groups/Tracker, assigned-RA dashboard, Users, Activity Logs, group modal and emulated mobile Student layout. Project 173's persisted submission state correctly makes local preparation unavailable; actual submission components were additionally rendered in the existing synthetic read-only harness for desktop/mobile Light/Dark. This does not prove authenticated Storage/upload behavior. The capture guard blocks unrelated background POST polling/active-project-memory requests, so corresponding failure placeholders in dashboard captures are harness limitations, not new product findings. No capture session/token/credential was saved or pictured.

The owner's existing localhost:3000 server served prior CSS, so it was left running and not used as current-source evidence. Same-runtime theme-before captures apply only the previous Light ink tokens to current markup, then remove that temporary browser style for after captures; they isolate the palette change rather than implying a layout regression. The original pre-change localhost captures are retained separately. The owned verification server was stopped after checks. Next dev regenerated its managed AGENTS block; only that generated delta was removed using an exact pre-start hash match, preserving the owner's pre-existing file content.

Read-only identity: loopback:5432/thesishs_ai, OID 16387, cluster 7652422818440234372. Before/current/final fingerprints of all 43 public tables matched, including all ten QA Students and their existing owner-assigned groups, Student QA, Project 173, notifications and activity history. No fixture/account/membership/audit mutation occurred. Unrelated file hashes and the empty index are preserved. No schema/dependency/hosted/provider change, staging, commit, push or deployment.

The scoped mechanical scan reported only three pre-existing feedback border aesthetics; these are retained under the owner scope and inactive Anti-Slop policy. No newly introduced detector findings were reported.

## Screenshots

All captures are ignored local evidence under `test-results/ui-polish2g/`.

| Surface | Before Light palette on current markup | After |
| --- | --- | --- |
| Public | [Before](../test-results/ui-polish2g/theme-before-public-light.png) | [After](../test-results/ui-polish2g/final-public-light.png) |
| Login | [Before](../test-results/ui-polish2g/theme-before-auth-light.png) | [After](../test-results/ui-polish2g/final-auth-light.png) |
| Student | [Before](../test-results/ui-polish2g/theme-before-student-light.png) | [After](../test-results/ui-polish2g/final-student-light.png) |
| Groups | [Before](../test-results/ui-polish2g/theme-before-groups-light.png) | [Sorted/filtered](../test-results/ui-polish2g/groups-sorted-light.png) |
| Users | [Before](../test-results/ui-polish2g/theme-before-users-light.png) | [Sorted/searched](../test-results/ui-polish2g/users-sorted-light.png) |
| Activity Logs | [Before](../test-results/ui-polish2g/theme-before-logs-light.png) | [Known QA events](../test-results/ui-polish2g/activity-qa-light.png) |

Additional captures: [MRA Tracker](../test-results/ui-polish2g/final-tracker-light.png), [RA dashboard](../test-results/ui-polish2g/final-ra-light.png), [group modal](../test-results/ui-polish2g/final-group-modal-light.png), [Student mobile](../test-results/ui-polish2g/final-student-mobile-light.png), [synthetic submission desktop](../test-results/ui-polish2g/submission/desktop-light.png), [synthetic submission mobile](../test-results/ui-polish2g/submission/mobile-light.png). Corresponding final/synthetic Dark captures and JSON measurements are retained in the same folders.

## Owner acceptance and limits

1. Check shared Light readability across public/login, Student, MRA/RA and Admin pages; compare Dark and mobile presentation.
2. Toggle each directory sort ASC/DESC, switch combined criteria and use search/filters; check Users page reset and cross-page order. Open existing management controls without unintended saves.
3. Search Activity Logs for Local Synthetic QA Email Verified and affiliation changes; confirm useful descriptions and YYYY-MM-DD HH:mm:ss. Unknown/unsafe history must remain honestly limited.

Owner visible acceptance, physical-device/installed-PWA, hosted operation and comprehensive accessibility certification remain NOT TESTED. Historical source timezone is not recoverable from naive timestamps; no blanket historical Manila conversion is claimed. Functional assignment, uploads, mutations and report export generation were intentionally not exercised. Stop after 2G; FINAL-QA/RELEASE remain on hold.
