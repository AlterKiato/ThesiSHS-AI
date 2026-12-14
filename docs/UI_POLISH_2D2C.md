# UI-POLISH.2D.2c - Preview-only PDF workspace

2026-12-13 (Asia/Manila). Local implementation complete; owner visual/workflow acceptance pending. Entry branch `feature/development`, HEAD `374e0c321876ec139fdcefecbd787087fd2314fd` (verified this assignment). No staging, commit, push, migration, deployment or hosted operation. FINAL-QA/RELEASE remain on hold. Stop after 2D.2c.

## Owner decision and resulting behavior

Student PDFs are read-only. Quick Edit, text overlays/corrections/formatting, page manipulation/thumbnails, undo/redo/restore, generated PDFs and latest-version editable-copy preparation are removed. The retired `draft` input is rejected by the strict schema, so old editable-copy URLs fail closed. No new route replaces it. UI-POLISH.2D.3 is **cancelled**, including editing autosave/recovery, edited download/submission and editing revision-reference panels. Corrections belong in external applications. Earlier dated handoffs retain evidence with a supersession notice.

All local, latest and historical previews retain the same PDF.js Layout A reader: continuous progressive pages, native document orientation, embedded bookmarks, conservative chapter detection, collapsible desktop outline/mobile dropdown, page input and previous/next, fit/zoom, on-demand search, extracted-page text, remaining-viewport sizing and graceful unsupported/scanned/no-outline handling. Empty outlines consume no sidebar. Mobile controls wrap without overlap and keep readable fit labels. White manuscript pages and semantic Light/Dark surfaces remain.

History Submit PDF retains its dedicated page: select -> preview -> Continue -> remarks/explicit confirmation -> authorized upload -> Submit research. Replacement validates before replacing the selected file; invalid replacement preserves it. Filename remains visible and confirmation names the original selected PDF. The exact File stays in tab memory until upload starts, and the original bytes are transferred unchanged. Selected-file abandonment and remarks guards remain. Revision eligibility/preconditions, existing intent/transfer/status/cancellation/uncertain-result handling and official finalization/version creation are unchanged.

The selected-version detail retains Manuscript, Feedback, Evaluation and Revisions tabs, immutable original previews, released version-specific content, private access refresh and View / Download PDF in a protected new tab. Prepare a Copy is removed. Concise released-feedback History previews and ordinary revision response management remain. No MRA/RA or global header/navigation/shell source changed.

## Changed paths and dependency cleanup

- Shared reader/access: `components/pdf/pdf-reader.tsx`, `pdf-reader.module.css`, `student-pdf-workspace.tsx`; `lib/validations/student-pdf.ts`, `lib/services/student-pdf.service.ts`, `lib/actions/student-pdf.action.ts`.
- Preparation/confirmation: `components/pdf/manuscript-preparation.tsx`, `manuscript-preparation.module.css`, `components/dashboard/submission-upload-dialog.tsx` (retained historical filename; inline form).
- Detail action/DTO: `components/dashboard/student-submission-detail.tsx`, its CSS module, `lib/services/student-submission-detail.service.ts`.
- Removed exclusive editing source: `components/pdf/pdf-editor.tsx`, `pdf-editor.module.css`, `pdf-edit-menu.tsx`, `pdf-edit-layer.tsx`, unused former `local-pdf-preparation.tsx`, `lib/pdf/editing.ts`, `public/licenses/pdf-editing.txt`. Import/caller inspection confirmed these belonged only to discontinued Student editing; ordinary reader/navigation remains.
- Removed editing tests: `tests/ui-polish2d2.unit.cjs`, `ui-polish2d2.browser.cjs`. Replaced mixed editing-phase `ui-polish2d2a.browser.cjs` / `ui-polish2d2b.browser.cjs` with `ui-polish2d2c.browser.cjs`, porting retained selection/replacement, navigation/remarks guards, revision blocking, original-file confirmation/hash/transfer/finalization and compact viewer checks. Updated retained `ui-polish2d1.unit.cjs`, `ui-polish2d1.browser.cjs`, `ui-polish2d1a.unit.cjs`, `ui-polish2d1a.browser.cjs` for retired copy mode and compact reader labels.
- `package.json` / `package-lock.json`: removed `pdf-lib@1.17.1`, exclusive `@pdf-lib/standard-fonts`, `@pdf-lib/upng` and their exclusive `pako@1.0.11` installation. `pako` remains through ExcelJS/JSZip where required. `pdfjs-dist@6.5.438` and existing engine assets/license endpoint remain. No replacement dependency. Npm offline uninstall used `--ignore-scripts --no-audit --no-fund`; four packages removed.
- Updated `DESIGN.md`, `docs/CURRENT.md`, `docs/INDEX.md`, `docs/SOURCE_OF_TRUTH.md`, `docs/THESISHS_PROPOSED_DEVELOPMENT_SEQUENCE.md`; added this handoff and supersession notices to dated 2D.1 through 2D.2b PDF reports.

