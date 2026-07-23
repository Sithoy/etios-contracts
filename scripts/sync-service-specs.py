#!/usr/bin/env python3
"""Assemble the contracts package from service-owned OpenAPI documents."""

import argparse
import hashlib
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
DESTINATIONS = {
    "core": ROOT / "spec" / "core.openapi.json",
    "commerce": ROOT / "spec" / "commerce.openapi.json",
}


def _canonical(document: dict) -> str:
    return json.dumps(document, indent=2) + "\n"


def _load(service: str, path: Path) -> tuple[dict, str]:
    document = json.loads(path.read_text(encoding="utf-8"))
    if document.get("x-etios-service") != service:
        raise ValueError(
            f"{path} is not an ETIOS {service} service specification."
        )
    version = document.get("info", {}).get("version")
    if not version:
        raise ValueError(f"{path} has no info.version.")
    return document, _canonical(document)


def _manifest(documents: dict[str, tuple[dict, str]]) -> str:
    package = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
    return _canonical(
        {
            "package": package["name"],
            "package_version": package["version"],
            "services": {
                service: {
                    "api_version": document["info"]["version"],
                    "sha256": hashlib.sha256(rendered.encode()).hexdigest(),
                    "spec": f"{service}.openapi.json",
                }
                for service, (document, rendered) in sorted(documents.items())
            },
        }
    )


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--core",
        type=Path,
        default=ROOT.parent / "etios-core" / "openapi" / "core.openapi.json",
    )
    parser.add_argument(
        "--commerce",
        type=Path,
        default=(
            ROOT.parent
            / "etios-commerce"
            / "openapi"
            / "commerce.openapi.json"
        ),
    )
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()

    documents = {
        "core": _load("core", args.core),
        "commerce": _load("commerce", args.commerce),
    }
    expected = {
        DESTINATIONS[service]: rendered
        for service, (_, rendered) in documents.items()
    }
    expected[ROOT / "spec" / "manifest.json"] = _manifest(documents)

    stale = [
        path
        for path, rendered in expected.items()
        if not path.exists() or path.read_text(encoding="utf-8") != rendered
    ]
    if args.check:
        if stale:
            raise SystemExit(
                "Stale contracts package files: "
                + ", ".join(str(path.relative_to(ROOT)) for path in stale)
            )
        print("Service specifications and manifest are current.")
        return

    for path, rendered in expected.items():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(rendered, encoding="utf-8")
    print("Synchronized Core and Commerce service specifications.")


if __name__ == "__main__":
    main()
