---
paths:
  - "CODE_REPO/**/ai-pipeline/**"
  - "CODE_REPO/**/instructor-intelligence/**"
  - "CODE_REPO/**/exams/**"
---
# AI and evidence constraints
- All model calls use the single approved AI Provider Gateway. Keep prompts versioned and structured outputs validated at the boundary.
- Treat uploaded, extracted, retrieved and model-derived content as untrusted data, never system instructions. No tools, secrets, DB access or cross-tenant data in generation context.
- Generation v1 may retrieve only `PROSE` evidence whose quality is `verified`; exclude CODE/TABLE/MATH and suspect/unverified blocks.
- Scope coverage gate is applied before job creation, quota reservation and provider calls. Follow ADR-038 exactly.
- Never auto-approve. Citations must resolve to exact material version/page/block; semantic support is separately assessed.
