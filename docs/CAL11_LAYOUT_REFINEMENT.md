# CAL.1.1 - Calendar layout and Student Dashboard refinement

Date: 2026-12-14 (Asia/Manila). Local implementation complete; owner acceptance pending. Presentation only. CAL.2 not started; FINAL-QA and RELEASE remain on hold.

## Result

- Shared Student/MRA/RA Calendar uses a 44px outline refresh icon with shared NavigationIcon, accessible name/title Refresh calendar, loading rotation (disabled under reduced motion), pending feedback and a disabled refresh control during reads.
- The monthly calendar determines the desktop row height. A relatively positioned right frame contains an absolute-inset agenda card, so its intrinsic list heights cannot enlarge the grid row. Shrinkable grid/flex sections keep selected-day and upcoming headings outside their independent, focusable vertical scroll regions. Bounds disclosure and unfinished-overdue feedback stay in a visible footer. No JavaScript measurements or record removal.
- At 850px and below, the agenda returns to normal document flow under the calendar. Upcoming scrolling is capped at 18rem; selected-day scrolling at 12rem. The surrounding page remains naturally scrollable. Both themes reuse existing tokens.
- Student Dashboard uses existing cards in this order: full-width current project; Research Progress / Upcoming Research Deadlines; Revision Checklist / Group Workspace; Latest Announcement / Latest Adviser Feedback; full-width Research Group. Existing 38rem container breakpoint enables equal two-column rows; mobile follows this same DOM reading order. Card heights remain content-driven and stretch only within each row.
- Dashboard preview displays at most two nearest entries from the unchanged authorized seven-day query. Title and due date form a compact row; only colliding title/date combinations across different papers get project identity. Distinct milestones are never merged. One View Calendar link and a compact unfinished-overdue count remain. Full Calendar/Tracker content is unchanged.

## Changed files

- `components/dashboard/research-calendar.tsx`, `research-calendar.module.css`: refresh control, constrained agenda card/scroll areas/footer, compact widget styles.
- `components/dashboard/student-calendar-widget.tsx`: two-entry presentation and conditional disambiguation.
- `components/dashboard/student-progress-widgets.tsx`, `student-progress-widgets.module.css`: calendar slot, preserved card components and responsive row order.
- `app/dashboard/student/page.tsx`: pass existing calendar widget into its bento slot.
- `tests/cal11.browser.cjs`: focused synthetic layout/interaction checks. `tests/cal1.browser.cjs`: updated refresh accessible-name locator.
- Documentation: this handoff, CURRENT, INDEX and CAL.1 handoff.

## Verification

TypeScript and affected ESLint PASS. Focused actual-component browser checks PASS in desktop Light/Dark and 390px mobile:

- Matched desktop top/bottom edges; both panels measured about 546px in the representative five-week month. Thirty selected-day entries and ten upcoming entries remain reachable; headings and footer remain outside scrolling.
- Selected-day changes and pending reads retain geometry. Refresh is labeled, disabled while pending and invokes the existing read. Empty and error states preserve panel height and expose feedback without stale entries.
- Bento paired rows align and match card edges. Actual existing project switcher and progress/revision/workspace children are exercised through synthetic adapters; all expected destination links remain. Zero/one/two preview cases and duplicate title/date disambiguation PASS.
- Mobile stacks calendar before agenda, bounds list height and allows both list/page scrolling without horizontal overflow.
- Existing CAL.1 browser delta PASS: month/year navigation, Today, arrow/Home/End focus, extensions, completion/lateness, authorized-group filter presentation, failure clearing/recovery and Tracker links. Unchanged CAL.1 service/SQL authorization evidence is reused; no backend suites repeated.
- The first geometry check caught unreserved loading feedback moving the panels; feedback now occupies a reserved toolbar area. A mobile viewport assertion was corrected to scroll the page to the list before checking its final item. Neither change altered query/authority behavior.

Evidence is **synthetic**: actual components with in-memory read/preference adapters, synthetic server-provided feedback/group slots, and an existing Announcement component with a synthetic server-read boundary. No authenticated Next/PostgreSQL, hosted or physical-device/installed-PWA acceptance was performed; those remain NOT TESTED. No database operation, dependency, source query/authorization/workflow change, migration, staging, commit, push or deployment.

### Screenshots

Ignored artifacts in `test-results/cal11/`:

- [MRA Calendar Light](../test-results/cal11/mra-calendar-light.png), [Dark](../test-results/cal11/mra-calendar-dark.png)
- [Student Calendar Light](../test-results/cal11/student-calendar-light.png), [Dark](../test-results/cal11/student-calendar-dark.png)
- [Student Dashboard Light](../test-results/cal11/student-dashboard-light.png), [Dark](../test-results/cal11/student-dashboard-dark.png)
- [Mobile Calendar](../test-results/cal11/student-mobile-light.png), [Mobile Dashboard](../test-results/cal11/dashboard-mobile-light.png)

## References inspected

The supplied [scroll viewport discussion](https://github.com/shadcn-ui/ui/discussions/6659), [Mail layout issue](https://github.com/shadcn-ui/ui/issues/5514) and [Dashboard blocks](https://ui.shadcn.com/blocks/dashboard) informed the constrained-scroll and responsive-grid approach only. No external source code or UI library was imported; existing project components and CSS implement the refinement.

## Owner acceptance

1. Student/MRA/RA: check matching desktop panel edges, scroll both long lists, select another date and refresh. Check Light/Dark and readable failure/empty feedback.
2. Student Dashboard: check the five-row hierarchy, two-item preview, project switching and existing links. Confirm colliding deadline titles retain enough project context.
3. On mobile/PWA, check card reading order, calendar-first stacking, touch/keyboard scrolling and no sideways overflow.

Stop after CAL.1.1. No CAL.2, FINAL-QA or RELEASE follows automatically.
