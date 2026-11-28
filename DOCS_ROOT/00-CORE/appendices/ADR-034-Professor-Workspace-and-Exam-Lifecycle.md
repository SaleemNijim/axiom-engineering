# ADR-034 — Professor Workspace UX and Exam Composition / Export Lifecycle

| Field | Value |
|---|---|
| **Status** | `ACCEPTED` — owner-approved product and architecture decisions recorded 2026-11-12 |
| **Date** | 2026-11-12 |
| **Related decisions** | ADR-001 (Modular Monolith), ADR-006 (RLS), ADR-009 (basic accessibility scope), ADR-011 (Personal Organization), ADR-031 (QuestionVersion immutability / capture-only), ADR-032 and ADR-033 (SuperAdmin separation and P0 limits) |
| **Scope** | Professor application information architecture, course/material/review/generation UX, exam composition, finalization snapshots, separate Student Exam / Instructor Answer Key exports, and bilingual UI behavior |
| **Does not authorize** | Team Workspace activation, student accounts or delivery, a custom template editor, a new service/bounded context, expansion of SuperAdmin beyond ADR-033 P0, or changes to pending DR-14…DR-20 |

> **Authority and compatibility.** This ADR records the owner's explicit UX decisions and the minimum domain behavior needed to implement them. It supplements the existing architecture; it does not rewrite `Engineering-Document-v5.md`, `MVP-Roadmap.md`, `Testing-Strategy.md`, or the frozen Sequence Diagrams in place. Where a current source defines a more restrictive MVP boundary, that boundary remains in force unless this ADR explicitly decides the matter below. ADR-032/033 remain authoritative for SuperAdmin placement, permissions, data access and P0 scope.

## 1. Context

Axiom has two separate user experiences: the professor-facing academic workspace in `apps/web`, and the separately deployed SuperAdmin application in `apps/admin`. The professor's primary workflow is course-centric: prepare source material, generate questions, review evidence, compose an exam, finalize it, and export it. The SuperAdmin experience serves a different operational purpose and must not inherit access to academic content merely because it administers the platform.

The existing source architecture defines the Exams module and question-version history, but the current M8 export flow does not fully specify an immutable finalized exam snapshot or two separately authorized output artifacts. The owner has explicitly approved these UX/domain decisions in this ADR.

## 2. Decisions

### D1 — Professor workspace information architecture

1. The professor home page is a **course-first hybrid dashboard**: courses remain the primary workspace entry point; a concise “Needs Your Attention” area surfaces only actions that require the professor; recent activity is secondary and may be derived only from existing source-supported course/material data. Do not add a new activity-log table, audit feed or event stream solely for this UI, and do not turn the page into an analytics-heavy dashboard.
2. Course cards use Grid as the default with a Grid/List presentation toggle. Search and sensible sorting are available in both modes. The selected presentation preference may be remembered per user; it must not affect domain data.
6. The `courses` module owns the professor's course-list read/query contract used by Dashboard and All Courses. It supports search and supported sorting over the existing course records and returns only current, source-supported course identity/summary fields. Reuse existing course tables, authorization and RLS; do not introduce a dashboard projection table, activity table, analytics store or cross-module direct query. Exact route/parameter spelling is an implementation detail, not a new domain model.
3. Navigation is contextual: global Workspace navigation remains available, and the active course exposes its own navigation (Overview, Materials, Questions, Exams, Style Profile). Do not flatten all course functions into global navigation.
4. Course Overview has a stable layout with a computed **Next Best Action**. The action may change according to material processing, review backlog or exam state, but independent statuses remain independent; do not invent one master course status that hides simultaneous work.
5. The visual direction is **academic minimalism with premium SaaS polish**: calm, formal, readable, generous spacing, restrained status colors and consistent components. Exact color tokens, fonts and decorative motifs remain prototype decisions, not frozen brand tokens.

### D2 — Bilingual and responsive behavior

1. English and Arabic are supported from the first release in both `apps/web` and `apps/admin`.
2. Language selection is a user preference and is retained for that user. English uses LTR; Arabic uses RTL. Direction is a layout concern, not a text-alignment patch.
3. Use CSS logical properties and direction-aware components. Tables, numeric values, identifiers, icons, breadcrumbs, drawers and keyboard navigation must be reviewed in both directions.
4. Desktop is the primary full-workspace target. Tablet and mobile must remain usable: contextual navigation collapses, multi-panel workspaces become drawers/stacked panes, and dense tables become responsive views without losing core actions.
5. This is not a request to claim full WCAG certification; existing ADR-009 scope remains. Basic keyboard access, focus visibility, readable contrast and semantic controls remain required.

### D3 — Course Materials UX

