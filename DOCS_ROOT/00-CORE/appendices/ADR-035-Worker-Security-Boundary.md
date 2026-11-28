# ADR-035 — Worker Security Boundary (DR-14)

- **Status:** ACCEPTED
- **Decision date:** 2026-11-13
- **Supersedes:** The proposed alternative in the 2026-11 discussion only; does not alter ADR-024's accepted registry.

## Context

The discussion considered replacing the accepted Type-1 Service Role exception with dedicated discovery/worker roles and SECURITY DEFINER claim functions. That would expand the privilege model and alter the closed Isolation Bypass Registry.

## Decision

Retain the existing ADR-024 model for the MVP:

1. The Service Role secret may appear only in the single `queue-consumer` implementation file.
2. Its permitted purpose is limited to discovering the authoritative `tenant_id` for a queued job before the worker switches to tenant-scoped access.
3. All subsequent reads/writes use the tenant-scoped connection and applicable RLS.
4. Do not add `axiom_discovery`, `axiom_worker`, a new SECURITY DEFINER function, or a third registry exception in this MVP.
5. CI must scan for the secret name/client construction outside the approved file; independent QA must demonstrate cross-tenant denial using restricted identities.

## Consequences and verification

- Reuse the source-defined queue-consumer pattern; no new role grants are introduced by this decision.
- Any need to broaden Service Role access is a strict-freeze blocker and requires a superseding ADR.
- M3-P4 and the security QA agent must verify file confinement and tenant isolation.
