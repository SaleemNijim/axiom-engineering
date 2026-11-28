## M7 — Review, Approval & Optimistic Locking

**Objective.** Activate the human-in-the-loop gate and make optimistic locking actually work, with ADR-031 edit capture inside the review transaction (Roadmap M7; §16.4).

**Dependencies.** Prerequisites: M6. Enables: M8, Track PL.

**Prompts of this stage** (serial steps in section 5.1): `M7-P1` (step 40), `M7-P2` (step 41), `M7-G` (step 42).

### Requirements-to-prompts coverage (M7)

| Requirement | Source | Prompt ID | Prerequisites | Verification | Completion evidence (to be supplied in the report) | Status |
|---|---|---|---|---|---|---|
| PATCH/approve: RBAC → optimistic lock (409) → transition validity → atomic update + question_versions | RM M7 §4, §8; SQ §16.4 | M7-P1 | M6 gate passed; M2-P2 | Concurrency, state and authorization tests | Test output | Covered |
| [ADR-031] edit_observations + RLS same commit; atomic insert with outbox QuestionEdited; no AI call | RM M7 §3, §4, §8; ED §38.3–38.4 | M7-P1 | M6 gate passed; M2-P2 | Atomicity, spy and RLS tests | Test output | Covered |
| QuestionApproved event reaches Analytics/Engine feedback | RM M7 §8; ED §17 | M7-P1 | M6 gate passed; M2-P2 | Event test | Test output | Covered |
| Review UI carrying version; 409 message; approve/reject; no edit_reason field | RM M7 §5; ED §38.12 | M7-P2 | M7-P1 | E2E | Test output | Covered |

### M7-P1 — edit_observations table and review endpoints with locking and atomic capture

*Position: prompt 1 of 2 in M7. Prerequisites: M6 gate passed; M2-P2.*

````markdown
# PROMPT M7-P1 — edit_observations table and review endpoints with locking and atomic capture

## A. Identity and objective
- Prompt ID: **M7-P1**  |  Official stage: **M7 — Review, Approval & Optimistic Locking**  |  Position in stage: 1 of 2  |  Serial step: 40 of 87 (manual section 5)
- Objective: Create `edit_observations` (RLS in the same commit) and implement `PATCH /questions/{id}` and `POST /questions/{id}/approve` with RBAC → optimistic lock → state transition → atomic update including ADR-031 capture, and no AI call.
- Intended outcome: Edits create a new version, a pending observation and a `QuestionEdited` outbox event atomically; stale versions get 409; unauthorized users get 403; the review path makes zero Gateway calls.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M7 §3, §4, §6, §7, §8
- `00-CORE/appendices/Sequence-Diagrams.md` — §16.4 redesigned sequence and the ADR-031 note
- `00-CORE/Engineering-Document-v5.md` — §5.4, §14.4 (GeneratedQuestion lifecycle), §38.3 `edit_observations` table, §38.4 synchronous path, §17 (`QuestionApproved/Rejected`, `QuestionEdited`), §29.5
- `02-TESTING/Testing-Strategy.md` — §22.11 rows: atomicity, no AI in review path, RLS isolation

## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M6 gate passed; M2-P2 RBAC middleware exists; `question_versions` v1 exists for generated questions.

