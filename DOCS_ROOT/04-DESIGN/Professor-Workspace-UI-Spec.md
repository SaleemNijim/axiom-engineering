# Professor Workspace — UX/UI and Interaction Specification

> **Status:** Owner-approved direction, 2026-11-12. Governing architecture: [ADR-034](../00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md). This specification is for `apps/web`; it does not define SuperAdmin permissions or replace domain/API contracts.
> **Scope discipline:** If a UI element needs a state, field, endpoint, role or workflow not supported by the accepted source set or ADR-034, mark it as blocked/decision-required. Do not invent a backend contract to make a mockup look complete.

## 1. Product experience and visual direction

Axiom should feel like an academic workspace with the polish of a premium SaaS product: formal, calm, precise, readable and reassuring. Avoid a generic analytics dashboard, excessive gradients, decorative AI motifs, dense nested cards and status colors used as decoration.

The selected visual direction is **Academic Minimalism with Premium SaaS Polish**. The discussion explored warm ivory, white, navy and muted blue/gold accents, but no exact palette, typography family or final brand token values have been frozen. Prototype and review those choices before turning them into production design tokens.

Core principles:

- The course is the professor's primary working context.
- Show the next useful action, not every possible metric.
- Keep page structure stable; context changes the prominent action and relevant status content, not the entire layout.
- Prefer clear tables for document management and spacious editors for academic review.
- Give the PDF/source evidence enough space to be inspected.
- Never hide a failed, partial or unsupported processing state behind a generic success badge.
- Every visible control must have a defined action, loading state, empty state and error state.

## 2. Global navigation and responsive shell

### 2.1 Global and contextual navigation

The professor shell has two navigation levels:

**Global Workspace**
- Dashboard
- All Courses
- Account/Settings (only source-supported settings)
- Subscription (within the existing Personal Plan scope)

**Current Course navigation** (shown when a course is open)
- Overview
- Materials
- Questions
- Exams
- Style Profile

The global navigation remains available while the active course section appears beneath a clear course identity. Do not flatten course-specific links into the global menu. Do not add dormant capabilities or Team Workspace links.

### 2.2 Language and direction

- English and Arabic are both supported from first release.
- English is LTR; Arabic is RTL.
- The selected language is retained per user using an existing preference mechanism if available; otherwise use a simple client preference until a backend preference contract is approved.
- Use logical CSS properties, direction-aware component behavior and locale-aware formatting. Do not implement Arabic by merely right-aligning English layouts.
- Test tables, numeric columns, PDF/source panes, icons, menus, dialogs, keyboard order and breadcrumbs in both directions.

### 2.3 Responsive behavior

- Desktop: full navigation and full workspaces.
- Tablet: collapsible global/context navigation; keep the primary task visible.
- Mobile: stack panels or convert them to drawers; preserve upload status, essential review actions, exam summary and export. Dense tables may use a responsive row/card treatment, but search/filter/sort must remain available.
- Desktop is the primary target for the three-panel Question Review and split Material Workspace. Do not compress three desktop columns into unreadable mobile columns.

## 3. Professor Dashboard

The Dashboard is a **course-first hybrid**:

1. A concise welcome/header and primary `Create Course` action.
2. `Needs Your Attention` only when an action is actually required (for example: a material processing failure or questions awaiting review). Do not show all background activity as alerts.
3. `Your Courses` is the main content area. Grid is the default; List is an optional view. Search and sorting are available in both. The `courses` module owns the public course-list query used by Dashboard and All Courses; return existing course identity/summary fields only, applying current authorization/RLS. Do not query course tables from `apps/web` directly or create a dashboard projection/activity table.
4. `Recent Activity` is secondary and concise, derived only from existing course/material data; do not create a new activity stream or audit table for it.

Course cards show only identity and useful summary information (course name/code and source-supported counts or attention state). Do not turn each card into a miniature analytics dashboard.

## 4. Course Overview

Course Overview uses a stable layout with a context-aware `Next Best Action`. Examples:

- New course: guide the professor to add the first source material.
- Material processing: show the current material progress and any actionable failure.
- Materials ready: provide the next course action allowed by the current product flow.
- Questions pending review: make review the primary action.
- Exam draft ready: return to the exam workflow.

A course may simultaneously have processing materials, questions awaiting review and an exam draft. Represent those dimensions independently; never force them into one mutually exclusive course status. Do not show a Next Best Action that depends on a capability still marked dormant/future.

## 5. Materials Library

### 5.1 Primary view

Use a professional data table as the default, not a grid of decorative file cards. Include:

- Document name and file identity.
- Page count when known.
- Processing status from the approved material lifecycle.
- Upload/updated time.
- Relevant coverage/quality summary only when that contract is approved.
- Row actions through a concise overflow menu.

Table controls:

- Search by material name.
- Quick status filters (All, Ready, Processing, Needs Attention) using only real source-defined states.
- Advanced filters only for fields that exist in the approved data contract.
- Sorting by name and latest update; additional sorting only when supported.
- Server-side pagination; do not load hundreds of rows into the browser at once.
- The read/query contract belongs to the existing `courses` module and is course-scoped. Reuse existing material data and RBAC/RLS; no new material table or activity-log infrastructure is implied.

No folder hierarchy or multi-file chapter management is included in this UX approval.

### 5.2 Row interaction

Selecting a row opens a lightweight side drawer with quick metadata and safe actions. The drawer does not become a second full document workspace. Provide `Open Material` for the full page. Expired links and failed processing are shown as explicit states; do not display stale values as successful.

### 5.3 Material Workspace

Use the selected **Split Workspace**:

