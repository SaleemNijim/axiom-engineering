---
name: axiom-start
description: Start a fresh, bounded Axiom session by restoring the exact execution state and loading one complete, checksum-verified implementation card with only its authoritative references.
---
# Start an Axiom session
1. Confirm workspace root and run `node scripts/axiom-card.mjs validate`. Stop on any failure.
2. Read `CLAUDE.md`, `DOCS_ROOT/README.md`, `DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/EXECUTION/EXECUTION-STATE.md`, and `DOCS_ROOT/_meta/OWNER-DECISIONS.md`.
3. Identify the one owner-authorized card in the execution state. If the state is `READY_FOR_OWNER_AUTHORIZATION` or `AWAITING_OWNER_APPROVAL`, do not implement; prepare a readiness report only.
4. Extract the exact card using `node scripts/axiom-card.mjs extract <CARD_ID> --out .axiom/current-card.md`. Read the complete file and compare its SHA-256/word count with `CARD-MANIFEST.json`.
5. Verify prerequisites from durable evidence files and Git state. Do not accept a prior chat transcript, Graphify inference or an assistant summary as proof.
6. Read only cited ADRs/source sections and matching path-scoped rules. Query Graphify only when needed for a cross-file relationship; verify source facts in canonical files.
7. If any required state, card, evidence, authorization or source is absent/contradictory, mark the task `BLOCKED` and do not guess. Otherwise present the exact scope and begin only the authorized card.
8. Stop at the card boundary; do not select or execute a following card without explicit owner authorization.