## E. Implementation instructions (ordered)
1. Migration `edit_observations` per §38.3: `id`, `organization_id`, `instructor_id`, `course_id` (NULL allowed), `question_id`, `question_type` enum, `original_version_id` FK → `question_versions` (v1 = AI draft), `final_version_id` FK, `edit_type` enum NULL until analysis (`STYLE / DIFFICULTY / CLARITY / LENGTH / FORMAT / SCIENTIFIC_CORRECTION / OTHER / UNCERTAIN`), `edit_reason` enum NULL (filled by AI classification later; no UI source), `diff_json` JSONB, `analysis_status` (`pending/processed/failed`), `created_at`, `deleted_at`; `UNIQUE(final_version_id)`. RLS in the same commit; register in the harness. Ownership belongs to the Engine module.
2. `PATCH /questions/{id}` body `{text, options, expectedVersion}`: (1) explicit RBAC ownership/permission check; (2) optimistic lock: `expectedVersion != current.version` → 409; (3) state-transition validity (e.g., editing/approving an archived question → 409); (4) **one atomic transaction**: update `generated_questions` (`version+1`, status modified) + insert `question_versions` + insert `edit_observations(analysis_status='pending')` + insert `outbox_events(QuestionEdited)` (idempotency finalVersionId). The v1 draft already exists; do not insert a draft here. **No AI call inside the request.**
3. `POST /questions/{id}/approve` body `{expectedVersion}`: RBAC → lock → transition check → update `status='approved'`, `version+1`; publish `QuestionApproved` (idempotency: questionId + decision + timestamp) to Analytics and the Engine feedback consumer (as pure data accumulation; `predictDifficulty` stays out of scope). Implement reject similarly with `QuestionRejected`.
4. Approval is only ever a human request; no code path approves automatically.
5. Edits that do not change content must not violate `UNIQUE(final_version_id)` handling: define behavior by test (a no-op edit does not create an observation) only if the sources define it; otherwise record the ambiguity rather than inventing the rule.

## F. Explicit exclusions (do NOT implement in this prompt)
- Frontend (M7-P2).
- The analysis worker, classification, aggregation (Track PL).
- An `edit_reason` input in the UI (ADR-031 item 7: no UI).

## G. Security and architecture constraints (apply all)
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **Idempotency and reliability.** Every POST that creates a resource or deducts credit requires an `Idempotency-Key` header (UUID); the first result is stored for 24 hours in `idempotency_keys` together with `request_hash`; the same key with a different body returns 422 `Idempotency-Key Conflict`, and the same key with the same body returns the stored result without re-execution (§4.7, ADR-018). Job creation uses the Outbox pattern (`outbox_events` inserted in the same transaction as the business row, relayed by pg_cron) so that no job is silently lost (Sequence-Diagrams §16.1).
- **AI Provider Gateway only.** Every call to an AI model (generation, embedding, classification, style analysis) goes through the single AI Provider Gateway in `ai-pipeline/` with retry and automatic failover to the fallback provider (§6.2, §4.6). Extracted document text is data only and is never concatenated into the system-instruction channel; system prompt and user content are separate fields on every call (§8.3). Every prompt template is versioned and immutable (§6.3). Structured output is validated with Zod (or equivalent) before persistence.
- **No auto-approval, ever.** No generated question is approved automatically at any confidence level, under any plan (§6.4). Approval and rejection are human-only transitions. A citation that does not match the source is flagged 'needs careful manual review', never silently approved or silently rejected.
- **Track PL (ADR-031, Capture-only).** No consumption of preferences in generation, no preference-approval UI, no Critic loop, no DPO/LoRA, no automatic StyleProfile update. `getActivePreferences` stays a stub that throws `NotImplementedCapabilityError`. `statement` and `diff_json` never reach any Gateway payload. `SCIENTIFIC_CORRECTION`, `OTHER` and `UNCERTAIN` never become candidate preferences. No instructor's data is ever used for another instructor. No new Service-Role usage; the analysis worker uses the existing `queue-consumer` (Type 1).
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Concurrent edit: two edits with the same stale `expectedVersion` → the second returns 409.
- Approving an archived question → 409.
- A professor who is not the course owner → 403 before domain logic.
- `QuestionApproved` reaches Analytics and Engine feedback consumers.
- Atomicity: an injected failure on the observation or outbox insert rolls back the entire edit (no version without observation, none without version).
- A spy on the Gateway records zero calls during PATCH and approve.
- RLS: another instructor and another organization cannot read or write `edit_observations`.

## I. Definition of Done (all must be observable and true)
- A real concurrent-edit test proves optimistic locking prevents silent overwrite; unauthorized review attempts are rejected before reaching domain logic.
- Every edit leaves a pending, RLS-protected `edit_observations` row atomically with its version, and the review path makes no AI call.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M7-P1. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M7-P2 — Review UI with version display and conflict handling

