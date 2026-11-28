# ADR-041 — Per-Question Quota Settlement (DR-20)

- **Status:** ACCEPTED
- **Decision date:** 2026-11-13

## Context

A request-level credit would charge the same amount for a batch that produces one valid question and a batch that produces all requested questions. The owner selected question-based accounting.

## Decision

1. One quota unit is charged for each generated question that passes deterministic validation and is durably persisted with status `pending_review`.
2. Reserve the number of requested question slots atomically before enqueueing, but only after the ADR-038 scope gate succeeds.
3. Settle one reserved unit to used for each valid persisted question.
4. Release the reservation for each slot that is invalid, unsupported, or exhausted by the bounded retry/failover policy without producing a valid question.
5. A later professor rejection of a question does not refund the settled unit: the unit measures production of a valid reviewable draft, not academic acceptance.
6. Automatic recovery/retries inside the same request do not reserve or charge an extra unit. A new professor-initiated regeneration request is a new request and is accounted for independently.
7. Reservation, settlement and release must be idempotent and atomic under concurrent requests. `used + reserved` must never exceed the applicable limit.
8. Keep subscription/pricing/plan policy unchanged; this ADR defines only the unit and settlement moment. Do not infer monetary prices from quota units.

## Consequences and verification

- M6-P2 reserves N slots; M6-P4 settles/releases per slot.
- Tests cover all-success, partial-success, all-failure, retry, professor rejection, duplicate idempotency key, concurrent requests and crash recovery.
