# PREVIEW-01 - Defense and data-gathering release preparation

2026-12-14 (Asia/Manila). Prepared locally; publication awaits owner authorization.

## Isolated release

Worktree: `test-results/preview-01/release`, branch `release/preview-01`, base/HEAD `374e0c321876ec139fdcefecbd787087fd2314fd`. No release commit yet; both indexes remain empty. The release consists of unstaged changes and untracked additions in this worktree. Do not publish its current HEAD alone: that would publish the old baseline.

Copied 1,457 current tracked/nonignored source files, preserving all accumulated UI and other accepted changes. No environment files, credentials or private backups were copied. Existing root development source is preserved byte-for-byte, including complete CAL.2 and local migration tooling. The local 0038 database was not connected to or modified. Shared installed dependencies use a local junction; no dependency installation or manifest/lockfile change.

Retained CAL.1/1.1: Student and adviser Calendar, official effective Tracker deadlines and extensions, completion/lateness, current group membership and MRA/RA scope, adviser group filter, month/Today/keyboard navigation, refresh, responsive equal-height calendar/scrollable agenda, and two-entry Upcoming Research Deadlines Dashboard preview from the bounded seven-day query.

Excluded only persistent event schema/0038 SQL and snapshot, calendar manifest/preparation/local execution and diagnostic tooling, event repository/service/dialog, mutation/detail actions and validators, scheduling capabilities/category controls, and their CAL.2 tests. The shared Calendar files were reduced to official-deadline reads. Development retains every excluded file. Historical CAL.2 documents remain dated development evidence, not release migration metadata.

Release journal is the exact committed 0037 journal: 38 entries, 43 schema tables. Schema export and exact local Tracker guard match this boundary. Hosted Tracker activation remains disabled; no templates or milestones are activated/backfilled. The reviewed Preview operator accepts the release source unchanged: source digest `f6b22539e2d08edbc5043c591c7a21b7422ff49d4070020109aac18d67f246c9`. No runtime source or built Calendar server action depends on the event table or event mutation services.

## Fresh Preview observations

- Vercel project `thesishs-ai`, scope `thesi-shs-ai`, expected GitHub repository, Production branch `main`, Node 24.x; no project settings changed.
- Preview-filtered latest deployment `dpl_5i4Gqn7WxzmbFjJAn7PaHcGXHPT1`, Ready, branch `feature/development`, SHA `374e0c321876ec139fdcefecbd787087fd2314fd`.
- Immutable URL: https://thesishs-2m1mipz7s-thesi-shs-ai.vercel.app . HEAD returns 302 to vercel.com, consistent with retained deployment protection; no bypass attempted.
- Fresh remote `origin/feature/development` equals the same SHA.
- Existing reviewed `--inspect --through 0037` operator, using its existing private profile, passes strict target/TLS/cluster/role checks and exact 0037 / 38-entry ledger verification. Target digest `cc928dc83012e434a0c6a463fae13708984256aee0375b287d73bf80dac7205f`; cluster `7678069749886157684`. Ledger sequence 39; no pending migration. Installed runtime rights and non-elevated ownership/DDL boundary checks pass. Standalone inspection is not a new canonical committed catalog receipt (`canonicalVerified=false`); no migration replay is warranted.
- An additional identity-verified, SELECT-only probe confirms `research_calendar_events` is absent. Actual release repository/service reads pass: Student Calendar + widget (one authorized group), MRA Calendar (10 groups), RA Calendar (five groups), rejected foreign group filters, and Admin Calendar denial. Uses existing account adapters and read-only operator connection; this is real PostgreSQL query evidence, not authenticated hosted browser/runtime-login acceptance.

**Migration gap: none.** Other included changes use already installed migrations through 0037. Do not run 0038 or rerun earlier migrations. No new release environment variables or privileges are required for the official-deadline Calendar. No account, membership, project, submission, manuscript, milestone, revision, audit, notification or Storage resets, seeds or recreation are part of publication.

Variable-name/scope inspection shows the existing 30 Preview entries restricted to `feature/development`. Publishing the isolated local branch as a new remote branch would not automatically inherit those branch-scoped values. Keep the existing remote Preview branch destination in the procedure below. Values were not exported or changed. Keep local Tracker activation out of Vercel and preserve existing provider configuration without activation.

