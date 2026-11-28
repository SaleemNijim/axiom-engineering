# Owner-approved implementation overlays — 2026-11-13

**Status:** ACCEPTED. This document is an execution overlay. It does not rewrite frozen source prose in `Engineering-Document-v5.md`, the original `MVP-Roadmap.md`, or historical records. Where a task conflicts with these accepted ADRs, the ADR controls implementation.

| Topic | Controlling decision | Affected execution |
|---|---|---|
| Worker boundary | [ADR-035](../../00-CORE/appendices/ADR-035-Worker-Security-Boundary.md) — retain only the existing Type-1 Service Role use in `queue-consumer`; no new discovery/worker roles or SECURITY DEFINER functions. | M3-P4, M1/M14 security QA |
| Upload ingress | [ADR-036](../../00-CORE/appendices/ADR-036-Upload-Ingress-and-Scanning.md) — multipart upload; validate Magic Bytes/limits; antivirus before any storage write. | M3-P2/P3 and material E2E |
| Material formats | [ADR-037](../../00-CORE/appendices/ADR-037-Material-Formats-and-Extraction.md) — MVP formats PDF/DOCX/PPTX; first vertical slice text-based PDF; no OCR or scanned-image extraction in MVP. | M4-P2/P3; MAT-VS-G |
| Scope coverage | [ADR-038](../../00-CORE/appendices/ADR-038-Requested-Scope-Coverage-Gate.md) — 100% pass; 80–99% require professor confirmation of the narrower effective scope; below 80% block before job/quota/provider. | M6-P2/P4 |
| Evidence quality | [ADR-039](../../00-CORE/appendices/ADR-039-Evidence-Quality-and-Eligibility.md) — typed PROSE/CODE/TABLE/MATH; verified/suspect/unverified; only verified PROSE eligible for generation v1. | M4-P2/P3, M6-P4 |
| Partial generation | [ADR-040](../../00-CORE/appendices/ADR-040-Generation-Partial-Success-and-Recovery.md) — preserve valid per-question outcomes, retry only failed transient slots within bounded Gateway policy, idempotent recovery. | M6-P1/P2/P4 and M6-G |
| Quota settlement | [ADR-041](../../00-CORE/appendices/ADR-041-Per-Question-Quota-Settlement.md) — one unit per valid question reaching `pending_review`; release unused/failed slots; professor rejection does not refund. | M6-P1/P2/P4 and accounting QA |

## Operational interpretation

1. The scope gate runs before generation job creation, quota reservation, and any provider call.
2. For coverage between 80% and 99%, the professor must explicitly confirm the narrower effective page/chapter scope. The system must not silently narrow it.
3. A generated question is chargeable only after deterministic structural, source-reference, and eligibility validation and successful persistence as `pending_review`.
4. Partial success is a valid terminal outcome when at least one requested slot succeeds and another exhausts the approved retry/failover policy. A full failure occurs only when no valid slot is persisted.
5. `background_jobs` remains the durable job-state source. `prompt_history` and `ai_usage` remain the established prompt and provider-cost records. Do not add a parallel AI-call ledger.
6. These policies do not authorize auto-approval, model-tool access, additional Service Role usage, or a new isolation-bypass entry.
