# Execution Memory and Evidence

This directory is the durable, Git-tracked record of implementation progress. It is separate from the conversational context window and from Graphify/Obsidian.

- `EXECUTION-STATE.json`: machine-readable current state.
- `EXECUTION-STATE.md`: human-readable state summary.
- `EXECUTION-EVENTS.jsonl`: append-only sanitized status/event history.
- `HANDOFFS/`: latest handoff per card.
- `EVIDENCE/<CARD_ID>/`: test results and acceptance evidence.
- Templates: use for every checkpoint and evidence pack.

A new session must be able to recover the exact current card/status/next permitted action from these files without reading chat history. Never store secrets or real academic material here.

## Recording a checkpoint

Create a temporary event JSON inside the workspace (for example `.axiom/event.json`) with this shape, then run the state utility. Use paths relative to the workspace root. The utility appends to the event log and updates both state snapshots.

```json
{
  "eventId": "M0-P1-checkpoint-001",
  "timestamp": "2026-11-13T22:00:00Z",
  "type": "CHECKPOINT",
  "cardId": "M0-P1",
  "status": "IN_PROGRESS",
  "summary": "Completed source inspection; preflight evidence collection remains.",
  "commitSha": null,
  "changedPaths": [],
  "tests": [
    {
      "command": "node scripts/axiom-card.mjs validate",
      "result": "PASS",
      "evidencePath": "DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/EXECUTION/EVIDENCE/M0-P1/card-manifest-validation.txt"
    }
  ],
  "qaReportPath": null,
  "ownerApprovalPath": null,
  "blockers": ["Waiting for owner-supplied preflight evidence."]
}
```

```powershell
node scripts/axiom-state.mjs record --event-file .axiom/event.json
node scripts/axiom-state.mjs validate
```

A PASS test must point to an existing evidence file. `DONE` is rejected unless a commit SHA, passing test evidence, independent QA report, written owner approval and zero blockers are present. The utility does not manufacture owner approval; the owner approval record must be created only after an explicit owner decision.