Existing Student demo selector expires at `2026-12-09T12:00:00Z`; it is already expired and will remain unavailable December 16. Normal password authentication is preserved. Extending that temporary selector is a separate owner decision; no expiry, accounts or AI approval scope was changed or renewed. Other bounded demo/provider approvals have not been recertified for defense day.

## Focused verification

- TypeScript: standalone no-emit check and production build type checking PASS.
- Affected Calendar/schema/guard ESLint PASS.
- Five CAL.1 offline groups PASS: effective dates/completion, range/widget bounds, membership, MRA/RA SQL scope and foreign-filter denial, density/navigation. Widget query-count expectation updated from five to four because the scheduled-event query is removed.
- Actual-component CAL.1.1 browser check PASS: Light/Dark desktop, mobile, equal-height/scrollable agenda, refresh/pending/error/empty states, bento placement and 0/1/2 preview. Only Calendar wording assertions changed to deadline-only terminology.
- Full normal Turbopack production build PASS: optimized compile, TypeScript, page-data collection, 48/48 static generation and optimization. Node 24.18.0, installed Next 16.4.6. Synthetic non-routable build-only configuration; no hosted credentials/provider calls. A temporary Turbopack root setting resolves the shared local dependency junction; next.config.ts was restored byte-for-byte. This does not prove a future hosted build or effective runtime environment.
- Initial legacy webpack runner rejected existing global CSS selectors; no accepted styles were rewritten to accommodate this alternative bundler. The deployment's normal Turbopack build passed. Initial sandbox permission/resolver failures were resolved through approved read-only/bounded execution.
- Source/journal/schema consistency and absence of event runtime dependencies PASS. All non-Calendar application changes match the development copy exactly. Existing Student, MRA, RA and Admin core workflow implementation/accepted evidence is retained; the successful build covers all four role routes. Previously accepted core workflows were not exhaustively replayed. New authenticated hosted core/UI, actual runtime-login, owner acceptance and physical-device/PWA checks remain NOT TESTED for this candidate.

Evidence: `../preservation.json`, `../consistency.json`, `../hosted-calendar-readiness.json`, `../build-result.json`, `../build.log`, `../final-checks.json`; synthetic browser artifacts inside release `test-results/cal11`. Development file hashes remain in the parent preparation directory, outside release source.

## Exact proposed next operation (not executed)

1. Owner reviews this isolated candidate and authorizes its exact source consolidation into one local release commit, plus (separately or explicitly together) one normal fast-forward Preview publication. Do not stage the development checkout or use its CAL.2 journal. Freeze/review the release allowlist including untracked accepted additions, exclude private/build artifacts, check the complete staged diff, and pin the resulting release SHA. No SHA is invented before that commit exists.
2. Recheck the remote destination tip equals `374e0c321876ec139fdcefecbd787087fd2314fd` (or stop on drift), target routing/protection, existing branch-scoped Preview configuration and exact hosted 0037 ledger. No hosted migration or backup operation is required for this application-only release.
3. From this isolated worktree, after explicit publication authorization, perform exactly one normal push of the pinned release commit to `origin` destination `HEAD:refs/heads/feature/development`. This reuses the existing Preview variable scopes and stable branch alias; it does not advance `main` or alter the development checkout/files. No force push, merge or second CLI deployment. Keep the release branch/worktree as the reviewable source. Later development-branch integration is separately scoped.
4. Observe the Git-triggered deployment immediately: require Preview (never infer from branch alone), Ready and the exact pinned release SHA. Stop on Production/uncertain targeting or build failure. Retain Deployment Protection. Do not automatically retry uncertain publication or create a duplicate CLI deployment.
5. Owner performs bounded hosted Student Calendar/widget, MRA/RA scope and Admin core smoke acceptance one action at a time, using existing accounts/data. Password sign-in is available; any desired demo-selector extension needs its own approval. Preserve academic history and private Storage. Full FINAL-QA/Production RELEASE remain on hold; no CAL.2C or automatic next phase.
