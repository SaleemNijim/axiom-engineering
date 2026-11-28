---
name: raise-decision-request
description: Raise a concise Axiom Decision Request when current accepted sources do not define a required implementation choice or a reproducible risk challenges the strict Engineering Freeze.
---
# Raise a Decision Request
1. State the exact blocker, affected prompt/module, evidence and why existing ADRs/owner decisions do not answer it.
2. List only viable alternatives, their consequences, security/data/migration impact and recommendation.
3. Do not make the decision or change code/schema while awaiting approval.
4. Submit the request to the owner. After explicit approval, create a new/superseding ADR and update `DOCS_ROOT/_meta/OWNER-DECISIONS.md`, ADR index and execution overlay as authorized.
5. Do not reopen closed decisions without reproducible evidence of a defect, security risk or mandatory external requirement.
