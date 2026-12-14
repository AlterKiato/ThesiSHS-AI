# UI-POLISH.2D.2 — Student PDF Quick Edit

> Superseded scope (2026-12-13): [UI-POLISH.2D.2c](UI_POLISH_2D2C.md) removes Student PDF editing and editable-copy preparation, retains the compact read-only reader and dedicated original-file submission, and cancels 2D.3. This report preserves dated implementation evidence; its editing requirements and next-phase directions are no longer active.


2026-12-13 (Asia/Manila). Local implementation complete; owner acceptance pending. Assignment confirms 2D.1/2D.1a accepted for tested scope, latest 8/8 PASS. This checkpoint stops before 2D.3; FINAL-QA/RELEASE remain on hold.

## Delivered

- Existing authorized View / Download PDF opens a synchronous blank tab, clears its opener, sets no-referrer, then resolves the existing signed access action. Failure closes the untouched placeholder; a blocked popup gets a useful message. No permanent URL is introduced.
- Expanded History has safely flattened, version-specific released narrative feedback, one line with CSS ellipsis and empty/unavailable states. Pending or mismatched decisions remain excluded. Eye links remain the full-detail route.
- The existing local Submit PDF preparation and latest eligible copy workspace now host Quick Edit. Historical manuscripts remain in the read-only reader. No authority/service/repository changes.
- Select, Add Text (pointer/touch placement plus keyboard-accessible default placement), PDF.js text-layer phrase correction, Times Roman/Helvetica/Courier, size/color/bold/italic, desktop coordinate/box adjustments, rotate, confirmed delete with final-page protection, desktop thumbnail drag/drop and Move earlier/later.
- Stable original page IDs anchor overlays through page operations. Chapter destinations and visible page numbering are mapped to the remaining order. Chapters and collapsible desktop Pages remain separate sidebars; mobile keeps continuous pages/chapter dropdown and compact current-page operations.
- Serializable in-memory editing model with up to 50 undo snapshots, redo and confirmed Restore Original (also undoable). Text draft cancellation is explicit. Dirty DOM markers reuse Student navigation guards; beforeunload and source replacement guards warn about unsaved state. There is no persistence.
- Bounds/selected-area warnings are nonblocking. Unsupported standard-font characters get a validation message. Scanned pages retain manual text/page tools; unsuitable text orientations fall back to Add Text.
- Finish Editing saves a modified copy client-side, then reopens those actual bytes in the existing read-only reader. Return to Editing retains edits. Failure retains source/state. Original upload File and two-step finalize remain unchanged. Edited download/submission controls are absent.

## Paths and dependency

New: `lib/pdf/editing.ts`, `components/pdf/pdf-editor.tsx`, `components/pdf/pdf-edit-layer.tsx`, `components/pdf/pdf-editor.module.css`, `tests/ui-polish2d2.unit.cjs`, `tests/ui-polish2d2.browser.cjs`, `public/licenses/pdf-editing.txt`, this handoff.

Extended: `components/pdf/pdf-reader.tsx` and `.module.css`, `student-pdf-workspace.tsx`, `local-pdf-preparation.tsx`; `components/dashboard/student-research.tsx`, `student-ui.module.css`, `student-submission-detail.tsx`, `submission-upload-dialog.tsx`; `app/dashboard/student/submissions/DownloadSubmissionButton.tsx`; `tests/student-submission-tabs.unit.cjs`; `package.json`/lock; canonical CURRENT/INDEX/SOURCE_OF_TRUTH.

