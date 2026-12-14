# CAL.2B.1 - Local Calendar operator preparation

CAL.2B.2d: transaction-local public writer path corrected and exact local 0038 installed once with fresh validated backup and independent readback/preservation PASS. [Current installation result](CAL2B2D_LOCAL_CALENDAR_RESULT.md) supersedes the pending execution gates below. Do not replay --execute against the installed 39-entry state. Student Calendar/widget read-query limitation remains separately scoped; CAL.2C not started.

CAL.2B.2c: [diagnosis](CAL2B2C_CALENDAR_DIAGNOSIS.md) recovers the pg_catalog serial-creation failure and adds sanitized stage diagnostics. Do not execute until a separately authorized transaction-local public writer-path correction is reviewed; that functional fix remains unapplied. No retry occurred in the diagnosis assignment.

2026-12-14 CAL.2B.2b delta: ownership checks now require the exact historically reviewed mixed ownership (upload-intent table/seven indexes owned by thesishs_local_operator, other approved relations postgres), comparing live catalogue and full archive ownership metadata against pinned snapshots. Eight offline groups/TypeScript/ESLint PASS; fresh backup/receipt PASS. One migration attempt failed and was independently confirmed unapplied with complete predecessor preservation. [Current result](CAL2B2B_LOCAL_CALENDAR_RESULT.md) supersedes pending execution status below. No automatic retry; the underlying operator failure requires scoped owner review.

Date: 2026-12-14 (Asia/Manila). **Offline preparation complete. Execution NOT AUTHORIZED / NOT TESTED.** No database connection, backup, migration, grant, activation, fixture or hosted operation occurred. CAL.2B.2 requires separate authorization; FINAL-QA/RELEASE remain on hold.

[migrate-local-calendar.ts](../scripts/migrate-local-calendar.ts) prepares one transition: **0037/38 -> 0038/39**. It reuses the existing local identity validator, private-file/ACL checks, aggregate preservation pattern, finite index deparser and installed Drizzle dialect/savepoint technique. Existing Preview/Production executors, application/migration/activation source and dependencies are unchanged.

## Exact source and ledger

| Contract | Reviewed value |
| --- | --- |
| Migration | `0038_research_calendar_events.sql` |
| Journal | index 38; tag `0038_research_calendar_events`; timestamp `1797180494823` |
| SQL SHA-256 | `b6c43d7e4ca9eb2eb114900a0f514d5fdf4cf1dd86ee546624f42ad8c7bf49b2` |
| Previous ordered ledger SHA-256 | `e2010d03e6b8526290407fee72e3927cbe7e982125cf627c984fb6910c3868af` |
| Result ordered ledger SHA-256 | `f6e05f461e80975c7fc757124995dfaf3ae2ea55fee2694dd1212b522f826fc9` |
| Operator source confirmation | `ff775249b6d81f0e5f0c5ac94b1d39f14cb8f07f48003075c6f91a32903e8cb8` |

Source confirmation hashes `JSON.stringify(calendar-migration-manifest.json)`; its artifact map validates every SQL/snapshot/journal byte. Ordered ledgers hash `{hash,createdAt}` records. Actual IDs must be positive safe increasing integers; historical sequence gaps remain allowed. Missing/reordered/altered rows, unexpected counts and already-applied 39-entry state refuse execution. Source line-ending drift also refuses; do not repin merely to pass.

The snapshot adds only `research_calendar_events` to 43 existing tables: serial PK, two RESTRICT FKs, six checks, two secondary indexes and immutable-attribution trigger/function. [CAL.2A](CAL2A_RESEARCH_EVENTS.md) owns the field/security contract. No academic data rewrite, backfill or template activation exists.

## Target, runtime and privileges

Only direct development loopback `localhost`/`127.0.0.1`/`::1`, port **5432**, database **thesishs_ai**, OID **16387**, cluster **7652422818440234372**. DNS must resolve exclusively to `127.0.0.1`/`::1`; the server address must also be loopback. Current/session user and database owner must all be **postgres**, superuser true. Fresh `--inspect` returns the exact target fingerprint; historical installation evidence is not current identity proof.

Configuration comes privately from existing `.env`, with process environment precedence, through `databaseConfiguration`. It must resolve to the existing development/direct/runtime postgres and non-TLS loopback exception. Any admin URL, hosted stage, Production NODE_ENV, Vercel variable (even `VERCEL=0`), different role/endpoint/transport or identity mismatch refuses. No configuration is rewritten. Backup/execution require PostgreSQL server and reviewed tools **18.4**. Other client backends must be stopped for the separately authorized quiet window; no process was stopped here.

Prepared grants are exactly:

```sql
GRANT SELECT, INSERT, DELETE ON TABLE public.research_calendar_events TO postgres;
GRANT UPDATE (title, scheduled_date, scheduled_time, description, updated_at, revision)
  ON TABLE public.research_calendar_events TO postgres;
GRANT USAGE ON SEQUENCE public.research_calendar_events_id_seq TO postgres;
```

These are redundant for local owner/superuser postgres: **they do not constrain effective superuser authority or prove least privilege**. Existing service authority and immutable UPDATE trigger remain essential. Existing account/group/member/designation/assignment row-lock and audit rights are retained. New-object grants to other principals, including PUBLIC/default ACL expansion, cause rollback rather than silent revocation. Hosted distinct runtime roles/effective privileges require separate preparation; this operator cannot target them.

## Backup and preservation

After execution authorization, establish a quiet window through independent readback and compatible app restart. Prepare an owner-private directory outside every Git tree using existing private ACL procedures. Its `owner.json` must contain exactly:

