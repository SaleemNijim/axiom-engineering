# Axiom Design System — Proposal

| Field | Value |
|---|---|
| Status | **Proposal — owner-requested documentation addition; not an adopted ADR or implementation authorization** |
| Prepared / reviewed | 2026-12-02 |
| Product scope | Professor Workspace in `apps/web` |
| UX authority | ADR-034 and `Professor-Workspace-UI-Spec.md` |
| Engineering authority | `Engineering-Document-v5.md`, accepted ADRs, current milestone contracts and `OWNER-DECISIONS.md` |

> **Purpose.** This proposal describes how Axiom could establish a reusable design system above a component foundation. It does not replace the Professor Workspace UI Specification, change a product decision, introduce a new workflow, select unresolved tooling, or authorize production implementation. If this proposal conflicts with an accepted source, the accepted source wins.

## 1. Recommendation

Adopt the following direction for the professor application, subject to the existing owner/tooling decision process:

- **Design language:** Academic Minimalism with Premium SaaS Polish, as approved by ADR-034.
- **Component foundation (recommended):** shadcn/ui, with Axiom-owned wrappers and domain components.
- **AI interaction (conditional):** use the existing Axiom generation workflow and AI Provider Gateway. Consider Vercel AI SDK UI hooks only when a concrete, approved streaming/API need is demonstrated.
- **AI interface patterns (selective):** use shadcn/ui's current AI Elements patterns only when a particular pattern genuinely supports an approved Axiom interaction. Do not turn the professor workflow into a chat interface.
- **Alternative:** Material UI remains technically viable. Do not mix two competing base component systems in the same professor application without a separately reviewed reason.

### Why shadcn/ui is the recommended foundation

Axiom needs specialized composition for evidence review, per-question state, source inspection, version pinning and exam assembly. shadcn/ui provides components whose source is added to the project and remains editable by the project team. That makes it a suitable foundation for an Axiom-owned component layer rather than forcing product-specific behavior into a generic component API.

This is a recommendation, not a claim that Material UI cannot be customized. Material UI offers a mature component system and theme-level customization. The choice should be confirmed before app provisioning and dependency installation, in line with the open tooling decisions and the active implementation sequence.

Official references:

