---
name: implement-vertical-slice
description: Implement one owner-authorized Axiom card as a small vertical slice while preserving the frozen architecture, tenant boundaries, tests and evidence requirements.
---
# Implement one authorized card
1. Confirm card ID, owner authorization, current branch/status and clean working tree.
2. Re-read the current card prompt and only the ADRs/rules cited by it.
3. Implement the smallest end-to-end behavior that satisfies the card. Avoid unrelated cleanup or speculative abstractions.
4. Keep migrations forward-only; add RLS and tests in the same change. Preserve idempotency and tenant isolation.
5. Run focused tests first, then required project checks. Record exact commands/output.
6. Do not push, merge, deploy or run production migrations. Stop when complete and request independent QA.
