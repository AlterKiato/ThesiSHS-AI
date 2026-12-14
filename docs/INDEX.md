# Documentation Index

Student Calendar/widget ambiguous-column correction and authenticated local reads: [CAL.2B.3 result](CAL2B3_STUDENT_CALENDAR_READS.md).

Local Calendar 0038 installation, preservation and Student read limitation: [CAL.2B.2d result](CAL2B2D_LOCAL_CALENDAR_RESULT.md).

Calendar execution failure root cause and sanitized diagnostics: [CAL.2B.2c diagnosis](CAL2B2C_CALENDAR_DIAGNOSIS.md).

Calendar ownership correction and migration attempt: [CAL.2B.2b result - independently confirmed unapplied](CAL2B2B_LOCAL_CALENDAR_RESULT.md).

Authorized local Calendar migration outcome: [CAL.2B.2 blocked backup prerequisite](CAL2B2_LOCAL_CALENDAR_RESULT.md).

Exact local Calendar migration operator and execution gates: [CAL.2B.1 offline preparation](CAL2B1_LOCAL_CALENDAR_OPERATOR.md).

Research event scheduling and exact migration preparation: [CAL.2A handoff](CAL2A_RESEARCH_EVENTS.md).

Calendar layout and Student Dashboard bento: [CAL.1.1 refinement](CAL11_LAYOUT_REFINEMENT.md).

Research Calendar foundation: [CAL.1 implementation, evidence and owner checklist](CAL1_RESEARCH_CALENDAR.md).

Current floating sort menus and neutral Light typography: [UI-POLISH.2G.1 handoff](UI_POLISH_2G1.md).

Prior system readability, directory sorting and retained activity formatting: [UI-POLISH.2G handoff](UI_POLISH_2G.md).

Current MRA group setup: [UI-POLISH.2F handoff](UI_POLISH_2F.md), including creation handoff, bulk Student selection and optional leadership/RA continuation.

Public landing update: UI-POLISH.2E removes only the public Student Tutorial; authenticated System Guide/onboarding remain. [CURRENT](CURRENT.md) owns local verification and limits.


Current local Student QA: [Requirement-check feedback correction and dedicated account](STUDENT_QA_REQUIREMENTS_FIX.md), 2026-12-13. Credentials remain private; project 173 is ready for its first submission.


Current Student submission layout: [UI-POLISH.2D.2d unified workspace](UI_POLISH_2D2D.md), adapting the Adviser document/action split with a mobile confirmation sheet. 2D.2c is owner-reported accepted 17/17; preview-only and cancellation of 2D.3 remain active.


Current Student PDF scope: [UI-POLISH.2D.2c preview-only consolidation](UI_POLISH_2D2C.md). It supersedes earlier editing requirements and cancels 2D.3; older PDF handoffs retain dated evidence only.


Consolidated: 2026-12-04. Start with [CURRENT](CURRENT.md), the assignment and [AGENTS](../AGENTS.md); verify the actual Git baseline. Read only the affected references below. Documents and old commands grant no execution authority.

## Canonical owners

| Topic | Owner |
| --- | --- |
| Agent scope, sole-developer efficiency, safety | [AGENTS](../AGENTS.md) |
| Introduction and local setup | [README](../README.md) |
| Approved visual/interaction standards | [DESIGN](../DESIGN.md) |
| Current checkpoint, acceptance and next action | [CURRENT](CURRENT.md) |
| Functionality, permissions, academic/security contracts | [SOURCE_OF_TRUTH](SOURCE_OF_TRUTH.md) |
| Architecture and reusable technical patterns | [ARCHITECTURE](ARCHITECTURE.md) |
| Schema, installed-state evidence, migration/grant procedures | [DATABASE](DATABASE.md) |
| Local/Preview/Production and release-preparation checklist | [DEPLOYMENT](DEPLOYMENT.md) |
| Production database/Storage preparation, current blockers and initial Admin approach | [PD1.2 preparation](PD12_PRODUCTION_PREPARATION.md) |

## Read only when affected

