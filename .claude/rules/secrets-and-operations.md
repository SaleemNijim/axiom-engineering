---
paths:
  - "CODE_REPO/**/config/**"
  - "CODE_REPO/**/infra/**"
  - "CODE_REPO/**/scripts/**"
---
# Secrets and operations
- Secrets are environment-scoped and managed outside source control. Never read/print `.env*`, tokens, private keys or signed URLs.
- Do not execute deploys, production migrations, destructive git operations or paid external calls without explicit owner approval.
- Local, Staging and Production must remain separate. Do not copy production data/secrets into local tests.
- Record infrastructure steps and recovery procedures in the relevant operations documents only when the owner authorizes documentation changes.
