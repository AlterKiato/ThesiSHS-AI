# UI-POLISH.2D.1a - Student submission detail refinement

> Superseded scope (2026-12-13): [UI-POLISH.2D.2c](UI_POLISH_2D2C.md) removes Student PDF editing and editable-copy preparation, retains the compact read-only reader and dedicated original-file submission, and cancels 2D.3. This report preserves dated implementation evidence; its editing requirements and next-phase directions are no longer active.


Date: 2026-12-12 (Asia/Manila). Local implementation complete; owner manual acceptance pending. Supersedes [2D.1](UI_POLISH_2D1.md) entry placement. No automatic 2D.2 work; FINAL-QA and RELEASE remain on hold.

## Implemented

- History retains its existing disclosure, version/date/status/remarks, History/Revisions tabs, Milestones and Submit PDF. Removed standalone local/copy/preview links and detailed feedback/evaluation/download actions. Each version has an eye link to `/dashboard/student/submissions/<submissionId>` using the existing Adviser link class, `context-row`, 18px eye, tooltip and version-specific accessible name. Existing feedback deep links route to the corresponding detail page.
- Detail page has Back to Submission History with project/version context, the existing dashboard header, version/date/status/remarks, download and four compact tabs. Manuscript is default. Visited panels stay mounted; the PDF worker/bytes are not reloaded when switching tabs.
- Manuscript reuses the actual 2D.1 reader. Only the latest preparation-eligible version shows **Prepare a copy of vN**, leading to the existing authorized draft route. Wording explicitly says preview only and Quick Edit unavailable. No editing engine, recovery store or PDF generation.
- Feedback uses the selected version's released narrative and existing `FeedbackContent`. Evaluation uses the existing Student action/service and a shared extraction of the existing evaluation presentation. No new academic interpretation, private recommendation or unpublished result exposure. A successful empty result remains distinct from unavailable data.
- Revisions shows only released requirements queried for this submission/paper. It does not retrieve project-wide cycles or response history. Read-only requirements link to the existing standalone Revisions management workflow; response/edit/freeze rules are unchanged.
- Submit PDF automatically previews its newly selected original using the existing reader inside the upload dialog. Permission is rechecked before preview. The original `File`, revision precondition, intent/recovery/cancellation, direct transfer and explicit finalization are retained. Preview failure does not bypass upload validation or require edited output. No upload occurs just from choosing a file.
- Reader navigation is now a non-form control group with Enter handling, so embedding it cannot nest forms or trigger upload from page/search controls. The current-page indicator handles a short document's final page at the scroll boundary. Mobile keeps its chapter dropdown; the desktop outline toggle stays hidden even inside the upload dialog's button styles.

## Reused and security boundaries

MRA/RA `VersionRow`/detail/ReviewTabs were structural references only; no MRA/RA file changed. Reused NavigationIcon, Adviser link styling, DashboardHeader, SubmissionStatus, DownloadSubmissionButton, FeedbackContent, ResearchDialog, the actual PDF reader and existing upload workflow.

The detail service validates the submission ID, reuses `readStudentPdfContext` for current Student document membership, and projects only Student metadata. Latest-copy visibility uses the same server preparation gate and rechecks again when that route is opened. Historical or submission-restricted members keep authorized viewing/downloading without a preparation link.

Feedback uses the existing repository with an exact submission-ID list and final release/status filtering. Evaluation still goes through `getStudentEvaluationAction`; the existing original-submitter, active member/account/group, selected paper/submission/version/feedback and finalized-result restrictions remain authoritative. Shared evaluation content is an extraction of existing presentation, not a new data path.

The new read-only revision repository binds both paper and selected submission in SQL, requires current active Student membership and existing email eligibility, and joins only released Revision Required feedback/items. It does not query all project revision cycles, individual responses, private notes or recommendations. No schema, indexes, migration, authorization setting or response workflow changes. Project-level locks used by the existing preparation gate are retained; no database connection was used during this assignment.

## Changed files

