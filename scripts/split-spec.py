#!/usr/bin/env python3
"""
Split the full ETIOS OpenAPI document into per-service specs.

Usage:
    python scripts/split-spec.py spec/full.openapi.json

Produces:
    spec/core.openapi.json      — platform capabilities (identity, tenancy,
                                  billing, notifications, audit, assistant)
    spec/commerce.openapi.json  — the commerce product engine
"""

import json
import re
import sys
from pathlib import Path


CORE_PREFIXES = (
    "auth",
    "audit",
    "billing",
    "notifications",
    "platform",
    "public",
    "internal",
    "health",
    "assistant",
)
COMMERCE_PREFIXES = ("commerce", "webhooks")
SCHEMA_REF_RE = re.compile(r'"#/components/schemas/([^"]+)"')


def _prefix(path: str) -> str:
    parts = path.strip("/").split("/")
    return parts[1] if len(parts) >= 2 else ""


def _filter_spec(full: dict, prefixes: tuple[str, ...], title: str, description: str) -> dict:
    paths = {
        path: item
        for path, item in full.get("paths", {}).items()
        if _prefix(path) in prefixes
    }

    # Keep the complete transitive closure of schemas referenced by retained
    # paths. Response schemas commonly reference nested item/user schemas.
    all_schemas = full.get("components", {}).get("schemas", {})
    used = set(SCHEMA_REF_RE.findall(json.dumps(paths)))
    pending = list(used)
    while pending:
        name = pending.pop()
        schema = all_schemas.get(name)
        if schema is None:
            continue
        for dependency in SCHEMA_REF_RE.findall(json.dumps(schema)):
            if dependency not in used:
                used.add(dependency)
                pending.append(dependency)
    schemas = {
        name: schema
        for name, schema in all_schemas.items()
        if name in used
    }

    return {
        **{k: v for k, v in full.items() if k not in {"paths", "components", "info"}},
        "info": {**full.get("info", {}), "title": title, "description": description},
        "paths": dict(sorted(paths.items())),
        "components": {**full.get("components", {}), "schemas": dict(sorted(schemas.items()))},
    }


def main() -> None:
    source = Path(sys.argv[1] if len(sys.argv) > 1 else "spec/full.openapi.json")
    full = json.loads(source.read_text(encoding="utf-8"))

    core = _filter_spec(
        full,
        CORE_PREFIXES,
        "ETIOS Core Platform API",
        "Platform capabilities: identity, tenancy, modules, billing, notifications, audit, assistant.",
    )
    commerce = _filter_spec(
        full,
        COMMERCE_PREFIXES,
        "ETIOS Commerce API",
        "Commerce product engine: catalog, inventory, customers, orders, payments, delivery.",
    )

    out_dir = source.parent
    (out_dir / "core.openapi.json").write_text(json.dumps(core, indent=2), encoding="utf-8")
    (out_dir / "commerce.openapi.json").write_text(json.dumps(commerce, indent=2), encoding="utf-8")
    print(f"core: {len(core['paths'])} paths | commerce: {len(commerce['paths'])} paths")


if __name__ == "__main__":
    main()
