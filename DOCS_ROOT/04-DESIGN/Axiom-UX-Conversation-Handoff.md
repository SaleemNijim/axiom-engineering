# Axiom — Conversation Handoff (UX Reconciliation)

**Updated:** 2026-11-15  
**Workstream:** Professor Workspace UX ↔ Engineering reconciliation  
**Handoff status:** Baseline drafted; owner review required before source-spec edits.

## 1. Current state

The first reconciliation pass is complete and saved in:

- `DOCS_ROOT/04-DESIGN/Axiom-UX-Engineering-Baseline.md`

This is a draft reconciliation document, not a new ADR and not an approved replacement for the current UI Specification. The original project files, GitHub prototype and execution-state files were not modified in this pass.

## 2. Essential context for a new conversation

- The main architecture source is `DOCS_ROOT/00-CORE/Engineering-Document-v5.md` plus accepted ADRs.
- The main Professor UX source already exists: `DOCS_ROOT/04-DESIGN/Professor-Workspace-UI-Spec.md`.
- Do not create a competing UI spec. The current spec needs a controlled update because its §12 still describes DR-15…DR-20 as unresolved, even though they were accepted through ADR-036…ADR-041 on 2026-11-13.
- `99-ARCHIVE/UI-ARCHITECTURE-RECONCILIATION-REPORT-2026-11-12.md` is historical. Its DR-14…DR-20 pending status is superseded. Do not use it as current instruction.
- Important correction: M6-P1/P2 support per-chapter MCQ/Essay counts. Keep that interaction. Remove Short Answer and professor-selected difficulty; difficulty is suggested by the system. Citation/provenance requirements are not optional toggles.
- M6 request limits the total to 30 questions. The Wizard must implement ADR-038 scope coverage behavior and the ADR-039 evidence eligibility behavior. M6 results must represent ADR-040 partial success and ADR-041 per-question quota settlement.
- Question Review's right pane is for source evidence and source preview, not merely metadata/actions.
- Exam Builder, Preserve Snapshot, Finalize and separate Student Exam / Instructor Answer Key exports are already part of ADR-034 and current UI Spec, but are absent as a complete flow in the current prototype.
- The prototype inspected is `SaleemNijim/Axiom-UIUX-Prototype`, branch `main`, commit `b70154186970f84d9e132bfc5990e2056bf51018`. If the repo changes, fetch the new branch head before continuing.
- The supplied Engineering workspace says application execution is `NOT_STARTED`, current card `M0-P1`, `READY_FOR_OWNER_AUTHORIZATION`, and no next card is authorized. UX documentation work does not advance that execution state. Do not start app implementation or jump to M6/M8 without checking the latest execution files and explicit owner authorization.

## 3. Next task in a new conversation

**Prepare a reviewable patch proposal for the existing `Professor-Workspace-UI-Spec.md`.**

Use `Axiom-UX-Engineering-Baseline.md` §9 as the patch map. Re-read the exact current source files first. Propose minimal changes to the existing specification, especially §§5, 6, 7, 11 and 12, to reconcile ADR-035…ADR-041. Do not apply the patch until the owner approves the diff. Do not modify `Engineering-Document-v5.md`, accepted ADRs, the MVP Roadmap, milestone prompts, archived files, prototype code or execution-state files as part of this next documentation pass.

After the UI Specification amendment is accepted, the next design task is to revise the existing prototype (not rebuild it) against the reconciled spec, in the sequence defined in Baseline §10. Keep it clearly marked as demo data and do not create unsupported backend behavior.

## 4. How to continue in a new ChatGPT conversation

For reliable continuity, do not rely on the old conversation alone. Start a new conversation and attach:

1. The latest full `Axiom-Engineering` workspace ZIP (not only the Engineering Document).
2. This handoff file.
3. `Axiom-UX-Engineering-Baseline.md` (if it is not already inside the updated workspace ZIP).
4. The current prototype repository link. If the GitHub connection/repository access is unavailable in that new chat, upload a ZIP of the latest prototype repository as well.

Then paste the prompt below.

