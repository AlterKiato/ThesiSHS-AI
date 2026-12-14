# DEMO-A capture utility

2026-12-09 (Asia/Manila). Uses installed `@playwright/test`; no application or dependency change.

Run from the repository root in PowerShell. Use only an explicitly selected deployed HTTPS origin and owner-approved synthetic accounts **and all records visible to those accounts**. `--synthetic-approved` records that confirmation; it does not inspect whether data is fictional.

```powershell
$demoUrl = 'https://thesishs-ai-git-feature-development-thesi-shs-ai.vercel.app'
node scripts/demo-capture.mjs --url $demoUrl --role student --synthetic-approved --manual --mobile
node scripts/demo-capture.mjs --url $demoUrl --role mra --synthetic-approved --manual --submission 22 --clearance-paper 16 --mobile
node scripts/demo-capture.mjs --url $demoUrl --role ra --synthetic-approved --manual --submission 20 --mobile
node scripts/demo-capture.mjs --url $demoUrl --role admin --synthetic-approved --manual --mobile
```

Manual mode opens an unrecorded browser. Complete deployment protection and normal app authentication, then press Enter in the terminal. Use the correct MRA or assigned RA account; both use adviser routes. No synthetic JWTs are created and no authentication/eligibility checks are bypassed. For protected headless automation, a pre-existing owner-approved protection secret may be supplied locally through `DEMO_PROTECTION_BYPASS`; the tool never creates protection exceptions or changes provider configuration. Never paste the secret into chat or a tracked script.

For automated password login, replace `--manual` with `--credentials C:\PRIVATE\accounts.json`. Expected private JSON: role keys (`student`, `mra`, `ra`, `admin`), each containing `email` and `password`; existing PR7 `users` arrays also work with explicit `--account ID`. Alternatively, `--sessions C:\PRIVATE\sessions.json --account ID` accepts an owner-selected genuine PR7 session receipt with an `accounts` array (`role`, `id`, `cookie`). Sessions may expire; the tool stops without retrying. Authentication files remain private and must never be put in the output directory. Use private files with restrictive Windows ACLs.

Optional: `--out C:\LOCAL\Demonstration` (must be outside the repository), `--only dashboard`, `--hold 6`, `--dry-run`, `--help`. Capture is sequential with one browser and one recorded page at a time. Mobile captures the first two selected features at 390 × 844 with touch emulation. Desktop uses 1920 × 1080. Current PNGs and videos retain the viewport size. Each run gets a fresh UTC timestamp directory, so originals are preserved.

Default output: `%TEMP%\ThesiSHS-DEMO-A\<UTC timestamp>\<role>\`. Each feature contains `screenshot.png` and original `recording.webm`. `manifest.json` records role, feature, viewport, relative filenames, request blocks and limitations. No session state, HTTP traces, request/response bodies, signed URLs or raw browser errors are saved. Email text, token-bearing URL text and form fields are visually blurred; review all media before sharing because automatic redaction is not a complete personal-data detector. Video starts only after authentication; it retains initial navigation/loading frames and then at least four seconds of the settled view. No media conversion tools are added.

Only exact source-reviewed read-action exports discovered in that deployment's static scripts are allowed through the capture POST guard. The own-project preference action may set its existing browser cookie; no workflow/database mutation is allowed. Unknown IDs, message-read acknowledgements, submissions, permission saves, decisions, clearance, publishing, AI generation and off-origin requests are blocked. If a future build changes its reference format, it fails closed and reports blocked requests. Some client panels can therefore be unavailable even though the feature exists in the application. App SSR reads, ordinary authentication/limiter activity and existing server behavior still occur; this is not a database preservation audit.

Coverage includes Student dashboard/group/permissions/projects/tasks/notes/submission history/revisions/Tracker/repository; MRA and RA dashboards/groups/submissions/Tracker/messages; Admin users/designations/groups/repository/readiness/reports/export controls/logs/announcements. Optional adviser submission captures add the review workspace, Revisions and Academic Completion tabs. Route or tab capture proves its displayed state, not an executed academic action. Submission IDs and actual assignments must be checked for each dataset.

`--clearance-paper 16` adds the existing printable clearance page for that paper as an authorized MRA read. It does not open the print dialog or grant clearance. Adviser submission captures also open the AI Research Assistant interface without generating content; availability checks do not reserve quota or call a provider. `--only` accepts a comma-separated list of feature names for focused repeats.

PDF signing/viewing, downloads/exports, expanded assignment dialogs, evaluation editing, AI generation and saved revision responses require a separately scoped or owner-assisted pass. No mutation follows this utility. Existing AI generation and deferred Live Mode must not be represented as newly verified; Student guidance remains static. Mobile media is browser emulation, **not installed-PWA or physical-device testing**.

Prepared media (2026-12-09): `C:\Users\admin\Documents\ThesiSHS-Demo\DEMO-A-2026-12-09\START_HERE.md` indexes 45 latest views across all four roles, with 51 original PNG/WebM pairs preserved. `capture-index.json` and per-run manifests retain limits. Initial takes use full-page PNGs and may briefly reframe the final video frames at screenshot time; use the preceding settled viewing section. The current viewport-only screenshot behavior passed one focused hosted capture and local video playback. One dashboard video per role also decoded/played locally; not every video was watched. Syntax, focused read-action unit checks, ESLint and media-header checks passed. Some history panels remain blocked; PDF content, generated AI responses, exports and workflow actions remain uncaptured. Selected review contexts displayed Live AI unavailable; no provider request or inference about other approved contexts followed.

Focused checks:

```powershell
node --check scripts/demo-capture.mjs
node tests/demo-capture.unit.cjs
node node_modules/eslint/bin/eslint.js scripts/demo-capture.mjs tests/demo-capture.unit.cjs
```
