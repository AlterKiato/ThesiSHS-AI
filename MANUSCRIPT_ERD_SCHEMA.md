# MR-D02A - Manuscript ERD Schema Extraction

Extracted: 2026-12-14 (Asia/Manila). Branch: `feature/development`. Current Git commit: `374e0c321876ec139fdcefecbd787087fd2314fd`.

**44 application tables** in the current working-tree Drizzle schema; **39 migration entries**, through `0038_research_calendar_events`. The working tree is dirty, including schema index, Calendar schema, migration and snapshot; this export describes those current files, not only committed HEAD. The index was empty. Excludes Drizzle's migration ledger, sequences, indexes, functions, triggers and provider-managed schemas from the application-table count.

## Evidence and reading conventions

Sources: [schema exports](db/schema/index.ts), all exported table definitions under [db/schema](db/schema/), [journal](db/migrations/meta/_journal.json), [0038 snapshot](db/migrations/meta/0038_snapshot.json), SQL migrations 0000-0038, [Database](docs/DATABASE.md), [legacy database reference](docs/DATABASE%20%281%29.md), and [current checkpoint](docs/CURRENT.md). Loaded schema metadata offline using installed Drizzle/tsx; no application startup, database connection, test or build. Column names/types/nullability/inline PKs were compared with snapshot 0038. SQL migrations supplement metadata with triggers and historical changes.

This is **source evidence**. DATABASE records regular-local 0038/39 installation and Preview 0037/38; neither was independently rechecked here. In particular, current-source Calendar coverage is not proof of its installation on Preview.

All tables are in PostgreSQL `public`. Types below use Drizzle PostgreSQL SQL spelling: `timestamp` means without time zone; `timestamp with time zone` is timezone-aware; `serial` is a sequence-backed integer, not a separate entity. Nullability is explicit for every column. Defaults do not make a nullable column mandatory. PK lists include composite keys. Uniqueness lists include all declared UNIQUE constraints and unique indexes; ordinary nonunique indexes are omitted. PostgreSQL's default nullable uniqueness permits multiple nulls.

Foreign keys and their cardinalities appear once in the complete mapping after the inventory. FK tuples pair columns positionally. An FK alone imposes no requirement that a parent have a child.

## Functional groupings

| Module | Tables | Count |
| --- | --- | ---: |
| Authentication and institutional management | `role`, `users`, `academic_sections`, `email_verification_requests`, `google_auth_attempts`, `auth_rate_limit_buckets` | 6 |
| Research groups and supervision | `research_groups`, `group_members`, `main_adviser_designation`, `research_adviser_designations`, `research_group_adviser_assignments` | 5 |
| Research projects and collaboration | `research_papers`, `group_tasks`, `task_notes`, `group_messages`, `group_message_read_states` | 5 |
| Manuscript submissions, reviews and revisions | `submissions`, `submission_upload_intents`, `feedbacks`, `evaluation_templates`, `evaluation_template_criteria`, `submission_evaluation_assignments`, `submission_evaluations`, `submission_evaluation_items`, `revision_items`, `revision_group_responses`, `revision_responses`, `co_adviser_review_assignments` | 12 |
| Research Tracker | `research_milestone_templates`, `research_milestone_template_requirements`, `research_milestones`, `research_milestone_verification_attempts` | 4 |
| Academic evaluation and Final Research Clearance | `academic_evaluation_results`, `research_clearances` | 2 |
| Repository publication | `repositories` | 1 |
| Calendar, notifications and supporting services | `research_calendar_events`, `announcements`, `announcement_targets`, `notifications`, `push_subscriptions`, `activity_logs`, `ai_eligibility_events`, `ai_consent_events`, `ai_pilot_attempts` | 9 |

## Complete table inventory

### Authentication and institutional management

#### `role`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `name` | `varchar(50)` | No |
| `description` | `text` | Yes |
| `created_at` | `timestamp` | No |

Unique constraints/indexes beyond PK: `role_name_unique`: `(name)`.

#### `users`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `first_name` | `varchar(100)` | No |
| `last_name` | `varchar(100)` | No |
| `email` | `varchar(255)` | No |
| `google_subject` | `varchar(255)` | Yes |
| `email_verified_at` | `timestamp with time zone` | Yes |
| `email_verification_required` | `boolean` | No |
| `institution_confirmed_at` | `timestamp with time zone` | Yes |
| `institution_confirmed_by` | `integer` | Yes |
| `academic_section_id` | `integer` | Yes |
| `password` | `varchar(255)` | No |
| `role_id` | `integer` | No |
| `profile_image` | `varchar(500)` | Yes |
| `is_active` | `boolean` | No |
| `last_login` | `timestamp` | Yes |
| `created_at` | `timestamp` | No |
| `updated_at` | `timestamp` | No |

Unique constraints/indexes beyond PK: `users_email_unique`: `(email)`; `users_google_subject_unique`: `(google_subject)`.

#### `academic_sections`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `strand` | `varchar(50)` | No |
| `section` | `varchar(50)` | No |
| `school_year` | `varchar(20)` | No |
| `is_active` | `boolean` | No |
| `created_at` | `timestamp` | No |
| `updated_at` | `timestamp` | No |

Unique constraints/indexes beyond PK: `academic_sections_cohort_unique`: `(school_year, lower("academic_sections"."strand"), lower("academic_sections"."section"))`.

#### `email_verification_requests`

Primary key: `(user_id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `user_id` | `integer` | No |
| `requested_email` | `varchar(255)` | No |
| `token_digest` | `varchar(64)` | No |
| `expires_at` | `timestamp with time zone` | No |
| `consumed_at` | `timestamp with time zone` | Yes |
| `last_requested_at` | `timestamp with time zone` | No |
| `request_times` | `timestamp with time zone[]` | No |
| `failed_attempts` | `integer` | No |

Unique constraints/indexes beyond PK: `email_verification_requests_token_digest_unique`: `(token_digest)`.

#### `google_auth_attempts`

Primary key: `(state_digest)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `state_digest` | `varchar(64)` | No |
| `browser_digest` | `varchar(64)` | No |
| `purpose` | `varchar(8)` | No |
| `user_id` | `integer` | Yes |
| `role_id` | `integer` | Yes |
| `account_updated_at` | `timestamp` | Yes |
| `session_digest` | `varchar(64)` | Yes |
| `protected_context` | `varchar(2048)` | No |
| `password_confirmed_at` | `timestamp with time zone` | Yes |
| `created_at` | `timestamp with time zone` | No |
| `expires_at` | `timestamp with time zone` | No |
| `consumed_at` | `timestamp with time zone` | Yes |