1. The Materials library is a professional data table, not a decorative file-card gallery. It provides status quick filters, search, relevant advanced filters, sorting and server-side pagination.
2. Selecting a row opens a lightweight side drawer for summary and quick actions. `Open Material` navigates to the full Material Workspace.
3. The full Material Workspace uses a split layout: the document outline/page navigation is on the left and the PDF viewer is the main central area. Extraction details and quality diagnostics are available on demand; they must not permanently consume the primary reading area.
4. Do not add a folder-management system, multi-file chapter aggregation, automatic LLM chapter discovery, or new Chapter entities as an unreviewed consequence of the UI. Chapter/page organization beyond existing source contracts remains subject to the open decision register. A chapter spanning multiple PDFs is outside the current MVP decision.
5. The Materials table exposes only source-supported statuses and diagnostics. Do not implement the discussed PDF-only, scan threshold, Arabic rejection, partial coverage, or typed evidence model while DR-15…DR-18 remain unresolved.
6. The `courses` module owns the course-scoped Materials Library read/query contract. It supports material-name search, source-defined status filtering, supported sorting and server-side pagination, returning only fields already present in the accepted material contract. Reuse existing tables and authorization/RLS; do not create a new material table, activity table, or cross-module query path. Exact route/parameter spelling is an implementation detail, not a new domain model.

### D4 — Exam generation UX

1. Use a **Guided Wizard**, not a prompt-first chat interface. Writing a prompt is not required to create an exam.
2. Provide Standard Mode by default and an optional Advanced Mode. Both call the same generation use case and obey the same security, evidence, validation, quota and human-review rules.
3. Advanced Mode may expose only fields that the accepted generation request contract already supports. Do not introduce unsupported question types, difficulty controls, chapter models, free-form system prompts or new generation parameters just to fill the Advanced view.
4. If the existing request contract supports optional professor instructions, they are clearly optional and treated as untrusted input. Otherwise do not add the field until a source decision authorizes it.
5. Before submission, show a clear summary of the requested sources and generation configuration. Existing scope-coverage gates and unresolved DR-17 remain authoritative; no job, reservation or provider call may be started for a scope that the applicable source contract blocks.

### D5 — Question Review UX

1. Use a three-panel review workspace: question navigation/status list, question editor, and source-evidence panel. Side panels can collapse; on smaller screens they become drawers or sequential panels.
2. Support individual review and bulk approval. Bulk approval is limited to questions that are eligible under the same deterministic approval preconditions as individual approval.
3. Citation mismatch, missing mandatory evidence, invalid provenance, or any other approval-blocking validation state excludes a question from bulk approval. The UI must explain why.
4. Editing question content remains in Question Review, creates a new immutable `question_versions` row, and requires the normal validation/review process. Never edit question content in Exam Builder.
5. Preserve the existing invariant: no AI-generated question is automatically approved.

### D6 — Hybrid Exam Builder and Preserve Snapshot

1. Axiom creates an editable Exam Draft from the selected approved questions and the accepted generation result. The professor can compose the exam by selecting/removing approved questions, arranging their order, grouping them into sections and assigning per-exam marks where supported by the finalized exam contract.
2. Exam Builder does not edit the master question's text, options, answer or explanation. Such changes return to Question Review and create a new `question_versions` row.
3. When a question is added to an exam, the draft pins the exact approved `question_version_id` used at that time. A later change to the Question Bank does not silently change the exam. The UI may show that a newer approved version exists; replacing the pinned version is an explicit professor action on the draft.
4. The exam is finalized only after all included question references point to eligible approved versions and the exam-level invariants pass.

### D7 — Finalization and immutable exam snapshots

1. The exam lifecycle is `Draft → Finalized`. `Exported` is an artifact/event outcome, not a third exam lifecycle status; repeated exports do not mutate a finalized exam.
2. Finalization creates an immutable, numbered exam snapshot. The snapshot records the ordered set of question-version references and the exam composition properties required to reproduce the exam (title/instructions, sections, marks and ordering where applicable).
3. A finalized snapshot is never overwritten. If the professor wants to change a finalized exam, they explicitly create a new Draft revision derived from the prior snapshot. Finalizing that revision creates the next immutable exam version; earlier versions and exported files remain unchanged.
4. Finalization is a state-changing command that creates a durable version. It must be guarded by the current draft revision/optimistic version and the repository's established idempotency contract so a repeated request cannot create duplicate finalized versions. A duplicate request with the same idempotency key and request hash returns the same finalized version; reusing the key with a different request is rejected.
5. Export is built from a finalized snapshot, never from mutable draft state. `assertAllApproved` remains a domain invariant and must be checked at finalization and/or export against the exact pinned versions.
6. A snapshot must be reproducible after the source question advances to a newer `question_versions` row. The snapshot must retain stable references to immutable versions; storage cleanup must not delete referenced version content.

### D8 — Separate exports and access policy

1. Export produces two logically separate artifacts: **Student Exam** (questions and student-facing instructions only; no answer key, correct-answer markers or instructor explanations) and **Instructor Answer Key** (correct answers, model answers/explanations and marks for the same finalized snapshot).
2. Both artifact types support PDF and DOCX in the MVP. The exporter produces each from the same finalized exam snapshot; DOCX is not generated by converting the PDF.
3. The export layout is the fixed Axiom academic layout. No template gallery, user template customization, logo editor, Word-template upload or visual document designer is in the MVP.
4. The Instructor Answer Key is accessible only to users with the existing authorized course-instructor permissions for that course. In the current Personal Plan MVP this effectively means the course owner unless an already-approved role grants more. This ADR does not activate Team Workspace, add invitation UI or grant access to all organization members.
5. SuperAdmin receives no automatic permission to read courses, questions, exams, answer keys or source materials. `apps/admin` remains constrained by ADR-032/033 and the accepted isolation rules.
6. Exports are private artifacts, delivered through the existing authorization and short-lived download-link approach. The access check is performed server-side on every download. Export content is not sent to an AI provider.

