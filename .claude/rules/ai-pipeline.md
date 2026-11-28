---
paths:
  - "CODE_REPO/modules/ai-pipeline/**"
---
# AI Pipeline module
- This module owns mechanical extraction, chunking, embedding, retrieval plumbing, prompt history, AI usage and Gateway/worker infrastructure as defined by Engineering Document v5 §14.1.
- Keep system instructions separate from uploaded/extracted user data; treat documents as untrusted input.
- All model calls go through the single AI Provider Gateway; validate structured output before persistence.
- Do not implement Instructor Intelligence semantics here; call its explicit public contract.
- Apply ADR-036 upload scan ordering, ADR-037 format scope, ADR-038 coverage gates and ADR-040 bounded retries/partial recovery.