Unique constraints/indexes beyond PK: none.

#### `auth_rate_limit_buckets`

Primary key: `(key_digest, window_start)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `key_digest` | `varchar(64)` | No |
| `window_start` | `timestamp with time zone` | No |
| `expires_at` | `timestamp with time zone` | No |
| `hit_count` | `integer` | No |

Unique constraints/indexes beyond PK: none.

### Research groups and supervision

#### `research_groups`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `group_name` | `varchar(100)` | No |
| `strand` | `varchar(50)` | No |
| `section` | `varchar(50)` | No |
| `school_year` | `varchar(20)` | No |
| `adviser_id` | `integer` | No |
| `status` | `varchar(20)` | No |
| `permission_mode` | `varchar(20)` | No |
| `leader_member_id` | `integer` | Yes |
| `created_at` | `timestamp` | No |
| `updated_at` | `timestamp` | No |

Unique constraints/indexes beyond PK: none.

#### `group_members`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `group_id` | `integer` | No |
| `user_id` | `integer` | No |
| `joined_at` | `timestamp` | No |
| `can_manage_tasks` | `boolean` | No |
| `can_submit_pdfs` | `boolean` | No |
| `can_send_messages` | `boolean` | No |

Unique constraints/indexes beyond PK: `group_members_group_id_id_unique`: `(group_id, id)`.

#### `main_adviser_designation`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `integer` | No |
| `main_adviser_id` | `integer` | Yes |
| `revision` | `integer` | No |
| `updated_by` | `integer` | Yes |
| `updated_at` | `timestamp with time zone` | No |

Unique constraints/indexes beyond PK: none.

#### `research_adviser_designations`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `position` | `integer` | No |
| `adviser_id` | `integer` | No |
| `designated_by` | `integer` | No |
| `designated_at` | `timestamp with time zone` | No |
| `revoked_by` | `integer` | Yes |
| `revoked_at` | `timestamp with time zone` | Yes |

Unique constraints/indexes beyond PK: `research_adviser_active_position_unique`: `(position)` WHERE `"research_adviser_designations"."revoked_at" is null`; `research_adviser_active_account_unique`: `(adviser_id)` WHERE `"research_adviser_designations"."revoked_at" is null`.

#### `research_group_adviser_assignments`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `group_id` | `integer` | No |
| `designation_id` | `integer` | No |
| `assigned_by` | `integer` | No |
| `assigned_at` | `timestamp with time zone` | No |
| `ended_by` | `integer` | Yes |
| `ended_at` | `timestamp with time zone` | Yes |

Unique constraints/indexes beyond PK: `research_group_active_adviser_unique`: `(group_id)` WHERE `"research_group_adviser_assignments"."ended_at" is null`.

### Research projects and collaboration

#### `research_papers`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `group_id` | `integer` | No |
| `title` | `varchar(200)` | No |
| `abstract` | `text` | No |
| `category` | `varchar(100)` | Yes |
| `keywords` | `text` | Yes |
| `status` | `varchar(20)` | No |
| `archived_at` | `timestamp with time zone` | Yes |
| `milestone_template_id` | `integer` | Yes |
| `milestone_template_assigned_at` | `timestamp with time zone` | Yes |
| `milestone_template_revision` | `integer` | Yes |
| `created_at` | `timestamp` | No |
| `updated_at` | `timestamp` | No |

Unique constraints/indexes beyond PK: `research_papers_id_template_unique`: `(id, milestone_template_id)`.

#### `group_tasks`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `paper_id` | `integer` | No |
| `title` | `varchar(200)` | No |
| `description` | `text` | Yes |
| `assigned_student_id` | `integer` | Yes |
| `status` | `varchar(16)` | No |
| `due_date` | `date` | Yes |
| `created_by` | `integer` | No |
| `created_at` | `timestamp with time zone` | No |
| `updated_at` | `timestamp with time zone` | No |

Unique constraints/indexes beyond PK: `group_tasks_id_paper_unique`: `(id, paper_id)`.

#### `task_notes`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `paper_id` | `integer` | No |
| `task_id` | `integer` | Yes |
| `revision_submission_id` | `integer` | Yes |
| `revision_item_id` | `integer` | Yes |
| `title` | `varchar(200)` | No |
| `content` | `text` | No |
| `created_by` | `integer` | No |
| `created_at` | `timestamp with time zone` | No |
| `updated_at` | `timestamp with time zone` | No |
| `version` | `integer` | No |
| `deleted_at` | `timestamp with time zone` | Yes |

Unique constraints/indexes beyond PK: none.

#### `group_messages`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `group_id` | `integer` | No |
| `sender_id` | `integer` | No |
| `content` | `text` | No |
| `created_at` | `timestamp with time zone` | No |

Unique constraints/indexes beyond PK: `group_messages_group_id_id_unique`: `(group_id, id)`.

#### `group_message_read_states`

Primary key: `(user_id, group_id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `user_id` | `integer` | No |
| `group_id` | `integer` | No |
| `last_read_message_id` | `integer` | Yes |
| `updated_at` | `timestamp with time zone` | No |

Unique constraints/indexes beyond PK: none.

### Manuscript submissions, reviews and revisions

#### `submissions`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `paper_id` | `integer` | No |
| `submitted_by` | `integer` | No |
| `version` | `varchar(20)` | No |
| `file_url` | `varchar(500)` | No |
| `remarks` | `varchar(500)` | Yes |
| `status` | `varchar(30)` | No |
| `submitted_at` | `timestamp` | No |

Unique constraints/indexes beyond PK: `submissions_id_paper_unique`: `(id, paper_id)`; `submissions_paper_version_unique`: `(paper_id, version)`.

#### `submission_upload_intents`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `uuid` | No |
| `student_id` | `integer` | No |
| `paper_id` | `integer` | No |
| `request_key` | `uuid` | No |
| `staging_path` | `varchar(500)` | No |
| `file_name` | `varchar(144)` | No |
| `declared_size` | `integer` | No |
| `remarks` | `varchar(500)` | Yes |
| `created_at` | `timestamp with time zone` | No |
| `expires_at` | `timestamp with time zone` | No |
| `capability_expires_at` | `timestamp with time zone` | Yes |
| `state` | `varchar(12)` | No |
| `submission_id` | `integer` | Yes |
| `final_path` | `varchar(500)` | Yes |
| `content_sha256` | `varchar(64)` | Yes |

Unique constraints/indexes beyond PK: `submission_upload_intents_staging_path_unique`: `(staging_path)`; `submission_upload_intents_submission_id_unique`: `(submission_id)`; `submission_upload_intents_final_path_unique`: `(final_path)`; `upload_intent_student_request_unique`: `(student_id, request_key)`.

#### `feedbacks`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `submission_id` | `integer` | No |
| `teacher_id` | `integer` | No |
| `comments` | `text` | No |
| `decision` | `varchar(30)` | No |
| `created_at` | `timestamp` | No |

Unique constraints/indexes beyond PK: none.

#### `evaluation_templates`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `owner_id` | `integer` | No |
| `name` | `varchar(200)` | No |
| `scale` | `jsonb` | No |
| `revision` | `integer` | No |
| `archived_at` | `timestamp with time zone` | Yes |
| `created_at` | `timestamp with time zone` | No |
| `updated_at` | `timestamp with time zone` | No |

Unique constraints/indexes beyond PK: none.

#### `evaluation_template_criteria`

Primary key: `(template_id, criterion_key)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `template_id` | `integer` | No |
| `criterion_key` | `uuid` | No |
| `position` | `integer` | No |
| `name` | `varchar(200)` | No |
| `description` | `text` | No |
| `allows_na` | `boolean` | No |

Unique constraints/indexes beyond PK: `evaluation_template_criteria_position_unique`: `(template_id, position)`.

#### `submission_evaluation_assignments`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `submission_id` | `integer` | No |
| `revision` | `integer` | No |
| `assigned_by` | `integer` | No |
| `snapshot` | `jsonb` | Yes |
| `created_at` | `timestamp with time zone` | No |

Unique constraints/indexes beyond PK: `submission_evaluation_assignment_revision_unique`: `(submission_id, revision)`; `submission_evaluation_assignment_id_submission_unique`: `(id, submission_id)`.

#### `submission_evaluations`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `assignment_id` | `integer` | No |
| `feedback_id` | `integer` | No |
| `earned` | `integer` | No |
| `possible` | `integer` | No |
| `finalized_at` | `timestamp with time zone` | No |

Unique constraints/indexes beyond PK: `submission_evaluations_assignment_id_unique`: `(assignment_id)`; `submission_evaluations_feedback_id_unique`: `(feedback_id)`.

#### `submission_evaluation_items`

Primary key: `(evaluation_id, criterion_key)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `evaluation_id` | `integer` | No |
| `criterion_key` | `uuid` | No |
| `rating` | `integer` | Yes |
| `na` | `boolean` | No |
| `reason` | `text` | No |
| `comment` | `text` | No |

Unique constraints/indexes beyond PK: none.

#### `revision_items`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `feedback_id` | `integer` | No |
| `correction` | `text` | No |
| `reference` | `varchar(120)` | No |
| `position` | `integer` | No |
| `created_at` | `timestamp with time zone` | No |

Unique constraints/indexes beyond PK: `revision_items_feedback_position_unique`: `(feedback_id, position)`.

#### `revision_group_responses`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `item_id` | `integer` | No |
| `action_taken` | `text` | No |
| `revision` | `integer` | No |
| `created_by` | `integer` | No |
| `updated_by` | `integer` | No |
| `created_at` | `timestamp with time zone` | No |
| `updated_at` | `timestamp with time zone` | No |
| `frozen_by_submission_id` | `integer` | Yes |

Unique constraints/indexes beyond PK: `revision_group_responses_item_unique`: `(item_id)`.

#### `revision_responses`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `item_id` | `integer` | No |
| `student_id` | `integer` | No |
| `action_taken` | `text` | No |
| `revision` | `integer` | No |
| `frozen_by_submission_id` | `integer` | Yes |
| `updated_at` | `timestamp with time zone` | No |

Unique constraints/indexes beyond PK: `revision_responses_item_student_unique`: `(item_id, student_id)`.

#### `co_adviser_review_assignments`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `submission_id` | `integer` | No |
| `co_adviser_id` | `integer` | No |
| `assigned_by` | `integer` | No |
| `state` | `varchar(20)` | No |
| `recommendation` | `text` | Yes |
| `created_at` | `timestamp with time zone` | No |
| `completed_at` | `timestamp with time zone` | Yes |
| `closed_at` | `timestamp with time zone` | Yes |
| `closed_by` | `integer` | Yes |
| `closure_reason` | `varchar(100)` | Yes |
| `evaluation_assignment_id` | `integer` | Yes |
| `evaluation` | `jsonb` | Yes |

Unique constraints/indexes beyond PK: `co_adviser_open_assignment_unique`: `(submission_id, co_adviser_id)` WHERE `"co_adviser_review_assignments"."state" = 'open'`.

### Research Tracker

#### `research_milestone_templates`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `name` | `varchar(200)` | No |
| `school_year` | `varchar(20)` | No |
| `lifecycle_state` | `varchar(20)` | No |
| `revision` | `integer` | No |
| `activated_at` | `timestamp with time zone` | Yes |
| `activated_by` | `integer` | Yes |
| `created_at` | `timestamp with time zone` | No |
| `updated_at` | `timestamp with time zone` | No |

Unique constraints/indexes beyond PK: `research_milestone_templates_one_active_idx`: `(lifecycle_state)` WHERE `"research_milestone_templates"."lifecycle_state" = 'Active'`.

#### `research_milestone_template_requirements`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `template_id` | `integer` | No |
| `title` | `varchar(200)` | No |
| `description` | `text` | No |
| `completion_criteria` | `text` | No |
| `verification_type` | `varchar(20)` | No |
| `display_sequence` | `integer` | No |
| `baseline_due_date` | `date` | No |
| `created_at` | `timestamp with time zone` | No |

Unique constraints/indexes beyond PK: `research_template_requirements_id_template_unique`: `(id, template_id)`; `research_milestone_template_requirements_template_sequence_unique`: `(template_id, display_sequence)`.

#### `research_milestones`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `paper_id` | `integer` | No |
| `title` | `varchar(200)` | No |
| `due_date` | `date` | No |
| `submission_id` | `integer` | Yes |
| `verified_by` | `integer` | Yes |
| `verified_at` | `timestamp with time zone` | Yes |
| `revision` | `integer` | No |
| `verification_type` | `varchar(20)` | No |
| `description` | `text` | No |
| `completion_criteria` | `text` | No |
| `display_sequence` | `integer` | Yes |
| `template_id` | `integer` | Yes |
| `template_requirement_id` | `integer` | Yes |
| `baseline_due_date` | `date` | Yes |
| `effective_due_date` | `date` | Yes |
| `extension_reason` | `text` | Yes |
| `extended_by` | `integer` | Yes |
| `extended_at` | `timestamp with time zone` | Yes |
| `current_manual_attempt_id` | `integer` | Yes |
| `created_at` | `timestamp with time zone` | No |
| `updated_at` | `timestamp with time zone` | No |

Unique constraints/indexes beyond PK: `research_milestones_paper_template_requirement_unique`: `(paper_id, template_requirement_id)`.

#### `research_milestone_verification_attempts`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `milestone_id` | `integer` | No |
| `requested_by` | `integer` | Yes |
| `state` | `varchar(20)` | No |
| `notes` | `text` | No |
| `verification_notes` | `text` | Yes |
| `return_reason` | `text` | Yes |
| `resolved_by` | `integer` | Yes |
| `requested_at` | `timestamp with time zone` | No |
| `resolved_at` | `timestamp with time zone` | Yes |
| `revision` | `integer` | No |

Unique constraints/indexes beyond PK: `research_verification_attempts_id_milestone_unique`: `(id, milestone_id)`; `research_milestone_verification_attempts_one_pending_idx`: `(milestone_id)` WHERE `"research_milestone_verification_attempts"."state" = 'Pending'`.

### Academic evaluation and Final Research Clearance

#### `academic_evaluation_results`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `paper_id` | `integer` | No |
| `submission_id` | `integer` | No |
| `version` | `integer` | No |
| `kind` | `varchar(24)` | No |
| `evaluation_date` | `date` | No |
| `score` | `numeric(5, 2)` | Yes |
| `recommendation` | `varchar(40)` | No |
| `remarks` | `text` | No |
| `requires_redefense` | `boolean` | No |
| `recorded_by` | `integer` | No |
| `recorded_at` | `timestamp with time zone` | No |

Unique constraints/indexes beyond PK: `academic_result_project_version_unique`: `(paper_id, version)`.

#### `research_clearances`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `paper_id` | `integer` | No |
| `submission_id` | `integer` | No |
| `academic_result_id` | `integer` | No |
| `external_confirmed` | `boolean` | No |
| `physical_confirmed` | `boolean` | No |
| `remarks` | `text` | No |
| `cleared_by` | `integer` | No |
| `cleared_at` | `timestamp with time zone` | No |
| `invalidated_at` | `timestamp with time zone` | Yes |
| `invalidation_reason` | `text` | Yes |

Unique constraints/indexes beyond PK: `clearance_one_valid_project_idx`: `(paper_id)` WHERE `"research_clearances"."invalidated_at" is null`.

### Repository publication

#### `repositories`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `paper_id` | `integer` | No |
| `is_published` | `boolean` | No |
| `published_at` | `timestamp` | Yes |
| `submission_id` | `integer` | Yes |
| `download_count` | `integer` | No |
| `view_count` | `integer` | No |

Unique constraints/indexes beyond PK: `repositories_paper_id_unique`: `(paper_id)`.

### Calendar, notifications and supporting services

#### `research_calendar_events`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `group_id` | `integer` | No |
| `created_by` | `integer` | No |
| `source` | `varchar(16)` | No |
| `title` | `varchar(200)` | No |
| `scheduled_date` | `date` | No |
| `scheduled_time` | `time(0)` | Yes |
| `description` | `text` | Yes |
| `created_at` | `timestamp with time zone` | No |
| `updated_at` | `timestamp with time zone` | No |
| `revision` | `integer` | No |

Unique constraints/indexes beyond PK: none.

#### `announcements`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `author_id` | `integer` | No |
| `request_id` | `uuid` | No |
| `title` | `varchar(200)` | No |
| `message` | `text` | No |
| `audience_mode` | `varchar(10)` | No |
| `school_year` | `varchar(20)` | Yes |
| `published_at` | `timestamp with time zone` | No |
| `updated_at` | `timestamp with time zone` | No |
| `revision` | `integer` | No |
| `archived_at` | `timestamp with time zone` | Yes |

Unique constraints/indexes beyond PK: `announcements_request_unique`: `(author_id, request_id)`.

#### `announcement_targets`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `announcement_id` | `integer` | No |
| `role_id` | `integer` | Yes |
| `section_id` | `integer` | Yes |
| `strand` | `varchar(50)` | Yes |
| `group_id` | `integer` | Yes |

Unique constraints/indexes beyond PK: `announcement_target_role_unique`: `(announcement_id, role_id)`; `announcement_target_section_unique`: `(announcement_id, section_id)`; `announcement_target_strand_unique`: `(announcement_id, strand)`; `announcement_target_group_unique`: `(announcement_id, group_id)`.

#### `notifications`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `announcement_id` | `integer` | Yes |
| `user_id` | `integer` | No |
| `title` | `varchar(200)` | No |
| `message` | `text` | No |
| `is_read` | `boolean` | No |
| `created_at` | `timestamp` | No |

Unique constraints/indexes beyond PK: `notification_announcement_recipient_unique`: `(announcement_id, user_id)`.

#### `push_subscriptions`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `uuid` | No |
| `user_id` | `integer` | No |
| `enabled` | `boolean` | No |
| `endpoint` | `varchar(2048)` | Yes |
| `p256dh` | `varchar(87)` | Yes |
| `auth` | `varchar(22)` | Yes |
| `vapid_key_id` | `varchar(64)` | Yes |
| `authorized_until` | `timestamp with time zone` | Yes |
| `browser_expires_at` | `timestamp with time zone` | Yes |
| `created_at` | `timestamp with time zone` | No |
| `updated_at` | `timestamp with time zone` | No |

Unique constraints/indexes beyond PK: `push_subscriptions_user_id_unique`: `(user_id)`; `push_subscriptions_endpoint_unique`: `(endpoint)`.

#### `activity_logs`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `user_id` | `integer` | No |
| `action` | `varchar(100)` | No |
| `description` | `text` | Yes |
| `ip_address` | `varchar(45)` | Yes |
| `created_at` | `timestamp` | No |

Unique constraints/indexes beyond PK: none.

#### `ai_eligibility_events`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `user_id` | `integer` | No |
| `decision` | `varchar(24)` | No |
| `event_kind` | `varchar(16)` | No |
| `decision_role_id` | `integer` | Yes |
| `account_updated_at` | `timestamp` | Yes |
| `verifier_user_id` | `integer` | Yes |
| `verifier_authorization_ref` | `varchar(80)` | Yes |
| `external_authority_ref` | `varchar(80)` | Yes |
| `revoked` | `boolean` | No |
| `recorded_at` | `timestamp with time zone` | No |

Unique constraints/indexes beyond PK: none.

#### `ai_consent_events`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `serial` | No |
| `user_id` | `integer` | No |
| `eligibility_event_id` | `integer` | Yes |
| `terms_version` | `varchar(64)` | No |
| `terms_digest` | `varchar(64)` | No |
| `event_kind` | `varchar(16)` | No |
| `recorded_at` | `timestamp with time zone` | No |

Unique constraints/indexes beyond PK: none.

#### `ai_pilot_attempts`

Primary key: `(id)`.

| Column | SQL type | Nullable |
| --- | --- | --- |
| `id` | `uuid` | No |
| `user_id` | `integer` | No |
| `attempted_at` | `timestamp with time zone` | No |
| `released_at` | `timestamp with time zone` | Yes |

Unique constraints/indexes beyond PK: `ai_pilot_one_active_idx`: `((1))` WHERE `"ai_pilot_attempts"."released_at" is null`.

## Complete database FK relationship mapping

Each row is **child -> parent**. Parent per child is 1 for all-NOT-NULL FK columns or 0..1 if any is nullable (MATCH SIMPLE). Children per parent is 0..N unless a PK/unconditional unique key on the child FK columns limits it to 0..1. Composite FKs may share a required parent/scope column with an optional reference; a null optional component disables that composite check. The special same-group leader tuple is optional because leader_member_id is nullable. Conditional uniqueness is explained separately. All FK ON UPDATE actions are NO ACTION. DELETE actions below are declared actions, not authorization grants.

| Child FK columns | Referenced table and columns | Parent per child | Children per parent | ON DELETE |
| --- | --- | --- | --- | --- |
| `academic_evaluation_results.(paper_id)` | `research_papers.(id)` | 1 | 0..N | restrict |
| `academic_evaluation_results.(recorded_by)` | `users.(id)` | 1 | 0..N | restrict |
| `academic_evaluation_results.(submission_id, paper_id)` | `submissions.(id, paper_id)` | 1 | 0..N | restrict |
| `activity_logs.(user_id)` | `users.(id)` | 1 | 0..N | no action |
| `ai_consent_events.(user_id)` | `users.(id)` | 1 | 0..N | restrict |
| `ai_consent_events.(eligibility_event_id)` | `ai_eligibility_events.(id)` | 0..1 | 0..N | restrict |
| `ai_eligibility_events.(user_id)` | `users.(id)` | 1 | 0..N | restrict |
| `ai_eligibility_events.(decision_role_id)` | `role.(id)` | 0..1 | 0..N | restrict |
| `ai_eligibility_events.(verifier_user_id)` | `users.(id)` | 0..1 | 0..N | restrict |
| `ai_pilot_attempts.(user_id)` | `users.(id)` | 1 | 0..N | restrict |
| `announcement_targets.(announcement_id)` | `announcements.(id)` | 1 | 0..N | restrict |
| `announcement_targets.(role_id)` | `role.(id)` | 0..1 | 0..N | restrict |
| `announcement_targets.(section_id)` | `academic_sections.(id)` | 0..1 | 0..N | restrict |
| `announcement_targets.(group_id)` | `research_groups.(id)` | 0..1 | 0..N | restrict |
| `announcements.(author_id)` | `users.(id)` | 1 | 0..N | restrict |
| `co_adviser_review_assignments.(submission_id)` | `submissions.(id)` | 1 | 0..N | restrict |
| `co_adviser_review_assignments.(co_adviser_id)` | `users.(id)` | 1 | 0..N | restrict |
| `co_adviser_review_assignments.(assigned_by)` | `users.(id)` | 1 | 0..N | restrict |
| `co_adviser_review_assignments.(closed_by)` | `users.(id)` | 0..1 | 0..N | restrict |
| `co_adviser_review_assignments.(evaluation_assignment_id, submission_id)` | `submission_evaluation_assignments.(id, submission_id)` | 0..1 | 0..N | restrict |
| `email_verification_requests.(user_id)` | `users.(id)` | 1 | 0..1 | restrict |
| `evaluation_template_criteria.(template_id)` | `evaluation_templates.(id)` | 1 | 0..N | restrict |
| `evaluation_templates.(owner_id)` | `users.(id)` | 1 | 0..N | restrict |
| `feedbacks.(submission_id)` | `submissions.(id)` | 1 | 0..N | no action |
| `feedbacks.(teacher_id)` | `users.(id)` | 1 | 0..N | no action |
| `google_auth_attempts.(user_id)` | `users.(id)` | 0..1 | 0..N | cascade |
| `group_members.(group_id)` | `research_groups.(id)` | 1 | 0..N | no action |
| `group_members.(user_id)` | `users.(id)` | 1 | 0..N | no action |
| `group_message_read_states.(user_id)` | `users.(id)` | 1 | 0..N | cascade |
| `group_message_read_states.(group_id)` | `research_groups.(id)` | 1 | 0..N | cascade |
| `group_message_read_states.(group_id, last_read_message_id)` | `group_messages.(group_id, id)` | 0..1 | 0..N | cascade |
| `group_messages.(group_id)` | `research_groups.(id)` | 1 | 0..N | restrict |
| `group_messages.(sender_id)` | `users.(id)` | 1 | 0..N | restrict |
| `group_tasks.(paper_id)` | `research_papers.(id)` | 1 | 0..N | restrict |
| `group_tasks.(assigned_student_id)` | `users.(id)` | 0..1 | 0..N | restrict |
| `group_tasks.(created_by)` | `users.(id)` | 1 | 0..N | restrict |
| `main_adviser_designation.(main_adviser_id)` | `users.(id)` | 0..1 | 0..N | restrict |
| `main_adviser_designation.(updated_by)` | `users.(id)` | 0..1 | 0..N | restrict |
| `notifications.(announcement_id)` | `announcements.(id)` | 0..1 | 0..N | restrict |
| `notifications.(user_id)` | `users.(id)` | 1 | 0..N | no action |
| `push_subscriptions.(user_id)` | `users.(id)` | 1 | 0..1 | cascade |
| `repositories.(paper_id)` | `research_papers.(id)` | 1 | 0..1 | no action |
| `repositories.(submission_id, paper_id)` | `submissions.(id, paper_id)` | 0..1 | 0..1 | restrict |
| `research_adviser_designations.(adviser_id)` | `users.(id)` | 1 | 0..N | restrict |
| `research_adviser_designations.(designated_by)` | `users.(id)` | 1 | 0..N | restrict |
| `research_adviser_designations.(revoked_by)` | `users.(id)` | 0..1 | 0..N | restrict |
| `research_calendar_events.(group_id)` | `research_groups.(id)` | 1 | 0..N | restrict |
| `research_calendar_events.(created_by)` | `users.(id)` | 1 | 0..N | restrict |
| `research_clearances.(paper_id)` | `research_papers.(id)` | 1 | 0..N | restrict |
| `research_clearances.(academic_result_id)` | `academic_evaluation_results.(id)` | 1 | 0..N | restrict |
| `research_clearances.(cleared_by)` | `users.(id)` | 1 | 0..N | restrict |
| `research_clearances.(submission_id, paper_id)` | `submissions.(id, paper_id)` | 1 | 0..N | restrict |
| `research_group_adviser_assignments.(group_id)` | `research_groups.(id)` | 1 | 0..N | restrict |
| `research_group_adviser_assignments.(designation_id)` | `research_adviser_designations.(id)` | 1 | 0..N | restrict |
| `research_group_adviser_assignments.(assigned_by)` | `users.(id)` | 1 | 0..N | restrict |
| `research_group_adviser_assignments.(ended_by)` | `users.(id)` | 0..1 | 0..N | restrict |
| `research_groups.(adviser_id)` | `users.(id)` | 1 | 0..N | no action |
| `research_groups.(id, leader_member_id)` | `group_members.(group_id, id)` | 0..1 | 0..1 | restrict |
| `research_milestone_template_requirements.(template_id)` | `research_milestone_templates.(id)` | 1 | 0..N | restrict |
| `research_milestone_templates.(activated_by)` | `users.(id)` | 0..1 | 0..N | restrict |
| `research_milestone_verification_attempts.(milestone_id)` | `research_milestones.(id)` | 1 | 0..N | restrict |
| `research_milestone_verification_attempts.(requested_by)` | `users.(id)` | 0..1 | 0..N | restrict |
| `research_milestone_verification_attempts.(resolved_by)` | `users.(id)` | 0..1 | 0..N | restrict |
| `research_milestones.(paper_id)` | `research_papers.(id)` | 1 | 0..N | restrict |
| `research_milestones.(verified_by)` | `users.(id)` | 0..1 | 0..N | restrict |
| `research_milestones.(template_requirement_id)` | `research_milestone_template_requirements.(id)` | 0..1 | 0..N | restrict |
| `research_milestones.(extended_by)` | `users.(id)` | 0..1 | 0..N | restrict |
| `research_milestones.(submission_id, paper_id)` | `submissions.(id, paper_id)` | 0..1 | 0..N | restrict |
| `research_milestones.(paper_id, template_id)` | `research_papers.(id, milestone_template_id)` | 0..1 | 0..N | restrict |
| `research_milestones.(template_requirement_id, template_id)` | `research_milestone_template_requirements.(id, template_id)` | 0..1 | 0..N | restrict |
| `research_milestones.(current_manual_attempt_id, id)` | `research_milestone_verification_attempts.(id, milestone_id)` | 0..1 | 0..1 | restrict |
| `research_papers.(group_id)` | `research_groups.(id)` | 1 | 0..N | no action |
| `research_papers.(milestone_template_id)` | `research_milestone_templates.(id)` | 0..1 | 0..N | restrict |
| `revision_group_responses.(item_id)` | `revision_items.(id)` | 1 | 0..1 | restrict |
| `revision_group_responses.(created_by)` | `users.(id)` | 1 | 0..N | restrict |
| `revision_group_responses.(updated_by)` | `users.(id)` | 1 | 0..N | restrict |
| `revision_group_responses.(frozen_by_submission_id)` | `submissions.(id)` | 0..1 | 0..N | restrict |
| `revision_items.(feedback_id)` | `feedbacks.(id)` | 1 | 0..N | restrict |
| `revision_responses.(item_id)` | `revision_items.(id)` | 1 | 0..N | restrict |
| `revision_responses.(student_id)` | `users.(id)` | 1 | 0..N | restrict |
| `revision_responses.(frozen_by_submission_id)` | `submissions.(id)` | 0..1 | 0..N | restrict |
| `submission_evaluation_assignments.(submission_id)` | `submissions.(id)` | 1 | 0..N | restrict |
| `submission_evaluation_assignments.(assigned_by)` | `users.(id)` | 1 | 0..N | restrict |
| `submission_evaluation_items.(evaluation_id)` | `submission_evaluations.(id)` | 1 | 0..N | restrict |
| `submission_evaluations.(assignment_id)` | `submission_evaluation_assignments.(id)` | 1 | 0..1 | restrict |
| `submission_evaluations.(feedback_id)` | `feedbacks.(id)` | 1 | 0..1 | restrict |
| `submission_upload_intents.(student_id)` | `users.(id)` | 1 | 0..N | restrict |
| `submission_upload_intents.(paper_id)` | `research_papers.(id)` | 1 | 0..N | restrict |
| `submission_upload_intents.(submission_id)` | `submissions.(id)` | 0..1 | 0..1 | restrict |
| `submissions.(paper_id)` | `research_papers.(id)` | 1 | 0..N | no action |
| `submissions.(submitted_by)` | `users.(id)` | 1 | 0..N | no action |
| `task_notes.(paper_id)` | `research_papers.(id)` | 1 | 0..N | restrict |
| `task_notes.(revision_item_id)` | `revision_items.(id)` | 0..1 | 0..N | restrict |
| `task_notes.(created_by)` | `users.(id)` | 1 | 0..N | restrict |
| `task_notes.(task_id, paper_id)` | `group_tasks.(id, paper_id)` | 0..1 | 0..N | restrict |
| `task_notes.(revision_submission_id, paper_id)` | `submissions.(id, paper_id)` | 0..1 | 0..N | restrict |
| `users.(institution_confirmed_by)` | `users.(id)` | 0..1 | 0..N | restrict |
| `users.(academic_section_id)` | `academic_sections.(id)` | 0..1 | 0..N | restrict |
| `users.(role_id)` | `role.(id)` | 1 | 0..N | no action |

Total: **99 declared foreign keys**, including composite scope/integrity references.

## Cardinality interpretation and junctions

- **Optional one-to-one:** users -> email_verification_requests (child PK is user_id); users -> push_subscriptions (unique user_id); research_papers -> repositories (unique paper_id); revision_items -> revision_group_responses (unique item_id); submission_evaluation_assignments -> submission_evaluations and feedbacks -> submission_evaluations (each child FK unique). A submission has at most one completed upload intent via unique nullable submission_id; pending intents may have no submission. No parent is required to have one of these children.
- **Same-group leader:** each research_group has 0..1 leader membership, enforced by (id, leader_member_id) -> group_members(group_id, id). Each membership can lead at most its own one group. This is distinct from the mandatory group_members -> research_groups membership edge.
- **One-to-many:** role -> users; academic_sections -> users (optional section per user); users -> research_groups through adviser_id; research_groups -> research_papers; research_papers -> submissions; submissions -> feedbacks; feedbacks -> revision_items; research_papers -> milestones/tasks/notes/academic results/clearance history; templates -> criteria/requirements; milestones -> verification attempts. These have a zero-child minimum at the database level. See the complete mapping for every actor and optional link.
- **Membership M:N:** users <-> research_groups through group_members. Both FK endpoints are mandatory on each membership row. There is no UNIQUE(group_id,user_id) and no UNIQUE(user_id); the database permits repeated pairs and membership in multiple groups. At most one active Student group is a service rule, not an ERD uniqueness constraint.
- **Supervision history M:N:** research_groups <-> research_adviser_designations through research_group_adviser_assignments; each designation references a user. Over history both endpoints can have many assignment rows. WHERE ended_at IS NULL limits a group to 0..1 current assignment; a designation may currently supervise many groups. WHERE revoked_at IS NULL limits a user to 0..1 current designation and each position to one; position CHECK (1,2) limits current RAs to two. Do not collapse historical assignment cardinality to one-to-one.
- **Reader cursor M:N:** users <-> research_groups through group_message_read_states, one row per (user_id,group_id); optional composite last-message FK keeps the cursor within its group. A cursor does not establish membership or access.
- **Announcement targeting M:N:** announcements <-> role/academic_sections/research_groups through announcement_targets. Each target row has exactly one of role_id, section_id, strand, group_id (CHECK num_nonnulls = 1); pair uniqueness prevents duplicate targets of that type. strand is a string criterion, not an FK to a strand entity. Everyone-audience announcements need no target rows.
- **Historical revision response M:N:** revision_items <-> users via revision_responses, unique (item_id,student_id). Retained history; official current group response is the separate one-per-item revision_group_responses table.
- **Retired Co-Adviser M:N:** submissions <-> users via co_adviser_review_assignments, with historical repeats; former open-pair partial uniqueness remains but migration 0036 blocks new INSERT/UPDATE/DELETE. Do not present it as current supervision.
- **Other conditional limits:** research_clearances allows many historical rows per project, at most one WHERE invalidated_at IS NULL. Verification attempts allow many per milestone, at most one Pending. Only one Tracker template may be Active, and only one globally unreleased AI pilot attempt is allowed. These are partial unique indexes, not unconditional one-to-one history relationships. main_adviser_designation uses PK plus CHECK id=1, permitting at most one configuration row, not requiring a configured account.

## Database enforcement versus application rules

| Boundary | Database-enforced source behavior | Application/business distinction |
| --- | --- | --- |
| Roles and membership | FKs require existing accounts/roles/groups; users.academic_section_id CHECK restricts it to Student role | Most actor FKs do not prove active status, role, membership, ownership or current assignment; services enforce authority and one active Student group. |
| MRA/RA supervision | Singleton CHECK; partial current indexes; 0036 triggers validate eligible active actors at designation/assignment insertion, MRA/RA exclusivity, active group and one-way historical closure | Current access must still be revalidated; an old assignment or legacy research_groups.adviser_id does not independently grant current authority. |
| Project ownership | research_papers.group_id is a required FK; no uniqueness on group_id | Multiple projects per group are supported; no users -> research_papers ownership FK exists. |
| Version and exact project | UNIQUE submissions(paper_id,version); composite submission/project FKs on notes, milestones, academic results, clearance and repository; composite task/project FK | Actor eligibility, current revision and accepted workflow decisions require services. |
| Tracker provenance | Composite paper/template, requirement/template and current-attempt/milestone FKs; snapshot/verification CHECKs; unique project/requirement | Completion and progression are not inferred merely from row existence; current authority and workflow conditions remain service responsibilities. |
| Internal rubric | Evaluation assignment/feedback uniqueness, immutable 0022 triggers, item composite PK; snapshot JSON retained | criterion_key is not an FK to evaluation_template_criteria; assignment snapshot has no live template FK. Matching feedback to the assignment submission and snapshot criterion semantics are application validations. |
| Revision scope | Item -> feedback FK; response -> item/user/submission FKs; note revision_item_id requires revision_submission_id; same-project submission FK | No composite FK ties a revision item to the note's selected reviewed submission; services enforce the intended correction/review relationship. A group response derives its group through item -> feedback -> submission -> paper -> group, with no group_id column. |
| Official academic results | Required project and same-project submission FK; unique project/version; score/kind/recommendation CHECKs; immutable 0034 triggers | Official external academic results are separate from internal rubric scoring and manuscript review; do not combine their entities or decisions. |
| Final clearance | 0035 trigger verifies academic result belongs to project and selected submission is Approved; history immutable except one-way invalidation; evidence changes invalidate current clearance | Full readiness/eligibility is checked in services; the result FK alone does not require academic_result.submission_id = clearance.submission_id. Final clearance is distinct from manuscript approval. |
| Publication | Unique project row; optional same-project submission FK; 0035 trigger requires valid clearance for exact selected manuscript when publishing and unpublication before swapping a published document | No clearance_id FK exists on repositories. Clearance/publication association is trigger/service logic, not an invented direct FK. |
| Calendar | Required group/creator FKs, source/date/time/content CHECKs, 0038 trigger preserves group/creator/source/created_at | Current leadership/adviser authority and creator-only edit/delete are service checks; source string is not a role/designation FK. Calendar deadlines reuse Tracker/task data, with no separate deadline table. |
| Supporting records | User/announcement FKs and recipient pair uniqueness; AI governance checks and FKs; digested limiter composite PK | Notification rows are not announcement audience authority. google_auth_attempts.role_id is a captured integer with no role FK. AI consent/eligibility history does not itself activate provider processing. |

Private document paths use existing file_url/staging_path/final_path columns; there is no application Storage-object table/FK. No separate session, strand, panel-evaluator, calendar-deadline or clearance-publication junction table is declared.

## Recommended Chapter 3 core ERD scope

Use **15 entities** for the primary figure: role, users, academic_sections, research_groups, group_members, research_adviser_designations, research_group_adviser_assignments, research_papers, submissions, feedbacks, revision_items, revision_group_responses, academic_evaluation_results, research_clearances and repositories. These cover identity, institutional affiliation, group membership/supervision, project/version history, official corrections, academic outcomes, final clearance and publication. Display PKs, FK columns and relationship-bearing unique keys; descriptive/audit fields can remain in the supporting inventory.

Draw the FK edges between these entities exactly as mapped above, including actor references where legible, nullable leader membership, optional section, and the three distinct submission/project scopes for academic results, clearance and repository. Use role labels such as submitted_by/teacher_id/cleared_by on user edges. Keep RA assignment history as 1:N and annotate its one-current-per-group partial constraint. Mark users -> groups M:N through group_members. Show project -> repository as 1 to 0..1. Show project -> clearance history as 1 to 0..N with a one-current annotation. There is no direct repository -> clearance FK.

The singleton MRA configuration may be omitted from this overview, provided the caption says supervision configuration and operational entities are shown in modular ERDs. If MRA designation management must be visible, add main_adviser_designation as a 16th entity; avoid equating legacy adviser_id with global MRA authority. Omission is visual scope only, not removal from the complete schema.

Recommended supporting modular ERDs use the functional groupings above, reusing shared parent entities at module boundaries:

1. Authentication/institutional: the six grouped tables, plus relevant user self-reference and role/section edges.
2. Group/supervision: the five grouped tables plus users; show legacy adviser link, singleton, same-group leader and current/historical RA constraints.
3. Project/collaboration: the five grouped tables plus groups/users/submissions/revision_items; distinguish task notes/messages from official feedback.
4. Manuscript/review/revision: the twelve grouped tables plus papers/users; mark both historical tables and snapshot-only rubric keys.
5. Research Tracker: the four grouped tables plus papers/submissions/users, including the milestone -> manual-attempt cycle and composite template provenance.
6. Academic completion/publication: academic_evaluation_results, research_clearances, repositories plus papers/submissions/users; annotate trigger-controlled publication rather than inventing an FK.
7. Calendar/communication/support: the nine grouped supporting tables plus referenced users/roles/sections/groups; governance may be a small separate subfigure if crowded.

## Documentation discrepancies and limits

- Legacy [DATABASE (1).md, Core Tables](docs/DATABASE%20%281%29.md#2-core-tables) says 11 core tables but enumerates only 10. It is an incomplete historical overview, not the current 44-table inventory.
- Its Core Relationships sketch places research_papers under users/ownership context. The actual required project FK is research_papers.group_id -> research_groups.id; there is no direct user-owner FK. Current repositories also bind an optional exact submission, not merely a project.
- [DATABASE.md](docs/DATABASE.md) correctly records 44 source tables and 39 entries in its Calendar update. Its earlier source-only/pending 0038 and 0037/38 passages are historical and superseded for regular-local by the top dated 0038/39 record; do not read them as fresh installation evidence. Recorded Preview remains a separate 0037/38 baseline.
- The group_tasks source comment still says no migration was generated/applied; migration 0016 defines that table, and DATABASE records local installation. Some research_groups permission comments likewise describe earlier checkpoints. Use declarations plus ordered SQL and dated evidence rather than old inline checkpoint prose.
- Migration 0005 initially pointed submissions.paper_id at research_groups; migration 0007 replaces that FK with research_papers. The current schema/snapshot agree on research_papers. This is corrected history, not a current FK defect.
- Offline extraction establishes the declared source structure only. Current database catalogue, applied ledger, actual data cardinalities and hosted drift are **NOT TESTED**. No credentials, user records or private capabilities were read or included. No migrations, schema/application changes, dependencies, tests, builds, staging, commits or pushes were performed. Only this export was created.
