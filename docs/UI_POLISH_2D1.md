# UI-POLISH.2D.1 - Student PDF workspace foundation

> Superseded scope (2026-12-13): [UI-POLISH.2D.2c](UI_POLISH_2D2C.md) removes Student PDF editing and editable-copy preparation, retains the compact read-only reader and dedicated original-file submission, and cancels 2D.3. This report preserves dated implementation evidence; its editing requirements and next-phase directions are no longer active.


Date: 2026-12-12 (Asia/Manila). Local implementation complete; owner manual acceptance pending. UI-POLISH.2A/2B/2C/2C.1 are owner-accepted and closed, as confirmed in this assignment. FINAL-QA and RELEASE remain on hold.

Entry placement and the stale Student tab-fixture limitation below are superseded by [UI-POLISH.2D.1a](UI_POLISH_2D1A.md). The PDF foundation, access controls and remaining authenticated/device evidence limits remain applicable.

## Delivered and entry points

Research Submissions retains its existing upload/feedback workflow and adds:

- **Prepare local PDF** when current UI capabilities and submission state permit preparation.
- **Prepare copy of vN** for the latest revision-eligible manuscript only.
- **Preview vN in workspace** in each version's expanded history, alongside the existing View / Download PDF control.

The dedicated `/dashboard/student/pdf` page stays inside the accepted dashboard shell. All three modes use the same continuous reader. Submitted versions are read-only; preparation is a separate browser-memory copy. No edit controls, page manipulation, thumbnails, revision panel, modified PDF generation, persisted draft or submission integration is included.

The reader provides nearby-page canvas rendering, continuous vertical scrolling, current page and direct page navigation, 25?300% zoom, Fit Width/Fit Page, page-level text search with snippets/result navigation, and accessible extracted page text. Zoom overflow stays inside the reading region. Manuscript pages retain their original white paper in both interface themes. Desktop chapters collapse; mobile uses a compact selector. No alternate single-page mode.

Valid internal PDF bookmarks take priority. When none resolve, text extraction checks conservative top-of-page Abstract, Chapters 1?5/roman numerals, References/Bibliography and Appendices headings. Contents pages, dotted leaders, multiple-heading index pages and duplicate section keys are filtered. Detection can miss unusual layouts and is explicitly advisory; ordinary page navigation remains available. No OCR, AI or manual outline editing.

## Reused authority and document boundaries

- `requireRole`, existing current-account/member/project repositories and the existing document signer.
- `createSubmissionUploadRepository(...).locked`, `authorizeUploadContext` and `nextUploadVersion` for preparation: current active Student and email eligibility, current membership, active group, legacy or managed Submit PDFs authority, non-archived project, and first submission/latest Revision Required lifecycle. The read-only callback creates no intent and calls no write operation.
- Draft entry must identify the latest version; it is checked again after signing. Older versions remain viewable without Submit PDFs permission under the existing member-view contract, including archived history.
- `createSubmissionDocumentUrl` keeps Student/default 300-second signing, persisted path/version binding and private Storage. Adviser review remains 1,800 seconds and its existing 1,680-second renewal threshold.
- Existing `DownloadSubmissionButton`, dashboard header/skeleton and semantic tokens. The Adviser viewer remains byte-identical; its native iframe is not sufficient for cross-browser custom chapters/search, so only its access foundations are reused.

Local PDFs are checked for `.pdf`, PDF header and the 10 MiB bound before preview. Remote reads have the same byte bound, no-store/omitted credentials/no-referrer, and cancellation/stale-result guards. Local selection and remote loading recheck server authority. Signed URLs are used for the fetch and are not persisted or logged. Loaded bytes/text live in tab memory until replacement/navigation/reload. A URL TTL does not revoke already downloaded bytes. New loads clear the prior document before requesting access. No automatic retry or silent renewal.

## Necessary dependency and framework integration

One direct dependency: **`pdfjs-dist@6.5.438`**, pinned in package/lock files. Installed with scripts disabled; upstream optional Node canvas packages are represented in the lock. Local Node 24.18.0 satisfies the package's `>=22.13.0 || >=24` engine requirement. This supplies PDF parsing/rendering/text/bookmarks without an additional React viewer library.

The versioned `/api/pdf-engine/[...asset]` route serves only allowlisted installed worker/font/CMap/ICC/WASM assets and license notices. It cannot read manuscripts, environment files or arbitrary paths. Engine assets use immutable versioned caching; manuscript fetching uses no-store. `next.config.ts` traces the required files for deployment packaging; a production deployment/trace artifact has not been tested. No CDN or environment variable.

