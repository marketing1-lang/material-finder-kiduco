#!/usr/bin/env python3
"""Import validated series images into the active nozzle catalogue."""

from __future__ import annotations

import argparse
import hashlib
import json
import shutil
from collections import Counter
from pathlib import Path


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("project_dir", type=Path)
    parser.add_argument("package_dirs", nargs="+", type=Path)
    return parser.parse_args()


def file_hash(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest().upper()


def write_json(path: Path, value: object) -> None:
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main() -> int:
    args = parse_args()
    project_dir = args.project_dir.resolve()
    data_path = project_dir / "nozzle-data.json"
    js_path = project_dir / "nozzle-data.js"
    report_path = project_dir / "nozzle-import-report.json"
    asset_dir = (project_dir / "assets" / "nozzles").resolve()
    asset_dir.mkdir(parents=True, exist_ok=True)

    data = json.loads(data_path.read_text(encoding="utf-8"))
    products = {product["id"]: product for product in data["products"]}
    mapped_ids: set[str] = set()
    copied: list[str] = []
    package_summaries: list[dict[str, object]] = []

    for package_arg in args.package_dirs:
        package_dir = package_arg.resolve()
        index_path = package_dir / "image-index.json"
        image_index = json.loads(index_path.read_text(encoding="utf-8"))
        package_ids: list[str] = []

        for item in image_index["images"]:
            source_file = (package_dir / item["file"]).resolve()
            if not source_file.is_relative_to(package_dir):
                raise SystemExit(f"Image escapes package directory: {item['file']}")
            if not source_file.is_file():
                raise SystemExit(f"Image is missing: {source_file}")
            if file_hash(source_file) != item["sha256"].upper():
                raise SystemExit(f"Image checksum mismatch: {source_file.name}")

            destination = (asset_dir / source_file.name).resolve()
            if not destination.is_relative_to(asset_dir):
                raise SystemExit(f"Invalid destination: {destination}")
            if not destination.exists() or file_hash(destination) != item["sha256"].upper():
                shutil.copy2(source_file, destination)
                copied.append(destination.name)

            relative_image = destination.relative_to(project_dir).as_posix()
            for product_id in item["product_ids"]:
                if product_id in mapped_ids:
                    raise SystemExit(f"Product appears in more than one image group: {product_id}")
                product = products.get(product_id)
                if product is None:
                    raise SystemExit(f"Image index references an unknown product: {product_id}")
                product["image"] = relative_image
                product["image_scope"] = item.get("scope", "series")
                product["image_source"] = item["source"]
                if item.get("source_url"):
                    product["image_source_url"] = item["source_url"]
                else:
                    product.pop("image_source_url", None)
                mapped_ids.add(product_id)
                package_ids.append(product_id)

        package_summaries.append(
            {
                "package": str(package_dir),
                "images": len(image_index["images"]),
                "products": len(package_ids),
            }
        )

    data["products"] = list(products.values())
    write_json(data_path, data)
    js_path.write_text(
        "window.NOZZLE_DATA = "
        + json.dumps(data, ensure_ascii=False, separators=(",", ":"))
        + ";\n",
        encoding="utf-8",
    )

    image_counts = Counter(
        product["brand"] for product in data["products"] if product.get("image")
    )
    report = json.loads(report_path.read_text(encoding="utf-8"))
    report["product_images"] = {
        "products_with_images": sum(image_counts.values()),
        "by_brand": dict(image_counts),
        "imported_packages": package_summaries,
    }
    write_json(report_path, report)

    print(
        json.dumps(
            {
                "mapped_products": len(mapped_ids),
                "copied_images": copied,
                "products_with_images": sum(image_counts.values()),
                "images_by_brand": dict(image_counts),
            },
            ensure_ascii=False,
            indent=2,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
