---
paths:
  - "CODE_REPO/**"
---
# Architecture boundaries
- Keep domain/use-case logic inside the approved shared modules and keep provider-specific code behind infrastructure adapters.
- Preserve the approved modular monolith and the exact `apps/web`, `apps/admin`, shared-package topology.
- Enforce dependency direction and avoid browser-to-Supabase business CRUD that bypasses application use cases.
- Do not add a framework, service, queue, package or module without an accepted owner decision.
- Do not cross module boundaries by importing another module's private implementation.
