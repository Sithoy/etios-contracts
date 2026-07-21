# ETIOS Shared Error Format

All ETIOS APIs (Core, Commerce, future products) return errors in one shape.

## Format

```json
{
  "detail": "Human-readable explanation of what went wrong."
}
```

A single `detail` string. Django Ninja emits this shape for `HttpError` and
validation failures; keep it for every custom error.

## Status code conventions

| Code | Meaning | When to use |
|------|---------|-------------|
| 400 | Bad request | Validation failure, malformed input, business rule violation (e.g. insufficient stock). |
| 401 | Unauthorized | Missing, expired, or revoked credentials. |
| 403 | Forbidden | Authenticated but not allowed: missing permission, module entitlement disabled. |
| 404 | Not found | Unknown resource **and** unknown/inactive tenant (fail-closed, no existence leaks). |
| 409 | Conflict | Idempotency conflicts (e.g. payment already confirmed with a different reference). |
| 429 | Too many requests | Rate limiting. Include `X-RateLimit-*` headers when available. |
| 500 | Server error | Unexpected failure; never include stack traces or secrets in `detail`. |
| 502 | Bad gateway | Upstream service (Core/Commerce) unreachable from a BFF layer. |
| 503 | Unavailable | Dependency down (database, Redis, payment provider). |

## Rules

1. Never leak whether a tenant, user, or conversation exists — use 404 for both "missing" and "not yours".
2. Never include internal identifiers (schema names, stack traces, provider payloads) in `detail`.
3. Client-facing BFFs pass through the upstream `detail` unchanged when the upstream status is < 500.
4. Validation errors from request parsing keep the default Ninja shape (`detail` array) — acceptable for now; clients should render the first message.