## 5. Ready-to-paste prompt for the next conversation

```text
We are continuing the Axiom project. Treat the attached latest Axiom-Engineering workspace, Axiom-UX-Engineering-Baseline.md, and this Axiom-UX-Conversation-Handoff.md as the current project context. Do not rely on the previous chat's memory as the source of truth.

First, inspect the exact attached files and current GitHub head of SaleemNijim/Axiom-UIUX-Prototype. Read DOCS_ROOT/README.md, DOCS_ROOT/_meta/OWNER-DECISIONS.md, DOCS_ROOT/00-CORE/ADR-INDEX.md, ADR-034 through ADR-041, M6-P1/P2/P3/P4/P5, M7, M8, Professor-Workspace-UI-Spec.md, and Axiom-UX-Engineering-Baseline.md. Treat 99-ARCHIVE as historical only. Confirm the current execution state from EXECUTION-STATE.md/.json; do not assume it changed.

Our current task is to prepare a minimal, reviewable patch proposal for the EXISTING Professor-Workspace-UI-Spec.md, using Baseline §9. Focus on reconciling current UX text with the accepted ADR-035…ADR-041 decisions. Preserve the existing UI Spec as the single main UX specification; do not create a duplicate.

Important verified points:
- Per-chapter MCQ/Essay distribution is supported by M6-P1/P2; keep it.
- Standard is default and Advanced optional, but both may expose/rearrange only fields in the same M6 contract.
- The current request uses scope/chapter, MCQ count, Essay count and a maximum of 30 questions.
- Difficulty is an output suggestion, not a professor-selected input.
- Citation/provenance requirements are not optional toggles.
- Apply ADR-038 scope coverage, ADR-039 verified-PROSE eligibility, ADR-040 partial-success/recovery and ADR-041 per-question quota settlement.
- Question Review's right pane is source evidence/page/block reference/source preview.
- Preserve Exam Builder, question_version_id pinning, immutable Finalize snapshot, new Draft revisions, and the separate Student Exam / Instructor Answer Key exports from ADR-034.
- Do not treat the archived 2026-11-12 reconciliation report as current; it predates ADR-035…ADR-041.

Deliver a section-by-section proposed diff (old intent → proposed wording → exact source reference), identify any genuine ambiguity as BLOCKED rather than inventing behavior, and wait for my approval before changing the source files. Do not modify the frozen Engineering Document, accepted ADRs, Roadmap, milestones, prototype code or execution-state files. Do not start production implementation or skip the M0-P1 authorization boundary.

At the end, update this handoff with the exact work completed, files changed (if any), decisions still open, and the next permitted action so the next conversation can continue without losing context.
```

## 6. Rules for closing every future conversation

Before ending a future Axiom work session, ask the assistant to update this handoff with:

- Exact task completed and current status (`DRAFT`, `AWAITING_OWNER_REVIEW`, `APPROVED`, `BLOCKED` or `DONE`).
- Files read, created and modified; never say a file was modified if it was only proposed.
- Exact ADRs and milestone contracts consulted.
- Tests/checks actually run and their real results. Do not claim browser QA or tests that were not run.
- Owner decisions needed and unresolved blockers.
- One next permitted action.

Save the updated handoff alongside the workspace documents and attach the latest version to the next conversation. When moving to Claude Code implementation, also follow the project's existing `START-HERE-AR.md`, execution state, card manifest and `/axiom-handoff` skill; this ChatGPT UX handoff does not replace the implementation execution-memory process.

## 7. Do not do these things

- Do not create a second `Professor-Workspace-UI-Spec` or silently supersede an accepted ADR.
- Do not rely on saved memory or the archived reconciliation report instead of the latest workspace files.
- Do not change frozen `00-CORE` or `99-ARCHIVE` files during routine UX work.
- Do not invent question types, difficulty input, citations-off toggles, model controls, custom templates, new statuses, endpoints, roles or permissions.
- Do not let a prototype interaction imply a real backend capability.
- Do not mark a task complete without inspecting its resulting files and verifying the claims.
- Do not begin application implementation until the current execution state and owner authorization permit it.
