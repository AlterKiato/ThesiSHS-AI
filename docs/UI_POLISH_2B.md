# UI-POLISH.2B - local correction handoff

Updated: 2026-12-12 (Asia/Manila). Owner acceptance confirmed in the UI-POLISH.2C assignment; UI-POLISH.2B is ACCEPTED / CLOSED. Earlier unexecuted technical/device checks remain unexecuted. FINAL-QA and RELEASE remain on hold.

## Corrections

- **Light navigation:** shared sidebar tokens and scoped navigation aliases now use `#B9CBCD`, dark academic ink, darker teal links/focus and related hover/active tints. Student rail, Adviser/Admin navbar, mobile bars/drawer and existing public/auth navigation consumers share the correction. Light navigation again uses the ordinary Light brand artwork. Workspace, card and emphasis tones stay distinct; Midnight Scholar's palette is unchanged. Landing composition, text, screenshots and walkthrough placement are unchanged.
- **Messages:** moved the existing Student tour destination marker from the `display: contents` wrapper onto the real Messages main element. The wrapper prevented direct-child shell sizing from applying. The page now receives the shared centered 1280px cap and responsive gutters, while keeping its existing viewport-height formulas, internal history scrolling and composer. Student conversation headers use the existing secondary-surface token. Polling, permissions, persistence and message operations are unchanged.
- **Student layout:** one 1280px outer page cap across ordinary Student and shared Student destinations; 16px small-screen/installed-mobile, 24px desktop and 32px large-desktop gutters. Existing safe-area handling and 16px inset top spacing remain. Removed the Student Light-only feature scope and geometry so its greeting uses the existing unboxed Dark structure in both themes. Header spacing supplies a consistent 16px content gap, without the first ordinary card adding another top margin. Other roles retain their existing content-width rules.
- **Tracker loading:** added `tracker/loading.tsx`, a matching ancestor Student fallback and a `tracker` variant of the existing DashboardSkeleton. Placeholders represent heading/description, project controls, compact progress ring/summary, requirements and milestone rows. Static, token-based, responsive and noninteractive, with one loading status. Existing ResearchProgress content loading remains for its separate client fetch; no artificial delay, query, academic-rule or verification change.

## Modified files

Theme/header: `app/globals.css`, `components/brand-identity.module.css`, `components/dashboard/dashboard-header.tsx`, `components/dashboard/dashboard-header.module.css`.

Layout/Messages: `components/dashboard/dashboard-shell.module.css`, `components/dashboard/messaging/messaging-workspace.tsx`, `components/dashboard/messaging/messaging.module.css`, `app/dashboard/student/messages/page.tsx`.

Tracker skeleton: `app/dashboard/student/tracker/loading.tsx` (new), `app/dashboard/student/loading.tsx`, `components/dashboard/dashboard-skeleton.tsx`, `components/dashboard/dashboard-skeleton.module.css`.

Verification/documentation: `tests/ui-polish2b.browser.cjs` (new), `DESIGN.md`, `docs/CURRENT.md`, `docs/INDEX.md`, this handoff. Existing uncommitted work in overlapping files is retained.

## Focused verification

- **PASS:** TypeScript and affected ESLint.
- **PASS:** isolated browser delta check using actual shell, headers, theme store/controls, Messages component and Tracker loading export, with synthetic identity/messages/routing/platform. Desktop 1920/1280, mobile browser 390 and emulated installed-mobile 390. Three representative Student route headers per profile have identical Light/Dark main/header/heading dimensions, positions, padding, margins and radii; horizontal boundaries and expected gutters match. Messages heading/conversation align to the same boundary; its main stays capped at 1280px, history scrolls internally, composer remains visible above mobile navigation, drafts survive theme changes and no page-height/horizontal overflow occurs. No message is sent.
- **PASS:** Tracker placeholder rendering in both themes/profile sizes, one status and no fake controls. Actual route loading uses the installed Next `loading.tsx` convention; both nested and ancestor fallbacks select the same variant. Existing content loading and Tracker service/query files are untouched.
- **PASS:** representative navigation text/control contrast, including current links across Admin/MRA/RA and mobile drawer controls. Palette pairs: text/navigation 7.39:1, secondary/navigation 4.88:1, link/active 4.75:1 and link/hover 5.11:1. Not an exhaustive accessibility certification.
- **PASS:** 24 focused captures, no browser errors or external requests. Sampled visual review includes Student ordinary layout, desktop/mobile Messages, desktop/mobile Tracker skeleton and corrected Admin navigation. Prior 2A tour/landing functional evidence was reused; its full suite was not repeated.
- **PASS:** scoped whitespace/preservation checks, empty index and unchanged branch/HEAD. Landing/tour implementation and screenshots remain byte-identical; only their shared navigation appearance follows the corrected theme. No database, migration, dependency, provider, hosted operation, commit, push or deployment.

Ignored evidence: `test-results/ui-polish2b/presentation.json` and PNGs. Useful examples: `messages-1920-browser-Light.png`, `messages-390-standalone-Light.png`, `tracker-loading-1920-browser-Light.png`, `tracker-loading-390-standalone-Dark.png`, `admin-navigation-Light.png`.

**NOT TESTED:** authenticated Next route transition/loading timing, real account/transport/backend behavior, physical-device/installed-PWA safe areas and keyboard behavior, and no new device acceptance evidence. No local server was listening on ports 3000/3001 during the availability check, so an authenticated route-loading observation was unavailable. The browser check renders the real loading export directly; it is not a live Next navigation PASS. Ordinary page bodies are synthetic stand-ins around the real shared heading/shell; actual Messages is rendered with a doubled client/view. Owner should review the actual Student dashboard/dedicated pages in both themes, Messages with real authorized content and Tracker during navigation before accepting.

Implementation reuses the existing scoped Mantine AppShell/Radix reference findings from [2A](UI_POLISH_2A.md#reference-choice), the installed Next loading-file guide and existing project primitives. Impeccable remains supplementary; hooks/Live Mode and Anti-Slop were not activated. Stop after this local handoff.
