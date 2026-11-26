#!/usr/bin/env python3
"""Import published overall nozzle dimensions into the active catalogue."""

from __future__ import annotations

import json
from collections import Counter
from pathlib import Path


PROJECT_DIR = Path(__file__).resolve().parents[1]
DATA_PATH = PROJECT_DIR / "nozzle-data.json"
JS_PATH = PROJECT_DIR / "nozzle-data.js"
REPORT_PATH = PROJECT_DIR / "nozzle-import-report.json"


LECHLER_490 = {
    "CA": [(18.0, 11.0, 10.0, 11.0)],
    "CC": [(22.0, 14.0, 13.0, 14.0)],
    "CE": [(24.5, 17.0, 16.0, 17.0), (30.0, 17.0, 16.0, 17.0)],
    "CG": [(32.5, 22.0, 21.0, 22.0), (43.5, 22.0, 21.0, 22.0)],
    "AK": [(42.0, 32.0, 32.0, 27.0)],
    "AM": [(56.0, 40.0, 40.0, 36.0)],
}

LECHLER_460 = {
    "CA": [(22.0, 14.0, 13.0, 14.0)],
    "CC": [(22.0, 14.0, 13.0, 14.0)],
    "CE": [(30.0, 17.0, 17.0, 17.0)],
    "CG": [(43.5, 22.0, 22.0, 22.0)],
    "CK": [(42.0, 31.5, 31.5, 27.0)],
    "AK": [(42.0, 31.5, 31.5, 27.0)],
    "AM": [(52.5, 34.5, 34.5, 27.0)],
}

PNR_FEMALE = {
    "1/8": (30.0, 14.0),
    "1/4": (37.0, 17.0),
    "3/8": (46.0, 19.0),
    "1/2": (57.0, 25.0),
}

PNR_MALE = {
    "1/8": (32.0, 14.0),
    "1/4": (39.0, 17.0),
    "3/8": (47.0, 19.0),
    "1/2": (57.0, 25.0),
}

CYCO_AF = {
    "1/8": (30.0, 12.7, 11.8, 12.7),
    "1/4": (33.0, 15.9, 14.2, 15.9),
    "3/8": (24.0, 22.2, 20.6, 22.2),
}


def size_from_connection(connection_id: str) -> str:
    for size in ("1/8", "1/4", "3/8", "1/2"):
        if connection_id.endswith("-" + size):
            return size
    raise ValueError(f"Unsupported connection size: {connection_id}")


def add_option(
    options: list[dict[str, object]],
    connection: dict[str, object],
    length: float,
    width: float,
    **extra: object,
) -> None:
    option: dict[str, object] = {
        "connection_id": connection["id"],
        "connection_label": connection["label"],
        "length_mm": length,
        "width_mm": width,
        "width_basis": "maximum_published_envelope",
    }
    if connection.get("code"):
        option["connection_code"] = connection["code"]
    option.update(extra)
    options.append(option)


def dimension_range(options: list[dict[str, object]]) -> dict[str, float]:
    lengths = [float(option["length_mm"]) for option in options]
    widths = [float(option["width_mm"]) for option in options]
    return {
        "length_min": min(lengths),
        "length_max": max(lengths),
        "width_min": min(widths),
        "width_max": max(widths),
    }


