---
name: axiom-handoff
description: Persist an evidence-based Axiom checkpoint and prepare a safe context-window/session handoff before /clear, compaction, switching sessions or ending an unfinished card.
---
# Axiom session handoff
1. Do not claim work that is not present in the working tree or evidence. Inspect `git status`, `git diff --stat`, and exact changed paths. Do not read secrets or academic source content.
2. Record the card ID, current status (`IN_PROGRESS`, `BLOCKED`, `READY_FOR_QA`, or `AWAITING_OWNER_APPROVAL`), completed substeps, remaining substeps, blockers, and the next authorized action.
3. Record every test command exactly, its actual exit status, concise sanitized output, and a relative evidence path. `NOT_RUN` is not PASS.
4. Record migration IDs, schema/API changes, commit SHA (if one exists), changed files, and relevant QA/security findings. Do not invent a commit or test result.
5. Create a sanitized event JSON using the fields documented in `EXECUTION/README.md`; then append it through `node scripts/axiom-state.mjs record --event-file <workspace-relative-event-file>`. Do not edit the append-only event log manually during ordinary handoff.
6. Create/update `EXECUTION/HANDOFFS/<CARD_ID>-latest.md` from the template. Include the extracted prompt SHA-256 and exact source references needed by the next session.
7. Never set `DONE` unless all card acceptance criteria, required tests, independent QA, commit-linked evidence and written owner approval are directly evidenced. The state utility rejects `DONE` if any required evidence reference is missing. Otherwise use `READY_FOR_QA`, `BLOCKED` or `AWAITING_OWNER_APPROVAL`.
8. Run `node scripts/axiom-state.mjs validate` and verify the state can be restored. A fresh session must identify the card, status, evidence and next permitted action without reading this conversation.
9. Only after the local checkpoint is saved and validated may the owner run `/clear` or start a fresh session. External Graphify/Obsidian synchronization is best-effort and must not block local persistence.
