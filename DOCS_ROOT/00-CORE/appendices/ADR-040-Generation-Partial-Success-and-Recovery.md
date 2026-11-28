# ADR-040 — Generation Partial Success and Recovery (DR-19)

- **Status:** ACCEPTED
- **Decision date:** 2026-11-13

## Context

A batch may contain several requested question slots. A transient/provider/schema failure in one slot should not discard valid questions already produced for the same request.

## Decision

1. Treat each requested question as a stable slot within the generation job.
2. Persist each valid question idempotently as `pending_review`, including its v1 question version, provenance, pinned style-profile version, citation tier and suggested difficulty.
3. Retain valid slots if another slot is malformed, ineligible or terminally failed. A mixed result is a valid partial success.
4. Retry only failed transient slots. Never regenerate or re-charge a slot whose valid question is already durably persisted.
5. Use the existing bounded AI Gateway retry/failover policy; do not create an unbounded retry loop or silently expand attempt budgets.
6. Make slot persistence, job finalization, queue redelivery and quota settlement idempotent. Acknowledge the queue message only after durable finalization.
7. Use `background_jobs` as the job state source. Continue using `prompt_history` and `ai_usage` for prompt/provider-cost history. Do not add a parallel AI-call ledger.
8. Job outcomes: `succeeded` when all requested slots succeed; `partially_succeeded` when at least one but not all succeed; `failed` when no valid slot succeeds. If the existing enum/schema does not support this vocabulary, M6-P1 must add it in a forward-compatible migration and tests.
9. Do not hold a database transaction open during external provider calls. Record outcomes/checkpoints durably and recover safely after a worker crash.

## Consequences and verification

- M6-P1/P2/P4 implement the minimum persistence needed for stable per-slot recovery; no parallel job/AI ledger is permitted.
- Tests inject failure before/after each durable boundary, redeliver jobs, and prove no duplicate question/version/cost/quota settlement.
