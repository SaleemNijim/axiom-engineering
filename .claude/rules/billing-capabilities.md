---
paths:
  - "CODE_REPO/modules/billing/**"
---
# Billing & Capabilities module
- Billing owns Subscription, Payment, UsageLimit, Plan and CapabilityRegistry. Subscription is organization-owned.
- Enforce quota reservation/settlement per ADR-041 and never charge twice on retry/redelivery.
- Do not invent payment, FX, pricing, capability keys or activation values; check OWNER-DECISIONS.md and block only dependent work.
- Keep the electronic payment gateway dormant until its approved activation requirements are satisfied.
- Cross-organization billing access remains limited to the exact accepted Isolation Bypass Registry entry; do not extend it.