References inspected: [official PDF.js examples](https://mozilla.github.io/pdf.js/examples/), [API documentation](https://mozilla.github.io/pdf.js/api/draft/module-pdfjsLib.html), [outline source](https://github.com/mozilla/pdf.js/blob/master/web/pdf_outline_viewer.js), [package metadata](https://www.npmjs.com/package/pdfjs-dist), [Apache-2.0 license](https://github.com/mozilla/pdf.js/blob/master/LICENSE). Implementation follows the installed 6.5 types, including its loading-task cleanup API. No upstream viewer source was copied. Package license and bundled third-party notices remain with the traced assets. Existing installed Next page/route guides and project Impeccable guidance were used; the approved academic design remains authoritative.

## Changed files

| Area | Files |
| --- | --- |
| Dedicated route | `app/dashboard/student/pdf/page.tsx`, `loading.tsx` |
| Reader and source lifecycle | `components/pdf/pdf-reader.tsx`, `student-pdf-workspace.tsx`, `pdf-reader.module.css` |
| Existing entry links only | `components/dashboard/student-research.tsx` |
| Server gate/action/input | `lib/services/student-pdf.service.ts`, `lib/actions/student-pdf.action.ts`, `lib/validations/student-pdf.ts` |
| Outline/text helpers | `lib/pdf/outline.ts` |
| Engine assets/dependency | `app/api/pdf-engine/[...asset]/route.ts`, `next.config.ts`, `package.json`, `package-lock.json` |
| Focused tests | `tests/ui-polish2d1.unit.cjs`, `tests/ui-polish2d1.browser.cjs` |
| Documentation | `DESIGN.md`, `docs/CURRENT.md`, `docs/INDEX.md`, `docs/SOURCE_OF_TRUTH.md`, `docs/UI_POLISH_2C1.md`, this report |

## Actual verification

- **PASS:** TypeScript `tsc --noEmit`; affected ESLint.
- **PASS:** new offline service/action tests: view versus preparation permission, unrelated paper/version/member denial, archived/inactive/email/role/lifecycle denial, first local preview, latest-only draft, stale latest version after signing, no signing on initial denial. No real database/Storage involved.
- **PASS:** outline rules, roman numerals, contents/dotted-leader rejection, broken bookmark fallback, case-insensitive page search; engine route version/path traversal/worker response checks.
- **PASS:** actual PDF.js browser execution on synthetic PDFs: local and fetched copies, eight continuous pages, deferred distant canvases, bookmarks/heading fallback, page/chapter navigation, fit/zoom/search, no-text page rendering, password/corruption errors and recovery, permission-denied reload removing old reader, read-only/draft entry and existing Adviser preview controls/iframe source. Four representative captures at 1440px/390px with Light/Dark and browser/emulated standalone attributes; no horizontal page overflow or external requests. These are isolated components, not authenticated dashboard or installed-PWA acceptance.
- **PASS with fixture adapter:** existing `phase5-document-access.unit.cjs` assertions for account/role/member/path/version denial, default 300-second and Adviser 1,800-second signing. Direct invocation failed before assertions because the historical fixture does not mock the current RA repository. A temporary in-memory module adapter makes current RA lookup return none, retaining the suite's existing Main-Adviser scenario and all assertions; no test/source edits or DB credentials.
- **BLOCKED, stale fixture:** existing `student-submission-tabs.unit.cjs` did not reach its three assertions. After resolving the known esbuild sandbox restriction, its broad action mock lacked `rememberStudentProjectAction` and `readAcademicPresentationAction`. These imports predate this assignment. The unrelated fixture is unchanged; no product defect is inferred.
- **PASS, local framework smoke:** isolated Next 16.4.6 dev compilation, engine worker GET 200/javascript, anonymous Student workspace GET 307 to `/login`. No authenticated operation, DB/Storage connection or hosted request. Server stopped. Next regenerated its managed AGENTS header; exact pre-run bytes restored and hash verified.

Artifacts: ignored `test-results/ui-polish2d1/` contains synthetic fixtures, four captures and the preservation baseline. Representative Light desktop and Dark mobile captures inspected. No real manuscripts or records used. The full landing/previous acceptance suites were not repeated.

## Limits and owner manual acceptance

Preview is bounded to 10 MiB and 500 pages, with understandable fallback to original download/external PDF application. Modern browser support is required. Search is text-layer/page-based (one snippet per matching page), not OCR or an occurrence-by-occurrence highlighting engine. Unusual fonts, layouts or image codecs can require external viewing; headings may be absent or uncertain. Passwords are not requested or bypassed. Full authenticated Next/Storage CORS, real database concurrency, actual latest/historical private objects, physical devices/installed PWA, Safari/Firefox and production deployment packaging remain **NOT TESTED**.

On the existing authorized local development environment with already approved synthetic accounts/data:

1. As a Student with Submit PDFs permission and a first-submission or Revision Required project, open **Prepare local PDF**. Select a known synthetic PDF; check page/chapter navigation, search, fit/zoom, continuous scroll and Light/Dark. Confirm preparation has created no submission.
2. Open **Prepare copy of vN** for that project's latest manuscript. Verify the correct version and unchanged original/history. Reload/back clears the tab copy.
3. Open an older version's **Preview vN in workspace** and View / Download PDF. It stays read-only. A member without Submit PDFs permission retains authorized version viewing but cannot open local/draft preparation, including via a direct URL. An unrelated manuscript URL must be denied.
4. Check an archived project, an ineligible latest status, revoked permission and a newer version appearing after entry; preparation/new access should fail closed. Do not infer revocation of previously downloaded bytes.
5. Check bookmark, plain-text heading, scanned/no-text, password-protected and damaged synthetic samples. Unrecognized outline must not block page reading. Confirm errors permit another file or original download.
6. On desktop/mobile Web and installed PWA, check shell/bottom navigation, chapter controls, reading space, keyboard/focus and no page overflow. As an authorized Adviser, confirm existing Preview PDF/Open PDF Separately and revision tools remain unchanged.

No fixtures were created in a database, no manuscript was uploaded/changed, and no migration, environment/provider/hosted operation, staging, commit, push or deployment occurred. Existing dirty-tree work is preserved. Stop here; 2D.2 and 2D.3 are deferred.