```json
{"scope":"local-calendar-0038","target":"<fresh inspect target>","source":"ff775249b6d81f0e5f0c5ac94b1d39f14cb8f07f48003075c6f91a32903e8cb8"}
```

`--backup` validates marker/ACLs with `privateFile`; creates a custom pg_dump of public and drizzle preserving ownership/ACLs, data/history/ledger/sequences; checks all 43 TABLE DATA entries plus ledger and all SEQUENCE SET entries, schema ownership/trigger output, SHA-256 and full `pg_restore --file=NUL` decode with no restore target. Fresh aggregate state must match before/after dumping. Private `evidence.json` binds source, target, complete ledger/catalogue/ACL digest, row fingerprints and sequence state. Existing files are never overwritten. Restore execution remains NOT TESTED.

Execution requires this receipt to be under 24 hours old and match the current predecessor exactly. All 43 tables protect actual current Student/MRA/RA/Admin accounts, Student QA/group/Project 173, ten synthetic Students/groups, manuscripts, milestones, revisions and audit history without assuming historical IDs/counts. Only aggregate fingerprints/counts leave PostgreSQL; record payloads/credentials are not printed.

Prerequisites check the exact 43-table set and snapshot column names/types/nullability, ledger shape without custom triggers/rules, and exact ledger. Preservation covers predecessor rows, columns/defaults, constraints, indexes, owners/ACLs, routines, noninternal triggers, policies/rules, schema/default ACLs and sequence definitions/values. The fresh backup catalogue binds the baseline; this is not a replay proof of every historical SQL expression.

## Atomic application and independent readback

Execution takes the existing advisory-lock namespace with step 38, locks the ledger exclusively and all 43 tables in sorted SHARE order, then rechecks quiet-window/version/identity/source/ledger/backup state. The installed dialect receives **only migration 0038** inside its savepoint under one outer transaction. Existing schema/table IF NOT EXISTS statements encounter verified ledger objects; no initializer or earlier migration is replayed.

Before commit, source-parsed temporary comparison objects verify new columns/defaults/checks; exact FKs/indexes, serial ownership/default/definition, trigger/function body/owner/invoker/search path and ACL restrictions are checked. The temporary table is dropped. The new event table must be empty and its sequence uncalled; all predecessor state and the 38-row ledger prefix must remain unchanged. Exactly one normal ledger serial allocation is expected; public sequences must not change. No fixture is inserted.

After commit, private `migration-result.json` records the verified transaction catalogue. A **new READ ONLY connection** independently compares exact identity/39 ledger/new catalogue/empty table/sequence/preservation before success. `--readback` supports later comparison to that receipt. A receipt alone does not prove durable commit.

Any failure after application begins reports **UNCONFIRMED**, including COMMIT/readback/receipt-write failure. Retain evidence and quiet window; obtain scoped read-only reconciliation if no result receipt exists. No automatic retry, restore, drop, ledger edit or sequence reset occurs. Sequence allocations can survive rollback, including the ledger sequence; retain/explain any gap without setval. Real rollback/durability behavior is NOT TESTED here.

## Commands for review only - not executed

CAL.2B.2 must explicitly authorize target inspection, private backup and exact migration/grants. Use a private interactive terminal at repository root. Replace bracketed paths/hashes with fresh evidence.

```powershell
node --require tsx/cjs scripts/migrate-local-calendar.ts --inspect

node --require tsx/cjs scripts/migrate-local-calendar.ts --backup --directory "<absolute private directory>" --pg-bin "<reviewed PostgreSQL 18.4 bin directory>" --confirm-target "<fresh inspect target SHA256>" --confirm-source ff775249b6d81f0e5f0c5ac94b1d39f14cb8f07f48003075c6f91a32903e8cb8 --confirm-quiet-window yes

node --require tsx/cjs scripts/migrate-local-calendar.ts --execute --backup-file "<absolute private directory>\calendar-0037.backup" --confirm-backup "<fresh backup SHA256>" --confirm-target "<fresh inspect target SHA256>" --confirm-source ff775249b6d81f0e5f0c5ac94b1d39f14cb8f07f48003075c6f91a32903e8cb8 --confirm-quiet-window yes

node --require tsx/cjs scripts/migrate-local-calendar.ts --readback --receipt "<absolute private directory>\migration-result.json"
```

Required before execution: separate owner authorization; unchanged reviewed source/operator; fresh exact target/runtime exception and 38-entry predecessor/schema; trusted 18.4 tools; private writable ACL-validated directory; fresh decoded backup/receipt/hash; writer exclusion. A mismatch is a stop, not permission to broaden pins. Do not automatically proceed to functional tests, Tracker activation, hosted preparation or the next phase.

## Offline evidence and limits

- Source preparation: PASS, exact artifacts/additive snapshot/ledger digests.
- `node --require tsx/cjs --test tests/cal2b1.unit.cjs`: six groups PASS, Postgres constructors intercepted. Source drift; exact ledger/refusals; local configuration/activation identity and default-off/hosted restrictions; preservation/backup mismatches; mocked single dialect step/exact grants/failure propagation without retry; quiet-window/version/argument guards. Lock/savepoint/new-connection wiring is checked statically.
- TypeScript and affected ESLint: PASS. Import-only check: PASS without invoking an operator mode. No browser or unchanged broad feature suite repeated.
- Actual target/roles/tools/ACLs/backup creation, PostgreSQL deparser/DDL/trigger/grant/rollback/concurrency/durable readback, authenticated Next, hosted and device acceptance: **NOT TESTED**. No current database-state claim is made.

Prepared on `feature/development`, HEAD `374e0c321876ec139fdcefecbd787087fd2314fd`; index empty. Existing dirty work preserved. Stop after CAL.2B.1.
