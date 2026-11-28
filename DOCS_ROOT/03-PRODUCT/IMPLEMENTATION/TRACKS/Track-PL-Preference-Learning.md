## Track PL — Preference Evidence Pipeline (ADR-031, Capture-only)

**Objective.** Turn each captured edit (from M7) into structured, auditable evidence and candidate preferences without changing generation behavior (Roadmap Track PL; Engineering Document §38). The roadmap says the track runs in parallel with M8–M13, never blocks M8 and is verified at M14; for an agent receiving one prompt at a time this manual serializes it as: PL-1 right after XR-1; PL-2 and PL-3 right after the M9 gate; PL-4 and PL-G right after M12-P1. See the serial order in section 5.

**Dependencies.** Roadmap prerequisites: M7 (capture), M4 (Gateway), M9 (capability rows), M12 (dashboards). Per step: PL-1 needs the M7 gate; PL-2 needs PL-1, the M9 gate and M4-P4; PL-3 needs PL-2 and the M9 gate (`plans.config.preference_thresholds`); PL-4 needs PL-2 and M12-P1. M12-P1 needs PL-1 and M12-P3 needs PL-2. Enables: M14 Preference Learning tests.

**Serial-order note.** The roadmap runs Track PL in parallel with M8–M13. Because a coding agent receives one prompt at a time, this manual interleaves it: `PL-1` runs right after `XR-1` (needs only the M7 gate); `PL-2` and `PL-3` run right after the M9 gate (they need the capability rows, `plans.config` and the Gateway cost recording); `PL-4` and `PL-G` run right after `M12-P1` (PL-4 needs the M12 dashboards). `M12-P1` requires PL-1 and `M12-P3` requires PL-2, so those M12 prompts never run before their dependency passes. Do not run the PL prompts at any other point.

**Prompts of this stage** (serial steps in section 5.1): `PL-1` (step 47), `PL-2` (step 51), `PL-3` (step 52), `PL-4` (step 72), `PL-G` (step 73).

### Requirements-to-prompts coverage (PL)

| Requirement | Source | Prompt ID | Prerequisites | Verification | Completion evidence (to be supplied in the report) | Status |
|---|---|---|---|---|---|---|
| AnalyzeEditObservation: deterministic diff, analysis_status, idempotent on final_version_id, retries + DLQ, existing queue-consumer | RM PL §3 | PL-1 | M7 gate passed; M3-P4 | Idempotency/failure tests | Test output | Covered |
| edit-classification-v1 registered; classification via Gateway only; aggregation | RM PL §3 | PL-2 | PL-1, M9 gate, M4-P4 | Tests | Test output | Covered |
| candidate_preferences + RLS; status candidate only; excluded categories; closed vocabulary | RM PL §3; ED §38.3 | PL-2 | PL-1, M9 gate, M4-P4 | Schema + RLS + exclusion tests | Test output | Covered for structure; vocabulary values BLOCKED until owner (DR-01/02) |
| Classification cost recorded with counted_against_limits=false | ED §38.12 item 10 (as restated); A32 §4.2 | PL-2 | PL-1, M9 gate, M4-P4 | Test | Test output | Covered |
| Activation state machine with audit_logs on every transition | RM PL §3 | PL-3 | PL-2, M9 gate | Transition tests | Test output | Covered |
| Thresholds from plans.config.preference_thresholds, no hard-coding; getActivePreferences stub | RM PL §3; ED §38.12 | PL-3 | PL-2, M9 gate | Scan + contract tests | Test output | Covered (threshold values unspecified by design) |
| Metrics queries/dashboards and internal Before/After export script (RLS scoped, no UI) | RM PL §3 PL-4 | PL-4 | PL-2, M12-P1 | Tests | Test output | Covered |

### PL-1 — AnalyzeEditObservation worker: deterministic diff and status transitions

*Position: prompt 1 of 4 in Track PL. Prerequisites: M7 gate passed; M3-P4.*

````markdown
# PROMPT PL-1 — AnalyzeEditObservation worker: deterministic diff and status transitions

