---
paths:
  - "CODE_REPO/**/*.test.*"
  - "CODE_REPO/**/*.spec.*"
  - "CODE_REPO/**/tests/**"
---
# Tests and evidence
- Add tests at the same layer as each invariant; prefer deterministic unit/contract tests before external integration tests.
- Cover positive and negative authorization, cross-tenant denial, concurrency, idempotency, retries, partial success and recovery where relevant.
- Never weaken/delete a failing test to obtain a green result. Record skipped tests and why.
- QA must be performed by a distinct reviewer/subagent session that did not author the implementation.
- Report exact commands and actual results. Do not fabricate PASS.
