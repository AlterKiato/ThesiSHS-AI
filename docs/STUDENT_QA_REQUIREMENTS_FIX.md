# Student PDF requirements feedback and local QA fixture

2026-12-13 (Asia/Manila). Current owner assignment: "UI-POLISH.2D.1 - Fix Submission Requirements and Prepare Dedicated Student QA Account"; this is a later correction, not a rewrite of the historical PDF foundation batch with the same label.

## Confirmed defect and correction

Reproduced locally with the actual preparation component and PDF.js: Check requirements executed the asynchronous action, but a failed response was rendered outside the confirmation panel, below the tall reader. In the 1000px test viewport the alert began at y=984 and was clipped. The panel returned to the same generic prompt, creating the appearance of no response. This is a general failure-feedback placement defect; it does not require a specific PDF. The owner's original account/project state was not supplied, so no additional account-specific backend cause is inferred.

Requirement loading, satisfied outcomes and errors now appear inside Submission. The check action has an explicit disabled/loading label; mobile Continue opens confirmation while checking so its result stays visible. Closed academic state and missing official correction responses have distinct explanations. The existing current local-PDF access gate is rechecked along with revisions; permission/project changes fail closed. Existing File/remarks remain mounted on a failed recheck, while both the submit control and its handler block upload until requirements are satisfied. File selection errors also appear above the reader. Mobile feedback reserves room for Close. No prerequisites, server authorization, upload/finalization, immutable versioning or private Storage rules were weakened.

Changed implementation: `components/pdf/manuscript-preparation.tsx`, its CSS module, `components/dashboard/submission-upload-dialog.tsx`. Added `tests/student-pdf-requirements.browser.cjs`; updated CURRENT/INDEX and this handoff. No dependency, migration, hosted operation, AI request, staging, commit, push or deployment. FINAL-QA/RELEASE remain on hold.

## Dedicated local QA account

- Student QA Tester, `student.qa@thesishs.test`, ID **350**; Student, active, email verified and institutionally confirmed.
- Group **Student QA Research Group**, ID **140**; STEM / A / **2026-2027**; sole Student member and Group Leader (membership **104**).
- Existing Main Research Adviser: **adviser adviser**, ID **5**. Existing assigned Research Adviser: **adviser2 adviser another**, ID **10**. No designation was replaced.
- Project **Student QA - Synthetic First Manuscript**, ID **173**, Draft, not archived. Created through the existing `createStudentResearch` service; applicable institutional template **2** assigned all **six** milestones normally. No milestone verification, manuscript upload or academic decision was performed.
- Final independent readback: **zero submissions and zero upload intents**. Ready for the owner's first manuscript submission test.
- Login: `http://localhost:3000/login`. Credentials are returned only in the private chat handoff; password is absent from tracked documentation. The ignored `test-results/student-qa/credentials.json` is owner-ACL restricted. Future execution must reconcile its manifest and existing records, never overwrite another account or create duplicate groups/projects.

Target verified before provisioning and independently read back: development **localhost:5432 / thesishs_ai**, actual server **::1**, database OID **16387**, cluster **7652422818440234372**, existing local operator **postgres**. This matches the retained regular-local identity; no Preview/Production connection occurred. The existing local administrator exception was reused; no role/grant configuration changed.

Provisioning reused the existing password hashing, Admin account/institution repository, managed group/member/leader/RA repositories and normal project service. No verification email or notification was sent. Pre-existing rows across **43 public tables** matched their pre-provision fingerprints; the newly created group's three ordinary message-reader rows were excluded explicitly. The one-off ignored harness initially encountered UUID/composite-key snapshot assumptions; read-only reconciliation corrected those predicates and independently verified committed state, without replaying creation or resetting data. Subsequent real password-login limiter/session activity is ordinary authorized login activity, separate from the provisioning preservation receipt.

## Focused verification and limits

- PASS: TypeScript `tsc --noEmit`; affected ESLint.
- PASS: controlled local reproduction of the actual off-panel failure feedback.
- PASS: focused browser test for loading, thrown failure, closed/incomplete academic gates, satisfied requirements, visible desktop/mobile feedback and blocked submit; no upload.
- PASS: real localhost password login, group and Group Leader UI, project access, actual PDF preview, and Check requirements retry after one deliberately injected read-only Server Action HTTP 503. The retry used the real backend successfully. The normal new-Student welcome tour was dismissed with Skip; it initially intercepted navigation in the harness and was not a product defect.
- PASS: actual desktop and mobile confirmation screenshots inspected; `test-results/student-qa/authenticated-desktop.png`, `authenticated-mobile.png`. Controlled before/after feedback captures, local provisioning/login receipts, source baseline hashes and read-only final project state are retained in the same ignored folder. No credentials or sessions are included in screenshots or tracked reports.
- Final state verified by read-only PostgreSQL query: project 173 remains Draft, six inherited milestones, zero submissions/upload intents.

Official upload/finalization, hosted, physical-device/installed-PWA and provider behavior were not exercised. No comprehensive audit or accepted-suite replay. The current password-authenticated local account and requirement workflow have direct runtime evidence; synthetic closed/failure cases remain controlled browser evidence. Stop after this assignment.