## A. Identity and objective
- Prompt ID: **PL-1**  |  Official stage: **Track PL — Preference Evidence Pipeline, step PL-1 (after M7)**  |  Position in stage: 1 of 4  |  Serial step: 47 of 87 (manual section 5)
- Objective: Implement the `AnalyzeEditObservation` job: deterministic diff → `diff_json`, `analysis_status` transitions, idempotent on `final_version_id`, retries and DLQ, using the existing `queue-consumer`.
- Intended outcome: Every edit since M7 has a processed or retriable-failed observation with a deterministic diff; no AI call occurs in this step.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — Track PL §3 PL-1, §4, §5, §7
- `00-CORE/Engineering-Document-v5.md` — §38.4 asynchronous path and failure table, §38.3, §29.5
- `02-TESTING/Testing-Strategy.md` — §22.11

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M7 gate passed: `edit_observations` exists, observations are created atomically with edits, `QuestionEdited` published.

## E. Implementation instructions (ordered)
1. Consume `QuestionEdited` and schedule `AnalyzeEditObservation` through the existing `background_jobs` and Worker (no new Service-Role usage: use the `queue-consumer` tenant-scoped connection).
2. Compute the deterministic diff: changed fields, words removed/added, changed options, change in the correct answer, change in difficulty, change in question type, before/after snapshots; store in `diff_json`.
3. Transition `analysis_status` `pending → processed` or `failed`; idempotent on `final_version_id` (reprocessing never duplicates); retries with escalating backoff then DLQ.
4. Failure behavior (§38.4): analysis failure leaves the question approved; the observation stays `pending/failed`; provider unavailability never blocks review.
5. `diff_json` never reaches any Gateway payload (enforced by the payload recorder test).
6. Retention rule (§38.12 item 9): observations use soft delete, and when the parent course or account is deleted `diff_json` is set to NULL; implement this behavior and test it.
7. Edit classification (`edit_type`, `edit_reason`) stays NULL in this step.

## F. Explicit exclusions (do NOT implement in this prompt)
- AI classification and aggregation (PL-2).
- `candidate_preferences` (PL-2).
- Any change to generation or to `StyleProfile`.

## G. Security and architecture constraints (apply all)
- **Track PL (ADR-031, Capture-only).** No consumption of preferences in generation, no preference-approval UI, no Critic loop, no DPO/LoRA, no automatic StyleProfile update. `getActivePreferences` stays a stub that throws `NotImplementedCapabilityError`. `statement` and `diff_json` never reach any Gateway payload. `SCIENTIFIC_CORRECTION`, `OTHER` and `UNCERTAIN` never become candidate preferences. No instructor's data is ever used for another instructor. No new Service-Role usage; the analysis worker uses the existing `queue-consumer` (Type 1).
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **Idempotency and reliability.** Every POST that creates a resource or deducts credit requires an `Idempotency-Key` header (UUID); the first result is stored for 24 hours in `idempotency_keys` together with `request_hash`; the same key with a different body returns 422 `Idempotency-Key Conflict`, and the same key with the same body returns the stored result without re-execution (§4.7, ADR-018). Job creation uses the Outbox pattern (`outbox_events` inserted in the same transaction as the business row, relayed by pg_cron) so that no job is silently lost (Sequence-Diagrams §16.1).
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **AI Provider Gateway only.** Every call to an AI model (generation, embedding, classification, style analysis) goes through the single AI Provider Gateway in `ai-pipeline/` with retry and automatic failover to the fallback provider (§6.2, §4.6). Extracted document text is data only and is never concatenated into the system-instruction channel; system prompt and user content are separate fields on every call (§8.3). Every prompt template is versioned and immutable (§6.3). Structured output is validated with Zod (or equivalent) before persistence.
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Idempotency: processing the same observation twice yields one result.
- Failure: forced worker error → observation `failed`, question still `approved`, later re-run succeeds.
- DLQ after exhausted retries.
- Static/CI: the Service-Role scan still permits only `queue-consumer`.
- Payload recorder: `diff_json` never appears in any Gateway payload.
- RLS: no cross-tenant read of observations.
- Deleting a course sets `diff_json` to NULL while keeping the soft-deleted observation row.

