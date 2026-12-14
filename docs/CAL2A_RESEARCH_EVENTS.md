# CAL.2A - Research event scheduling and migration preparation

Date: 2026-12-14 (Asia/Manila). Source implementation and offline preparation complete; authenticated runtime acceptance NOT TESTED. CAL.1/CAL.1.1 are owner-accepted and closed per this assignment. No database connection, mutation, migration/grant/initializer execution, hosted/provider operation, staging, commit, push or deployment occurred. CAL.2B has not started. FINAL-QA/RELEASE remain on hold.

## Implemented behavior

Current eligible Group Leaders can schedule for their server-derived current active group; ordinary Students can read. Current MRA and assigned RA accounts can schedule for one authorized active group, explicitly selected when viewing All groups. Adviser scheduling/edit/delete controls retain the existing desktop-tools presentation restriction; Student leader scheduling works on mobile. Event details show title, category, Manila date/optional time, group, creator name and optional description. The existing ResearchDialog handles creation/editing/deletion confirmation, pending/dirty/focus states and local validation feedback. Stale, denied and uncertain writes block further saves until close/refresh; there is no automatic retry.

The shared calendar retains its routes/navigation, month/Today/date keyboard controls, equal-height desktop panels, scrollable agendas, responsive themes and refresh icon. All/Official/Group/Adviser filters apply server-side to visible-month and upcoming events; adviser group scope applies to all queries. Distinct IDs (`milestone:paper:milestone`, `event:id`) are never merged. Official dates/completion/extensions/lateness still use canonical Tracker predicates. Scheduled activities have no milestone completion/overdue fields. The official unfinished-overdue summary stays explicitly separate.

Upcoming Research Activities combines scheduled events with unfinished official deadlines in chronological date/time order (date-only entries first on a shared date). The seven-day Dashboard query retains its five-row bound, with the accepted two-entry preview, optional time/category and official project disambiguation. Calendar upcoming remains bounded to ten entries over 90 calendar days, with a disclosure; visible months fail explicitly above 2,000 combined records rather than truncate. Activities dated today remain in the calendar-day upcoming horizon even if their time has elapsed; past-date activities remain available through month browsing and are never academic overdue requirements.

## Architecture and safeguards

Pages/Actions -> strict Zod -> services -> repositories -> Drizzle. Calendar reads recheck active account/current role and existing Student membership or MRA/assigned-RA predicates in a read-only repeatable-read transaction. Read-side `canSchedule` is presentation metadata; mutations independently use `managedGroupAuthority(...).isLeader` or `lockGroupReviewAdviser`, never delegated task permissions.

Mutation order follows existing account -> designation (advisers) -> group -> membership/assignment -> event locks, with bounded lock/statement timeouts. Student create derives the active group under the account lock and rechecks membership/leadership under locks. Event hints are rechecked after group/event locks. Edit/delete require original creator plus current scheduling authority, active group and exact revision. No MRA override or successor takeover. Source, creator and group are server-derived/immutable; strict edit schemas reject attempted attribution changes. Writes and existing activity-log entries share a transaction. Post-commit revalidation failure does not convert a confirmed write into failure.

## Prepared schema and exact source state

Migration: `db/migrations/0038_research_calendar_events.sql` (journal index 38, timestamp 1797180494823), generated offline with the installed Drizzle tooling. Snapshot `0038_snapshot.json` adds one table to the 43-table predecessor; every existing table definition is unchanged.

Table `research_calendar_events`: serial id; required group/user FKs with RESTRICT; immutable `group_leader`/`adviser` source; trimmed 1-200 title; date 1900-01-01 through 9998-12-31; nullable minute-precision time without timezone (Asia/Manila); nullable description up to 5,000 characters; timezone-aware created/updated timestamps; nonnegative integer revision. Group/date/id and creator indexes. A pinned invoker trigger rejects identity/group/creator/source/created-at changes; PUBLIC function execution is revoked. No old data is updated and no milestones are copied.

| State | Exact ledger manifest SHA-256 |
| --- | --- |
| Predecessor: 0000-0037, 38 entries | `e2010d03e6b8526290407fee72e3927cbe7e982125cf627c984fb6910c3868af` |
| Proposed: 0000-0038, 39 entries | `f6e05f461e80975c7fc757124995dfaf3ae2ea55fee2694dd1212b522f826fc9` |

