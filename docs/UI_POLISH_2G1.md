# UI-POLISH.2G.1 — Floating sort menus and neutral Light typography

2026-12-13 (Asia/Manila). Local implementation complete; owner acceptance pending. FINAL-QA and RELEASE remain on hold.

Combined directory columns now open compact native auto-popover menus with separate criterion and direction choices. Groups retains Members/Projects; Users retains Role/Status and email/institutional verification. Single-criterion columns retain the direct Tracker arrow toggle. Native top-layer rendering avoids table overflow clipping without a portal dependency, modal overlay or dimming. Menus reposition on scroll/resize, clamp to the viewport and flip above the trigger when necessary. Arrow keys, Home/End, Escape, outside dismissal and focus return are supported.

The existing comparator, missing-last ordering, initial directory order, whole-filtered-dataset sorting and Users page reset are preserved. No membership, leadership, academic eligibility, dual-panel selection, bulk assignment or activity formatter logic changed.

Paper Scholar now uses #000000 for headings, #171717 for regular text, #262626 for supporting descriptions and #404040 for muted metadata. Teal actions/branding, semantic statuses, disabled states, chart colors and light foregrounds on dark feature surfaces remain. The Dark token block is unchanged. Representative contrast ratios are 18.65:1, 15.92:1 and 13.44:1 for heading/regular/supporting text on the ordinary surface; metadata on active navigation is 5.01:1.

## Changed paths

- `components/dashboard/directory-sort-header.tsx` and its CSS module: floating menu, explicit directions, keyboard/focus handling, viewport positioning and compact header geometry.
- `components/dashboard/adviser-groups.tsx` and `admin-users.tsx`: accept explicit menu direction while retaining direct-toggle behavior; numeric direction labels for counts.
- `app/globals.css` and `components/dashboard/dashboard-header.module.css`: neutral Light semantic ink and supporting-description token; preserve Dark and inverted text.
- `DESIGN.md`, `docs/CURRENT.md`, `docs/INDEX.md` and this handoff: current design/evidence checkpoint.
- `tests/ui-polish2g1.browser.cjs`: bounded actual-component synthetic browser check. Optional ignored pre-change snapshots enable before/after comparison; without them the current behavioral checks still run.

## Verification

TypeScript (`tsc --noEmit`), affected ESLint and scoped diff checks PASS. Focused browser checks exercise actual Groups/Users/sort components with synthetic read/action boundaries, intercepted loopback HTML and blocked external requests. No environment loading, database connection or server action mutation occurs.

Browser PASS: headers within 44?52px; unchanged table dimensions, column widths and row positions when opening/closing; floating menus overlap rows, escape an overflow-hidden container and flip within a short desktop viewport. Covered keyboard navigation, Escape/outside dismissal, focus return, combined criteria/directions, numeric ordering, current sort indicators, name search, role filtering and Users page reset across 26 synthetic records. The representative Dark typography crop is pixel-identical before/after; Light computed colors and inverted/status colors match intended tokens. Dark menu capture was visually reviewed.

The mechanical source detector reported only the same three pre-existing feedback border accents in `globals.css`; these are preserved under the scoped assignment and inactive Anti-Slop policy. No new sort-control findings. This source scan is not an accessibility certification.

All 1,416 baseline file hashes outside the explicit edit allowlist matched, including activity formatting, comparator, service/repository code and existing unrelated work. Branch remains `feature/development`, HEAD `374e0c321876ec139fdcefecbd787087fd2314fd`; index empty. No database/account/group/history operation, schema/dependency/provider/hosted change, staging, commit, push or deployment.

## Local screenshots

Ignored synthetic evidence under `test-results/ui-polish2g1/`:

- [Groups menu, Light](../test-results/ui-polish2g1/groups-open-light.png)
- [Users menu, Light](../test-results/ui-polish2g1/users-open-light.png)
- [Light typography before](../test-results/ui-polish2g1/before-typography-light.png) / [after](../test-results/ui-polish2g1/after-typography-light.png)
- [Dark typography before](../test-results/ui-polish2g1/before-typography-dark.png) / [after](../test-results/ui-polish2g1/after-typography-dark.png)
- [Users menu, Dark](../test-results/ui-polish2g1/users-open-dark.png)
- [Machine-readable browser results](../test-results/ui-polish2g1/verification.json)

## References and limits

Reviewed [shadcn/ui source](https://github.com/shadcn-ui/ui), [data-table sorting guidance](https://ui.shadcn.com/docs/components/data-table) and [Radix Dropdown Menu interaction guidance](https://www.radix-ui.com/primitives/docs/components/dropdown-menu). These informed interaction structure only; no external implementation was copied and no dependency was added. The implementation follows the project's existing native Popover pattern.

Authenticated Next/database, hosted, physical-device and installed-PWA behavior remain NOT TESTED in this assignment. Native Popover support follows the existing project browser assumptions. Owner visual/workflow acceptance remains pending: inspect the two directories in Light/Dark, open each combined menu, change criterion/direction and confirm normal directory operations. Stop after this correction.
