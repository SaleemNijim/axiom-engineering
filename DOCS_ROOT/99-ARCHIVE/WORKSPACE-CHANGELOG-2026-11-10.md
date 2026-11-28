# Workspace Change Log — 2026-11-10

## Updated files

- `BUILD-PROMPTS-FINAL.md`: integrated the discussed operating model; added the M0 Claude Code setup prompt (`M0-P5`); added the M3–M4 verification-only gate (`MAT-VS-G`); fixed the serial-order table and all stage summary/step references; expanded the owner Decision Register with `DR-14`…`DR-20`; and aligned M3/M4 execution notes with the vertical-slice cards.
- `ENGINEERING-DISCUSSION-ADDENDUM-2026-11.md`: consolidated the discussion into a controlled implementation guide covering Kanban/WIP, independent QA, evidence packs, Claude Code Root instructions/path-scoped Rules/Skills/Subagents/Hooks, Windows multi-interface use, Supabase and environment boundaries, durable workers, concurrency/accounting, worker isolation, vertical slices, PDF/Arabic/scope policies, typed extraction-quality evidence, and document prompt-injection defenses.
- `START-HERE-AR.md`: updated the entry point and first-agent instructions.
- `MANIFEST-SHA256.md`: rebuilt with SHA-256 and byte sizes for every workspace file except the manifest itself.
- `CHANGE-BACKUPS/`: retains the pre-discussion-update versions of the two existing entry documents.

## Deliberately unchanged

All accepted source documents under `DOCS_ROOT/`, all files under `SOURCE-ARCHIVE/`, and the original source archive were left unchanged. This preserves the source repository's read-only/frozen-document policy. New discussion decisions that conflict with source requirements are recorded as `DR-14`…`DR-20`; they are not silently promoted into accepted ADRs.

## Key implementation safeguards

- Existing accepted ADRs, Roadmap, Testing Strategy and Runbook remain authoritative. The addendum is an execution guide, not an amendment.
- In particular, `DR-14` preserves the current ADR-024 Service Role exception until a formal security ADR amendment is accepted; `DR-15` blocks direct signed upload until the AV/storage sequence is resolved; `DR-16` reconciles PDF/OCR/Arabic/formats/lifecycle; `DR-17` resolves scope coverage; `DR-18` resolves typed evidence quality; `DR-19` resolves partial-generation/recovery semantics; and `DR-20` resolves the per-question versus per-request quota conflict.
- Claude Code configuration is implemented as a hybrid: concise root `CLAUDE.md`, path-scoped `.claude/rules/`, Skills, Subagents, settings/permissions/hooks, with CI and repository protection as merge authority. It does not create a `CLAUDE.md` in every folder.
- M3–M4 cards have been reorganized around early user-visible vertical slices; `MAT-VS-G` verifies the complete integrated journey after M3-G and M4-G.

## Validation performed on this workspace update

- Serial order contains exactly 87 unique steps, with all 87 prompt headers and all stage-summary references matching the authoritative table.
- `M0-P1` decision and pre-flight action list is numbered sequentially; open DR identifiers are present in the prompt instructions.
- Markdown fenced-code markers are balanced in all edited Markdown files.
- SHA-256 manifest was regenerated after the final edits.
- Archive integrity and frozen-source comparison are performed before delivery.
- This update modifies documentation and execution prompts only. The `CODE_REPO/` was empty, so no application code, migrations, runtime tests or product QA were executed.


## Documentation reconciliation pass — 2026-11-10

The owner authorized a source-to-discussion reconciliation pass. The workspace now includes `DOCS_ROOT/_meta/DISCUSSION-RECONCILIATION-REGISTER.md`, a file-by-file map of the discussion decisions, their source status, the exact documents that would need amendment after approval, and the implementation boundary for each pending DR.

### Changes in this pass

- Added the reconciliation register under `DOCS_ROOT/_meta/` (Category 2 metadata).
- Updated `DOCS_ROOT/README.md` navigation and source-of-truth guidance to link the register; retained a dated pre-change backup.
- Updated `DOCS_ROOT/_meta/STRUCTURAL-CHANGES.md` with this reconciliation event; retained a dated pre-change backup.
- Updated `BUILD-PROMPTS-FINAL.md` so every implementer/QA reads the register and the discussion addendum; M0-P1 reads the register before creating the owner decision record.
- Updated `ENGINEERING-DISCUSSION-ADDENDUM-2026-11.md` to link the register, clarify that independent QA needs independent credentials/permissions (not just a subagent name), and defer the unfinalized cross-agent trust lifecycle beyond the agreed MVP boundary.
- Updated `START-HERE-AR.md` to make the reconciliation register part of the mandatory start sequence.
- Rebuilt the workspace SHA-256 manifest after validation.

### Decisions deliberately not promoted

- `DR-14`…`DR-20` remain pending. In particular, do not replace the ADR-024 Service Role exception, change the AV-before-storage sequence, narrow the supported formats to PDF-only, add the discussed coverage/evidence/job states, or change M6 quota from request-based to per-valid-question until the required source/ADR amendments are accepted.
- `R-02` is source-backed: ADR-023…ADR-030 must not be reopened as missing. `DR-01` is limited to unenumerated closed vocabulary values; ADR-013 remains dormant.
- The application code repository remains empty. No product code, migration, runtime or application QA was performed.