### D9 — SuperAdmin UI interpretation

1. The chosen SuperAdmin direction is a **hybrid P0 dashboard**, combining the business/financial overview and only the operational attention items already permitted by ADR-033 (notably the receipt queue and ageing receipt alert).
2. This does not authorize full worker/queue health dashboards, comprehensive security-event consoles, team administration, plan editing, expenses, net profit, or any screen outside ADR-033 P0.
3. The SuperAdmin application is bilingual English/Arabic with correct LTR/RTL behavior, while its data-access permissions and privacy restrictions remain exactly those defined by ADR-032/033 and ADR-024.

## 3. Architectural consequences

1. No new bounded context or deployable application is created. Professor UI remains in `apps/web`; admin UI remains in the separately deployed `apps/admin`; exam composition/finalization/export behavior belongs to the existing `exams` module.
2. The M8 implementation must persist the stable Exam aggregate, mutable draft composition, immutable finalized versions/items, and export-artifact metadata using the approved database patterns and RLS. Proposed logical responsibilities are: `exams`, mutable draft items, immutable `exam_versions`/version items, and export records. Exact migration shape and names must be checked against the actual repository and recorded before implementation; do not duplicate an existing entity or table.
3. Every new table follows the existing universal nullable `deleted_at` column and same-migration RLS rules. Immutable exam versions and version items are append-only; `deleted_at` remains unwritten and no UPDATE/DELETE path is granted for immutable records. Draft composition is mutable only while the parent exam is in Draft.
4. Only the `exams` module writes its exam tables. Other modules and `apps/admin` use public contracts; no cross-module direct table access is introduced.
5. The export artifact metadata must identify the finalized exam version, artifact type (`student_exam` or `instructor_answer_key`), format (`pdf` or `docx`), stored-object reference, creation actor/time and integrity metadata sufficient for audit/reproduction. Exact additional fields must not be invented if not needed.
6. Course-level authorization protects both exam composition and answer-key reads/downloads. RLS is not a replacement for action-level RBAC. The answer-key artifact receives a stricter access check than the Student Exam artifact if the current course permissions distinguish them.
7. Dashboard `Recent Activity` is derived from existing source-supported course/material records and timestamps; omit it when no meaningful source data exists rather than inventing a new event store.
8. UI presentation choices (Grid/List, drawers, panels, language preference) do not create domain tables unless persistence is genuinely required. Persist the locale and course-view preference only through the already-approved user-preference mechanism; if none exists, use a simple client preference until a data contract is approved.
9. The `courses` module owns the Dashboard/All Courses list query as well as course mutations. The query returns only existing approved course fields and applies the authenticated professor's existing organization/course authorization and RLS. Search and sort are query capabilities over existing course data; do not create a dashboard-specific read model, event store or denormalized analytics table for this UX. `apps/web` consumes the public `courses` contract rather than querying course tables directly.

## 4. MVP exclusions and unresolved items

- No student accounts, student exam delivery, online exam taking, LMS publishing or grading workflow.
- No custom export templates, template uploads, template editor or professor branding editor.
- No Team Workspace or multi-member collaboration activation.
- No new question types or generation fields beyond the existing approved M6 contract.
- No chapter entity/manager, automatic chapter discovery, or chapter spanning multiple PDFs until the relevant source/decision is reconciled.
- No implementation of pending DR-14…DR-20 merely because the UI would benefit from it.
- Exact brand colors, fonts and final visual tokens remain subject to prototype review; this ADR approves the design direction, not a final brand book.

## 5. Required implementation and QA consequences

The execution prompts must reference this ADR and `04-DESIGN/Professor-Workspace-UI-Spec.md` where relevant. M8-P1/P2/G must include:

- immutable question-version pinning inside Exam Builder;
- Draft → Finalized snapshot creation and revision behavior;
- `assertAllApproved` over the exact snapshot items;
- separate Student Exam and Instructor Answer Key artifacts;
- PDF and DOCX export for both artifact types;
- course-instructor authorization for the Answer Key;
- no custom template editor or template uploads;
- no SuperAdmin access to academic content.

Required QA includes stale question-version behavior, immutable snapshot reproduction, revision isolation, Student Exam leakage tests (no answers), Answer Key authorization tests (authorized course instructor succeeds; unrelated course user/organization member and SuperAdmin are denied), PDF/DOCX content parity against the same snapshot, and export authorization/RLS checks.

## 6. Acceptance

This ADR is accepted for the UX and domain decisions stated in §§2–3. Any implementation detail that conflicts with an existing accepted source, adds an unapproved capability, or requires a new security exception must stop and be raised as a new Decision Request/ADR rather than inferred from this approval.
