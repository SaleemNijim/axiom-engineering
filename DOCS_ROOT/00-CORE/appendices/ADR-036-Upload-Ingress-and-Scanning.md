# ADR-036 — Upload Ingress and Antivirus Order (DR-15)

- **Status:** ACCEPTED
- **Decision date:** 2026-11-13

## Context

A signed direct-to-storage upload path was proposed as an alternative to the current multipart ingress. It would require a quarantine/promotion lifecycle and alter the trusted storage boundary.

## Decision

Retain multipart upload for the MVP. The order is:

1. Authenticate and authorize course ownership.
2. Enforce declared size/page limits and inspect actual Magic Bytes; do not trust filename or MIME header alone.
3. Stream to a bounded validation/scanning process without writing to durable application storage.
4. Run antivirus scanning.
5. Only after validation and a clean scan, write to private storage and create/advance the material/job records according to the approved transaction/Outbox flow.
6. Reject invalid, oversized, unsupported or infected files; they must not become processable or user-downloadable.

No signed direct upload to the final storage bucket and no unscanned durable object is authorized in this MVP.

## Consequences and verification

- Keeps the existing Roadmap M3 pattern and avoids adding a quarantine promotion state machine.
- M3 tests must prove antivirus runs before storage write and that rejected files leave no durable storage object or processable material row.