### Source protection and validation

No file in `DOCS_ROOT/00-CORE/`, no accepted ADR, no file in `DOCS_ROOT/01-OPERATIONS/`, `02-TESTING/`, or `03-PRODUCT/`, and no file in `SOURCE-ARCHIVE/` was modified. The only source-document changes in this reconciliation are permitted Category 2 navigation/metadata updates (`README.md`, `_meta/STRUCTURAL-CHANGES.md`) plus the new metadata register. Frozen and operational files are verified against the original uploaded workspace archive before release.


## 2026-11-12 — Professor/SuperAdmin UX architecture integration

### Accepted architectural and UX artifacts
- Added `DOCS_ROOT/00-CORE/appendices/ADR-034-Professor-Workspace-and-Exam-Lifecycle.md` for the owner-approved Professor Workspace, bilingual EN/LTR + AR/RTL behavior, exam composition, immutable finalization/revisions, separate Student Exam and Instructor Answer Key exports, and the bounded Hybrid SuperAdmin P0 direction.
- Added `DOCS_ROOT/04-DESIGN/Professor-Workspace-UI-Spec.md` and `Professor-Workspace-Prototype-Brief.md`.
- Updated `DOCS_ROOT/04-DESIGN/SuperAdmin-Panel-Spec.md` and linked the two separate application prototypes in `UI-Prototype-Brief.md`.

### Execution prompts updated
- M2-P3: bilingual authentication/empty shell.
- M3-P5: course-first hybrid dashboard, Grid/List, course navigation and bilingual course/upload UX.
- M4-P5: materials data table, search/filter/sort/pagination, row drawer and split material workspace.
- M6-P5: Guided Wizard, Standard/Advanced using only the existing request contract.
- M7-P2: three-panel evidence-centered review and eligible bulk approval through existing guards.
- M8-P1/P2/G: Hybrid Exam Builder, pinned question versions, immutable finalization/revisions, Student Exam and Instructor Answer Key in PDF/DOCX, and authorization tests.
- SA-P7: bilingual Hybrid SuperAdmin P0 UI without expanding ADR-033 scope.

### Boundaries preserved
- No changes to `Engineering-Document-v5.md`, `MVP-Roadmap.md`, `Testing-Strategy.md`, `Day-0-Bootstrap-Runbook.md`, or `Sequence-Diagrams.md`; the new accepted ADR and execution prompts supplement them without rewriting their frozen/operational content.
- DR-14…DR-20 remain open. PDF/OCR/Arabic extraction thresholds, typed evidence-quality schema, partial generation/accounting redesign, queue/security role redesign and other unresolved discussion proposals are not silently implemented.
- No custom template editor, custom Word template upload, student delivery, Team Workspace, or expanded SuperAdmin operations console.

### 2026-11-12 — Final UX-to-architecture alignment pass

- Clarified that Professor Dashboard `Recent Activity` is derived only from existing course/material records; no new activity-log table or event stream is introduced for presentation alone.
- Made the course-scoped Materials Library read/query contract an explicit responsibility of the existing `courses` module: search, approved-status filters, sorting and server-side pagination reuse existing material data and RLS. M4-P5/M4-G now implement and verify this contract; no new material domain table is authorized.
- Completed bilingual EN/LTR + AR/RTL coverage for the M5 Style Profile view and its gate (M5-P4/M5-G).
- Updated prompt catalogue labels and M4/M5 coverage traceability without changing the 87-prompt serial sequence.
- No changes to Engineering Document v5, MVP Roadmap, Testing Strategy, Runbook or Sequence Diagrams.


### 2026-11-12 — Course-list architecture alignment

- ADR-034 D1 and its architectural consequences now explicitly assign the Dashboard/All Courses read-query contract to the existing `courses` module. The contract uses existing course data, supported search/sorting and current authorization/RLS; it does not authorize dashboard projection, activity or analytics tables.
- `Professor-Workspace-UI-Spec.md` records the same module ownership. M3-P5 now implements/uses the public course-list query contract; M3-G independently verifies search, sorting, course scoping and cross-tenant denial.
- M3 coverage traceability increased by one mapped requirement. The total execution sequence remains 87 steps; no milestone or prompt was added.
- No frozen Engineering Document v5, MVP Roadmap, Testing Strategy, Runbook or Sequence Diagrams were changed.


## 2026-11-12 — Final UX/architecture reconciliation verification

- Added `UI-ARCHITECTURE-RECONCILIATION-REPORT-2026-11-12.md` summarizing owner decisions, architecture consequences, changed artifacts, exclusions and actual documentation checks.
- Verified 87 unique prompts and serial steps 1–87; verified all relevant ADR-034 references, bilingual/UI prompt coverage, zero broken local Markdown links, balanced code fences, and byte-identical frozen source documents. The verifier reports 62/62 checks PASS.
- No application code or HTML prototype was implemented in this reconciliation. `CODE_REPO` remains empty; M0-P1 is still the correct next execution step.
