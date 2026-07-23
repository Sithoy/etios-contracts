# ETIOS Contracts

Versioned API contracts and typed clients shared by ETIOS services and tenant
applications.

## Ownership

Each service publishes and owns its OpenAPI document:

- Core: `etios-core/openapi/core.openapi.json`
- Commerce: `etios-commerce/openapi/commerce.openapi.json`

Each service CI verifies its committed document against the live Django Ninja
router and uploads that document as a commit-specific workflow artifact.
This repository assembles those exact documents; it does not infer ownership
by splitting a combined API.

## Updating the package

After changing an API, regenerate its specification in the owning repository:

```bash
python manage.py export_openapi
python manage.py export_openapi --check
```

Then, from this repository:

```bash
python scripts/sync-service-specs.py
npm run generate
npm run typecheck
npm run build
```

`spec/manifest.json` records the package version, API versions, and SHA-256
digest of each service document.

## Versioned consumption

Releases use semantic Git tags and attach an npm-compatible package archive.
Public consumers can pin the Git tag directly:

```json
{
  "dependencies": {
    "@etios/contracts": "github:Sithoy/etios-contracts#v0.2.2"
  }
}
```

```ts
import { createCoreClient } from "@etios/contracts/core";
import { createCommerceClient } from "@etios/contracts/commerce";
```

The package also exports the original service specifications at
`@etios/contracts/spec/core`, `@etios/contracts/spec/commerce`, and the
integrity manifest at `@etios/contracts/spec/manifest`.
