# ETIOS Pagination Conventions

## Query parameters

List endpoints accept:

| Parameter | Type | Default | Notes |
|-----------|------|---------|-------|
| `limit` | int | endpoint-specific (typically 1000) | Max records per page. |
| `offset` | int | 0 | Records to skip. |

Example: `GET /api/commerce/orders?limit=50&offset=100`

## Response shape (target)

Endpoints that currently return bare arrays will migrate to an envelope:

```json
{
  "count": 237,
  "results": [ ... ]
}
```

| Field | Meaning |
|-------|---------|
| `count` | Total records matching the filter (ignores limit/offset). |
| `results` | The current page of records. |

## Rules

1. New endpoints must use the envelope from day one.
2. `limit` is capped server-side (max 1000) to protect the database.
3. Filters combine freely with pagination; ordering is stable per endpoint (usually `-created_at`).
4. Cursor-based pagination (`?cursor=`) may replace offset for high-churn feeds (orders, audit logs) when needed; do not mix both styles on one endpoint.
