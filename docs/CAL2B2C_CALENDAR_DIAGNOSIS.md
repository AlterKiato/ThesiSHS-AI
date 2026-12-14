# CAL.2B.2c - Calendar execution diagnosis and safe diagnostics

Date: 2026-12-14 (Asia/Manila). **Root cause identified; diagnostic source correction verified. No migration retry or database mutation.** The functional search-path correction is recommended only and remains unapplied. CAL.2C not started; FINAL-QA/RELEASE remain on hold.

## Recovered actual failure

Read-only target identity validation matched `::1:5432/thesishs_ai`, OID `16387`, cluster `7652422818440234372`, current/session/database-owner postgres. Only logging configuration was queried afterward; completed preservation/provenance investigations were not repeated.

Existing local log `C:\Program Files\PostgreSQL\18\data\log\postgresql-2026-12-13_000000.log`, lines 243 onward, records:

```text
2026-12-14 01:55:12 +08 ERROR: permission denied to create "pg_catalog.research_calendar_events_id_seq"
2026-12-14 01:55:12 +08 DETAIL: System catalog modifications are currently disallowed.
STATEMENT: CREATE TABLE "research_calendar_events" (
```

These selected metadata lines contain no credentials or business records. Raw logs/backups were not copied into the repository. Logging uses default error verbosity and a timestamp-only prefix, so a numeric SQLSTATE/application-name/PID correlation is not present in this entry. The error is the insufficient-privilege/system-catalog creation condition (normally SQLSTATE 42501); the numeric code was not independently recovered from this log. Earlier missing-table SELECT errors are application reads, not the migration failure.

**Precise stage:** first 0038 migration SQL statement, specifically implicit serial-sequence creation while processing CREATE TABLE. It is before table/FK/index/function/trigger completion, ledger insertion, grants, post-migration preservation and commit. The unchanged ledger sequence 40 and absent Calendar objects from CAL.2B.2b's independent reconciliation corroborate this stage.

## Root cause and smallest recommended functional correction

The local Calendar operator's connection sets `search_path: "pg_catalog,public"`. The migration's first CREATE TABLE is unqualified and has `id serial`. The first existing schema is therefore the creation target: PostgreSQL attempts to create the implicit sequence in pg_catalog and rejects system-catalog modification. This is an **operator execution-context defect**, not a missing runtime grant or incorrect legacy ownership.

Official [PostgreSQL schema documentation](https://www.postgresql.org/docs/18/ddl-schemas.html) explains the unqualified creation target and implicit pg_catalog lookup. Existing `migrate-local-workspace.ts` explicitly uses `SET LOCAL search_path=public` before DDL. The reviewed Preview Tracker writer likewise sets public before `applyTrackerMigration` (`migrate-preview-tracker.ts`), retaining pg_catalog/public for inspection.

Recommended separately authorized correction: add the same **transaction-local `SET LOCAL search_path=public`** to the exact local Calendar writer before its unqualified migration SQL, preserving quiet-window/locks, identity, source/hash/ledger/backup, immutable function's own explicit path, grants, rollback and independent readback. Review the existing public-schema CREATE authority/trust boundary; do not broaden privileges. Add a focused sequencing check that the writer establishes the creation namespace before the installed dialect runs. No migration SQL/snapshot/hash change, role/grant/ownership operation or enabling system-catalog modifications is needed. This recommendation was **not applied** here.

No controlled live DDL reproduction is needed to establish the cause: log, source execution path and established operator pattern agree. Functional verification of the recommended fix still needs separate execution authorization, fresh target/ledger/quiet-window/private-backup gates and one reviewed attempt. Do not reuse historical approval as permission to retry.

## Diagnostic correction applied

The former catch discarded the error entirely. `executionBegan` was set before the dialect call, so it only yielded UNCONFIRMED and could not identify SQL, grant, ledger or verification failure. Cleanup failures could also mask the original exception.

`calendar-migration-diagnostics.ts` and the local operator now report:

- Named preflight, backup-validation, transaction-initialization, migration-sql, grant, ledger, schema-validation, preservation-check, commit, receipt-write, independent-readback and cleanup stages.
- Exact migration/grant statement ordinal and approved object identifier where applicable. Installed dialect session calls are observed through a proxy; source queries/parameters/transaction callbacks are forwarded unchanged. Ledger setup/read/insert are classified separately from 0038 SQL.
- SQLSTATE through bounded/cycle-safe wrapped-cause traversal, canonical safe error descriptions and the exact reviewed system-catalog denial message. Assertion/type/system failures retain safe categories/codes. Arbitrary messages, raw SQL, parameters, details, paths, stack traces, backup contents and record values are not serialized.
- Distinct not-started, unknown and commit-acknowledged states. Confirmed rollback is reportable only with explicit independent-readback evidence; a driver exception never implies rollback or authorizes retry. Primary errors survive advisory-unlock failure; client-close errors are sanitized too.

No automatic reconciliation mutation/retry, weakening of gates or execution-semantic change was introduced. Existing manual independent readback from CAL.2B.2b remains confirmed unchanged 0037/38; no new durable installation claim is made. The underlying functional defect intentionally remains, so do not run --execute until its separately scoped correction is reviewed.

## Focused verification

`node --require tsx/cjs --test tests/cal2b2c.unit.cjs tests/cal2b1.unit.cjs`: **13 groups PASS** (five new diagnostic groups plus eight affected operator groups). Synthetic failure injection uses the actual installed Drizzle dialect with fake sessions, never a live SQL adapter. It verifies first-statement failure before ledger insertion, later trigger and ledger failures, wrapped SQLSTATE/redaction, grant failure propagation, every reporting stage, transaction initialization and lost commit acknowledgment, no automatic rollback inference/retry, and retained source/target/ownership/backup gates.

TypeScript, affected ESLint and exact offline migration preparation PASS. Migration 0038 SHA-256 remains `b6c43d7e4ca9eb2eb114900a0f514d5fdf4cf1dd86ee546624f42ad8c7bf49b2`; all SQL/snapshots/journal bytes are unchanged. Actual migration/DDL/rollback/release behavior under the diagnostic wrapper is NOT TESTED. No new dependency, backup/restore, grant, ownership, account/data/event operation or Tracker activation occurred.

## Preview implications and stop boundary

This local failure does not prove a Preview incident. Existing Preview Tracker execution explicitly chooses public for its writer and still rejects the appended 0038 tree under its old source pin. A future Calendar Preview operator must preserve an explicit public creation namespace plus separate hosted identity/TLS/operator/runtime/backup/grant/readback gates. Do not change shared hosted configuration, loosen pins or deploy this feature as ready from the local diagnosis. No hosted connection or executor change occurred.

Next action is owner authorization for the narrow local writer search-path fix and its focused verification, with migration execution separately explicit. No retry is performed in CAL.2B.2c. Branch/HEAD/index remain unchanged; unrelated dirty-tree work preserved. No staging, commit, push or deployment.
