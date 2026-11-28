---
name: run-independent-qa
description: Audit one completed Axiom card independently using read-only reviewer agents, actual tests, security checks and traceable evidence; return PASS, FAIL or BLOCKED.
---
# Independent QA
1. Use `qa-auditor` for independent test/evidence review and the relevant `code-reviewer` / `security-reviewer` where needed. Reviewers must not edit implementation files.
2. Inspect the diff and acceptance criteria; do not rely on the implementer's report.
3. The main Claude session runs the relevant test commands and inspects schema/policies/permissions using restricted identities where required; provide exact commands and outputs to reviewers. Reviewer subagents have no Bash tool and inspect evidence only.
4. Inspect evidence for negative cases: unauthorized access, cross-tenant denial, replay/idempotency and failure paths applicable to the card.
5. Record findings by severity with file/line/test evidence. Do not modify implementation to fix findings.
6. Return `PASS` only when all required criteria have direct evidence; otherwise `FAIL` or `BLOCKED`. Owner approval is still required after QA.
