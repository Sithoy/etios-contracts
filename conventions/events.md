# ETIOS Event Schemas (Outbox/Inbox Pattern)

Lifecycle side effects cross service boundaries through one event envelope.

## Envelope

```json
{
  "id": "evt_01HF8ABCDEFGHJKMNPQRSTVW",
  "type": "core.tenant.updated",
  "occurred_at": "2026-07-21T18:30:00Z",
  "tenant_id": "tenant-uuid",
  "actor_id": "user-uuid-or-null",
  "data": {}
}
```

| Field | Rule |
|-------|------|
| `id` | Unique per event (`evt_` + ULID). Consumers must be idempotent on redelivery. |
| `type` | `<owner>.<aggregate>.<verb>`, e.g. `core.billing.payment_recorded`. |
| `occurred_at` | UTC ISO-8601. |
| `tenant_id` | Present for tenant-scoped events; `null` for platform events. |
| `actor_id` | User who caused it, or `null` for system events. |
| `data` | Small type-specific payload containing references, not object graphs. |

## Lifecycle catalog

| Events | Producer | Commerce behavior | `data` keys |
|--------|----------|-------------------|-------------|
| `core.tenant.created`, `updated`, `activated`, `suspended`, `deleted` | Core | Refresh or deactivate tenant projection | `tenant_slug`, `plan`, `is_active` |
| `core.entitlement.created`, `updated`, `deleted` | Core | Refresh entitlement projection | `tenant_slug`, `entitlement_id`, `module_slug`, `is_enabled` |
| `core.billing.*` | Core | Refresh tenant billing state | `tenant_slug`, `billing_event_id`, `object_type`, `object_id`, `metadata` |
| `core.identity.user_created`, `user_activated`, `user_deactivated`, `user_deleted` | Core | Project identity status | `user_id`, `is_active` |
| `core.identity.membership_created`, `membership_updated`, `membership_deleted` | Core | Project tenant access | `tenant_slug`, `membership_id`, `user_id`, `role`, `is_active` |

## Delivery contract

Core writes `OutboxEvent` in the state-changing transaction and dispatches it
to Commerce's authenticated `POST /api/internal/events` endpoint. Commerce
writes `InboxEvent` before acknowledging. A repeated ID with the same envelope
is a successful no-op; an ID reused with different data is rejected.

Failed delivery and processing use bounded exponential retries. Consumers are
order-tolerant. Tenant, entitlement, and billing handlers refresh the complete
authoritative Core snapshot, so snapshot synchronization remains the repair
path for missed, delayed, or out-of-order events.

## Rules

1. Producers persist the event in the same transaction as the state change.
2. Consumers deduplicate on `id` and must tolerate redelivery.
3. Payloads reference records by UUID; consumers fetch authoritative state when needed.
4. Never put secrets or full PII payloads in events.
5. Breaking envelope or payload changes require a versioned event type.
