# CAL.2B.2 - Local Calendar migration blocked before execution

Date: 2026-12-14 (Asia/Manila). **BLOCKED at reviewed backup inventory gate. Migration/grants NOT ATTEMPTED.** Stopped for owner review as directed; no ownership repair, operator change, retry, restore, sequence reset, fixture or Tracker activation occurred. CAL.2C not started; FINAL-QA/RELEASE remain on hold.

## Verified target and preflight

The exact prepared `scripts/migrate-local-calendar.ts --inspect` passed against runtime configuration: localhost resolves to server address `::1`, port 5432, database `thesishs_ai`, OID `16387`, cluster `7652422818440234372`. Current/session user and database owner are postgres, superuser true, matching the reviewed local exception. PostgreSQL server, pg_dump and pg_restore report 18.4. No other database client backends were present; no process was stopped.

Exact ordered installed ledger **0037 / 38 entries** passed, as did the operator's 43-table/column and ledger prerequisite checks. Offline source preparation passed all SQL/snapshot/journal hashes and unchanged predecessor snapshot definitions. Approved 0038 SQL SHA-256 remains `b6c43d7e4ca9eb2eb114900a0f514d5fdf4cf1dd86ee546624f42ad8c7bf49b2`; source confirmation `ff775249b6d81f0e5f0c5ac94b1d39f14cb8f07f48003075c6f91a32903e8cb8`. Target fingerprint: `c96c766374c3d811870822947c6c6bedd37b8541352d176a868e64175e59488a`.

## Private backup and exact discrepancy

The reviewed `--backup` command ran once in an interactive terminal using the reviewed target/source and quiet-window confirmation. Owner-private ACLs and marker passed. Archive retained outside Git:

`C:\Users\admin\AppData\Local\ThesiSHS\backups\cal2b2-0038-20261214-839d27a6\calendar-0037.backup`

- Size: **268,974 bytes**.
- SHA-256: `5e770036cac6fe14b6fe2929e418c0285e1f49fe7990d6cf3472fa32af0f9fcb`.
- Independent archive inspection: full decode PASS; ledger and all expected sequence SET entries present; schema ownership/trigger output present. Restore execution NOT TESTED.
- **Backup acceptance FAIL:** the operator requires `TABLE DATA public submission_upload_intents postgres`. Actual archive entry is `TABLE DATA public submission_upload_intents thesishs_local_operator`.
- Separate READ ONLY live catalogue query confirms that table's actual owner is `thesishs_local_operator` (permanent table). No ownership change was made.
- `evidence.json` was not created. The archive is retained diagnostic evidence, **not an accepted migration prerequisite**. No `--execute` command ran.

This is a mismatch with the prepared backup owner's assumption, not evidence that the table is missing or that the database should be repaired. Whether the mixed ownership is accepted and the inventory verifier should be revised requires separate owner review. The current assignment explicitly required stopping on unexpected preservation prerequisites; the operator and ownership remain unchanged.

## Durable state, preservation and readiness

After the refusal, a fresh exact operator `--inspect` again passed the original **0037 / 38-entry** ledger with the same identity/source/target. Another independent READ ONLY query confirmed 38 ledger rows and both `to_regclass('public.research_calendar_events')` and `to_regprocedure('public.guard_calendar_event_identity()')` returned null.

No migration transaction or grant began, so this is **confirmed pre-migration refusal**, not a claimed rollback or uncertain commit. All database operations performed were read-only inspection or pg_dump; no account, group, Project 173, Student QA, synthetic Student, manuscript, milestone, revision or audit mutation was issued. The completed migration's full before/after preservation comparison was not reached and is NOT TESTED. No sequence reset or cleanup was attempted.

The reviewed SELECT/INSERT/DELETE, six-column UPDATE and sequence USAGE statements were not executed. New schema/index/constraint/trigger/revision/runtime-privilege verification and 39-entry independent catalogue receipt remain NOT TESTED. Existing 38/39 exact-ledger activation source is unchanged; no Tracker activation occurred. Previous offline compatibility evidence is retained without claiming 39-entry installation.

Minimal new-table runtime readiness is **BLOCKED** because the new table does not exist. Calendar/Dashboard readiness was not claimed or exercised; default unified reads retain their documented migration dependency. No calendar events were created/edited/deleted and no authenticated CAL.2C workflow was attempted.

Branch `feature/development`, HEAD `374e0c321876ec139fdcefecbd787087fd2314fd`, index empty. Only this result, CURRENT, DATABASE and INDEX status links were added/updated for the checkpoint. Unrelated files and the prepared operator/source remain unchanged. No hosted connection, dependency/provider operation, staging, commit, push or deployment occurred.