0038 SQL SHA-256: `b6c43d7e4ca9eb2eb114900a0f514d5fdf4cf1dd86ee546624f42ad8c7bf49b2`.

[Source manifest](../scripts/calendar-migration-manifest.json) pins every SQL/snapshot/journal byte and the minimum privilege contract. Exact artifact hashes bind the current reviewed bytes; rerun preparation after any future Git checkout/export or line-ending processing before execution, and review drift rather than repinning merely to pass. Source history is not applied-state evidence. Existing regular-local/Preview 0037 installation records remain historical; neither was inspected in CAL.2A.

Offline review command (no credentials/DB imports):

```powershell
node --require tsx/cjs scripts/prepare-calendar-migration.ts
```

### Minimum privileges

For the separately verified runtime role: table SELECT/INSERT/DELETE; UPDATE only `title,scheduled_date,scheduled_time,description,updated_at,revision`; USAGE only on `research_calendar_events_id_seq`. Retain existing account/group/membership/designation/assignment row-lock and audit SELECT/INSERT privileges. No UPDATE on immutable identity, TRUNCATE, sequence UPDATE/SELECT, schema CREATE, grant options, PUBLIC/browser grants or direct trigger-function execution. Keep Supabase Data API disabled. Apply grants only under separately authorized CAL.2B target/role verification.

### Compatibility decisions

- `lib/research-tracker-activation.ts` now recognizes two explicitly pinned complete ledgers: original 38 and additive 39 entries. Full ordered hash/timestamp validation and existing development/loopback/exact identity/opt-in/Vercel refusal remain. Neither manifest acceptance activates a template or proves migration installation. Altered/additional ledgers are rejected by offline tests.
- Existing Preview `--through 0037` source contracts require exactly 38 artifacts and refuse the new tree. They were deliberately not repinned into an unrelated 38->39 upgrader. Existing historical 0030/0033 operators remain unchanged.
- Current Production initializer likewise pins `trackerSource("0037")`, 38 entries/43 tables and its reviewed grant/catalog routines. It is incompatible with this appended source tree until separately reconciled. Never replay it against an existing database; no new Production initialization or hosting is authorized.
- The minimal compatibility additions here are the dual exact local activation pin and source-only 0038 preparation/privilege manifest. There is **no ready executable 0038 live operator** in this handoff. CAL.2B must review the narrowly scoped operator delta below before any execution; this is an explicit remaining operational gate, not a reason to weaken old guards.

## Reviewable local CAL.2B plan - not executed

1. Obtain applicable local-only execution authorization for exactly 0038 and runtime grants; independently verify the intended regular-local loopback target. Expected historical pins are localhost:5432/thesishs_ai, OID 16387, cluster 7652422818440234372, existing local postgres exception. Recheck them live; a mismatch stops. Hosted targets/operator/runtime roles/TLS retain separate gates.
2. Run the offline preparation command and bind its exact hashes above. Freshly verify the complete ordered 38-entry predecessor, source prefix, journal time, current schema/catalog/ownership/ACLs and absence of the new table/function/trigger. Reject partial/different/already-applied states without replay or ledger repair.
3. Prepare/review a **single 0037/38 -> 0038/39 operator delta**, reusing existing identity, private backup, advisory/ledger locking, transaction, privilege and independent-readback helpers. Do not use Drizzle Kit push/migrate, old empty-target initializers or a generic latest-schema loop. Old Preview/Production tooling must remain refusing until its separately scoped reconciliation. No live command is supplied as runnable in CAL.2A.
4. Establish the approved quiet window and private verified backup/recovery evidence using the existing DATABASE procedure; capture all predecessor rows/history/catalog/ACLs/sequences and ledger prefix. Exclude incompatible writers. Do not create calendar fixtures as preparation.
5. Under the reviewed operator, lock/recheck identity and predecessor, apply only this exact SQL and approved minimum grants in one transaction, append the exact Drizzle ledger row once and verify table/constraints/indexes/trigger/function privileges and preservation before commit. No template activation/backfill or old-row changes. Any failure rolls back; sequence allocations are not reset. Uncertain commit requires reconciliation, never automatic replay.
6. Independently read back through a fresh connection: exact 39-entry ledger/catalog, empty new table, unchanged predecessor rows/history/sequences except legitimate separately recorded allocations, minimum ACLs/Data API disabled and compatible runtime. Then perform separately authorized bounded real PostgreSQL/service and owner workflow checks. A source/mock PASS does not satisfy these checks. Retain Preview publication and Production initialization as distinct future authorizations.