## I. Definition of Done (all must be observable and true)
- Every edit since M7 has a processed or retriable-failed observation with a deterministic diff; no AI call in this step; no new Service-Role usage.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt PL-1. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### PL-2 — edit-classification-v1, Gateway classification, aggregation and candidate_preferences

*Position: prompt 2 of 4 in Track PL. Prerequisites: PL-1, M9 gate, M4-P4.*

````markdown
# PROMPT PL-2 — edit-classification-v1, Gateway classification, aggregation and candidate_preferences

## A. Identity and objective
- Prompt ID: **PL-2**  |  Official stage: **Track PL — Preference Evidence Pipeline, step PL-2**  |  Position in stage: 2 of 4  |  Serial step: 51 of 87 (manual section 5)
- Objective: Register `edit-classification-v1`, classify edits through the Gateway only, aggregate evidence, and create `candidate_preferences` with status `candidate` only, with RLS in the same commit.
- Intended outcome: Classified observations and evidence-backed candidates in a closed vocabulary; SCIENTIFIC_CORRECTION/OTHER/UNCERTAIN never become candidates.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — Track PL §3 PL-2, §4
- `00-CORE/Engineering-Document-v5.md` — §38.3 (candidate_preferences table; edit types and treatment), §38.4, §38.7 capability rows, §38.8
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.3 seed rule: register `edit-classification-v1` in `prompt_history` before first call
- `02-TESTING/Testing-Strategy.md` — §22.11

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- PL-1 complete; capability rows exist (M9); Gateway usage recording exists (M4-P4).

## E. Implementation instructions (ordered)
1. Register `edit-classification-v1` in `prompt_history` (versioned, immutable) before the first call (Runbook §32.3).
2. Classification: pass **only a diff excerpt** needed for classification to the classifier through the Gateway (never `statement` or full `diff_json`); outputs `edit_type` and `edit_reason` classification only; it never changes `StyleProfile` or original data. Ambiguity → `UNCERTAIN`. Validate the structured output against the closed enums before persisting.
3. Cost recording: classification calls are recorded with `counted_against_limits=false` and purpose `classification`; they never consume the professor's generation allowance (ADR-031 item 10 / ADR-032 §4.2).
4. Aggregation: relate the observation to prior evidence for the same (instructor, course, question_type, category).
5. Migration `candidate_preferences` per §38.3 (columns `id, organization_id, instructor_id, course_id NULL, question_type NULL, category` enum limited to `STYLE/DIFFICULTY/FORMAT/LENGTH/CLARITY`, `parameter_key/parameter_value` from a **closed vocabulary**, `statement` display-only with bounded length, `evidence_count, evidence_quality, confidence`, `source_observation_ids`, `status` `candidate/approved/disabled/rejected/expired`, `supersedes_id`, `profile_version_target`, timestamps) with RLS in the same commit. Vocabulary values are not defined in the sources: obtain them from `DOCS_ROOT/_meta/OWNER-DECISIONS.md`; with no resolution the vocabulary step is BLOCKED while the structure proceeds.
6. Create/update candidates with status `candidate` only. `SCIENTIFIC_CORRECTION`, `OTHER`, `UNCERTAIN` never produce a candidate. Evidence is never invented: `source_observation_ids` is mandatory for any candidate.
7. Conflicting evidence → the candidate does not activate (no activation here).

## F. Explicit exclusions (do NOT implement in this prompt)
- Activation transitions (PL-3).
- Consumption of preferences in generation.
- Any UI.
- DPO/LoRA/Critic loop.

