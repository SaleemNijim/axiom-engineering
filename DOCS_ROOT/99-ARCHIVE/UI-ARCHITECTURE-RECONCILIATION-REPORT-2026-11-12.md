# Axiom UX/UI to Architecture Reconciliation Report

**Date:** 2026-11-12  
**Authority:** Owner-approved decisions recorded in ADR-034 and the current discussion reconciliation register.  
**Purpose:** Record how the professor and SuperAdmin UX decisions affect architecture, execution prompts, and MVP boundaries.

## 1. What was integrated

### Professor application (`apps/web`)

- Course-first hybrid Dashboard: courses remain primary; `Needs Your Attention` is limited to actionable items; `Recent Activity` may use only existing course/material data and must not create a new event store.
- Course cards default to Grid with a Grid/List toggle. Search and supported sorting work in both views. The `courses` module owns the course-list read contract; the UI must not query course tables directly or introduce a dashboard-specific projection.
- Contextual navigation separates global Workspace navigation from the active course's Overview, Materials, Questions, Exams, and Style Profile.
- Course Overview keeps a stable layout and computes a context-aware `Next Best Action`. Material processing, review backlog, and exam draft states remain independent rather than being collapsed into one course status.
- Materials uses a professional data table with search, source-supported status filters, sorting and server-side pagination. Selecting a row opens a quick-information drawer; `Open Material` enters the full Split Material Workspace with outline/page navigation on the left and PDF viewer as the main pane.
- Exam generation uses a Guided Wizard. Standard is the default; Advanced exposes only fields already supported by the accepted generation contract. Prompt writing is not required. No unsupported fields or prompt-engineering UI may be invented.
- Question Review uses three panels: question list/status, question editor, and source evidence. Individual review and eligible bulk approval are supported. Citation/provenance-blocked questions cannot be bulk-approved. Question-content editing remains in Question Review and creates immutable versions.
- Hybrid Exam Builder composes a Draft from approved question versions. It can include/remove/reorder approved questions, group sections, and set per-exam marks only where the approved exam contract supports them. It is not a second question editor.
- Preserve Snapshot: each exam item pins the selected `question_version_id`; newer Question Bank versions never silently change a Draft.
- Finalization produces an immutable numbered snapshot. A finalized exam is changed by creating a new Draft revision. `Exported` is artifact history, not an exam lifecycle state.
- Exports are two separate artifacts from the same finalized snapshot: Student Exam (no answers) and Instructor Answer Key (answers, explanations and marks). Both support PDF and DOCX using a fixed Axiom layout. No template gallery/editor, user DOCX template upload, logo editor or free visual designer is in MVP.
- Instructor Answer Key access is restricted to currently authorized course instructors. Under the current Personal Plan, this is the course owner unless an already-approved role provides otherwise. SuperAdmin has no academic-content access.
- English LTR and Arabic RTL are supported from first release. The layout must be direction-aware and responsive; this does not mean every dense desktop workspace is compressed onto a phone.

### SuperAdmin application (`apps/admin`)

- The owner selected a Hybrid P0 dashboard direction.
- Hybrid means only the permitted ADR-033 P0 financial/billing overview, receipt queue and ageing-receipt attention, limited subscriptions/payments, recorded AI-cost totals, and billing-only audit activity.
- This does **not** authorize a general worker/queue health dashboard, comprehensive security-event explorer, team administration, plan editor, expenses/net profit, or any feature outside ADR-033 P0.
- SuperAdmin is bilingual English LTR / Arabic RTL.
- SuperAdmin remains a separate application and permission boundary. It does not receive automatic access to courses, materials, questions, exams or answer keys.

## 2. Architecture and execution artifacts changed

| Artifact | Change |
|---|---|
| `DOCS_ROOT/00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md` | Added accepted UX and domain decisions D1–D9, including exam snapshots, export artifact separation and the bounded SuperAdmin Hybrid P0 interpretation. |
| `DOCS_ROOT/04-DESIGN/Professor-Workspace-UI-Spec.md` | Added the professor information architecture, Materials, Wizard, Review, Exam Builder, export, bilingual and responsive UX contract. |
| `DOCS_ROOT/04-DESIGN/Professor-Workspace-Prototype-Brief.md` | Added a prototype brief with separate professor flows and guardrails. |
| `DOCS_ROOT/04-DESIGN/SuperAdmin-Panel-Spec.md` | Aligned the SuperAdmin Hybrid direction and bilingual behavior while retaining ADR-033 P0 restrictions. |
| `DOCS_ROOT/04-DESIGN/UI-Prototype-Brief.md` | Kept the prototype scope separate from the professor workspace; links to the relevant design specs. |
| `DOCS_ROOT/00-CORE/ADR-INDEX.md` and `DOCS_ROOT/README.md` | Added ADR-034 navigation and status. |
| `DOCS_ROOT/_meta/DISCUSSION-RECONCILIATION-REGISTER.md` | Added R-03 and resolved DR-21/DR-22; DR-14…DR-20 remain pending. |
| `BUILD-PROMPTS-FINAL.md` | Updated M0 decision capture, Claude Code setup, M2 bilingual shell, M3 dashboard, M4 materials, M5 profile UI, M6 Wizard, M7 review, M8 exam lifecycle/export, and SA-P7 UI/gates. The existing 87-step sequence is preserved. |
| `START-HERE-AR.md` and workspace changelog | Added ADR-034 and current UI authorities to the reading/execution path. |
| `MANIFEST-SHA256.md` | Regenerated for the current workspace files. |

