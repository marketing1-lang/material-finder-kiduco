#!/usr/bin/env python3
"""Upsert the validated CYCO Antigravity package into nozzle-data.*."""

from __future__ import annotations

import argparse
import hashlib
import json
from collections import Counter
from pathlib import Path


MANAGED_IMAGE_FIELDS = {"image", "image_scope", "image_source", "image_source_url"}


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("package_dir", type=Path)
    parser.add_argument("project_dir", type=Path)
    return parser.parse_args()


def file_hash(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def write_json(path: Path, value: object) -> None:
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def without_managed_images(product: dict[str, object]) -> dict[str, object]:
    return {key: value for key, value in product.items() if key not in MANAGED_IMAGE_FIELDS}


def main() -> int:
    args = parse_args()
    package_dir = args.package_dir.resolve()
    project_dir = args.project_dir.resolve()
    package_data_path = package_dir / "cyco-nozzle-data.json"
    manifest_path = package_dir / "manifest.json"
    data_path = project_dir / "nozzle-data.json"
    js_path = project_dir / "nozzle-data.js"
    report_path = project_dir / "nozzle-import-report.json"

    package = json.loads(package_data_path.read_text(encoding="utf-8"))
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    current = json.loads(data_path.read_text(encoding="utf-8"))

    expected_data_hash = manifest["data"]["json"]["sha256"].lower()
    if file_hash(package_data_path) != expected_data_hash:
        raise SystemExit("CYCO package JSON checksum does not match manifest.json")
    if len(package.get("products", [])) != 54:
        raise SystemExit("Expected 54 CYCO package products")
    if any(product.get("brand") != "CYCO" for product in package["products"]):
        raise SystemExit("Package contains a non-CYCO product")

    package_source_hashes = {item["id"]: item["sha256"].lower() for item in manifest["sources"]}
    for source in package["sources"]:
        source_file = package_dir / source["local_file"]
        expected = package_source_hashes[source["id"]]
        if file_hash(source_file) != expected or source["sha256"].lower() != expected:
            raise SystemExit(f"Source checksum mismatch: {source['id']}")

    brands = {brand["id"]: brand for brand in current.get("brands", [])}
    for brand in package.get("brands", []):
        existing = brands.get(brand["id"])
        if existing and existing != brand:
            raise SystemExit(f"Brand conflict: {brand['id']}")
        brands[brand["id"]] = brand

    sources = {source["id"]: source for source in current.get("sources", [])}
    for source in package["sources"]:
        imported = dict(source)
        imported["local_file"] = f"sources/nozzles/{Path(source['local_file']).name}"
        existing = sources.get(source["id"])
        if existing and existing.get("sha256", "").lower() != imported["sha256"].lower():
            raise SystemExit(f"Source conflict: {source['id']}")
        sources[source["id"]] = imported

    products = {product["id"]: product for product in current.get("products", [])}
    before_total = len(products)
    before_cyco = sum(product.get("brand") == "CYCO" for product in products.values())
    updated = 0
    added = 0
    for product in package["products"]:
        existing = products.get(product["id"])
        if existing is None:
            products[product["id"]] = product
            added += 1
        elif without_managed_images(existing) == without_managed_images(product):
            updated += 1
        else:
            raise SystemExit(f"Product conflict: {product['id']}")

    merged_products = list(products.values())
    natural_keys: dict[tuple[str, str, str], str] = {}
    for product in merged_products:
        key = (product["brand"], product["series"], product["code"])
        if key in natural_keys and natural_keys[key] != product["id"]:
            raise SystemExit(f"Duplicate brand/series/code: {key}")
        natural_keys[key] = product["id"]
        if product["source_id"] not in sources:
            raise SystemExit(f"Missing source for {product['id']}: {product['source_id']}")
        for point in product.get("flow_points", []):
            if not (point["pressure_bar"] > 0 and point["flow_l_min"] > 0):
                raise SystemExit(f"Invalid flow point: {product['id']}")

    current["scope"] = "Các mã/biến thể catalogue đã nhập từ 8 tài liệu của 3 hãng; chưa phải toàn bộ catalogue hoặc danh sách tồn kho."
    current["brands"] = list(brands.values())
    current["sources"] = list(sources.values())
    current["products"] = merged_products
    current["counts"] = dict(Counter(product["brand"] for product in merged_products))
    write_json(data_path, current)
    js_path.write_text(
        "window.NOZZLE_DATA = " + json.dumps(current, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8",
    )

    report = json.loads(report_path.read_text(encoding="utf-8"))
    report["products"] = len(merged_products)
    report["counts"] = current["counts"]
    report["sources"] = len(current["sources"])
    report["water_flow_points"] = sum(len(product.get("flow_points", [])) for product in merged_products)
    report["cyco_import"] = {
        "package": str(package_dir),
        "package_products": len(package["products"]),
        "existing_cyco_records_verified": updated,
        "new_cyco_records_added": added,
        "cyco_before": before_cyco,
        "cyco_after": current["counts"]["CYCO"],
        "products_before": before_total,
        "products_after": len(merged_products),
        "new_series": ["SPJT Spiral"],
        "new_source": "cyco-spiral",
    }
    write_json(report_path, report)

    print(
        json.dumps(
            {
                "products_before": before_total,
                "products_after": len(merged_products),
                "cyco_before": before_cyco,
                "cyco_after": current["counts"]["CYCO"],
                "verified_existing": updated,
                "added": added,
                "sources": len(current["sources"]),
                "flow_points": report["water_flow_points"],
            },
            ensure_ascii=False,
            indent=2,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