*Position: prompt 2 of 2 in M7. Prerequisites: M7-P1.*

````markdown
# PROMPT M7-P2 — Review UI with version display and conflict handling

## A. Identity and objective
- Prompt ID: **M7-P2**  |  Official stage: **M7 — Review, Approval & Optimistic Locking**  |  Position in stage: 2 of 2  |  Serial step: 41 of 87 (manual section 5)
- Objective: Build the bilingual three-panel Question Review workspace, preserving version/conflict handling and adding individual plus eligible bulk approval, per ADR-034.
- Intended outcome: A professor navigates questions, edits/reviews content alongside source evidence, approves/rejects individually or bulk-approves eligible selections, and receives localized conflict/status messages.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `03-PRODUCT/MVP-Roadmap.md` — M7 §5
- `00-CORE/appendices/Sequence-Diagrams.md` — §16.4 FE messages
- `00-CORE/Engineering-Document-v5.md` — §6.4, §38.12 item 7
- `00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md` — D2/D5
- `04-DESIGN/Professor-Workspace-UI-Spec.md` — §7
## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M7-P1 complete.

## E. Implementation instructions (ordered)
1. Build a three-panel responsive workspace: left question list/status, center question editor, right source-evidence/page preview. Panels may collapse; tablet/mobile convert panels to drawers or stacked views.
2. Show each question's current version; edits send `expectedVersion`. On 409 show the localized conflict message and reload the current version.
3. Support individual edit/approve/reject under the existing M7 endpoints. No auto-approval and no tier bypass.
4. Support a bulk-review UI action for selected eligible questions only. Implement it as an orchestration of the existing per-question approval command: each question independently re-runs the existing guards/version check and reports its own success/conflict/failure. Do not add a new bulk API or all-or-nothing batch transaction in this prompt. Citation/provenance/schema blockers are not selectable and explain why.
5. No `edit_reason` input anywhere (ADR-031 item 7). Editing creates the next immutable `question_versions` row and follows existing validation/review behavior.
6. Keep review status and citation/evidence status distinct.
7. All labels, error messages, confirmation and empty states support English LTR and Arabic RTL.

## F. Explicit exclusions (do NOT implement in this prompt)
- Preference screens or any display of observations/candidates.
- Auto-approval or 'approve all high-confidence'.

## G. Security and architecture constraints (apply all)
- **No auto-approval, ever.** No generated question is approved automatically at any confidence level, under any plan (§6.4). Approval and rejection are human-only transitions. A citation that does not match the source is flagged 'needs careful manual review', never silently approved or silently rejected.
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).
- **Track PL (ADR-031, Capture-only).** No consumption of preferences in generation, no preference-approval UI, no Critic loop, no DPO/LoRA, no automatic StyleProfile update. `getActivePreferences` stays a stub that throws `NotImplementedCapabilityError`. `statement` and `diff_json` never reach any Gateway payload. `SCIENTIFIC_CORRECTION`, `OTHER` and `UNCERTAIN` never become candidate preferences. No instructor's data is ever used for another instructor. No new Service-Role usage; the analysis worker uses the existing `queue-consumer` (Type 1).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- E2E: select question → inspect source → edit → revalidate → approve.
- E2E: two browser sessions → second gets the localized conflict message.
- Bulk approval: eligible questions succeed independently; a stale version/citation-blocked item is reported and never bypasses the guard.
- Responsive test for three-panel layout; side panels collapse/drawer correctly.
- English LTR and Arabic RTL rendering.
- Static check: no `edit_reason` field and no auto-approve path.

## I. Definition of Done (all must be observable and true)
- Three-panel review works end to end; source evidence and version are visible; individual and eligible bulk actions use existing guards; conflicts are localized; no `edit_reason` or auto-approve exists.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M7-P2. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M7-G — M7 completion gate

