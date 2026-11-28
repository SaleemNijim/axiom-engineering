---
paths:
  - "CODE_REPO/apps/web/**"
  - "CODE_REPO/apps/admin/**"
---
# Frontend and UX contract
- Treat ADR-034 and the corresponding UI specs as binding. Do not invent new navigation, editing actions or dashboards.
- Preserve English LTR and Arabic RTL behavior with explicit locale/direction handling. Do not infer layout direction from text alone.
- Preserve accessibility, loading/empty/error/success states and responsive behavior.
- The Professor app and SuperAdmin app are separate deployable entry points with their own auth/cookie/CSP boundaries. Do not expose academic content to SuperAdmin.
- Export rules remain separate Student Exam and Instructor Answer Key artifacts; enforce authorization server-side.