- Left: verified outline/page navigation, if the source contract provides it.
- Center: primary PDF viewer with page navigation and adequate reading width.
- Additional extraction/quality details: on demand (drawer or collapsible inspector), not a permanently dominant third pane.

The professor can inspect the page that supports an extraction result or citation where the approved material contract allows it. No AI-inferred chapter outline or new chapter database entities are added by this UI spec.

## 6. Exam Generation

### 6.1 Guided Wizard

Generation uses a Guided Wizard, not a prompt-first chat. The professor does not need to write a prompt to use Axiom. The wizard explains the requested scope/configuration before submission.

### 6.2 Standard and Advanced modes

- Standard is the default and exposes the minimum request fields already approved by the M6 source contract.
- Advanced is optional and exposes only additional fields already present in that contract.
- Both modes call the same backend generation use case and apply identical security, scope, quota, evidence and approval gates.
- Do not invent new question types, difficulty controls, topic taxonomies, free-text prompt input or arbitrary model controls. An optional professor instruction field appears only if an accepted backend contract supports it; it is never required.
- Before submission show a summary of source materials/scope, question configuration and any applicable warning/confirmation required by the accepted source contract.

## 7. Question Review

Use a **three-panel workspace**:

1. Left: question list, filters and statuses.
2. Center: selected question and its editing controls.
3. Right: source evidence, page/block reference and source preview.

Panels may collapse; on tablet/mobile, use drawers or stacked panes. Preserve enough space for the source passage to be read.

Review actions:

- Individual: edit, approve or reject according to existing M7 contract.
- Bulk: select and approve eligible questions only.
- A question with citation mismatch, missing required provenance, invalid schema or other approval-blocking validation must be excluded from bulk selection and explain why.
- Editing the question creates a new immutable `question_versions` record and follows the normal revalidation/approval process.
- No question is auto-approved.

Keep review status separate from evidence/citation status. `pending_review` does not imply citation validity.

## 8. Exam Builder and finalization

### 8.1 Hybrid Exam Builder

Axiom assembles a draft from the selected approved question versions. The professor can compose it by selecting/removing approved questions, reordering, grouping into sections and setting per-exam marks where represented by the approved exam composition contract.

The Exam Builder is not a second question-content editor. Question text/options/answers are edited in Question Review only.

### 8.2 Preserve Snapshot

Each exam item pins the exact approved `question_version_id` selected. Later changes in Question Bank never silently replace the version used by the exam. If a newer version exists, show a notification and require an explicit replacement in the Draft.

### 8.3 Finalize

The lifecycle is:

`Draft → Finalized`

Finalization creates an immutable numbered snapshot of the exact ordered question versions and composition metadata. `Exported` is not an exam lifecycle state; it is an artifact event. Re-exporting the same finalized version does not mutate it.

To edit a finalized exam, the professor creates a new Draft revision derived from the previous snapshot. Finalizing it creates a new numbered version; previous versions and exports remain unchanged.

## 9. Export

MVP supports two distinct artifacts:

1. **Student Exam:** questions and student-facing instructions only; no correct answers or instructor explanations.
2. **Instructor Answer Key:** correct answers/model answers, explanations and marks.

Each is available in PDF and DOCX. Both are generated from the same immutable finalized exam version. Use a single fixed Axiom academic layout. No template gallery, template customization, logo editor, `.docx` template upload or visual template designer is included.

The Instructor Answer Key is accessible only to currently authorized course instructors according to the existing course-level RBAC. In the current Personal Plan MVP, this is the course owner unless an already-approved role explicitly permits more. Do not activate Team Workspace or give SuperAdmin academic-content access.

## 10. SuperAdmin boundary

The SuperAdmin experience is specified separately in `SuperAdmin-Panel-Spec.md` and remains constrained by ADR-032/033. The approved direction is a hybrid P0 dashboard, not an unrestricted operations center. Do not add academic data, question/answer access, full worker-health screens, comprehensive security event browsing, plan editor, expenses or net profit.

Both applications share bilingual quality expectations but not application shell, navigation, cookies, authorization or deployment boundaries.

## 11. UI states and quality gates

Every async surface needs:

- Loading state.
- Empty state.
- Success state.
- Actionable error state.
- Stale/unavailable data state where appropriate.

For materials and generation, distinguish a file/content rejection from a retryable technical failure only after the associated lifecycle decision is accepted. Never display an unresolved or partial source as fully complete.

QA must test:

- English LTR and Arabic RTL.
- Desktop, tablet and mobile responsive behavior.
- Search/filter/sort/pagination state and empty results.
- Drawer-to-full-workspace navigation.
- Wizard validation and pre-submit summary.
- Bulk review eligibility and citation-blocked questions.
- Question version pinning and “newer version available” behavior.
- Exam finalization immutability and new revision isolation.
- Student Exam contains no answers; Answer Key requires course-instructor authorization.
- SuperAdmin cannot access any academic content.

## 12. Explicitly out of scope / unresolved

- Custom document templates, logo/color/font editor, user Word templates.
- Student accounts, exam delivery, exam-taking, grading or LMS publishing.
- Team workspace, invitations, multi-member course management.
- Chapter manager, automatic chapter detection, chapters spanning several PDF files.
- OCR and the unapproved PDF-first / Arabic / scan threshold behavior while DR-15/DR-16 are open.
- 80% scope-coverage bands and other numerical thresholds while DR-17 remains open.
- Typed extraction evidence/quality model until DR-18 is resolved.
- Partial generation/accounting redesign until DR-19/DR-20 are resolved.
- Any UI route for dormant, future or rejected capabilities.