- [shadcn/ui — project setup and component ownership](https://ui.shadcn.com/docs/new)
- [shadcn/ui — theming](https://ui.shadcn.com/docs/theming)
- [Material UI — theme components](https://mui.com/material-ui/customization/theme-components/)
- [Vercel AI SDK documentation](https://ai-sdk.dev/docs)

## 2. Authority and boundaries

Use this authority order:

1. `Engineering-Document-v5.md` and accepted ADRs define product, security and architecture constraints.
2. M6/M7/M8 contracts define generation, review and exam behavior.
3. `ADR-034` and `Professor-Workspace-UI-Spec.md` define the professor experience and information architecture.
4. This proposal describes reusable visual and component implementation standards only.

The existing UI Specification remains the single UX source for page-level behavior. This proposal must not duplicate or silently amend its workflows.

The following remain unchanged:

- Personal Plan MVP and the existing Modular Monolith / two-application topology.
- Professor and SuperAdmin separation.
- Existing module ownership, public contracts, RBAC and RLS boundaries.
- Guided exam generation; no prompt-first chat requirement.
- Human-only question approval; no automatic approval.
- Immutable question versions and exam finalization snapshots.
- Separate Student Exam and Instructor Answer Key artifacts.
- Existing upload, evidence, scope, quota, retry and recovery decisions in ADR-035…ADR-041.

No UI component may create a new API field, domain state, database entity, endpoint, permission, role, workflow or background process merely to make a visual pattern work.

## 3. Design principles

Every design decision should support the following product qualities:

1. **Academic clarity:** make the question, its context and its evidence easy to read.
2. **Trust through provenance:** make the source and its locator inspectable; never imply evidence validity from a visual success state alone.
3. **Calm hierarchy:** emphasize the professor's next meaningful action, not dashboard metrics or decorative AI motifs.
4. **Consistent interaction:** the same action, status and control should behave consistently across pages.
5. **Progressive disclosure:** keep primary tasks visible and secondary diagnostics available when needed.
6. **Accessible operation:** semantic controls, keyboard access, visible focus, readable contrast and text labels for status.
7. **Bilingual by construction:** support English LTR and Arabic RTL through direction-aware layouts and logical CSS properties.
8. **Responsive by intent:** reorganize complex workspaces instead of shrinking desktop layouts until they become unusable.

## 4. Design tokens

Create semantic tokens before choosing final brand values. Components should consume tokens, not scatter raw color values or one-off spacing values through pages.

| Token family | Required roles | Decision status |
|---|---|---|
| Color | app background, surface, elevated surface, primary text, secondary text, border, primary action, focus ring, success, warning, danger, informational state | Roles proposed; exact values not frozen |
| Typography | display/page title, section title, body, supporting text, label, numeric/data text | Roles proposed; font family and scale not frozen |
| Spacing | page gutters, section gaps, card padding, control gaps, dense-table spacing | Scale to be defined after screen review |
| Shape | control radius, card radius, dialog radius, pill radius | Values not frozen |
| Elevation | overlays, drawers, popovers, floating actions | Use sparingly; values not frozen |
| Motion | transition duration, reduced-motion behavior, progress feedback | Keep subtle; exact values not frozen |
| Layout | shell width, reading width, review panel proportions, breakpoints | Define from responsive prototypes |

### Color and status rules

- Use color semantically, not decoratively.
- A status must also have a textual label and, where useful, an icon; color alone is never sufficient.
- Keep success, warning and danger accents restrained.
- Do not encode evidence quality, question review status and generation outcome as one combined status.
- The warm-neutral / white / navy / muted-blue / restrained-gold direction may be explored visually, but no hex values are approved by this proposal.

### Typography and reading

- Prioritize long-form question and evidence readability over compact dashboard density.
- Keep a clear hierarchy between question text, options, answer/explanation, source metadata and actions.
- Preserve readable line lengths in the question editor and source passage.
- Verify Arabic font shaping, numerals, mixed-direction identifiers and punctuation before choosing a final font stack.

## 5. Component architecture

Build the UI in four layers:

### 5.1 Foundation components

Use the chosen base component source for standard controls and primitives, such as:

- Button, Input, Textarea, Label and Select.
- Checkbox, Radio Group, Switch and Tabs.
- Dialog, Drawer/Sheet, Popover, Tooltip and Dropdown Menu.
- Table, Pagination, Badge, Progress, Skeleton and Alert.

Axiom should wrap shared primitives only where a consistent project-wide default is needed. Avoid creating a second implementation of a primitive that the foundation already provides.

### 5.2 Axiom shared components

These components express repeated Axiom presentation rules without owning domain decisions:

- `PageHeader` and `CourseContextHeader`.
- `StatusLabel` and `AsyncState` (loading, empty, error, stale/unavailable).
- `ConfirmActionDialog` for consequential actions.
- `SourceReference` for a consistent document/page/block locator presentation.
- `ResponsiveWorkspace` for consistent collapse/drawer behavior where appropriate.

### 5.3 Axiom domain components

These are the product-specific components that should make Axiom feel like Axiom:

| Component | Responsibility | Governing source |
|---|---|---|
| `CourseCard` | Course identity and source-supported summary; no miniature analytics dashboard | UI Spec §3; ADR-034 D1 |
| `MaterialsTable` / `MaterialRowDrawer` | Searchable, filterable material table and lightweight row details | UI Spec §5; ADR-034 D3 |
| `MaterialWorkspace` | Split document workspace with adequate PDF reading space | UI Spec §5; ADR-034 D3 |
| `GenerationWizard` | Guided request configuration and pre-submit summary using only accepted M6 fields | UI Spec §6; M6; ADR-034 D4 |
| `GenerationResults` | Per-question outcome presentation and permitted recovery actions | M6; ADR-040; ADR-041 |
| `QuestionReviewWorkspace` | Three-panel question list, editor and source evidence layout | UI Spec §7; ADR-034 D5 |
| `QuestionReviewCard` | One question, its review state and permitted actions | M7; ADR-034 D5 |
| `EvidencePanel` | Evidence text, source identity, locator and evidence-quality state | ADR-039; UI Spec §7 |
| `PinnedVersionIndicator` | Shows the exact question version used in an exam draft and any newer-version notice | ADR-034 D6 |
| `ExamBuilder` | Compose the draft from eligible approved question versions; reorder and group | UI Spec §8; ADR-034 D6 |
| `FinalizationSummary` | Confirms the draft composition before immutable finalization | ADR-034 D7 |
| `ExportArtifactActions` | Separate Student Exam / Instructor Answer Key and PDF / DOCX actions | UI Spec §9; ADR-034 D8 |

The names above are proposed component boundaries, not new API or domain model names. Final component props must be derived from the accepted contracts and actual implementation.

### 5.4 Page composition

Pages should compose the domain components instead of implementing a second copy of their behavior:

- Dashboard → course cards and source-backed attention items.
- Materials → table, row drawer and full Material Workspace.
- Generation → Guided Wizard and Generation Results.
- Question Review → Question Review Workspace and Evidence Panel.
- Exams → Exam Builder, Finalization Summary and Export Artifact Actions.

The page-level structure remains governed by `Professor-Workspace-UI-Spec.md`.

## 6. Axiom-specific interaction contracts

### 6.1 Generation

- Keep the Guided Wizard as the primary experience; do not replace it with a chat composer.
- Display only fields supported by the accepted M6 request contract.
- Show the requested scope/configuration summary and apply the accepted scope gate before a job is started.
- Reflect server-confirmed per-slot outcomes; do not invent client-side success or progress.
- Preserve partial success. Retain valid persisted questions and expose retry only for eligible failed transient slots under ADR-040.
- Reflect quota settlement exactly as defined by ADR-041.
- Generated questions remain pending human review. Generation UI must not contain approval controls that belong to M7.

### 6.2 Question review and evidence

- Keep question review status separate from evidence quality and citation/locator validity.
- A `pending_review` question is not automatically evidence-valid.
- Render the evidence category and quality according to ADR-039. Generation v1 eligibility remains verified PROSE only.
- Explain an approval-blocking condition and keep the question out of bulk approval when the M7 preconditions are not met.
- Editing creates a new immutable question version and follows the normal revalidation/review path.
- Never add an auto-approve interaction.

### 6.3 Exam Builder and export

- The Exam Builder operates on exact approved question-version references.
- A question update must not silently replace a pinned version in an existing draft.
- Replacing a pinned version is an explicit action on the draft.
- The Exam Builder is not a second question editor.
- Finalization produces the immutable numbered snapshot defined by ADR-034.
- Student Exam must not expose answers or instructor explanations.
- Instructor Answer Key access remains server-authorized under the accepted course-instructor policy.

## 7. AI SDK and AI Elements — terminology and usage

These names refer to different things and must not be used interchangeably.

### Vercel AI SDK

The Vercel AI SDK is an AI application toolkit. Its Core APIs and UI hooks support AI interactions such as streaming and generative interfaces. It is **not** the Axiom design system and does not decide the page layout, visual theme or reusable business components.

For Axiom:

- Do not add it solely to obtain a design system.
- Do not make the browser call an AI provider directly.
- Do not bypass the existing AI Provider Gateway or generation use case.
- Consider its UI hooks only if a specific, accepted API contract requires a streaming interaction and the integration preserves the existing server-side ownership and security rules.
- Do not assume `useChat` is appropriate. Axiom generation is a guided, job-oriented workflow, not an open-ended chat.

Reference: [AI SDK documentation](https://ai-sdk.dev/docs).

### AI Elements in current shadcn/ui documentation

The current shadcn/ui documentation provides AI Elements as composable patterns built from shadcn/ui components. The patterns are copied into the project; they are not a separate component package that Axiom must install.

Use an individual pattern only when its interaction fits an already-approved Axiom requirement. For example, a source/citation presentation pattern may inform an Evidence Panel, but it must not replace Axiom's evidence contract or source viewer.

**Legacy migration warning:** the former `vercel/ai-elements` project and `elements.ai-sdk.dev` announced that the old project/CLI would be deprecated at the end of November 2026 and replaced by AI Elements from shadcn/ui. New Axiom work should use the current [shadcn/ui AI Elements documentation](https://ui.shadcn.com/docs/ai-elements), not start from the legacy registry or CLI.

References:

- [Current shadcn/ui AI Elements patterns](https://ui.shadcn.com/docs/ai-elements)
- [shadcn/ui announcement and migration guidance](https://ui.shadcn.com/docs/changelog/2026-10-ai-elements)
- [Legacy AI Elements repository notice](https://github.com/vercel/ai-elements)

## 8. Accessibility, internationalization and responsive behavior

These are acceptance requirements for every shared/domain component:

- English LTR and Arabic RTL must both be first-class layouts.
- Use logical CSS properties and direction-aware layout primitives.
- Verify mixed-direction content: question numbers, Latin course codes, file names, citations, page numbers and dates.
- All interactive controls have accessible names, keyboard operation and visible focus.
- Dialogs and drawers manage focus correctly and return focus to the invoking control.
- Status is communicated with text, not color alone.
- Respect reduced-motion preferences.
- Desktop Question Review may use three panels; tablet/mobile must use a considered drawer or stacked-panel flow that preserves source readability and review actions.
- Tables must retain search, supported filters, sorting and pagination when adapted for narrow screens.

This proposal does not claim full WCAG certification or expand the accepted accessibility scope in ADR-009.

## 9. Component quality gates

A shared or domain component is ready for reuse only when:

- Its purpose and governing source are documented.
- Its props are derived from existing contracts; no unsupported business fields or states are introduced.
- Loading, empty, error, stale/unavailable and disabled states are specified where relevant.
- Actions are explicit and report real server outcomes; visual state must not imply a mutation succeeded before confirmation.
- English LTR and Arabic RTL are reviewed.
- Keyboard and focus behavior are reviewed.
- Responsive behavior is reviewed at the component's intended contexts.
- The component does not access database tables or bypass module/API contracts.
- The component has focused interaction tests when it owns non-trivial behavior.

Do not build a large generic component catalog in advance. Build the smallest reusable set that is justified by the next approved screen.

## 10. Adoption sequence

This is a proposed design/prototype sequence, not a change to the active M0–M14 execution order.

1. **Owner review:** approve or amend this proposal's component-foundation recommendation. Resolve any required tooling selection before installing packages.
2. **Visual token exploration:** prototype candidate color, type, spacing and shape values against the existing Academic Minimalism direction. Do not freeze exact values before review.
3. **Foundation setup:** only in the authorized application bootstrap work, establish the selected base components and semantic tokens.
4. **First vertical slice:** build the Question Review Workspace with Question Card and Evidence Panel. Validate source readability, evidence states, RTL and responsive behavior.
5. **Remaining workflows:** apply the same system to Materials, Generation and Exam Builder in the order authorized by the active implementation cards.
6. **Conditional AI integration:** evaluate AI SDK UI hooks only against a concrete streaming requirement, after confirming that the existing server contract supports it.

Do not skip or advance implementation cards because this document exists. The current execution state remains authoritative.

## 11. Explicit non-goals

This proposal does not authorize:

- A chatbot-first Axiom experience or free-form prompt-first generation.
- New generation fields, question types, difficulty controls or chapter entities.
- New API endpoints, database tables, enums, domain states, roles or permissions.
- Changes to the AI Provider Gateway, model/provider selection or worker architecture.
- Client-side AI provider calls or a second AI gateway.
- Changes to RLS, RBAC, tenant isolation or the SuperAdmin boundary.
- A custom export-template editor, logo editor or professor branding editor.
- Team Workspace, student accounts, delivery, grading or LMS publishing.
- A full rebrand, final font choice or frozen hex palette.
- Production code changes, dependency installation, deployment or milestone advancement.

## 12. Owner decisions still required

Before implementation, record explicit owner decisions for:

1. Whether shadcn/ui is accepted as the base component foundation for `apps/web`, or whether Material UI is preferred.
2. The final token values after visual prototype review.
3. Any proposed Vercel AI SDK UI integration, but only if a concrete server/API streaming requirement is identified.

Until those decisions and the relevant implementation authorization exist, treat this file as a proposal and design reference only.

## 13. Review checklist

- [x] Retains ADR-034's Academic Minimalism visual direction.
- [x] Keeps the existing Professor UI Specification as the UX authority.
- [x] Preserves the Guided Wizard, three-panel review, evidence visibility, Hybrid Exam Builder, immutable finalization and separate exports.
- [x] Separates design components from domain logic and AI interaction.
- [x] Does not freeze exact colors, fonts or tooling versions.
- [x] Notes the legacy AI Elements deprecation and points to the current shadcn/ui patterns.
- [x] Does not authorize code, schema, API, security, deployment or execution-state changes.

## 14. References

### Axiom sources

- `DOCS_ROOT/00-CORE/Engineering-Document-v5.md`
- `DOCS_ROOT/00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md`
- `DOCS_ROOT/00-CORE/appendices/ADR-035-Worker-Security-Boundary.md` through `ADR-041-Per-Question-Quota-Settlement.md`
- `DOCS_ROOT/04-DESIGN/Professor-Workspace-UI-Spec.md`
- `DOCS_ROOT/04-DESIGN/Axiom-UX-Engineering-Baseline.md`
- `DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/EXECUTION/EXECUTION-STATE.md`
- `DOCS_ROOT/_meta/OWNER-DECISIONS.md`
- `DOCS_ROOT/_meta/STRUCTURAL-RULES.md`

### External implementation references

- https://ui.shadcn.com/docs/new
- https://ui.shadcn.com/docs/theming
- https://ui.shadcn.com/docs/ai-elements
- https://ui.shadcn.com/docs/changelog/2026-10-ai-elements
- https://ai-sdk.dev/docs
- https://mui.com/material-ui/customization/theme-components/
- https://github.com/vercel/ai-elements