## 3. Key architecture consequences

- Existing module boundaries are retained. `courses` owns the course/material list read contracts; `exams` owns exam composition, finalization, versions and exports. No new bounded context or deployable service is introduced for UX.
- The frontend consumes public module contracts. It does not directly query another module's private tables.
- Exam persistence must represent mutable Draft composition, immutable numbered finalized versions/items, and export artifact metadata. Exact table/migration shapes must be reconciled with the actual repository before implementation; do not duplicate existing entities.
- Student Exam and Instructor Answer Key are separate generated artifacts. Authorization is checked server-side on every preview/download. Student output must never contain answers; Answer Key must never be exposed to unauthorized users or SuperAdmin.
- Visual preferences such as Grid/List or locale must not create domain tables unless an approved preference contract exists. Use an existing preference mechanism, or a simple client preference until a data contract is approved.
- Hybrid SuperAdmin changes presentation only within existing P0; it does not create new cross-organization access or new operational permissions.

## 4. Decisions deliberately not implemented

The following remain pending in the reconciliation register and must not be implemented merely because the UX discussion explored them:

- **DR-14:** Replace/refine the existing worker Service Role exception with separate discovery/claim roles, SECURITY DEFINER functions and transaction-bound job context.
- **DR-15:** Direct signed upload to quarantine and the revised antivirus/promotion order.
- **DR-16:** PDF-first scope, OCR/Arabic treatment, scanned-page thresholds, partial coverage and new material state/error vocabulary.
- **DR-17:** Numerical requested-scope coverage bands and chapter/page resolution rules.
- **DR-18:** Typed evidence blocks and extraction-quality eligibility schema.
- **DR-19:** Per-question partial-generation lifecycle, checkpoints and targeted regeneration.
- **DR-20:** Question-based quota and included regeneration accounting; current request-based source semantics remain authoritative until a new accounting decision is accepted.

Also out of MVP: chapter manager/automatic chapter discovery, multi-PDF chapter aggregation, custom export templates, Word-template upload, student accounts/delivery, Team Workspace, general SuperAdmin operations console, and any new prompt/model controls not present in the approved request contract.

## 5. Visual decisions still provisional

The owner selected the direction **Academic Minimalism with Premium SaaS Polish**. The exact palette, font family, logo, decorative motif and final design tokens have **not** been frozen. The generated dashboard images discussed in chat are visual explorations, not production specs. The prototype brief should test calm academic styling, restrained navy/blue/neutral colors, generous spacing, clear typography and consistent status treatments before production tokens are approved.

## 6. Verification actually run

Command:

```bash
python /mnt/data/verify_axiom_ui_reconciliation.py
```

Result: **62 checks passed, 0 failed**.

Verified items include:

- 87 unique prompts and unique serial steps 1–87.
- ADR-034 exists, is indexed and is referenced by the affected prompts.
- Professor and SuperAdmin design specs exist and include bilingual requirements.
- M3/M4/M6/M7/M8/SA prompt markers align with the approved UX decisions.
- Fixed export layout only; no custom template feature was added.
- Frozen source files remain byte-identical to the previously reconciled package: Engineering Document v5, MVP Roadmap, Testing Strategy, Day-0 Runbook, Sequence Diagrams, ADR-032 and ADR-033.
- All checked Markdown relative links resolve; no broken relative links were found.
- Markdown code fences are balanced in the touched source and prompt files.

This is a documentation/prompt integrity check. It is **not** an application test, visual browser test, database migration test or production QA run.

## 7. Current implementation status

- The execution workspace and architecture/design documentation are updated.
- `CODE_REPO` remains empty; no Axiom application code has been implemented by this reconciliation.
- The HTML prototype is specified but has not yet been built or browser-tested.
- Begin with M0-P1 as directed by `START-HERE-AR.md`; do not jump directly to UI implementation.
