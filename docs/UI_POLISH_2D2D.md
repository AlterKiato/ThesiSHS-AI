# UI-POLISH.2D.2d - Unified manuscript submission workspace

2026-12-13 (Asia/Manila). Local implementation complete; owner acceptance pending. The owner reports **17/17 consolidated 2D.2c checks PASS**. Preview-only PDFs remain the accepted baseline; Quick Edit and 2D.3 stay cancelled. FINAL-QA/RELEASE remain on hold. Stop after 2D.2d.

## Implementation

The structural reference is the actual MRA/RA `app/dashboard/adviser/submissions/ReviewWorkspace.tsx` and `review-workspace.module.css`: document/action grid, minimum-width safeguards, compact panel heading, existing surfaces and responsive stacking. The Student adaptation uses approximately 73/27 on desktop with a 17rem minimum submission panel. The MRA/RA workspace is unchanged.

The selected filename and Replace PDF action share one compact document header. Desktop keeps the shared read-only PDF reader visible beside the Submission panel, with optional remarks, an aligned confirmation checkbox and Submit PDF. Selected-file size is shown without repeating the filename or project title. Existing dashboard header/project subtitle, notifications, themes and navigation are unchanged. Removed repeated preservation copy, numbered stage scaffolding and the full-page Back to preparation step.

Below 1100px, Continue opens a native bottom confirmation sheet. Its geometry follows the existing context Sheet; native modal focus/Escape behavior follows ResearchDialog. The existing embedded ResearchDialog remains the actual form. The renderer stays outside the sheet. One form stays mounted through sheet close/reopen and breakpoint changes, retaining remarks, confirmation, upload identity and the loaded PDF. Closing focuses Continue without opening the keyboard. The sheet provides one scrolling surface, safe-area padding and a compact heading/Close row. Active or unfinished uploads keep confirmation reachable when resizing from desktop; busy/unfinished state blocks dismissal until the existing cancel/status flow resolves it. Success restores body scrolling.

Replacing the PDF validates before replacing the old file and resets confirmation/remarks/revision preparation through the source key. Invalid replacement preserves the previous selection. The existing revision gate is checked to prepare the desktop form and again on mobile Continue; incomplete corrections retain preview and show contextual guidance. No upload starts from selection or reading controls. Submit PDF starts the existing authorized transfer; **Submit research remains a separate official-finalization action**. Existing server validation, authorization, intent/status/renew/cancel, revision preconditions and immutable version creation are untouched. The exact selected File is passed through unchanged. Duplicate messages are consolidated into the existing form result feedback; transfer and finalization progress remain explicit.

## Changed files

- `components/pdf/manuscript-preparation.tsx` and `.module.css`: split workspace, persistent responsive confirmation wrapper, compact document header and revision preparation.
- `components/dashboard/submission-upload-dialog.tsx` and `.module.css`: compact Submission form, selected-file information, remarks/checkbox alignment, action wording and single result messaging. No upload-stage or service architecture change.
- `tests/ui-polish2d2d.browser.cjs`: directly focused synthetic layout/submission regression.
- `tests/ui-polish2d1a.browser.cjs`: updated current checkbox/action labels; `tests/ui-polish2d2c.browser.cjs`: retains viewer checks and routes preparation behavior to the new dedicated test. These accepted broader suites were not replayed in full.
- `DESIGN.md`, `docs/CURRENT.md`, `docs/INDEX.md`, `docs/SOURCE_OF_TRUTH.md` and this handoff: current layout, owner-reported 2D.2c acceptance and evidence limits.

No PDF reader/outline/engine, Student detail, MRA/RA, dashboard shell/header/navigation, server action/service/repository, package manifest/lockfile or database source changes. No dependency, migration, staging, commit, push, deployment or hosted operation.

## Actual verification

- PASS: `node node_modules/typescript/bin/tsc --noEmit`.
- PASS: affected ESLint for the two changed TSX components and three affected/new browser scripts.
- PASS: `node --require tsx/cjs tests/ui-polish2d1.unit.cjs`, covering existing local PDF account/group/project/eligibility gates, view authority, retired editable-copy denial/no signing, role denial, strict inputs and reader/asset rules. Server code is unchanged.
- PASS: `node tests/ui-polish2d2d.browser.cjs` with actual preparation/form/reader and local synthetic PDF/actions. Checks desktop split and sufficient document space, mobile full-width preview/sheet, Light/Dark, 20px checkbox geometry and keyboard activation, no renderer inside sheet, focus return, retained remarks/confirmation/canvas through close/resize, valid replacement reset and invalid replacement preservation. Checks required confirmation, exact filename/remarks, original SHA-256 transfer identity, separate upload/progress/finalization, duplicate-submit protection, permission denial, incomplete revision denial, uncertain-transfer status recovery without another initiation, resize during an unfinished upload, mobile-success scroll restoration and unchanged submitted preview/refresh.
- Six representative captures: desktop and mobile confirmation in both themes, plus mobile preview in both themes. Desktop/mobile Light/Dark screenshots were inspected. Local browser runtime errors and external requests: none in the final focused harness.
- Initial browser assertions exposed an ambiguous accessible panel name and duplicate status text; both were corrected. Final checks PASS. No discontinued editor suite or entire accepted 2D suite was replayed.
- Baseline branch `feature/development`, HEAD `374e0c321876ec139fdcefecbd787087fd2314fd`; index empty. SHA-256 comparison confirms **1,392 pre-existing files outside the exact task paths unchanged**, including adviser, shell, server authority and dependency files. Ignored evidence: `test-results/ui-polish2d2d/baseline.json`, `preservation.json`, `metrics.json` and screenshot/PDF fixtures.

## Representative screenshots

Desktop Light:

![Desktop read-only preview beside Submission panel](../test-results/ui-polish2d2d/workspace-1440-light.png)

Mobile Dark confirmation (PDF renderer remains outside the sheet):

![Mobile Submission sheet](../test-results/ui-polish2d2d/workspace-390-dark.png)

Additional captures: `workspace-1440-dark.png`, `workspace-390-light.png`, `preview-dark.png`, `preview-light.png` in the same ignored evidence folder.

## Limits and owner checklist

The harness uses synthetic actions/Storage targets and isolated components without the real authenticated dashboard shell. Actual authenticated Next/session, private Storage transfer/capability expiry, PostgreSQL finalization/version creation and hosted behavior are **NOT TESTED** here. Real mobile keyboard/safe areas and installed desktop/mobile PWA behavior remain **NOT TESTED**. Existing 2D.2c owner acceptance is retained for its reported scope; it does not prove the new layout. The unchanged viewer retains its existing text-layer, password and 500-page limitations. No browser/device acceptance or durable database success is inferred from mocks.

1. Desktop Web/PWA: select a PDF and inspect the split with existing header/subtitle/navigation. Check one filename/Replace action, readable viewer controls, remarks and checkbox alignment in both themes.
2. Mobile Web/PWA: preview full width, Continue into the compact sheet, use keyboard/scroll/Escape/Close, and reopen without losing remarks. Confirm the PDF renderer remains outside the sheet and navigation/safe areas are usable.
3. Replace the PDF: confirm remarks and checkbox reset, invalid files preserve the old preview, and no upload begins before explicit confirmation.
4. Submit PDF then Submit research: inspect progress, recoverable errors, duplicate prevention, exact remarks/original document and the new immutable version in History. Resize during preparation/upload once.
5. Open a submitted manuscript and verify its unchanged viewer and private access flow. Report PASS/FAIL/BLOCKED. Stop after 2D.2d.
