# CAL.2B.3 - Student Calendar query correction

Date: 2026-12-14 (Asia/Manila). **Affected read paths PASS.** Migration 0038 remains installed; no migration preparation/execution was reopened. No Calendar event mutation or CAL.2C work occurred. FINAL-QA/RELEASE remain on hold.

## Root cause and change

The Student group-directory projection computes `canSchedule` with a nested group_members/users join. Drizzle's single-table projection renderer strips table qualifiers from interpolated column objects even inside that SQL expression. The original users.id/group_members.id references therefore became ambiguous `id` references in the nested join (42702); unqualified correlated group references were also unsafe. MRA/RA use a simple true projection and did not enter this Student branch.

`lib/repositories/research-calendar.repository.ts` now uses explicit static `leader_member`/`leader_account` SQL aliases throughout that nested join and explicit `research_groups.id`/`leader_member_id` correlation. The actor ID remains parameterized. Conditions are unchanged: leader-managed group, matching leader-member ID/group/actor, active Student role and existing email-verification eligibility. Student membership/active-group WHERE predicates, MRA/RA scope, official deadline semantics, categories, ordering and bounds are unchanged. No service/auth/UI source or database schema/privilege change was needed.

`tests/cal2a.unit.cjs` adds an actual Drizzle-generated SQL regression check for the qualified nested join/correlation and retained membership/active-group predicates. Nine focused offline groups, TypeScript and affected ESLint PASS. Only directly related projected expressions were inspected; no repository-wide refactor.

## Local read-only runtime evidence

Verified existing local target identity: ::1:5432/thesishs_ai, OID 16387, cluster 7652422818440234372. Existing Student QA, current MRA and an existing active RA were used; no account/fixture creation. Actual service/repository reads used READ ONLY connections/transactions and existing current-account/role/group predicates.

| Path | Result |
| --- | --- |
| Student QA month Calendar | PASS, exactly one current active group; leader metadata retained |
| Student Dashboard widget | PASS, same one-group scope and five-row service bound |
| MRA Calendar | PASS, 18 authorized groups |
| RA Calendar | PASS, exactly two currently assigned active groups |
| Student/RA foreign group filters | Denied |
| All/Official/Group/Adviser filters | PASS for each tested read path; returned sources/scope correct |
| Upcoming bounds | PASS, widget <=5, Calendar <=10 |

Sequential headless-browser verification used **in-memory sessions signed by the existing application JWT function** for those existing accounts. Actual localhost GET requests exercised the normal JWT/current-account/role checks and rendered Student Calendar, Student Dashboard Upcoming Research Activities, MRA Calendar and RA Calendar successfully. No password-login/session persistence claim is made; tokens/cookies were never logged or saved. Browser traffic allowed only localhost GET/HEAD; two non-read Student requests were blocked. No Calendar refresh/mutation action was invoked. Screenshots/device/visual redesign acceptance were not required or claimed.

No ambiguous-column error occurred in the successful affected runtime reads. Calendar results/events are currently fixture-limited; this does not prove scheduling mutation, stale-write or event-creation workflows. Those remain CAL.2C scope.

Independent aggregate row fingerprints for **all 44 public tables** match before/after the complete service/browser run, including existing account/group/project/audit records and the empty Calendar table. Read-only results are in ignored `test-results/cal2b3/runtime.json`; no private data/session assets were packaged. No role/owner/grant change, Tracker activation, event creation, provider/hosted operation, backup/restore, dependency, staging, commit, push or deployment occurred. Unrelated dirty work preserved; index empty. Stop after the read correction.
