---
name: prepare-kanban-card
description: Prepare one owner-authorized Axiom card by deterministic extraction, manifest/checksum verification, source traceability and prerequisite checks before implementation.
---
# Prepare one Kanban card
1. Confirm the exact card ID, owner authorization, current state and WIP=1. Do not infer authorization from roadmap order.
2. Run `node scripts/axiom-card.mjs validate`; stop if any ID is duplicated, serial position is missing, or the active-card count is not 87.
3. Extract only the requested card: `node scripts/axiom-card.mjs extract <CARD_ID> --out .axiom/current-card.md`. Never use a whole Milestone file as the execution prompt.
4. Read the extracted prompt from first byte to last byte. Do not summarize, truncate, rewrite or omit any Requirement, exclusion, security constraint, verification step or stop condition. Record its SHA-256 from `CARD-MANIFEST.json`.
5. Read `EXECUTION/EXECUTION-STATE.md`, `OWNER-DECISIONS.md`, and only the accepted ADRs/source sections cited by the extracted prompt. Verify predecessor evidence and current branch/working tree.
6. If Graphify is installed and a current graph exists, use one narrowly scoped query only when cross-file discovery materially helps. Treat graph output as a lead; verify every relied-on fact in the original source.
7. Produce a compact working checklist referencing the exact sections of `.axiom/current-card.md`; the checklist supplements but never replaces the full extracted prompt.
8. Identify only open DRs that directly block this card. If prompt, source, manifest, predecessor evidence or owner authorization conflicts, stop as `BLOCKED` and raise a precise Decision Request. Do not write code during preparation.
