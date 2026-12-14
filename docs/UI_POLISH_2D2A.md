# UI-POLISH.2D.2a — Dedicated manuscript preparation

> Superseded scope (2026-12-13): [UI-POLISH.2D.2c](UI_POLISH_2D2C.md) removes Student PDF editing and editable-copy preparation, retains the compact read-only reader and dedicated original-file submission, and cancels 2D.3. This report preserves dated implementation evidence; its editing requirements and next-phase directions are no longer active.


2026-12-13 (Asia/Manila). Local implementation complete; owner acceptance pending. Corrects the modal usability issue reported during 2D.2 testing. No broader 2D.2 acceptance is inferred.

## Implementation

- History's gated Submit PDF entry navigates to `/dashboard/student/pdf?paper=<id>&mode=local`. The route reuses current Student/source authorization and the existing dashboard header/shell, with Back to Research Submissions. Latest eligible copy and historical viewing routes retain their existing behavior.
- A compact local selector validates the existing PDF type/10 MiB/header contract and rechecks source permission. The filename and local/not-submitted status remain visible. Invalid replacement retains the previous source. Replacing a PDF with unfinished edits requires confirmation.
- Preview original is read-only. Quick Edit uses the existing engine and remains mounted when switching to original preview, retaining edits and generated preview state. The selected File and source bytes remain separate from modified output. Finish Editing and Return to Editing retain the existing behavior.
- Reader controls and editing tools share a sticky toolbar, with compact search and secondary editing buttons. Editing disclosures collapse into one details section. Continuous PDF scrolling remains; the dialog/body/footer scroll nesting is removed. Empty outlines allocate no chapter sidebar; desktop sidebar and mobile chapter dropdown are exclusive. Page thumbnails and mobile page tools remain existing implementations.
- Continue with original PDF is available only when there are no unfinished edits or text drafts. It checks the existing revisions gate and captures the revision precondition. The final inline form contains original filename, explicit original-file confirmation, remarks and the existing upload/finalize controls. It contains no viewer/editor. An edited or generated copy cannot silently reach this original submission path. Restoring the original or replacing the source can re-enable the original path.
- Existing upload request keys, capability transfer, cancellation, pending locator/status, uncertain-result handling and finalization remain in the reused component. While an intent/request is active, preparation/replace navigation is locked until its existing controls resolve or cancel it. Leaving a selected local file uses the existing Student navigation guard plus refresh warnings; final-stage remarks require confirmation before returning to preparation.

## Changed files

New: `components/pdf/manuscript-preparation.tsx`, `components/pdf/manuscript-preparation.module.css`, `tests/ui-polish2d2a.browser.cjs`, this report.

Modified:

- `app/dashboard/student/pdf/page.tsx`: local-mode page composition.
- `components/dashboard/student-research.tsx`: dedicated Submit PDF link; removed obsolete modal/preflight presentation state. Revisions remains the existing standalone workflow.
- `components/dashboard/submission-upload-dialog.tsx` and `.module.css`: existing filename retained, default component is now an embedded original-only confirmation form; no modal or PDF preparation is rendered here.
- `components/pdf/pdf-editor.tsx` and `.module.css`: dirty-state notification, compact disclosures and tools supplied to existing reader chrome; editing algorithms unchanged.
- `components/pdf/pdf-reader.tsx` and `.module.css`: shared toolbar slot/sticky controls, compact search, empty-outline handling and exclusive chapter controls.
- `tests/student-submission-tabs.unit.cjs`: History route assertion; `tests/ui-polish2d1a.browser.cjs`: prior integration harness adapted to dedicated preparation/final confirmation.
- Canonical CURRENT, INDEX and SOURCE_OF_TRUTH routing/status.

No new dependency, database/service/repository/authority change, environment setting or MRA/RA source change.

## Verification

| Check | Actual result |
| --- | --- |
| `node node_modules/typescript/bin/tsc --noEmit` | PASS |
| Affected source/tests ESLint | PASS, no warnings |
| `node tests/student-submission-tabs.unit.cjs` | 5 PASS; Submit PDF is a dedicated-page link and history retains its accepted eye/feedback behavior |
| `node tests/ui-polish2d2a.browser.cjs` | PASS: selection/invalid replacement, cancelled/accepted edit replacement, preview/edit retention, text insertion/page rotation, actual generated PDF preview, dirty navigation/refresh and final-remarks guards, edited submission excluded, revision blocking, original SHA-256/remarks/two-step finalize, desktop Light/mobile Dark and no empty outline |
| Adapted `node tests/ui-polish2d1a.browser.cjs` | PASS: selected detail tabs, latest/historical controls, retained reader/evaluation payload, dedicated preparation, original-byte identity and finalization |
| Preservation | Pre-existing files outside the exact changed paths match the pre-edit SHA-256 inventory; no index entries |

Browser checks use actual components/PDF.js with synthetic actions/PDFs and blocked external requests. Desktop Light and mobile Dark captures were inspected; artifacts/hash inventory stay in ignored `test-results/ui-polish2d2a/`. The prior complete 2D.2 engine suite was not replayed: manipulation/state algorithms and dependencies are unchanged. Source/isolated browser evidence does not prove authenticated Next transport, current database/Storage permissions, physical-device or installed-PWA behavior; those are **NOT TESTED**.

## Limits and owner acceptance

Files/edits still live only in this tab. Refresh/navigation discards them after applicable browser warnings; warning support varies. Generated download, official edited submission, IndexedDB recovery and revision references remain deferred to 2D.3. The original-only confirmation uses existing server validation/finalization; no upload occurs merely from selection or editing. Existing [2D.2 PDF/font/feature-preservation limits](UI_POLISH_2D2.md#material-limitations) remain.

Owner checklist:

1. Select Submit PDF from History: confirm dedicated dashboard page, compact initial selection and Back navigation; no modal.
2. Choose a PDF, switch original preview/Quick Edit, add/correct text and manage pages; Finish Editing must show generated bytes and Return must retain state.
3. Cancel and accept Replace PDF with unfinished edits; test invalid replacement and leaving/reloading. Confirm original source bytes remain intact.
4. While edits remain, confirm no original-submit continuation appears, including from original/generated preview. Restore or replace, then continue without editing.
5. Verify final-stage original confirmation/remarks and existing Upload PDF → Submit research/version creation. Test remarks-discard cancellation, incomplete revision requirements and upload failure/status/cancellation behavior.
6. Check desktop/mobile and Light/Dark: no simultaneous chapter controls, no empty outline panel, compact accessible toolbar, continuous pages and no horizontal page overflow. Verify mobile touch/PWA separately.
7. Recheck current Submit PDFs restrictions, latest-copy eligibility and immutable historical viewing/download with authorized accounts.

No staging, commit, push, deployment or hosted operation. FINAL-QA/RELEASE stay on hold. **Stop after 2D.2a.**