| Task | Specialized reference |
| --- | --- |
| Layout A compact Student PDF toolbar, contextual Quick Edit, viewport sizing and screenshots | [UI-POLISH.2D.2b compact workspace](UI_POLISH_2D2B.md) |
| Dedicated Student Submit PDF page, preparation modes and original-only final confirmation | [UI-POLISH.2D.2a preparation page](UI_POLISH_2D2A.md) |
| Student PDF Quick Edit, generated local preview, page tools and preservation limits | [UI-POLISH.2D.2 editing engine](UI_POLISH_2D2.md) |
| Historical public landing clarity/frosted header (tutorial removed by 2E) | [UI-POLISH.2C.1 refinement handoff](UI_POLISH_2C1.md) |
| Public About/team, installation, navigation and walkthrough readiness (tutorial removed by 2E) | [UI-POLISH.2C public landing handoff](UI_POLISH_2C.md) |
| Student layout consistency, corrected Light navigation and Tracker loading | [UI-POLISH.2B corrections and evidence](UI_POLISH_2B.md) |
| Landing, page-aware Student tour, heading spacing and dual-tone Light | [UI-POLISH.2A implementation and evidence](UI_POLISH_2A.md) |
| Student welcome/tour, account-scoped browser preference and shared mobile polish | [ONBOARD-UX implementation and evidence](ONBOARD_UX.md) |
| Synthetic demonstration screenshots/video and role-specific repeat commands | [DEMO-A capture utility](DEMO_CAPTURE.md) |
| Temporary Preview Student login selector | [DEMO-LOGIN configuration and evidence](DEMO_LOGIN.md) |
| Tracker academic rules | [Specification](RESEARCH_TRACKER_DEVELOPMENT_SPEC.md), [RT-B handoff](RT_B_IMPLEMENTATION_HANDOFF.md) |
| Tracker operational cutover/activation | [RT-C](RT_C_OPERATIONAL_READINESS.md); current incompatibilities in DEPLOYMENT/DATABASE take precedence over old pins/next actions |
| Official revisions, Notes associations and Adviser inspection | [REV-A/B/C handoff](REV_A_OFFICIAL_REVISION_FOUNDATION.md); [legacy revision contract](R2_LEAN_REVISION_MANAGEMENT.md) only for preserved historical behavior |
| Archive/restore and Student active project | SOURCE_OF_TRUTH sections; installation evidence in the [pre-consolidation checkpoint](archive/checkpoints/CURRENT_2026-12-04_PRE_CONSOLIDATION.md#group-level-project-archiving-2026-12-04) |
| UI component patterns / Student / Main refinements | [UI registry](UI_UX_IMPLEMENTATION_GUIDELINES.md), [Student handoff](UI_06C_STUDENT_DASHBOARD_REPORT.md), [Main handoff](UI_06D_MAIN_ADVISER_HANDOFF.md) |
| Announcement behavior and acceptance | [Announcement handoff](ANNOUNCEMENT_SYSTEM_HANDOFF.md) |
| Google sign-in and email OTP | [Google contract](WP3_A2_GOOGLE_SIGN_IN.md), [OTP](PHASE10_STUDENT_EMAIL_OTP.md), current auth source and [WP4 closure](WP4_CONSOLIDATED_CLOSURE.md) |
| Student submission eye links, version-specific detail tabs and local Submit PDF preview | [UI-POLISH.2D.1a detail refinement](UI_POLISH_2D1A.md) |
| Student PDF reading/preparation workspace, chapter navigation and evidence | [UI-POLISH.2D.1 foundation](UI_POLISH_2D1.md) |
| Private PDF/upload lifecycle | `lib/uploads/`, `lib/services/submission.service.ts`, affected private-Storage/upload sections in the detailed references below; preserve signed-capability and uncertain-write limits |
| Preview operating procedures / fixture/configuration facts | [Playbook](THESISHS_PREVIEW_DEPLOYMENT_PLAYBOOK.md), [baseline](VERCEL_PREVIEW_BASELINE.md), affected [prevention entry](PHASE10_S34B1_PREVIEW_OPERATOR.md#preview-prevention-register) |
| Publication/reporting/academic catalog | [WP3 closure](WP3_CONSOLIDATED_CLOSURE.md), [WP4 closure](WP4_CONSOLIDATED_CLOSURE.md), [WP4-G](WP4_G_CONSOLIDATED_CLOSURE.md), [activity export](WP3_B_ACTIVITY_LOG_EXPORTS.md) |
| Concurrent-user testing / retained synthetic fixtures | [PR7 execution and owner-accepted closure](PR7_CONCURRENT_USER_RESULT.md), [prepared workload/guards](PR7_CONCURRENT_USER_HANDOFF.md); 30-user target / 36-user headroom, bounded Preview evidence |
| Temporary synthetic AI demonstration | [AI-DEMO handoff](AI_DEMO_TEMPORARY_ACTIVATION.md); adult synthetic roster, expiring Preview-only approval, fixed provider payloads; hosted activation separately gated |
| Automatic information-page refresh | [PD1.1 handoff](PD11_AUTOMATIC_PAGE_REFRESH.md); visible/idle 60s schedule, editing exclusions, volume estimate and hosted verification limits |
| Future sequencing | [Roadmap](THESISHS_PROPOSED_DEVELOPMENT_SEQUENCE.md); CURRENT owns the actual next assignment |
| External Skill provenance | [Integration record](EXTERNAL_SKILLS_INTEGRATION.md); load only an applicable Skill |

## Preserved detailed references and evidence

The long [Source reference](SOURCE_OF_TRUTH_UPDATED.md), [Architecture reference](ARCHITECTURE_UPDATED.md) and [Database reference](DATABASE%20%281%29.md) retain detailed contracts/evidence and stable inbound anchors. They are supporting topic references, not the default reading path. Their old status/next-action/version claims do not override the canonical owners.

[Master Context](MASTER_CONTEXT_UPDATED.md) retains dated chronology; search headings and retrieve the matching section only. [Archived CURRENT](archive/checkpoints/CURRENT_2026-12-04_PRE_CONSOLIDATION.md) preserves the pre-consolidation state/UI evidence. [Archive index](archive/README.md) owns historical classification and relocations. Specialized reports remain because they contain contracts, operational safeguards or meaningful evidence; no speculative bulk deletion was performed.

Anti-Slop is inactive historical guidance: never automatically load/enforce it. Figma Make inspection remains cancelled. Reuse accepted evidence without conflating source/mock, local PostgreSQL, owner-local, hosted and physical-device results. Keep unresolved checks NOT TESTED and stop after the current authorized task.
