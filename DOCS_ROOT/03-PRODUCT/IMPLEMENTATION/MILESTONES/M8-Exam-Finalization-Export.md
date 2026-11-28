## M8 — Exam Composition, Finalization & Export — Vertical Slice Complete

**Objective.** Close the loop with a usable deliverable; completes the first full end-to-end product slice (Roadmap M8; §16.5).

**Dependencies.** Prerequisites: M7. Enables: M9 onward, M11, Track PL.

**Prompts of this stage** (serial steps in section 5.1): `M8-P1` (step 43), `M8-P2` (step 44), `M8-G` (step 45).

### Requirements-to-prompts coverage (M8)

| Requirement | Source | Prompt ID | Prerequisites | Verification | Completion evidence (to be supplied in the report) | Status |
|---|---|---|---|---|---|---|
| Domain invariant assertAllApproved + export of Word and PDF | RM M8 §4, §8; SQ §16.5 | M8-P1 | M7 gate; DR-02 export-library resolution | Unit + API tests | Test output | Covered |
| Signed URL 1-hour expiry enforced; single automatic retry | RM M8 §4, §7 | M8-P1 | M7 gate; DR-02 export-library resolution | Expiry/retry tests | Test output | Covered |
| No Idempotency-Key by design; re-request safe | RM M8 §8; SQ §16.5 | M8-P1 | M7 gate; DR-02 export-library resolution | Test | Test output | Covered |
| Export button disabled with explanation until all approved; download link | RM M8 §5 | M8-P2 | M8-P1 | UI test | Test output | Covered |
| Full vertical slice demonstrable on Staging | RM M8 §10 | M8-P2 | M8-P1 | E2E | Run evidence | Covered |

### M8-P1 — Export endpoint, assertAllApproved invariant, Word/PDF generation and signed URL

*Position: prompt 1 of 2 in M8. Prerequisites: M7 gate; DR-02 export-library resolution.*

````markdown
# PROMPT M8-P1 — Exam draft composition, finalization snapshots, Student/Instructor exports (PDF/DOCX)

