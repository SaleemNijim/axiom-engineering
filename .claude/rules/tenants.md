---
paths:
  - "CODE_REPO/modules/tenants/**"
---
# Tenants / Identity & Access
- This bounded context owns Organization, User, Membership, Role and Permission per Engineering Document v5 §14.1.
- Organization is the tenant root; Membership is created only within an existing organization.
- Enforce tenant scoping and action-level RBAC in addition to database RLS.
- Never expose academic content to the SuperAdmin app; follow ADR-032 and its explicit allow-list.
- Use the documented dynamic RBAC model; do not add hard-coded roles or permissions by inference.
