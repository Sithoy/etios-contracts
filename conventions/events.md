# ETIOS Event Schemas (Outbox Pattern)

Phase 4 replaces direct cross-service calls with events for side effects
(notifications, entitlement sync, suspension). Every event follows one envelope.

## Envelope

```json
{
  "id": "evt_01HF8...",
  "type": "commerce.order.created",
  "occurred_at": "2026-07-21T18:30:00Z",
  "tenant_id": "tenant-uuid",
  "actor_id": "user-uuid-or-null",
  "data": { }
}
```

| Field | Rule |
|-------|------|
| `id` | Unique per event (`evt_` + ULID). Consumers must be idempotent on redelivery. |
| `type` | `<owner>.<aggregate>.<past-tense-verb>`, e.g. `commerce.payment.confirmed`. |
| `occurred_at` | UTC ISO-8601. |
| `tenant_id` | Always present for tenant-scoped events; `null` for platform events. |
| `actor_id` | User who caused it, or `null` for system events. |
| `data` | Type-specific payload; small — reference by ID, don't embed graphs. |

## Catalog

| Event | Producer | Consumers | `data` keys |
|-------|----------|-----------|-------------|
| `commerce.order.created` | Commerce | Core Notifications | `order_id`, `order_number`, `total`, `customer_email` |
| `commerce.payment.confirmed` | Commerce | Core Notifications | `order_id`, `payment_id`, `amount`, `method` |
| `commerce.stock.low` | Commerce | Core Notifications | `variant_id`, `available_stock`, `min_stock` |
| `core.tenant.suspended` | Core | Commerce (blocks tenant ops) | `reason` |
| `core.tenant.activated` | Core | Commerce | — |
| `core.module.enabled` / `core.module.disabled` | Core | Commerce (invalidates entitlement cache) | `module_slug` |
| `core.user.deactivated` | Core | Commerce (blocks user-bound ops) | `user_id` |

## Rules

1. Producers write the event to their outbox in the same transaction as the state change.
2. Consumers are idempotent (`id` dedupe) and order-tolerant.
3. Payloads reference by UUID; consumers fetch current state via API if they need more.
4. Never put secrets or full PII payloads in events.
5. New event types are added to this catalog and versioned (`v2` suffix on breaking changes).