## G. Security and architecture constraints (apply all)
- **Track PL (ADR-031, Capture-only).** No consumption of preferences in generation, no preference-approval UI, no Critic loop, no DPO/LoRA, no automatic StyleProfile update. `getActivePreferences` stays a stub that throws `NotImplementedCapabilityError`. `statement` and `diff_json` never reach any Gateway payload. `SCIENTIFIC_CORRECTION`, `OTHER` and `UNCERTAIN` never become candidate preferences. No instructor's data is ever used for another instructor. No new Service-Role usage; the analysis worker uses the existing `queue-consumer` (Type 1).
- **AI Provider Gateway only.** Every call to an AI model (generation, embedding, classification, style analysis) goes through the single AI Provider Gateway in `ai-pipeline/` with retry and automatic failover to the fallback provider (§6.2, §4.6). Extracted document text is data only and is never concatenated into the system-instruction channel; system prompt and user content are separate fields on every call (§8.3). Every prompt template is versioned and immutable (§6.3). Structured output is validated with Zod (or equivalent) before persistence.
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- SCIENTIFIC_CORRECTION, OTHER and UNCERTAIN edits create no candidate.
- Out-of-vocabulary `parameter_key/value` rejected by schema.
- A candidate without `source_observation_ids` is rejected.
- Classification calls produce cost records with `counted_against_limits=false` and do not change the professor's usage.
- Payload recorder: `statement` and `diff_json` never in any payload; only the diff excerpt is sent.
- RLS: no instructor's candidates are visible or used for another instructor or organization.
- Classifier outage leaves the observation `failed` and the question unchanged.

## I. Definition of Done (all must be observable and true)
- Candidates exist only with source evidence and only in the closed vocabulary; classification goes only through the Gateway; generation output is unchanged.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt PL-2. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### PL-3 — Activation state machine, audit transitions and the dormant getActivePreferences stub

*Position: prompt 3 of 4 in Track PL. Prerequisites: PL-2, M9 gate.*

````markdown
# PROMPT PL-3 — Activation state machine, audit transitions and the dormant getActivePreferences stub

## A. Identity and objective
- Prompt ID: **PL-3**  |  Official stage: **Track PL — Preference Evidence Pipeline, step PL-3**  |  Position in stage: 3 of 4  |  Serial step: 52 of 87 (manual section 5)
- Objective: Implement the candidate activation state machine with `audit_logs` on every transition, keep `getActivePreferences` as a stub, and verify the capability rows.
- Intended outcome: State transitions are guarded and audited; nothing consumes preferences; thresholds are read from `plans.config.preference_thresholds` (null) and never hard-coded.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — Track PL §3 PL-3
- `00-CORE/Engineering-Document-v5.md` — §38.5 activation policy, §38.7 capability rows, §29.3, §28.4
- `02-TESTING/Testing-Strategy.md` — §22.11

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- PL-2 complete; `plans.config.preference_thresholds` exists with null values (M9-P1).

## E. Implementation instructions (ordered)
1. Implement the `candidate_preferences.status` state machine (`candidate`, `approved`, `disabled`, `rejected`, `expired`) following §38.5; invalid transitions return 409 or typed errors; a conflicting-evidence candidate cannot be approved by policy; rejection keeps history; disabling a bad preference returns to the base `StyleProfile` without deleting evidence.
2. Write an `audit_logs` row on every transition (actor/system, before/after).
3. Read all numeric thresholds only from `plans.config.preference_thresholds` (jsonb); do **not** hard-code any value; with null values no policy-driven activation occurs (report that activation thresholds are unspecified, §38.12 item 8).
4. Keep `getActivePreferences` throwing `NotImplementedCapabilityError`; confirm via the contract test that no module calls it and no Gateway payload contains preferences.
5. Verify the four ADR-031 capability rows in `capability_registry` (evidence capture `active`; preference-aware generation `dormant`; Critic loop `future`; DPO/fine-tuning `future`) and that dormant/future ones return 404 or have no route.

## F. Explicit exclusions (do NOT implement in this prompt)
- Preference approval UI.
- Any generation change.
- Auto-update of `StyleProfile`.

