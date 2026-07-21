# ETIOS Authentication & Claims

ETIOS Core is the identity authority. Product services (Commerce, Booking, …)
never authenticate users themselves; they verify credentials issued by Core.

## Current state (monolith, Phase 1)

Bearer tokens issued by `POST /api/auth/login` (Core). Token = 40-char hex
string stored server-side (`users.UserToken`).

```
Authorization: Bearer <token>
```

Token lifecycle: `expires_at` (optional), `revoked_at` (logout / logout-all).
Revoked, expired, and inactive-user tokens are rejected with 401.

Tenant context is resolved server-side from the host or an explicit hint —
never trusted from client JSON alone:

1. `X-Tenant-Domain` header (server-to-server hint)
2. `tenant_domain` query parameter
3. `Host` header via registered domains

## Target claims (Phase 4, signed service tokens)

When Commerce extracts, Core issues signed tokens (JWT, RS256) with:

```json
{
  "sub": "user-uuid",
  "tenant_id": "tenant-uuid",
  "aud": ["etios-commerce"],
  "roles": ["manager"],
  "permissions": ["commerce.orders.view", "commerce.orders.manage"],
  "exp": 1784600000
}
```

| Claim | Meaning |
|-------|---------|
| `sub` | Platform user UUID (`users.User.id`). |
| `tenant_id` | Tenant UUID (`users.Client.id`) the token is scoped to. |
| `aud` | Allowed audience services; Commerce rejects tokens not listing it. |
| `roles` | Membership role codes within that tenant. |
| `permissions` | Effective ETIOS permission codenames for the tenant. |
| `exp` | Expiry (short-lived; refresh via Core). |

Rules:

1. Commerce verifies the signature and `aud` — it never trusts a caller-selected tenant header by itself.
2. Module entitlements are still enforced server-side per request; claims do not override them.
3. Service-to-service calls use a separate service token (`X-Assistant-Service-Token` pattern today; becomes mTLS/JWT service accounts in Phase 4).