| Area | Files |
| --- | --- |
| New detail route | `app/dashboard/student/submissions/[submissionId]/page.tsx`, `loading.tsx` |
| Detail interface | `components/dashboard/student-submission-detail.tsx`, `student-submission-detail.module.css` |
| History | `components/dashboard/student-research.tsx`, focused `.versionEntry` rules in `student-ui.module.css` |
| Shared evaluation presentation | `components/dashboard/student-evaluation-content.tsx`, `student-evaluation-dialog.tsx` |
| Local preparation/upload | `components/pdf/local-pdf-preparation.tsx`, `components/dashboard/submission-upload-dialog.tsx`, `submission-upload-dialog.module.css` |
| Reader integration | `components/pdf/student-pdf-workspace.tsx`, `pdf-reader.tsx`, `pdf-reader.module.css` |
| Version-scoped loading | `lib/services/student-submission-detail.service.ts`, `lib/repositories/student-submission-detail.repository.ts` |
| Focused checks | `tests/ui-polish2d1a.unit.cjs`, `tests/ui-polish2d1a.browser.cjs`, repaired `tests/student-submission-tabs.unit.cjs` |
| Contracts/handoff | `DESIGN.md`, `docs/CURRENT.md`, `docs/INDEX.md`, `docs/SOURCE_OF_TRUTH.md`, `docs/UI_POLISH_2D1.md`, this report |

Dependencies, package/lock, environment and MRA/RA sources: unchanged.

## Actual verification

- **PASS:** TypeScript `tsc --noEmit`; affected ESLint and scoped whitespace checks.
- **PASS:** new offline detail-service and generated-SQL checks: selected-version DTO, exact feedback ID list, release/status filtering, permission-denied entry, latest/historical preparation visibility, private-path/recommendation exclusion and exact selected paper/submission/member/account revision predicates. No query was executed against PostgreSQL.
- **PASS, 4:** repaired existing History/tab SSR fixture. It now uses actual React state and current URL/active-project hooks through narrow mocks, rather than obsolete positional state seeds. Missing account/action fixture assumptions are fixed. The old invalid-project loading assertion was reconciled with the pre-existing explicit unavailable-project message. Checks cover empty/ungrouped/invalid/selected revision states, eye links for two versions, removed standalone actions, retained Milestones and Submit PDF.
- **PASS, 12:** existing `stu-opt.unit.cjs` authority, narrative, narrow evaluation and draft-navigation boundaries.
- **PASS:** focused actual-component browser check with real PDF.js and synthetic action/transfer adapters: selected-version tabs and evaluation request binding, historical/restricted copy controls, back/copy URLs, reader DOM retained with no PDF refetch across tabs, local preview in Submit PDF, direct page/search controls without upload, no nested form, exact original-file transfer hash, and one upload/one finalization preserving the revision precondition. Light desktop 1440px and Dark mobile 390px (emulated standalone attribute), with three captures under ignored `test-results/ui-polish2d1a/`; captures inspected. Startup uses a bounded 20-second allowance for the actual worker.
- **PASS:** existing focused `ui-polish2d1.browser.cjs` reader regression: bookmarks, heading fallback, continuous/deferred pages, page/chapter/search/fit/zoom, protected/corrupt/no-text recovery, read-only/draft access, representative Light/Dark browser/emulated-standalone layouts and unchanged Adviser preview controls.

Browser/SSR esbuild checks ran outside the known Windows ancestor-directory sandbox restriction. All browser external requests were blocked. No real account, private manuscript, Storage upload, provider request or hosted action. No full landing or broad release suite repeated.

## Limitations and owner acceptance

Authenticated Next route/Server Action transport, real PostgreSQL/Storage/CORS, installed PWA/physical devices and owner visual acceptance remain **NOT TESTED**. Browser transfer/finalization success is mocked, and does not prove a real submission. Existing reader limits (10 MiB/500 pages, text-layer/page search, conservative headings, modern-browser support, no password bypass) remain. No Quick Edit engine is included.

Using existing authorized synthetic accounts/data in the local development environment:

1. Open History and use the eye on latest and historical versions. Confirm correct version/date/status/remarks and back destination; History/Revisions, Milestones and Submit PDF remain usable.
2. On each detail page, load Manuscript and switch through all four tabs. Confirm the PDF remains loaded; feedback, evaluation and requirements belong to that version only. Check keyboard Arrow/Home/End tab navigation.
3. Compare submitter, ordinary/restricted member and unrelated account. Verify evaluation visibility follows existing rules, unrelated detail/PDF access is denied, and latest-copy preparation appears/opens only when currently allowed. Historical files remain read-only and downloadable.
4. Through Submit PDF, choose a synthetic original and preview/search/navigate it. Reader controls must not upload. Use the existing Upload PDF then Submit research flow and verify the correct new version/history, with original bytes unchanged. Check existing unfinished-upload recovery/cancel behavior as applicable.
5. Check Light/Dark desktop, mobile Web and installed PWA reading/scroll/focus behavior; confirm the existing standalone revision-response workflow and MRA/RA pages remain unchanged.

No staging, commit, push, deployment, migration, dependency or environment change, hosted operation or next phase. Unrelated working-tree content remains preserved.
