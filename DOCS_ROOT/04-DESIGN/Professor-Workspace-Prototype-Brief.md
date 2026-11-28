# Professor Workspace — UI Prototype Brief

**Purpose:** Validate information architecture and interaction design for the professor application before production UI implementation. This is a prototype brief, not an API or database specification.

## Read first

- `Professor-Workspace-UI-Spec.md`
- `../00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md`
- `../00-CORE/Engineering-Document-v5.md` (relevant course, question, exam and security sections)
- `../03-PRODUCT/MVP-Roadmap.md` (M3–M8 boundaries)

## Prototype deliverable

Create a standalone prototype with static/demo data only. No backend, Supabase, auth integration, real uploads, live AI calls, network-loaded libraries or secrets. If one HTML file is used, keep CSS/JS local and make all visible controls either work as a local interaction or be clearly marked as non-functional.

The prototype should demonstrate, as separate routes/views or navigable states:

1. Professor hybrid Dashboard (course-first, needs attention, courses grid/list, recent activity).
2. Course Overview with context-aware Next Best Action and independent status dimensions.
3. Materials data table with search, status filters, sorting/pagination, row drawer and full split Material Workspace.
4. Guided Exam Generation Wizard with Standard/Advanced mode using only documented fields; do not invent options.
5. Three-panel Question Review with individual and eligible bulk approval; citation-blocked example cannot be bulk-approved.
6. Hybrid Exam Builder with ordering/composition, pinned question version and Draft/Finalized concept.
7. Export selection for Student Exam / Instructor Answer Key and PDF/DOCX, with clear access distinction.

## Visual direction

Academic Minimalism with Premium SaaS Polish. Exact palette and fonts are provisional; present a restrained neutral/navy/blue concept for review, not a final brand system. Avoid a generic analytics-heavy dashboard and excessive gradients.

## Bilingual and responsive requirements

- Include English LTR and Arabic RTL views, switchable in the prototype.
- Use direction-aware layout, not right-aligned LTR content.
- Demonstrate desktop first, then tablet and mobile responsive states.
- Three-panel review becomes drawers/stacked panes on smaller screens.

## Guardrails

- Do not design custom export templates or a template editor.
- Do not add team/member management, student exam delivery, LMS integration, OCR controls, automatic chapter discovery or dormant features.
- Do not show SuperAdmin academic data or include its privileged navigation in the professor app.
- Use clearly fictional/demo data. No statistics should imply real product usage.
- Where a backend state is unresolved by ADR-034 or the source set, show it as a design placeholder and flag it; do not invent its data contract.

## Review criteria

Review task clarity, navigation, information density, error recovery, source visibility, keyboard focus, bilingual consistency, responsive behavior and whether a first-time professor can complete the core workflow without learning prompt engineering.