def import_dimensions(product: dict[str, object]) -> None:
    prior_length = product.get("length_mm")
    for key in (
        "dimension_options",
        "dimension_range_mm",
        "dimension_source_id",
        "dimension_source_page",
        "dimension_width_definition",
        "length_mm",
        "width_mm",
    ):
        product.pop(key, None)

    brand = product["brand"]
    series = product["series"]
    options: list[dict[str, object]] = []

    if brand == "Lechler" and series in {"490/491", "460/461"}:
        table = LECHLER_490 if series == "490/491" else LECHLER_460
        for connection in product["connections"]:
            code = connection.get("code")
            if code not in table:
                raise ValueError(f"No dimension row for {product['id']} connection {code}")
            rows = table[code]
            for row_index, (length, width, outer_diameter, hex_flats) in enumerate(rows, start=1):
                extra: dict[str, object] = {
                    "outer_diameter_mm": outer_diameter,
                    "hex_flats_mm": hex_flats,
                }
                if len(rows) > 1:
                    extra["catalogue_variant"] = row_index
                add_option(options, connection, length, width, **extra)

    elif brand == "Lechler" and series == "468/494":
        connection = product["connections"][0]
        existing_length = float(prior_length or 0)
        if not existing_length:
            # The source importer already records L1 per Type; require it here.
            source_row = str(product.get("source_row", ""))
            raise ValueError(f"Missing L1 for {product['id']}: {source_row}")
        add_option(
            options,
            connection,
            existing_length,
            14.8,
            outer_diameter_mm=14.8,
            secondary_outer_diameter_mm=12.65,
        )

    elif brand == "PNR Italia" and series in {"BA/BC", "BB/BD"}:
        prefix = str(product["code"]).split()[0][:2]
        table = PNR_FEMALE if prefix in {"BA", "BB"} else PNR_MALE
        for connection in product["connections"]:
            size = size_from_connection(str(connection["id"]))
            length, width = table[size]
            add_option(options, connection, length, width, hex_flats_mm=width)

    elif brand == "CYCO" and series == "AF":
        for connection in product["connections"]:
            size = size_from_connection(str(connection["id"]))
            length, width, hex_a, hex_b = CYCO_AF[size]
            add_option(
                options,
                connection,
                length,
                width,
                body_hex_a_mm=hex_a,
                cap_hex_b_mm=hex_b,
            )

    if not options:
        return

    for option in options:
        if float(option["length_mm"]) <= 0 or float(option["width_mm"]) <= 0:
            raise ValueError(f"Invalid dimension for {product['id']}: {option}")

    product["dimension_options"] = options
    product["dimension_range_mm"] = dimension_range(options)
    product["dimension_source_id"] = product["source_id"]
    product["dimension_source_page"] = product["source_page"]
    product["dimension_width_definition"] = (
        "Kích thước bao lớn nhất được công bố: đường kính ngoài hoặc bề rộng qua hai mặt phẳng."
    )

    pairs = {(option["length_mm"], option["width_mm"]) for option in options}
    if len(pairs) == 1:
        product["length_mm"], product["width_mm"] = next(iter(pairs))


def main() -> int:
    data = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    # Preserve the pre-existing L1 values while rebuilding all managed fields.
    existing_lengths = {product["id"]: product.get("length_mm") for product in data["products"]}

    for product in data["products"]:
        if product["brand"] == "Lechler" and product["series"] == "468/494":
            product["length_mm"] = existing_lengths[product["id"]]
        import_dimensions(product)

    with_dimensions = [product for product in data["products"] if product.get("dimension_options")]
    by_brand = Counter(product["brand"] for product in with_dimensions)
    missing_groups = Counter(
        f"{product['brand']}|{product['series']}"
        for product in data["products"]
        if not product.get("dimension_options")
    )

    expected_by_brand = {"Lechler": 114, "PNR Italia": 82, "CYCO": 12}
    if dict(by_brand) != expected_by_brand:
        raise SystemExit(f"Unexpected dimension coverage: {dict(by_brand)}")

    rule = (
        "Kích thước dài × rộng là kích thước bao theo bảng hãng; chiều rộng dùng đường kính ngoài "
        "hoặc bề rộng qua hai mặt phẳng lớn nhất được công bố, không suy đoán khi tài liệu không ghi."
    )
    rules = [item for item in data.get("data_rules", []) if not item.startswith("Kích thước dài × rộng")]
    data["data_rules"] = [*rules, rule]

    DATA_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    JS_PATH.write_text(
        "window.NOZZLE_DATA = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8",
    )

    report = json.loads(REPORT_PATH.read_text(encoding="utf-8"))
    report["product_dimensions"] = {
        "products_with_dimensions": len(with_dimensions),
        "by_brand": dict(by_brand),
        "products_without_dimensions": len(data["products"]) - len(with_dimensions),
        "missing_groups": dict(missing_groups),
        "width_definition": "maximum published outer diameter or width across flats",
    }
    REPORT_PATH.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(
        json.dumps(
            {
                "products": len(data["products"]),
                "with_dimensions": len(with_dimensions),
                "by_brand": dict(by_brand),
                "missing_groups": dict(missing_groups),
            },
            ensure_ascii=False,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
