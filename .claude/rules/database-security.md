---
paths:
  - "CODE_REPO/**/*.sql"
  - "CODE_REPO/**/migrations/**"
---
# Database, migrations and tenant security
- Every tenant-owned table needs RLS and policies in the same migration change; add positive and negative tenant-isolation tests.
- `deleted_at` column presence does not authorize UPDATE/DELETE on append-only or immutable entities. Preserve each entity's lifecycle rules.
- Migrations are forward-only and Expand/Contract compatible. Never assume a down migration is safe.
- Keep the Isolation Bypass Registry closed at the accepted two entries. Type-1 Service Role remains only in `queue-consumer` for tenant discovery; do not add SECURITY DEFINER or new roles.
- Test with restricted database roles. Never treat `postgres` or BYPASSRLS test results as RLS proof.
- Do not add table, enum, function, trigger or state names by inference; consult accepted ADRs and owner decisions.
