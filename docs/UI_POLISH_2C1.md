# UI-POLISH.2C.1 - public landing refinement

Date: 2026-12-12 (Asia/Manila). Owner-accepted / CLOSED, confirmed in the UI-POLISH.2D.1 assignment. Original local evidence follows. This refines [2C](UI_POLISH_2C.md); accepted 2A/2B work remains intact. FINAL-QA and RELEASE remain on hold.

## Delivered

- About: one short campus introduction; three equal role cards with existing icons and short bullets; concise Responsible AI statements. Researcher identities, academic credits and institutional panel retained.
- Install: shorter numbered procedures, recognizable monochrome platform/Safari cues with text labels, Access/Updates cards, four-platform compatibility table, grouped requirements. Automatic detection, manual override, browser-supplied install prompt, dismissal/error and browser fallback logic retained. Internet, cookies/JavaScript, conditional push support, desktop-only advanced operations and unbenchmarked hardware limits remain explicit. No automatic-update/offline claims.
- Navbar: 94% theme navigation tint, 10px blur, subtle boundary/shadow, opaque base outside the feature query. Landing selector overrides the shared Light surface rule. Measured header offsets include safe-area/sticky clearance plus 24px; active sections and mobile menu retained.
- Tutorial: all twelve topics use an 880px desktop viewer with stable heading, instruction, media and control slots; a fixed 256px sidebar (224px at intermediate desktop widths). Long instructions scroll in a named keyboard-focusable region. At 800px and below, viewer height and all content flow naturally. Previous/Next restores focus to the topic heading.
- Seven screenshot topics use 16:9 source-coordinate CSS crops. Proportions and original files remain intact. Each screenshot opens a Radix dialog with full original, optional actual-size zoom, scrolling, Escape/close and focus return. No new capture or raster modification.

## Screenshot focus

| Topic | Focus in existing synthetic capture |
| --- | --- |
| Dashboard | Current project and overview widgets |
| Research Projects | Manage Projects and active record |
| Group Workspace | Project selector, tabs and task board |
| Manuscript Submissions | Project selector, Submit PDF and history |
| Feedback and Revisions | Version decision and Adviser feedback |
| Research Tracker | Progress, deadlines and verification controls |
| Academic Status | Disclosure location, explicitly labeled collapsed |

Feedback caption explains that correction items open under Revisions; the capture shows History. Full originals retain surrounding navigation and controls. Images still show fictional December 9 data and earlier interface styling. Text-only topics retain the same desktop media slot with a brief workspace reminder.

## References consulted

- [Nuxt UI header theme](https://github.com/nuxt/ui/blob/v4/src/theme/header.ts): sticky semantic tint, restrained backdrop blur and boundary. Used a more opaque local tint for screenshot overlap.
- [Nuxt UI Header component](https://github.com/nuxt/ui/blob/v4/src/runtime/components/Header.vue): responsive navigation/content separation. Existing React navigation retained.
- [Nuxt MIT license](https://raw.githubusercontent.com/nuxt/ui/v4/LICENSE.md) checked. Pattern-level reference only; no source copied, library installed or architecture changed. Existing official browser/OS links in `lib/landing-installation.ts` retained from 2C.

## Changed files

- `app/page.tsx`, `app/page.module.css`: About content and anchor clearance.
- `components/landing/landing.module.css`: scoped presentation and responsive viewer.
- `components/landing/student-tutorial.tsx`: stable slots and full-image dialog.
- `components/landing/installation-guide.tsx`, `components/landing/platform-icon.tsx`: practical guide and platform cues.
- `lib/landing-content.ts`, `lib/landing-installation.ts`: source-coordinate crop metadata and shorter procedures.
- `tests/ui-polish2c1.browser.cjs`: narrowed delta check using the existing synthetic harness.
- `DESIGN.md`, `docs/CURRENT.md`, `docs/INDEX.md`, this handoff: current refinement/evidence routing.

## Verification and limits

PASS: TypeScript (`tsc --noEmit`), affected ESLint, and narrowed isolated Chromium check. All 12 topics checked at 1440px/390px in Light/Dark: desktop dimensions and slot positions identical across topics/themes; mobile grows with content; no horizontal page overflow. Equal desktop role cards, readable rendered content, sticky tint/blur, anchor clearance/active section/mobile menu, full-image zoom/Escape/focus return, Previous/Next, manual platform selection and one mocked prompt dismissal passed. Removing the backdrop-support rule leaves an opaque solid fallback. Sixteen representative local captures are under ignored `test-results/ui-polish2c1/`; representative desktop/mobile content inspected visually. Full 2C suite was not repeated.

Evidence uses actual public React components and theme, local assets, and doubled Next image/link/browser prompt APIs. External requests blocked; no accounts/backend used. Real OS installation, authenticated Next transport, physical-device/PWA behavior: NOT TESTED. Owner visual acceptance is recorded above. Existing 2C prompt/media evidence is reused, not newly claimed. No source screenshot files changed.

No dashboard, database, dependencies, credentials/configuration, provider or hosted operation changed. No commit, push or deployment. Unrelated dirty-tree files preserved by baseline hashes; index remains empty.