## G. Security and architecture constraints (apply all)
- **Track PL (ADR-031, Capture-only).** No consumption of preferences in generation, no preference-approval UI, no Critic loop, no DPO/LoRA, no automatic StyleProfile update. `getActivePreferences` stays a stub that throws `NotImplementedCapabilityError`. `statement` and `diff_json` never reach any Gateway payload. `SCIENTIFIC_CORRECTION`, `OTHER` and `UNCERTAIN` never become candidate preferences. No instructor's data is ever used for another instructor. No new Service-Role usage; the analysis worker uses the existing `queue-consumer` (Type 1).
- **Capability gate (from M9).** Dormant capabilities return HTTP 404 (never 403) through `requireCapability(key)`; future and rejected capabilities have no route at all; no UI entry point references an inactive capability (§28.4, §28.8, ADR-026 fail-closed: any error, timeout or missing registry row behaves as `dormant`).
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Every valid transition succeeds and writes an audit row; every invalid transition fails.
- Hard-coded threshold scan: no numeric threshold literal in the policy code.
- `getActivePreferences` throws `NotImplementedCapabilityError`.
- Capability gate: dormant preference-aware generation → 404; Critic loop and DPO have no route.
- Generation output with and without the track is identical for a fixed fixture (no consumption).

## I. Definition of Done (all must be observable and true)
- Transitions are guarded and audited; `getActivePreferences` remains a stub; no threshold is hard-coded; capability rows verified.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt PL-3. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### PL-4 — Preference metrics queries/dashboards and the Before/After dataset export script

*Position: prompt 4 of 4 in Track PL. Prerequisites: PL-2, M12-P1.*

````markdown
# PROMPT PL-4 — Preference metrics queries/dashboards and the Before/After dataset export script

## A. Identity and objective
- Prompt ID: **PL-4**  |  Official stage: **Track PL — Preference Evidence Pipeline, step PL-4**  |  Position in stage: 4 of 4  |  Serial step: 72 of 87 (manual section 5)
- Objective: Provide metric queries/dashboards (acceptance rate, edit effort, time to approval, edit-type distribution) and an internal Before/After dataset export script with no UI.
- Intended outcome: Metrics visible in the observability layer; an export script produces a valid Before/After dataset respecting RLS and instructor/organization scoping.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — Track PL §3 PL-4, §8 exit criteria
- `00-CORE/Engineering-Document-v5.md` — §38.10 exit criteria, §38.8, §20
- `02-TESTING/Testing-Strategy.md` — §22.11

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- PL-2 complete; dashboards infrastructure exists (M12-P1).

## E. Implementation instructions (ordered)
1. Create metric queries for acceptance rate, edit effort, time to approval and edit-type distribution; surface them in the existing dashboards.
2. Create an internal export script (no UI) producing the Before/After dataset from `question_versions` (original/final version) and `edit_observations`; the script runs under the caller's authorization (RLS applies), never as a bypass, and never mixes instructors or organizations.
3. Exports must not contain other instructors' data; add the scoping test.
4. Record in the report whether a valid Before/After dataset can be extracted (exit criterion).

## F. Explicit exclusions (do NOT implement in this prompt)
- Any UI for the export.
- Using exported data for generation.

## G. Security and architecture constraints (apply all)
- **Track PL (ADR-031, Capture-only).** No consumption of preferences in generation, no preference-approval UI, no Critic loop, no DPO/LoRA, no automatic StyleProfile update. `getActivePreferences` stays a stub that throws `NotImplementedCapabilityError`. `statement` and `diff_json` never reach any Gateway payload. `SCIENTIFIC_CORRECTION`, `OTHER` and `UNCERTAIN` never become candidate preferences. No instructor's data is ever used for another instructor. No new Service-Role usage; the analysis worker uses the existing `queue-consumer` (Type 1).
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Metrics queries return correct values on a fixture.
- Export contains only the caller's instructor/organization data; cross-tenant attempt returns nothing.
- Export validity check: every row has original and final text.

## I. Definition of Done (all must be observable and true)
- Metrics visible; a valid, scoped Before/After dataset can be extracted.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt PL-4. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### PL-G — Track PL completion gate