Added exact `pdf-lib@1.17.1` with four installed packages; `pdfjs-dist@6.5.438` was already present. npm metadata and installed license confirm MIT; [official browser examples](https://pdf-lib.js.org/) and [document API](https://pdf-lib.js.org/docs/api/classes/pdfdocument) support in-browser modification. No native service or fontkit is needed for the built-in fonts. License notices for pdf-lib/runtime dependencies are included in `/licenses/pdf-editing.txt`; PDF.js notices remain in the existing engine assets. Browser bundling and project TypeScript checks passed with current Next.js/React. No Next build or dependency security audit is claimed.

## Actual evidence

All fixtures/actions are synthetic and external browser requests are blocked. No authenticated database/Storage or hosted writes occurred.

| Check | Result |
| --- | --- |
| `node node_modules/typescript/bin/tsc --noEmit` | PASS |
| Affected TypeScript/TSX and test ESLint | PASS |
| `node --require tsx/cjs --test tests/ui-polish2d2.unit.cjs` | 4 PASS: state/history; generated PDF/source-byte identity/bookmark/link/form retention; fonts/bounds; invalid/signed rejection |
| `node tests/student-submission-tabs.unit.cjs` | 5 PASS, including safe released version preview and ellipsis rule |
| `node tests/ui-polish2d2.browser.cjs` | PASS: signed-action new-tab plumbing, actual text-layer correction, insertion/formatting, 90-degree rotation and 75% zoom native-coordinate checks, reorder/undo/redo/restore, generated PDF reopening, mobile controls/delete/final-page guard |
| Existing affected `node tests/ui-polish2d1a.browser.cjs` | PASS: selected detail/read-only history, retained tab reader, evaluation payload, Submit PDF preview, no nested form/accidental submit, exact original transfer bytes and two-step finalize |

Inspected desktop Light editing and mobile Dark screenshots; three editor captures are in ignored `test-results/ui-polish2d2/`. Browser coordinate comparisons allow approximately one screen pixel of pointer rounding. The new-tab test uses a synthetic Window adapter; owner should verify native popup behavior. esbuild-based checks require the existing Windows sandbox exception for ancestor-path resolution. Unexecuted: authenticated Next transport/private Storage, real account permission transitions, physical devices, installed-PWA behavior, hosted acceptance. No unchanged broad suite was repeated.

## Material limitations

- Visual overlay only; covered text remains in the source content stream and can be searched/extracted. White covers are unsuitable for colored/patterned backgrounds. No secure redaction, OCR, paragraph reflow or font matching.
- A single line is supported per text box. Built-in fonts have limited Latin encoding; unsupported characters are rejected. The editable SVG uses browser font substitutes; the generated read-only preview is authoritative for final font appearance.
- The source document and original page references are retained rather than copied into a new document. Synthetic reference-based bookmarks, a link annotation and standard form values survived generation. Links/bookmarks targeting deleted pages, numeric page destinations and complex forms may need repair in the source document; this is disclosed in the editor and deletion confirmation. No comprehensive document-feature fidelity is claimed. Signed PDFs/XFA are rejected; password-protected PDFs require an unlocked copy. Forms are not interactively editable in this viewer.
- Mobile has no page rearrangement or coordinate fields. Arbitrary rotated/vertical source text, multi-line/large selections use manual Add Text fallback. 500-page reader and existing 10 MiB source limits remain. PDF processing consumes tab memory.
- Reload/navigation discards edits after applicable browser warnings. Browser warning behavior varies. No IndexedDB, cloud draft, generated download or official edited submission exists yet. Existing Upload PDF deliberately sends the original, as stated beside the tools.

## Owner manual acceptance

1. On an authorized Student detail page, open View / Download PDF; confirm a new tab and preserved detail page. Try blocked popups and unavailable access.
2. Expand two History versions: verify each released preview, short text, long ellipsis and no-feedback state; eye opens full details.
3. Open a local PDF in Submit PDF and a latest eligible manuscript copy. Confirm historical copies have no editing tools; check a disallowed/latest-non-revision account cannot enter an editable copy.
4. Add text and correct a short phrase; vary font/style/color/size, zoom and rotate. Review generated preview, then Return to Editing. Confirm layout warnings allow continuation and unsupported characters preserve the draft.
5. Rotate, drag/reorder or use Move earlier/later, delete, undo/redo, restore; verify edits stay with source pages, chapter destinations/page numbers update and final-page deletion is disabled.
6. On mobile Web/PWA, test touch placement/correction, formatting, rotate/delete, chapter dropdown and no horizontal overflow. Confirm desktop-only controls are absent.
7. Try a scan, protected/corrupt PDF and a PDF with bookmarks/links/forms; assess the disclosed preservation limits. Test leaving/reloading with unfinished edits. Confirm the existing original upload remains unchanged and no edited-download/submission action appears.

No staging, commit, push, deployment, hosted operation, migration or 2D.3 work was performed. Branch `feature/development`, observed HEAD `374e0c321876ec139fdcefecbd787087fd2314fd`; unrelated pre-existing dirty work remains.