## Runtime dependency

Default unified Calendar and Dashboard activity reads require the new table. Until 0038 is installed, they return an explicit availability/migration-readiness error; missing-table failures are not swallowed as an empty schedule. Other Dashboard cards remain usable. An explicit official-only read does not need the event table. No feature-flag system, startup/build migration or automatic fallback changes academic logic. Do not publish this source as a working scheduled-event feature before target migration/grant/runtime readiness is established.

## Focused offline evidence

- TypeScript and affected ESLint PASS; offline Drizzle check PASS; source manifest preparation PASS; scoped Impeccable detector returned no findings.
- Eight new offline groups PASS: real dates/time/title/description validation and forged-field rejection; current leader/adviser group/creator authority; no-write revision conflict and single-attempt uncertainty; generated row-lock/write/audit contracts and archived/denied adviser scope; delegated/former/inactive leader denial; actual Student repository current-group derivation and server-attributed creation SQL; mixed event ordering/category/group query scope; additive migration/immutable trigger/least-privilege plan and exact 38/39/tampered ledger guard.
- Five affected CAL.1 offline groups PASS, updated only for the additional scheduled query. Existing CAL.1 and CAL.1.1 synthetic actual-component browser checks PASS (navigation/Today/keys, official semantics, group filter, stable failure/empty/pending geometry, 30 selected/10 upcoming records, bento alignment/project switch/links).
- CAL.2A synthetic actual-component browser PASS: Student create/date-only/detail/edit/delete confirmation, adviser explicit group/optional time, ordinary-member read-only, mobile adviser read-only and Student scheduling, server-filtered categories, uncertain-save blocking, two-entry mixed Activities widget and equal-height desktop Light/Dark panels. In-memory adapters emulate reads/writes; no database fixture or real account was created. Initial fixture ordering/duplicate-locator issues were corrected.

Actual PostgreSQL DDL, trigger enforcement, grants, transaction rollback/concurrency, authenticated Next runtime and hosted/device acceptance remain **NOT TESTED**. Source schema pins and fake SQL results are not live authorization evidence. No full build was run against configured services.

### Synthetic screenshots

Ignored `test-results/cal2a/` artifacts show actual components with synthetic adapters/server slots, not the full authenticated shell:

- [Student Calendar Light](../test-results/cal2a/student-calendar-light.png), [Dark](../test-results/cal2a/student-calendar-dark.png)
- [Adviser Calendar Dark](../test-results/cal2a/adviser-calendar-dark.png)
- [Student creation](../test-results/cal2a/student-create-light.png), [Adviser creation](../test-results/cal2a/adviser-create-dark.png), [Details](../test-results/cal2a/event-details-light.png)
- [Mobile Student creation](../test-results/cal2a/student-mobile-create.png), [Mobile adviser viewing](../test-results/cal2a/adviser-mobile-light.png)
- [Compact Student Dashboard](../test-results/cal2a/student-dashboard-light.png)

## Changed files

New: `db/schema/research-calendar-event.ts`, migration SQL/snapshot 0038; `lib/repositories/calendar-event.repository.ts`, `lib/services/calendar-event.service.ts`, `components/dashboard/calendar-event-dialog.tsx`; `scripts/prepare-calendar-migration.ts`, `scripts/calendar-migration-manifest.json`; `tests/cal2a.unit.cjs`, `tests/cal2a.browser.cjs`; this handoff.

Extended: schema index/journal; calendar types/validation/service/repository/Actions; shared Calendar TSX/CSS; Student widget; Student/adviser calendar page descriptions; exact local activation guard; CAL.1/CAL.1.1 browser adapters and CAL.1 query-count expectation. Status/contracts: CURRENT, INDEX, DATABASE, DEPLOYMENT, SOURCE_OF_TRUTH. Existing unrelated dirty-tree work and prior migration SQL/snapshots were preserved; index remains empty. Stop after CAL.2A.
