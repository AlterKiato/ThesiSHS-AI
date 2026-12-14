# CAL.1 - Integrated Research Calendar foundation

Date: 2026-12-14 (Asia/Manila). Local implementation complete; owner acceptance pending. CAL.2 has not started. FINAL-QA and RELEASE remain on hold.

Presentation superseded locally by [CAL.1.1 layout refinement](CAL11_LAYOUT_REFINEMENT.md): height-matched agenda, icon refresh, Dashboard bento and two-entry preview. The read architecture and academic rules below remain unchanged.

## Behavior and architecture

- Student `/dashboard/student/calendar` and current MRA/RA `/dashboard/adviser/calendar` share one monthly React calendar. Student Calendar follows Tracker in desktop navigation; eligible advisers receive a designation-aware link. Both use mobile More without replacing primary destinations or requiring desktop tools. No Admin Calendar.
- Compact seven-column month, previous/next, server-derived Manila Today, selected/current dates, colored indicators with textual agenda statuses, keyboard arrows/Home/End, selected-day agenda and upcoming schedule. Desktop columns stack below 850px; existing Paper Scholar/Midnight Scholar tokens and neutral Light typography are reused. No scheduling controls.
- `readResearchCalendarAction` -> strict Zod query -> calendar service -> calendar repository -> Drizzle. Server pages and the Student Dashboard call the same service directly. Every read independently checks active account/current role; MRA/RA designation and RA assignment reuse existing predicates. Students require current active-group membership. Unauthorized group filters fail closed. All read queries use a repeatable-read, read-only transaction. No progress-detail locks or evidence/history DTOs are loaded.
- Visible-month rows come directly from all scoped nonarchived papers and milestones, independent of Tracker's 25-paper directory. A 2,001-row sentinel explicitly fails months above 2,000 entries instead of truncating. Adviser group choices include authorized active groups even without papers. The group filter applies to month, upcoming and overdue queries.
- Effective date is `effectiveDueDate ?? dueDate`; original is `baselineDueDate ?? dueDate`. SQL completion reuses `milestoneCompletionSql()`. Lateness compares effective date with server-derived Manila today independently of completion. Due today is not past deadline. Completed past-deadline requirements remain completed. Extensions show original dates. Computed date outputs are text; date-only client arithmetic/formatting uses UTC as a neutral calendar, avoiding browser timezone shifts.
- Upcoming calendar agenda: first 10 unfinished deadlines from today through the next 89 days, with an explicit additional-results notice. Dashboard query: first 5 from today through the next 6 days; CAL.1.1 presents at most two as a preview with View Calendar. The concise overdue count deliberately says **unfinished** requirements; completed past-deadline entries remain visible in their month. All official entries link to existing role-specific Tracker paper targets; adviser links retain milestone identity.
- A common source-aware `CalendarEntry` base prepares official/group-leader/adviser presentation identity; CAL.1 emits only official milestone entries. No calendar persistence, migrations, template activation, ledger changes or academic mutations.

## Changed paths

New: `lib/research-calendar.ts`, `lib/validations/research-calendar.ts`, `lib/repositories/research-calendar.repository.ts`, `lib/services/research-calendar.service.ts`, `lib/actions/research-calendar.action.ts`; `components/dashboard/research-calendar.tsx` and CSS module; `student-calendar-widget.tsx`; Student/adviser Calendar page/loading routes; `tests/cal1.unit.cjs`, `tests/cal1.browser.cjs`.

Integration: `lib/constants/dashboard-navigation.ts`, `components/dashboard/navigation-icon.tsx`, `app/dashboard/layout.tsx`, `app/dashboard/student/page.tsx`. Documentation: this handoff, CURRENT, INDEX and SOURCE_OF_TRUTH. Existing changes in these files were retained; unrelated pre-existing file hashes were checked against the start baseline.

## Focused evidence

- TypeScript and affected ESLint PASS.
- Five offline groups PASS: Manila midnight/leap/year boundaries and completion/lateness; strict service inputs/seven-day bounds/fresh account denial; actual generated SQL and a 32-project synthetic result without directory pagination; MRA/RA predicates, filtered month/upcoming/count queries and changed/unauthorized group denial; explicit density refusal, bounded widget read and mobile navigation availability.
- Synthetic actual-component Playwright PASS: previous/next/year transition, Today, arrow/Home/End focus, extended date, completed-plus-past-deadline display, adviser group filtering, pending state, empty month, failed-read clearing/recovery, Tracker links, desktop/mobile Light/Dark and no 390px horizontal overflow. Browser requests are intercepted at loopback; no database, environment credentials or hosted service is used. An initial sandbox resolver failure was bypassed only for the isolated harness. Fixture module resolution/VM cycle and locator issues were corrected. Browser verification also identified and verified the pending-state fix.
- Scoped Impeccable detector returned no findings. Existing hooks remain disabled; no design-system/init/variant work was added.
- Source baseline: branch `feature/development`, HEAD `374e0c321876ec139fdcefecbd787087fd2314fd`; index empty. No staging, commit, push, deployment, dependency/schema/provider change, database connection or mutation.

### Synthetic screenshots

Artifacts remain ignored under `test-results/cal1/`; these show actual Calendar/widget components with synthetic data, not authenticated Next.js or the complete dashboard shell.

- [Student desktop Light](../test-results/cal1/student-desktop-light.png)
- [Student desktop Dark](../test-results/cal1/student-desktop-dark.png)
- [Adviser desktop Light](../test-results/cal1/adviser-desktop-light.png)
- [Adviser desktop Dark](../test-results/cal1/adviser-desktop-dark.png)
- [Student mobile Light](../test-results/cal1/student-mobile-light.png)
- [Student mobile Dark](../test-results/cal1/student-mobile-dark.png)

## Short owner acceptance

1. Student: open Calendar from desktop navigation and mobile More; browse months, select dates and use Today. Check theme, agenda stacking, keyboard/focus and no overflow.
2. Compare an existing extended/due-today/completed requirement with Tracker; follow its link and confirm project identity. Check Dashboard's seven-day list/count against Calendar.
3. MRA: select All and an individual active group; confirm both agenda and upcoming entries follow the selection. RA: confirm only currently assigned active groups appear. Ordinary advisers/Admin must not receive Calendar access.
4. Using existing read-only accounts/data, confirm empty/unconfigured groups display meaningfully and Reload recovers from a temporary read failure. Do not create or change academic records for CAL.1 acceptance.

Authenticated Next.js/PostgreSQL execution, actual changed-membership/assignment runtime behavior, hosted and physical-device/installed-PWA acceptance remain NOT TESTED. Offline SQL/adapters and browser fixtures do not establish those results. No full production build was run because page-data work can access configured services; scoped TypeScript/ESLint were used. CAL.2 storage/migration and scheduling remain separately authorized future work. Stop after CAL.1.