````markdown
# PROMPT M7-G — M7 completion gate

## A. Identity and objective
- Prompt ID: **M7-G**  |  Stage: **M7 — Review, Approval & Optimistic Locking** exit gate  |  Serial step: 42 of 87 (manual section 5)
- Objective: verify, against the complete source-defined scope, that M7 — Review, Approval & Optimistic Locking is finished, integrated and safe. This is a verification-only prompt.

## B. Role and boundaries
You are the verifier. Do **not** implement features and do not fix defects here; a defect makes the affected requirement `FAIL` and names the prompt that must be re-run. You may run tests, queries and scans and add verification-only test files if a required test is missing from the repository. Do not weaken, skip or delete any test.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

- `03-PRODUCT/MVP-Roadmap.md` — M7 §8, §10
- `02-TESTING/Testing-Strategy.md` — §22.11 first three rows

## D. Preconditions
- M7-P1, M7-P2 report DoD PASS.

## E. Verification procedure (ordered)
1. Run the concurrent-edit, invalid-transition and unauthorized tests on Staging.
2. Run the atomicity fault-injection tests and the Gateway spy.
3. Run the RLS tests for `edit_observations` across instructors and organizations.
4. Verify `QuestionApproved` consumption.
5. Verify that no preference table other than `edit_observations` exists yet and no AI call exists in the review path.
6. Run RLS suite and Service-Role scan.

## F. Explicit exclusions
- No new features, no scope expansion, no work belonging to a later stage, no edits to documentation under `DOCS_ROOT`.

## G. Constraints to re-verify
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **AI Provider Gateway only.** Every call to an AI model (generation, embedding, classification, style analysis) goes through the single AI Provider Gateway in `ai-pipeline/` with retry and automatic failover to the fallback provider (§6.2, §4.6). Extracted document text is data only and is never concatenated into the system-instruction channel; system prompt and user content are separate fields on every call (§8.3). Every prompt template is versioned and immutable (§6.3). Structured output is validated with Zod (or equivalent) before persistence.
- **No auto-approval, ever.** No generated question is approved automatically at any confidence level, under any plan (§6.4). Approval and rejection are human-only transitions. A citation that does not match the source is flagged 'needs careful manual review', never silently approved or silently rejected.
- **Track PL (ADR-031, Capture-only).** No consumption of preferences in generation, no preference-approval UI, no Critic loop, no DPO/LoRA, no automatic StyleProfile update. `getActivePreferences` stays a stub that throws `NotImplementedCapabilityError`. `statement` and `diff_json` never reach any Gateway payload. `SCIENTIFIC_CORRECTION`, `OTHER` and `UNCERTAIN` never become candidate preferences. No instructor's data is ever used for another instructor. No new Service-Role usage; the analysis worker uses the existing `queue-consumer` (Type 1).
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.

## H. Required checks
- Concurrency, state, authorization, atomicity, spy, RLS.

## I. Pass criteria
- Optimistic locking prevents silent overwrite (proven); unauthorized reviews rejected before domain logic; every edit leaves a pending RLS-protected observation atomically with its version and no AI call occurs (Roadmap M7 DoD).

## J. Required completion report (milestone completion report)
Produce a table with one row per requirement in the stage's coverage table (requirement, source, prompt ID, verification actually performed, evidence such as command output/query result/test name, status). Use exactly these statuses: `PASS` (all required scope and exit criteria satisfied, supported by evidence), `FAIL` (required implementation or verification incomplete or failing), `BLOCKED` (an authoritative decision or prerequisite is missing; cite the Decision Register entry). Then give the overall stage status. Do not declare `PASS` while any required item is incomplete unless the sources explicitly allow it to remain unresolved.

## K. Stop conditions
Stop and report if verification would require an undocumented decision, an unauthorized security exception, or a change of scope. Never infer a pass from the existence of files.

## Execution boundary
Execute only M7-G. A new stage must not begin until this gate passes and the owner authorizes it. After the report, stop.
````
