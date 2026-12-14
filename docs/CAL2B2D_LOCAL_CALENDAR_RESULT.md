# CAL.2B.2d - Local Calendar migration installed

Date: 2026-12-14 (Asia/Manila). **Migration and preservation PASS; Student read-path readiness BLOCKED by a separate query error.** One authorized migration execution completed. No Calendar events or fixtures were created. CAL.2C not started; FINAL-QA/RELEASE remain on hold.

## Correction and preflight

The first statement of the existing outer migration transaction is now `SET LOCAL search_path=public`, matching reviewed local/Preview writers. It runs before locks/rechecks and the installed dialect's migration call. Only the writer's transaction changes creation namespace; inspection/new connections retain their configured `pg_catalog,public`. No ALTER DATABASE/ROLE, permanent setting, pg_catalog grant, migration SQL/snapshot/hash or function-local path changed.

Migration 0038's unqualified table/serial/index DDL now targets public. Both foreign-key references, the trigger target and function name explicitly identify public; the function retains its own `pg_catalog, public` search path and invoker/immutable-attribution body. Built-ins remain implicitly searched through pg_catalog when the writer path is public. PUBLIC has no CREATE privilege on public; the verified operator does. No privilege was widened to correct the path.

Fourteen focused groups PASS (nine affected operator checks, including AST verification of transaction-local path ordering, plus five diagnostic groups). TypeScript, affected ESLint and offline exact migration preparation PASS. Mixed ownership, source/ledger/target/backup gates, sanitized diagnostic reporting, rollback/uncertain-outcome behavior and independent readback remain intact. No broad regression suite repeated.

Fresh operator inspection verified localhost/server **::1:5432/thesishs_ai**, OID **16387**, cluster **7652422818440234372**, current/session/database-owner postgres, existing local superuser exception, exact **0037/38** ledger and expected predecessor schema/ownership. PostgreSQL server/tools are 18.4; no other client connections. Preflight found no Calendar relation/function in any schema.

## Fresh private backup

Reviewed --backup procedure PASS: private directory/file ACLs and marker, exact mixed-owner inventory/ownership statements, full decode, SHA-256 and before/after preservation. Validated `evidence.json` exists beside the archive; no old rejected archive was reused.

`C:\Users\admin\AppData\Local\ThesiSHS\backups\cal2b2d-0038-20261214-d28e971c\calendar-0037.backup`

- Size: **268,974 bytes**.
- SHA-256: `f0993078722aa1be4150698e79450179bbb5273bb8b976eabc4147212db6aa2c`.
- Source confirmation: `ff775249b6d81f0e5f0c5ac94b1d39f14cb8f07f48003075c6f91a32903e8cb8`.
- Target fingerprint: `c96c766374c3d811870822947c6c6bedd37b8541352d176a868e64175e59488a`.
- Full restoration remains **NOT TESTED**; no restore performed.

## Execution and durable state

The prepared operator ran **once**, using the fresh archive/hash, reviewed target/source and quiet-window confirmation. It returned `applied-and-independently-verified`, entries 39, existingRecordsPreserved true. Its ledger/table locks, exact predecessor/backup recheck, installed Drizzle/savepoint migration, required new-object grants and all precommit checks passed.

Only `0038_research_calendar_events.sql` applied. SHA-256 remains **`b6c43d7e4ca9eb2eb114900a0f514d5fdf4cf1dd86ee546624f42ad8c7bf49b2`**. Journal timestamp `1797180494823`; durable **0037/38 -> 0038/39**. Original ledger prefix identical. Ordered ledger digest is `f6e05f461e80975c7fc757124995dfaf3ae2ea55fee2694dd1212b522f826fc9`.

The operator created private `migration-result.json`, independently compared a fresh READ ONLY connection, and the separate prepared --readback command returned `durable-readback-PASS`. A final independent comparison to both private receipts passed after runtime reads.

| Verification | Result |
| --- | --- |
| Calendar table, serial sequence, three indexes | Exactly the expected five relations, all public; none elsewhere |
| Guard function | Exactly one, in public; expected body/invoker/owner/search path/ACL and trigger receipt |
| Columns/defaults, serial ownership/definition | Source-parsed transaction verification and independent catalogue receipt PASS |
| CHECK/FK/PK | Six CHECKs, two RESTRICT FKs, one PK, all validated/enforced |
| Index health | Three indexes, valid and ready |
| Explicit column UPDATE ACLs | Exactly description, revision, scheduled_date, scheduled_time, title, updated_at |
| New table / sequence | Zero rows; sequence remains last_value 1, uncalled |
| Existing 43 tables | Counts/content fingerprints match backup, including accounts, groups/memberships, Student QA/Project 173, ten synthetic Students/groups, manuscripts, milestones, revisions and audit history |
| Existing catalogue/ACLs/schema/default ACLs/public sequences | Unchanged |
| Legacy mixed ownership | Upload-intent table/seven indexes still thesishs_local_operator; other approved relations postgres |
| Ledger sequence | 40 -> 41, one expected allocation; no reset/repair |
| Exact-39 Tracker activation identity compatibility | PASS; no activation/backfill performed |

Only the reviewed new-table SELECT/INSERT/DELETE, six-column UPDATE and new-sequence USAGE statements ran. Existing-object rights/owners/roles are unchanged. Local runtime postgres has effective read/write/sequence authority because of its retained owner/superuser exception; these results do **not** establish hosted least-privilege enforcement. PUBLIC/other-principal new-object ACL expansion was rejected by the transactional verifier. Immutable attribution and revision CHECK/source compare-and-increment guards remain intact; behavioral event mutations/stale-write enforcement are deferred to CAL.2C.

## Minimal read-only runtime readiness and limitation

Actual local PostgreSQL service/repository reads used existing synthetic Student QA and current Main Adviser identities through an injected account adapter; the repository still performed current active-account/role/group authority checks. These were not cookie-authenticated browser/Next acceptance tests. Database connections and repository transactions were READ ONLY; aggregate state matched before/after.

- Direct runtime query of the new table: PASS, empty result; no missing-table error.
- Main Adviser month Calendar service/repository read: PASS, 18 authorized groups.
- Student month Calendar and Student Dashboard widget service/repository reads: **FAIL**, PostgreSQL **42702**, `column reference "id" is ambiguous` (existing log confirms the named column). This is a separate read-query defect, not an unapplied schema/missing-table result. No application-source repair was made under this migration scope.

The temporary read harness initially used incorrect relative module paths and an invalid view value; these harness issues were corrected before the real 42702 was identified. The final bounded calls used the real month/widget inputs and actual source. No UI or authenticated workflow PASS is inferred.

Next owner action: separately scope the Student Calendar/widget ambiguous-column query correction and focused read-only verification. CAL.2C event scheduling writes remain unstarted and require further authorization. Hosted migration preparation/publication remains separate; no Preview/Production connection, configuration or deployment occurred.

Only scoped operator/test and operational docs changed. Unrelated dirty work preserved; index empty. No dependency/provider operation, account/group/project modification, Calendar event mutation, Tracker activation, staging, commit, push or deployment.