````markdown
# PROMPT PL-G — Track PL completion gate

## A. Identity and objective
- Prompt ID: **PL-G**  |  Stage: **Track PL — Preference Evidence Pipeline** exit gate  |  Serial step: 73 of 87 (manual section 5)
- Objective: verify, against the complete source-defined scope, that Track PL — Preference Evidence Pipeline is finished, integrated and safe. This is a verification-only prompt.

## B. Role and boundaries
You are the verifier. Do **not** implement features and do not fix defects here; a defect makes the affected requirement `FAIL` and names the prompt that must be re-run. You may run tests, queries and scans and add verification-only test files if a required test is missing from the repository. Do not weaken, skip or delete any test.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

- `03-PRODUCT/MVP-Roadmap.md` — Track PL §7, §8
- `02-TESTING/Testing-Strategy.md` — §22.11
- `00-CORE/Engineering-Document-v5.md` — §38.10

## D. Preconditions
- PL-1…PL-4 report DoD PASS or documented BLOCKED. (PL-4 runs after M12-P1; the later M12 prompts are not prerequisites of this gate.)

## E. Verification procedure (ordered)
1. Verify every edit since M7 has a processed or retriable-failed observation.
2. Verify candidates exist only with source evidence and never for SCIENTIFIC_CORRECTION/OTHER/UNCERTAIN.
3. Run the entire §22.11 suite.
4. Verify generation output is unchanged by the track (fixture comparison) and `getActivePreferences` is a stub.
5. Verify the Service-Role scan still permits only the `queue-consumer` and no preference table is reachable cross-tenant.
6. Verify a valid Before/After dataset can be extracted.

## F. Explicit exclusions
- No new features, no scope expansion, no work belonging to a later stage, no edits to documentation under `DOCS_ROOT`.

## G. Constraints to re-verify
- **Track PL (ADR-031, Capture-only).** No consumption of preferences in generation, no preference-approval UI, no Critic loop, no DPO/LoRA, no automatic StyleProfile update. `getActivePreferences` stays a stub that throws `NotImplementedCapabilityError`. `statement` and `diff_json` never reach any Gateway payload. `SCIENTIFIC_CORRECTION`, `OTHER` and `UNCERTAIN` never become candidate preferences. No instructor's data is ever used for another instructor. No new Service-Role usage; the analysis worker uses the existing `queue-consumer` (Type 1).
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **AI Provider Gateway only.** Every call to an AI model (generation, embedding, classification, style analysis) goes through the single AI Provider Gateway in `ai-pipeline/` with retry and automatic failover to the fallback provider (§6.2, §4.6). Extracted document text is data only and is never concatenated into the system-instruction channel; system prompt and user content are separate fields on every call (§8.3). Every prompt template is versioned and immutable (§6.3). Structured output is validated with Zod (or equivalent) before persistence.

## H. Required checks
- §22.11 suite, RLS suite, Service-Role scan, fixture comparison.

## I. Pass criteria
- Every edit since M7 has a processed (or retriable-failed) observation; candidate preferences exist only with source evidence; the §22.11 suite is green; generation output is unchanged by this track (Roadmap Track PL DoD).

## J. Required completion report (milestone completion report)
Produce a table with one row per requirement in the stage's coverage table (requirement, source, prompt ID, verification actually performed, evidence such as command output/query result/test name, status). Use exactly these statuses: `PASS` (all required scope and exit criteria satisfied, supported by evidence), `FAIL` (required implementation or verification incomplete or failing), `BLOCKED` (an authoritative decision or prerequisite is missing; cite the Decision Register entry). Then give the overall stage status. Do not declare `PASS` while any required item is incomplete unless the sources explicitly allow it to remain unresolved.

## K. Stop conditions
Stop and report if verification would require an undocumented decision, an unauthorized security exception, or a change of scope. Never infer a pass from the existence of files.

## Execution boundary
Execute only PL-G. A new stage must not begin until this gate passes and the owner authorizes it. After the report, stop.
````
