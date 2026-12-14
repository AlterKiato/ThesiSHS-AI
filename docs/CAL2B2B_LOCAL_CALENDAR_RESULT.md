# CAL.2B.2b - Ownership correction and local migration attempt

Date: 2026-12-14 (Asia/Manila). **Ownership correction/backup PASS; migration attempt failed, independently confirmed unapplied.** No automatic migration retry, restore or destructive recovery occurred. CAL.2C not started; FINAL-QA/RELEASE remain on hold.

## Correction and focused evidence

`scripts/migrate-local-calendar.ts` now derives the exact relation set from the pinned 0037/0038 snapshots. Only `submission_upload_intents`, its PK index, four unique indexes and two secondary indexes belong to `thesishs_local_operator`; all other approved public/drizzle tables/indexes/sequences, including the migration ledger, require postgres. The eight legacy objects have no serial sequence. Live inspection checks exact names/kinds/owners, rejecting missing, unexpected, duplicate and wrongly owned relations (199 predecessor relations).

Archive validation checks the same exact map across TABLE, TABLE DATA, INDEX, constraint-backing indexes, SEQUENCE, SEQUENCE SET and SEQUENCE OWNED BY metadata, plus every table/sequence ownership statement. No arbitrary owner allowlist, ownership/grant change or bypass was added. Receipt/target/source/ledger/quiet-window/preservation/transaction/readback gates remain intact.

Eight focused offline groups PASS, including wrong owner on each of the eight legacy objects, wrong owner elsewhere, missing/unexpected/duplicate relations, archive ownership and completeness, existing receipt/ledger/target/grant/no-retry gates. TypeScript, affected ESLint and exact migration source preparation PASS. A first fresh backup stopped because the initial parser misread standard SEQUENCE OWNED BY metadata; this source-only parser defect was corrected and regression-tested, then verified against actual archive metadata. That rejected archive remains untouched without a receipt. No migration had run at that point.

## Verified target and accepted fresh backup

Fresh exact inspection verified localhost/server `::1`, port 5432, database `thesishs_ai`, OID `16387`, cluster `7652422818440234372`, current/session/database-owner postgres, existing local superuser exception. PostgreSQL/tool version 18.4; no other client connections. Exact predecessor 0037/38 ledger, source hashes, prerequisite schema and mixed ownership PASS.

Source confirmation remains `ff775249b6d81f0e5f0c5ac94b1d39f14cb8f07f48003075c6f91a32903e8cb8`; 0038 SQL SHA-256 remains `b6c43d7e4ca9eb2eb114900a0f514d5fdf4cf1dd86ee546624f42ad8c7bf49b2`. Target fingerprint remains `c96c766374c3d811870822947c6c6bedd37b8541352d176a868e64175e59488a`.

Accepted fresh archive, outside Git with validated private ACLs:

`C:\Users\admin\AppData\Local\ThesiSHS\backups\cal2b2b-0038-20261214-b519d42e\calendar-0037.backup`

Size **268,974 bytes**; SHA-256 **`bce8fbeba7bf549d867e1a135caa88f20c237818190361632cf6bb346ee88890`**. Exact ownership/inventory, full archive decode, source/target binding and before/after aggregate preservation PASS. The reviewed operator produced validated private `evidence.json` in that directory. Restore execution remains **NOT TESTED**. Neither this receipt nor the earlier archive was fabricated or upgraded manually.

## One execution attempt and independent reconciliation

The corrected operator's exact reviewed `--execute` command ran once with this archive/hash, exact target/source and quiet-window confirmation. It reported `UNCONFIRMED: reconcile independently; retain private evidence`, with automaticRetry/destructiveRecovery false. No second migration attempt followed. The existing sanitized catch does not retain the underlying error, so the specific failing statement/check is **unresolved**; no root cause is invented.

A new READ ONLY connection independently inspected the pinned identity and complete source-matching ledger, and compared current state with the validated backup baseline:

| Check | Durable result |
| --- | --- |
| Ledger before / after | **0037 / 38 -> 0037 / 38**, original prefix identical |
| Calendar table, serial sequence and guard function | All absent |
| Existing 43 tables' counts/content fingerprints | Identical |
| Existing catalogue/ACLs/default ACLs/schema ownership | Identical |
| Existing public sequence definitions/values | Identical |
| Legacy table and seven indexes' ownership | Exact reviewed mixed ownership retained |
| Ledger sequence | `last_value=40, is_called=true` before and after; no new gap |
| `migration-result.json` | Not created |

Thus the initial uncertainty is resolved as **no committed migration / unchanged durable predecessor state**, consistent with transactional rollback. No new schema/grant persisted. All existing account, membership/group, Student QA/Project 173, synthetic Student/group, manuscript, milestone, revision and audit rows are protected by the complete 43-table comparison. No event or test fixture was created; no existing-object owner, role or grant was changed.

## Readiness and next boundary

New-table runtime readiness is **BLOCKED**, because 0038 remains unapplied. Post-migration constraint/trigger/revision/privilege and 39-entry catalogue readback were not completed. Existing offline exact 38/39 activation compatibility PASS remains valid; no Tracker template was activated or milestone backfilled. Current runtime is still the documented local postgres exception, not hosted least-privilege evidence.

Stop for owner review of a separately scoped diagnosis of the operator failure. Do not replay the migration, weaken a check, repair the ledger, reset a sequence or restore the backup. No CAL.2C/event scheduling acceptance, hosted operation, dependency/provider request, staging, commit, push or deployment occurred. The backup and all evidence remain private. Only the scoped operator/tests and operational status records changed; unrelated dirty-tree files preserved and index empty.