## Actual verification

- PASS: TypeScript `tsc --noEmit`; affected ESLint (changed source and retained/new tests).
- PASS: `node --require tsx/cjs tests/ui-polish2d1.unit.cjs`: local upload-account/group/project/lifecycle gates, current membership/version viewing, retired draft rejection/no signing, role denial, bookmark/chapter/search rules and engine asset allowlist.
- PASS: `node --require tsx/cjs tests/ui-polish2d1a.unit.cjs`: selected-version released DTO, private-field exclusion, access denial and scoped revision SQL predicates (generated SQL, no database).
- PASS: five `tests/student-submission-tabs.unit.cjs` rendering checks, preserving eye links, History feedback privacy and ordinary Revisions. Initial sandbox esbuild ancestor-path denial was resolved by narrowly approved local execution; no product failure.
- PASS: `tests/ui-polish2d2c.browser.cjs`, real local components/PDF.js with synthetic actions: no edit controls, dedicated History link, local preview/replacement/rejected replacement, no upload from reading controls, abandoned-selection and remarks guards, revision gate, explicit original confirmation, exact filename/remarks, SHA-256 transfer identity and separate finalization. Submitted refresh/denial clears prior preview; new-tab download uses the selected ID and clears opener (synthetic destination).
- PASS: retained `tests/ui-polish2d1a.browser.cjs`: latest/historical version content, tabs retaining the loaded canvas, released evaluation request payload, restricted evaluation, local preview and unchanged-original upload/finalize.
- PASS: retained `tests/ui-polish2d1.browser.cjs`: actual PDF.js embedded bookmarks/heading fallback, eight continuous/progressive pages, chapter/page/fit/zoom/search, scanned/password/corrupt fallback, denied reload and submitted read-only mode. A stale historical status-label assertion was corrected to the current compact label.
- Representative desktop 1440px/mobile 390px in both themes PASS in the isolated consolidation harness. Four captures and measurements: `test-results/ui-polish2d2c/preview-*.png`, `metrics.json`; additional retained reader/detail captures stay in their own ignored test-result folders. Inspected desktop Light/mobile Dark screenshots. At 1000px viewport height the consolidation harness leaves about 823px desktop / 686px mobile reading area. This harness omits the real dashboard shell and is not full authenticated layout acceptance. No browser runtime errors or external requests in the final focused checks.

No discontinued editing suite was replayed. Baseline SHA-256 inventory is retained in ignored `test-results/ui-polish2d2c/baseline.json`; pre-existing files outside the task allowlist are unchanged, and the Git index remains empty.

## Evidence limits and owner acceptance

Authenticated Next/session transport, actual private Storage capability/expiry/download, PostgreSQL finalization and durable new-version creation, hosted execution, physical devices and installed PWA behavior are **NOT TESTED** this assignment. Service/mock/browser checks preserve the existing calls and predicates but do not prove those environments. Browser-emulated standalone themes are not installed-PWA acceptance. Original-PDF upload recovery remains the existing locator-based workflow; selected files themselves are not persisted. PDF.js still limits preview to 500 pages, requires a readable text layer for search/detection and does not bypass password protection. These reader limitations remain unchanged.

Owner checklist:

1. From History, open Submit PDF; select and replace a PDF. Check filename, read-only preview, Back warning and absence of Quick Edit/Prepare a Copy.
2. Check continuous scrolling, bookmarks/detected chapters, no-outline fallback, page input/previous-next, search and fit/zoom on desktop/mobile in Light/Dark.
3. Continue, verify exact selected filename, remarks and required confirmation; upload then officially submit once. Check the new immutable version in History.
4. Open latest and historical eye links; check all four tabs, version-specific content, private access refresh and new-tab View / Download PDF.
5. Check real mobile Web/PWA safe areas and desktop Web/PWA geometry. Report PASS/FAIL/BLOCKED; no automatic next phase or release.