## A. Identity and objective
- Prompt ID: **M8-P1**  |  Official stage: **M8 — Exam Composition, Finalization & Export — Vertical Slice Complete**  |  Position in stage: 1 of 2  |  Serial step: 43 of 87 (manual section 5)
- Objective: Extend the existing `exams` module to compose an Exam Draft from approved, pinned question versions; finalize it into an immutable numbered snapshot; and export separate Student Exam / Instructor Answer Key artifacts in PDF and DOCX.
- Intended outcome: Draft composition never changes master question content; finalization freezes exact approved question-version references; revisions preserve prior snapshots; both export artifacts derive from the same finalized snapshot and are separately authorized.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md` — D6–D8 and §3 architectural consequences (accepted; resolves DR-21/DR-22)
- `04-DESIGN/Professor-Workspace-UI-Spec.md` — §§8–9
- `00-CORE/appendices/Sequence-Diagrams.md` — §16.5 and existing export constraints
- `03-PRODUCT/MVP-Roadmap.md` — M8 §4, §7, §8, §10
- `00-CORE/Engineering-Document-v5.md` — §5.1, §5.2, §6.3, §8.1, §14.4, §16.5, §18 (the p95 < 5 s export target is a source-stated proposal, not a new guarantee).
## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M7 gate passed; Word/PDF export libraries chosen (DR-02) — if blank STOP.
- Read ADR-034 and inspect the real database/code for existing exam entities and export/storage contracts before designing migrations. Do not duplicate an existing entity/table. If exact schema mapping is not safely determined by the accepted logical contract and current repository, stop for owner review before migration.

## E. Implementation instructions (ordered)
1. Inspect the existing `exams` module/schema first. Implement the Exam aggregate and mutable Draft composition within the existing `exams` bounded context; do not create another service or edit master question text here.
2. Each item added to a Draft pins the exact approved `question_version_id`. The Draft supports selecting/removing approved questions, ordering, sections and per-exam marks only as represented by the accepted exam composition contract. A newer Question Bank version never replaces the pinned version automatically.
3. Implement `POST /exams/{id}/finalize` (or the repository's equivalent command contract) with `assertAllApproved` applied to the exact pinned snapshot items. Reject missing/unapproved/ineligible items with 409 and a useful item list. Check the current draft revision/optimistic version before finalization.
4. Finalization creates one immutable, numbered exam snapshot containing ordered question-version references and the composition metadata required to reproduce the exam. A finalized snapshot is never overwritten. A later change requires an explicit new Draft revision derived from the prior snapshot.
5. Finalization is a resource-creating state-changing command and uses the existing Idempotency-Key contract: same key + same request hash returns the same finalized version; same key + different hash returns 422; concurrent/replayed requests cannot create duplicate versions.
6. Keep the exact storage schema aligned with ADR-034's logical responsibilities (Exam aggregate, mutable draft items, immutable exam versions/items, export-artifact metadata). Reuse existing tables where appropriate; new tables require same-migration RLS and universal nullable `deleted_at`. Immutable version rows are append-only with no UPDATE/DELETE and `deleted_at` stays unwritten. Record the schema mapping before implementation; do not invent unrelated fields.
7. Implement `POST /exams/{id}/export` against a finalized exam version only. It accepts an artifact type (`student_exam` or `instructor_answer_key`) and format (`pdf` or `docx`). Both files are generated independently from the same immutable snapshot, not by converting PDF to DOCX.
8. Student Exam includes questions and student-facing instructions only; it must contain no correct-answer markers, answer key or instructor explanations. Instructor Answer Key contains correct/model answers, explanations and marks. Never send export content to an AI provider.
9. Enforce course-level RBAC on composition/finalization/export and every download. Instructor Answer Key is restricted to currently authorized course instructors (in Personal Plan MVP, the course owner unless an already-approved role explicitly grants more). SuperAdmin has no academic-content access.
10. Use the fixed Axiom academic layout. Do not add template selection, custom templates, branding, logo editor, Word template upload or visual document editor.
11. Preserve the existing signed URL expiry and one automatic export retry from the accepted M8 path. Export re-requests may create a fresh valid link/artifact from the same immutable finalized snapshot and do not require an Idempotency-Key; this does not weaken idempotency for finalization. Record this distinction in code/docs.

## F. Explicit exclusions (do NOT implement in this prompt)
- Frontend (M8-P2).
- Custom/user templates, template editing, template uploads, branding customization or arbitrary document design.
- Any export formats beyond PDF and DOCX.
- Student accounts, delivery, exam-taking, LMS publishing, grading or distribution workflows.
- AI calls of any kind.

## G. Security and architecture constraints (apply all)
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **No auto-approval, ever.** No generated question is approved automatically at any confidence level, under any plan (§6.4). Approval and rejection are human-only transitions. A citation that does not match the source is flagged 'needs careful manual review', never silently approved or silently rejected.
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- Draft composition accepts only currently approved questions and pins the exact `question_version_id`; master question edits do not mutate the Draft.
- Finalization rejects unapproved/stale items; duplicate finalization with same idempotency key returns the same exam version; same key/different request hash returns 422.
- Finalized snapshot and items are immutable; a new revision does not alter prior snapshots.
- Student Exam contains no answers or instructor explanations; Instructor Answer Key contains the expected answers/explanations/marks.
- Both artifact types produce valid PDF and DOCX documents from the same snapshot; content parity is verified.
- Unauthorized course user/organization member is denied Answer Key access; authorized course instructor succeeds; SuperAdmin is denied.
- Every download rechecks authorization; expired signed links are rejected.
- Re-export from an immutable snapshot produces a new valid link without mutating the exam; export itself retains the source-defined no-Idempotency-Key behavior.
- First export attempt failing then succeeding on the single retry.
- Catalog/RLS/immutability checks cover any new exam snapshot and export artifact tables.

## I. Definition of Done (all must be observable and true)
- Exam Draft composition pins approved question versions; finalization creates an idempotent immutable numbered snapshot; revisions preserve old snapshots.
- Separate Student Exam and Instructor Answer Key artifacts are exported as valid PDF and DOCX from the same snapshot with correct content separation and access controls.
- `assertAllApproved` is enforced against exact snapshot items; download links expire after 1 hour; export re-request behavior is safe and distinct from finalization idempotency.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M8-P1. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M8-P2 — Export UI and end-to-end vertical-slice verification on Staging

*Position: prompt 2 of 2 in M8. Prerequisites: M8-P1.*

````markdown
# PROMPT M8-P2 — Exam Builder, Finalize/Export UI and end-to-end vertical-slice verification on Staging

## A. Identity and objective
- Prompt ID: **M8-P2**  |  Official stage: **M8 — Exam Composition, Finalization & Export — Vertical Slice Complete**  |  Position in stage: 2 of 2  |  Serial step: 44 of 87 (manual section 5)
- Objective: Add the Hybrid Exam Builder, immutable finalization/revision flow, and separate Student Exam / Instructor Answer Key export UI, then run the full slice on Staging.
- Intended outcome: Sign up → course/material → generate → review/approve → compose Draft → Finalize snapshot → export Student Exam and Instructor Answer Key as PDF/DOCX; all work end to end on Staging.

## B. Role and boundaries
You are the **implementer, not the architect**. Implement the approved Axiom specification exactly as written in the referenced documents. Do not redesign Axiom, add features, change the approved stack, rename approved concepts, or resolve conflicts between sources yourself. Execute only this prompt's scope and its necessary supporting changes. The identifier above is an execution-manual reference only; it creates no new project milestone or requirement.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

Governing sources for this prompt:
- `00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md` — D6–D9
- `04-DESIGN/Professor-Workspace-UI-Spec.md` — §§8–9
- `03-PRODUCT/MVP-Roadmap.md` — M8 §5, §10
- `01-OPERATIONS/Day-0-Bootstrap-Runbook.md` — §32.6 gate (full path once on Staging)
## D. Preconditions
Before writing code, inspect the actual code repository, the database state and the CI configuration, and verify each prerequisite by evidence (migration files present, tests passing, endpoints responding). A previous prompt's existence or its completion report does not prove its work is complete. If a prerequisite is missing or failing, stop and report; do not silently implement it unless it is listed in this prompt's scope.
- M8-P1 complete; all prior milestones' gates passed.

## E. Implementation instructions (ordered)
1. Build the Hybrid Exam Builder UI: assemble a Draft from approved questions; allow add/remove/reorder, section grouping and per-exam marks only where supported by the accepted composition contract. Do not edit master question text in the builder.
2. Show the pinned question version and a notice when a newer approved Question Bank version exists; replacement is explicit and allowed only while Draft.
3. Provide a `Finalize Exam` confirmation. After success, show the immutable version number and read-only state. To change it, the professor creates a new Draft revision; the previous finalized version remains available.
4. After finalization, let the professor choose artifact type (`Student Exam` or `Instructor Answer Key`) and format (PDF/DOCX). Show separate download actions. Never expose answer key fields in the Student Exam preview or download.
5. Enforce server-side course instructor authorization for the Answer Key on both preview/download; no SuperAdmin access and no student delivery route.
6. Use the fixed Axiom layout only; no template selection or customization UI.
7. Add bilingual EN/LTR and AR/RTL strings/layouts.
8. Run one automated end-to-end Staging test for the full slice using permitted test fixtures/provider calls only. Capture screenshots, logs, and all four artifact files or representative files per supported export test.
9. Open/parse the exported files and verify exact question versions/order/marks and artifact separation against the finalized snapshot.

## F. Explicit exclusions (do NOT implement in this prompt)
- Production run (M14).
- Custom/user templates, branding editor or Word-template upload.
- Student delivery, exam-taking, grading or LMS publishing.
- Editing question content within Exam Builder.

## G. Security and architecture constraints (apply all)
- **Modular monolith, two deployable entry points.** The documented modular-monolith boundaries are preserved: one shared modules package holding `courses/`, `exams/`, `ai-pipeline/`, `instructor-intelligence/`, `billing/`, `tenants/` (§4.1, §26, §29.7), consumed by exactly two Next.js applications in the same repository — `apps/web` (the professor application) and `apps/admin` (the separately deployed SuperAdmin application, its own Vercel project, host-only cookies and strict CSP) — per accepted ADR-032 D1 option (ب). This layout is **fixed**: ADR-032 is ACCEPTED (owner approval 2026-10-11) and its D1 decision is (ب); it is neither an owner preference nor a tooling choice. Do not implement or propose a `/admin` route-group layout or any other layout, and do not change it without a new ADR. Only the workspace tooling (package manager, monorepo tool) is an open tooling decision (DR-02), and it must realize this layout; the documented module folder names under `/modules/*` are preserved. This is not microservices and adds no new service. A module never writes to another module's tables and never reads them directly; cross-context interaction goes only through an internal event or an explicit interface contract (§14.3). Code identifiers are English; displayed text is bilingual English/Arabic through the i18n layer. English uses LTR and Arabic uses RTL; use direction-aware layout and locale-aware formatting, not alignment-only patches (ED §26; ADR-034 D2). Formal WCAG compliance is deferred (ADR-009); keep basic accessibility only.
- **No auto-approval, ever.** No generated question is approved automatically at any confidence level, under any plan (§6.4). Approval and rejection are human-only transitions. A citation that does not match the source is flagged 'needs careful manual review', never silently approved or silently rejected.
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).
- **No invention.** Do not invent technologies, modules, tables, columns, endpoints, permissions, roles, events, queues, states, thresholds, prices, prompts, models or business rules that the cited sources do not define. Where a needed detail is missing, check `DOCS_ROOT/_meta/OWNER-DECISIONS.md` in DOCS_ROOT; if it holds no recorded owner decision for it, treat the dependent step as BLOCKED, continue only with independent work, and report.

## H. Testing and verification
Write the tests below, then actually run them (and the repository's existing CI checks) and record real output. Do not claim a check passed without running it. If a check cannot be run because its tool/command is not defined in the Owner Decisions record, report that as a blocker instead of choosing a tool yourself.
- E2E: full slice from sign-up through course/material, generation, review, composition, finalization and both artifact exports.
- UI test: Finalize disabled with clear reason until all selected questions are approved/eligible; enabled afterward.
- Revision test: previous finalized snapshot/export remains unchanged after new Draft revision.
- Artifact tests: Student Exam contains no answer content; Instructor Answer Key contains expected answers and is inaccessible to unauthorized users/SuperAdmin.
- PDF and DOCX output parity and English/Arabic LTR/RTL rendering.

## I. Definition of Done (all must be observable and true)
- First full vertical slice demonstrable end to end on Staging: professor setup → course/material → style profile → generate → review/approve → build Draft → finalize immutable snapshot → export Student Exam and Instructor Answer Key as PDF/DOCX with correct authorization.

## J. Required completion report
When finished, reply with a report containing: (1) implemented behavior; (2) files created/modified; (3) database/migration/API/integration changes; (4) tests and checks actually executed, with commands, results and supporting output; (5) security and architecture verification (RLS, authorization, Service-Role scan, module boundaries as applicable); (6) remaining issues and deferred work, each with its reason; (7) any deviations or blockers, with sources; (8) an explicit statement: `Definition of Done: PASS | FAIL | BLOCKED` with the evidence for each item in section I. Do not mark required work as 'deferred' merely to obtain a PASS.

## K. Stop conditions
Stop the affected work and report (issue, sources involved, affected components, consequences, minimum decision required) when implementation would require: an undocumented decision; an unresolved reconciliation between sources; an unauthorized security exception (any third isolation-bypass entry, any extra Service-Role use); or a change to the approved scope or milestone order. Never invent an answer to finish the prompt. Continue only with work that is independent of the blocked item.

## Execution boundary
Execute only prompt M8-P2. Do not start the next prompt, do not advance to the next milestone, and do not implement unrelated requirements. After your completion report, stop and wait for the owner's authorization.
````

### M8-G — M8 completion gate

````markdown
# PROMPT M8-G — M8 completion gate

## A. Identity and objective
- Prompt ID: **M8-G**  |  Stage: **M8 — Exam Composition, Finalization & Export — Vertical Slice Complete** exit gate  |  Serial step: 45 of 87 (manual section 5)
- Objective: verify, against ADR-034 and the source-defined scope, that M8 Exam Composition, Finalization and Export is integrated, immutable, authorized and safe. Verification only.

## B. Role and boundaries
You are the verifier. Do **not** implement features and do not fix defects here; a defect makes the affected requirement `FAIL` and names the prompt that must be re-run. You may run tests, queries and scans and add verification-only test files if a required test is missing from the repository. Do not weaken, skip or delete any test.

## C. Authoritative references
The Axiom documentation repository (the `axiom/` folder from `Axiom-MVP-reconciled-with-legacy.zip`) must be readable at `DOCS_ROOT`; every path below is relative to `DOCS_ROOT`. Read each cited section in full before coding. Files in `99-ARCHIVE/` and `99-ARCHIVE/WORKSPACE-BACKUPS/` are historical provenance only and never override current requirements. Quirk of `00-CORE/Engineering-Document-v5.md`: in this copy the table bodies for §0–§30 are appended after §30.4 (from about line 420) in document order, so a heading such as §5.2 may have no table directly beneath it; match tables to sections by content. Sections §31–§35 live in `01-OPERATIONS/Day-0-Bootstrap-Runbook.md`; ADR-017…ADR-022 live in `02-TESTING/Testing-Strategy.md`; ADR-014…ADR-016 live in the Runbook §34. The standalone ADR-013 text and original pre-freeze addendum are not bundled. ADR-023…ADR-030 binding outcomes are verified as reflected in the current source set (R-02); do not reopen them as missing. ADR-013 is dormant and must not be implemented in the MVP. DR-01 is limited to closed vocabulary values not enumerated by the current repository sources.

- `00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md` — D6–D8
- `04-DESIGN/Professor-Workspace-UI-Spec.md` — §§8–9
- `03-PRODUCT/MVP-Roadmap.md` — M8 §8, §10
- `00-CORE/appendices/Sequence-Diagrams.md` — §16.1–§16.5
## D. Preconditions
- M8-P1, M8-P2 report DoD PASS.

## E. Verification procedure (ordered)
1. Execute the entire slice manually or via the E2E test on Staging and capture evidence.
2. Verify Draft composition, exact question-version pinning, no master-question mutation, and the newer-version warning/explicit replacement path.
3. Run finalization tests: unapproved item blocked; idempotent repeated finalization; same key/different hash 422; immutable snapshot; new revision isolation; previous exports unchanged.
4. Run artifact tests for Student Exam and Instructor Answer Key in PDF and DOCX; verify content parity against the same snapshot and absence of answers from Student Exam.
5. Run answer-key authorization tests: authorized course instructor allowed; unrelated user/organization member and SuperAdmin denied; every download rechecks access.
6. Verify fixed template only (no template editor/upload/customization), no student delivery/LMS/grade features.
7. Run the full RLS suite and CI gates; confirm the Isolation Bypass Registry remains unchanged.
8. Confirm no dormant/future/rejected capability has been introduced.

## F. Explicit exclusions
- No new features, no scope expansion, no work belonging to a later stage, no edits to documentation under `DOCS_ROOT`.

## G. Constraints to re-verify
- **Action-level authorization is separate from RLS.** RLS isolates tenants; it does not decide who may perform a specific action inside a tenant. Every mutating or sensitive endpoint performs an explicit RBAC check in the API/Application layer *before* any Domain call (§8.1; Sequence-Diagrams §16.4/§16.5). Order of middleware: Auth → Capability Gate (once M9 exists) → Rate Limiter → Controller (§15.3).
- **RLS from the first commit.** Every new table ships its RLS policy in the *same* migration commit (ADR-006, §5.1). Every table must carry a nullable `deleted_at` column as a schema invariant under ED §5.1; that section mandates the column but does not state a universal SQL type, so follow an authoritative per-table type where one is specified rather than inventing one here. Keep three rules separate: (1) the column exists on every table; (2) soft deletion is implemented only where a source defines the entity's deletion lifecycle (for example, `edit_observations` when a course or account is deleted, ED §5.1 / ADR-031 item 9); (3) column presence never authorizes mutation. `admin_*` rows are append-only and allow no `UPDATE` or `DELETE` by any role, including writing `deleted_at` (ADR-032 D2 rule 3 / SA-4; corrections use reversal rows). Prompt versions and source-defined version rows are never overwritten; do not soft-delete them where the source specifies append-only/versioned behavior. Such columns remain unwritten (`NULL`); create a new version or reversal row only where the source defines that pattern. The 24-hour logical expiry of `idempotency_keys` and status-based Outbox relay do not authorize physical deletion. Do not add purge/cleanup jobs for `idempotency_keys`, `outbox_events`, or other TTL/relay tables unless an authoritative source defines that lifecycle. CI must independently verify universal nullable-column presence, matching RLS on every table, and the no-`UPDATE`/no-`DELETE` constraints on source-mandated append-only/immutable tables; no owner exemption list is permitted. Cross-tenant RLS tests run on every migration and must reject unauthorized reads/writes with 100% pass rate.
- **No auto-approval, ever.** No generated question is approved automatically at any confidence level, under any plan (§6.4). Approval and rejection are human-only transitions. A citation that does not match the source is flagged 'needs careful manual review', never silently approved or silently rejected.
- **Service Role and the closed Isolation Bypass Registry.** The Service Role key may be referenced only in the single `queue-consumer` file, used only to read `tenant_id` before opening a tenant-scoped connection (§4.4, risk #20). The registry is closed at exactly two entries: Type 1 = Service Role confined to `queue-consumer`; Type 2 = permission-conditional RLS on the billing tables (ADR-024, registered in M10). No third exception exists without a new ADR. The CI Service-Role scan must keep passing, and `/admin/*` and `apps/admin` never use the Service Role.
- **MVP scope.** Only the Personal Plan is active (Engineering Document §28). Dormant, future and rejected capabilities get at most the schema/interface scaffolding the roadmap names for the current milestone, never a working feature. The Question Marketplace is *rejected*: no table, route, module or UI, not even scaffolding. There are no students in the system (§15.1).

## H. Required checks
- E2E slice, export tests, RLS suite, scans.

## I. Pass criteria
- First full slice demonstrable end to end on Staging; snapshots are immutable/reproducible; Student Exam and Instructor Answer Key are separate and correctly protected; PDF/DOCX both work; SuperAdmin has no academic content access.

## J. Required completion report (milestone completion report)
Produce a table with one row per requirement in the stage's coverage table (requirement, source, prompt ID, verification actually performed, evidence such as command output/query result/test name, status). Use exactly these statuses: `PASS` (all required scope and exit criteria satisfied, supported by evidence), `FAIL` (required implementation or verification incomplete or failing), `BLOCKED` (an authoritative decision or prerequisite is missing; cite the Decision Register entry). Then give the overall stage status. Do not declare `PASS` while any required item is incomplete unless the sources explicitly allow it to remain unresolved.

## K. Stop conditions
Stop and report if verification would require an undocumented decision, an unauthorized security exception, or a change of scope. Never infer a pass from the existence of files.

## Execution boundary
Execute only M8-G. A new stage must not begin until this gate passes and the owner authorizes it. After the report, stop.
````
