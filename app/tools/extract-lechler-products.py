#!/usr/bin/env python3
"""Extract product-level Lechler nozzle records from Industry catalogue 221.

The catalogue uses a consistent blue ink for ordering types and table codes.
This extractor combines that signal with PDF coordinates to recover one record
per product code and exact water-flow points where a row can be aligned with a
labelled pressure column. Ambiguous values remain unverified.
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import re
import sys
import unicodedata
from collections import Counter
from datetime import date
from pathlib import Path
from typing import Any


LECHLER_BLUE = 1394590
BODY_TEXT = 2301728

PRODUCT_RANGES = (
    (30, 50, "pneumatic_atomizing"),
    (53, 53, "pneumatic_atomizing"),
    (55, 58, "pneumatic_atomizing"),
    (66, 77, "hollow_cone"),
    (84, 101, "full_cone"),
    (110, 149, "flat_fan"),
    (156, 159, "solid_stream"),
    (172, 195, "compressed_air"),
    (206, 253, "tank_cleaning"),
    (260, 260, "nozzle_valve_combination"),
    (262, 263, "nozzle_valve_combination"),
)

PATTERN_LABELS_VI = {
    "pneumatic_atomizing": "Béc phun khí nén hai môi chất",
    "hollow_cone": "Béc nón rỗng",
    "full_cone": "Béc nón đặc",
    "flat_fan": "Béc quạt dẹt",
    "solid_stream": "Béc tia thẳng",
    "compressed_air": "Béc khí nén",
    "tank_cleaning": "Béc vệ sinh bồn",
    "nozzle_valve_combination": "Cụm béc - van",
}

PATTERN_FLUIDS = {
    "pneumatic_atomizing": ["water", "air"],
    "hollow_cone": ["water"],
    "full_cone": ["water"],
    "flat_fan": ["water"],
    "solid_stream": ["water"],
    "compressed_air": ["air"],
    "tank_cleaning": ["water"],
    "nozzle_valve_combination": ["water"],
}

# These prefixes are catalogue accessories in the selected product chapters,
# not nozzle types. 05C and 050 are tank-cleaning products and are allowed.
EXCLUDED_PREFIXES = {"013", "014", "017", "067", "090", "092", "095"}
ALLOWED_ZERO_PREFIXES = {"050", "05C", "05M", "05T"}

CODE_RE = re.compile(r"(?<![0-9A-Z])([0-9A-Z]{3}(?:\.[0-9A-Zx]{1,8})+)\.?(?![0-9A-Z])", re.IGNORECASE)
EXACT_CODE_RE = re.compile(r"^[0-9A-Z]{3}(?:\.[0-9A-Zx]{1,8})+$", re.IGNORECASE)
ANGLE_RE = re.compile(r"^(\d+(?:[.,]\d+)?)°$")
CONNECTION_CODE_RE = re.compile(r"\b([A-Z]{2})(?:[¹²³*])?\b")

KNOWN_MATERIALS = {
    "1Y": {"id": "ss316l", "label": "AISI 316L", "code": "1Y"},
    "11": {"id": "ss430f", "label": "AISI 430F", "code": "11"},
    "16": {"id": "ss303", "label": "AISI 303", "code": "16"},
    "17": {"id": "stainless_316ti_316l", "label": "AISI 316Ti / 316L", "code": "17"},
    "30": {"id": "brass", "label": "Đồng thau", "code": "30"},
    "53": {"id": "pp", "label": "PP", "code": "53"},
    "5E": {"id": "pvdf", "label": "PVDF", "code": "5E"},
}


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("source_pdf", type=Path)
    parser.add_argument("existing_nozzle_data", type=Path)
    parser.add_argument("output_dir", type=Path)
    parser.add_argument("--dependency-dir", type=Path)
    return parser.parse_args()


def clean_text(value: str) -> str:
    value = unicodedata.normalize("NFC", value)
    value = value.replace("\ufb00", "ff").replace("\ufb01", "fi").replace("\ufb02", "fl")
    return " ".join(value.replace("\u00ad", "").split())


def slug(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def pattern_for_page(page_number: int) -> str | None:
    for start, end, pattern in PRODUCT_RANGES:
        if start <= page_number <= end:
            return pattern
    return None


def spans_for_page(page: Any) -> list[dict[str, Any]]:
    result = []
    for block in page.get_text("dict").get("blocks", []):
        if block.get("type") != 0:
            continue
        for line in block.get("lines", []):
            for span in line.get("spans", []):
                text = clean_text(span.get("text", ""))
                if not text:
                    continue
                result.append(
                    {
                        "text": text,
                        "size": round(float(span.get("size", 0)), 2),
                        "color": int(span.get("color", 0)),
                        "bbox": [round(float(value), 2) for value in span.get("bbox", (0, 0, 0, 0))],
                    }
                )
    return result


def words_for_page(page: Any) -> list[dict[str, Any]]:
    return [
        {
            "text": clean_text(word[4]),
            "bbox": [round(float(value), 2) for value in word[:4]],
        }
        for word in page.get_text("words")
        if clean_text(word[4])
    ]


def chars_for_page(page: Any) -> list[dict[str, Any]]:
    result = []
    for block in page.get_text("rawdict").get("blocks", []):
        if block.get("type") != 0:
            continue
        for line in block.get("lines", []):
            for span in line.get("spans", []):
                for char in span.get("chars", []):
                    value = char.get("c", "")
                    if not value:
                        continue
                    result.append(
                        {
                            "text": value,
                            "bbox": [round(float(number), 2) for number in char.get("bbox", (0, 0, 0, 0))],
                        }
                    )
    return result


def code_prefix(code: str) -> str:
    return code.split(".", 1)[0].upper()


def code_allowed(code: str) -> bool:
    prefix = code_prefix(code)
    if prefix in EXCLUDED_PREFIXES:
        return False
    if prefix.startswith("0") and prefix not in ALLOWED_ZERO_PREFIXES:
        return False
    if any(token in code.lower() for token in ("www", "lechler", "com")):
        return False
    return True


def series_from_spans(spans: list[dict[str, Any]]) -> str | None:
    candidates = []
    for span in spans:
        match = re.match(r"^Series\s+(.+)$", span["text"], re.IGNORECASE)
        if match:
            candidates.append((span["size"], span["bbox"][1], match.group(1).strip()))
    if not candidates:
        return None
    candidates.sort(key=lambda item: (-item[0], item[1]))
    return candidates[0][2]


def series_matches_code(series: str | None, code: str) -> bool:
    if not series:
        return False
    prefix = code_prefix(code).lower()
    return prefix in series.lower().replace("series", "")


def find_code_occurrences(
    spans: list[dict[str, Any]], page_number: int, pattern: str, series: str | None
) -> list[dict[str, Any]]:
    occurrences = []
    for span in spans:
        text = span["text"]
        if text.lower().startswith("series ") or "example:" in text.lower():
            continue
        for match in CODE_RE.finditer(text):
            code = match.group(1).rstrip(".")
            if not EXACT_CODE_RE.match(code) or not code_allowed(code):
                continue
            is_blue_table_code = span["color"] == LECHLER_BLUE and span["size"] <= 7.6
            # Black body text contains many measurements formatted like
            # 103.00. Retain a black candidate only when its ordering number
            # contains an alphabetic material/connection component. Numeric
            # catalogue Types are taken from the blue product table instead.
            if not is_blue_table_code and not re.search(r"[A-WYZ]", code, re.IGNORECASE):
                if not (page_number == 263 and code == "652.301.16.56"):
                    continue
            occurrences.append(
                {
                    "code": code,
                    "page": page_number,
                    "pattern": pattern,
                    "series": series if series_matches_code(series, code) else code_prefix(code),
                    "bbox": span["bbox"],
                    "color": span["color"],
                    "size": span["size"],
                    "blue_table_code": is_blue_table_code,
                    "span_text": text,
                }
            )

    # High-pressure flat-fan tables print the series and the three-digit nozzle
    # size in separate columns. Compose the displayed product code here.
    high_pressure_series = {137: "602", 138: "608", 139: "652", 140: "6FH", 141: "6FH"}.get(page_number)
    if high_pressure_series:
        for span in spans:
            if span["color"] != LECHLER_BLUE or span["size"] > 7.6:
                continue
            if not re.fullmatch(r"\d{3}", span["text"]):
                continue
            code = f"{high_pressure_series}.{span['text']}"
            occurrences.append(
                {
                    "code": code,
                    "page": page_number,
                    "pattern": pattern,
                    "series": high_pressure_series,
                    "bbox": span["bbox"],
                    "color": span["color"],
                    "size": span["size"],
                    "blue_table_code": True,
                    "span_text": span["text"],
                }
            )

    unique = {}
    for occurrence in occurrences:
        key = (occurrence["code"], tuple(occurrence["bbox"]))
        unique[key] = occurrence
    return list(unique.values())


def numeric(value: str) -> float | None:
    value = value.strip().rstrip("*¹²³")
    if re.fullmatch(r"\d{1,3}(?:,\d{3})+", value):
        value = value.replace(",", "")
    else:
        value = value.replace(",", ".")
    if not re.fullmatch(r"\d+(?:\.\d+)?", value):
        return None
    return float(value)


def group_numeric_words(words: list[dict[str, Any]], min_y: float, max_y: float) -> list[tuple[float, list[tuple[float, float, str]]]]:
    entries = []
    for word in words:
        x0, y0, x1, _ = word["bbox"]
        value = numeric(word["text"])
        if value is None or not (min_y <= y0 < max_y) or x0 < 200:
            continue
        entries.append((y0, (x0 + x1) / 2, value, word["text"]))
    groups: list[dict[str, Any]] = []
    for y0, center, value, text in sorted(entries):
        if not groups or abs(y0 - groups[-1]["mean_y"]) > 0.35:
            groups.append({"ys": [y0], "mean_y": y0, "values": [(center, value, text)]})
        else:
            groups[-1]["ys"].append(y0)
            groups[-1]["mean_y"] = sum(groups[-1]["ys"]) / len(groups[-1]["ys"])
            groups[-1]["values"].append((center, value, text))
    return [(group["mean_y"], sorted(group["values"])) for group in groups]


def pressure_columns(words: list[dict[str, Any]], first_row_y: float, page_text: str) -> list[tuple[float, float]]:
    lower = page_text.lower().replace("˙", "")
    if "water" not in lower or "l/min" not in lower:
        return []
    candidates = []
    for group_y, group in group_numeric_words(words, max(0, first_row_y - 180), first_row_y - 2):
        values = [item[1] for item in group]
        if len(values) < 3 or len(values) > 12:
            continue
        if any(value <= 0 or value > 100 for value in values):
            continue
        if any(values[index] >= values[index + 1] for index in range(len(values) - 1)):
            continue
        candidates.append((group_y, [(x, value) for x, value, _ in group]))
    if not candidates:
        return []
    candidates.sort(key=lambda item: item[0])
    return candidates[-1][1]


def row_flow_points(chars: list[dict[str, Any]], row_y: float, columns: list[tuple[float, float]]) -> list[dict[str, float]]:
    if not columns:
        return []
    points = []
    raw_values = []
    for index, (column_x, pressure) in enumerate(columns):
        left = (
            (columns[index - 1][0] + column_x) / 2
            if index
            else column_x - (columns[index + 1][0] - column_x) / 2
        )
        right = (
            (columns[index + 1][0] + column_x) / 2
            if index + 1 < len(columns)
            else column_x + (column_x - columns[index - 1][0]) / 2
        )
        value_chars = []
        for char in chars:
            x0, y0, x1, _ = char["bbox"]
            center = (x0 + x1) / 2
            if left <= center < right and abs(y0 - row_y) <= 2.0:
                value_chars.append((x0, char["text"]))
        raw_value = "".join(text for _, text in sorted(value_chars)).strip()
        value = numeric(raw_value)
        if value is not None:
            points.append({"pressure_bar": pressure, "flow_l_min": value})
            raw_values.append(raw_value)
    for index in range(1, len(points)):
        raw_value = raw_values[index]
        value = points[index]["flow_l_min"]
        previous = points[index - 1]["flow_l_min"]
        if value < previous and re.fullmatch(r"[1-9]\d{0,2}\.\d{3}", raw_value):
            points[index]["flow_l_min"] = value * 1000
    return points if len(points) >= 2 else []


def nominal_angle(words: list[dict[str, Any]], row_y: float, code_x: float) -> float | None:
    candidates = []
    for word in words:
        match = ANGLE_RE.match(word["text"])
        if not match:
            continue
        x0, y0, _, _ = word["bbox"]
        if x0 < code_x + 10 and y0 <= row_y + 1.8 and row_y - y0 <= 220:
            candidates.append((y0, float(match.group(1).replace(",", "."))))
    return max(candidates)[1] if candidates else None


def source_row(words: list[dict[str, Any]], row_y: float) -> str:
    values = [
        (word["bbox"][0], word["text"])
        for word in words
        if abs(word["bbox"][1] - row_y) <= 1.6
    ]
    return " | ".join(text for _, text in sorted(values))


def material_object(code: str) -> dict[str, str]:
    code = code.upper()
    if code in KNOWN_MATERIALS:
        return dict(KNOWN_MATERIALS[code])
    return {"id": f"lechler_material_{slug(code)}", "label": f"Mã vật liệu Lechler {code}", "code": code}


def material_columns(spans: list[dict[str, Any]], first_row_y: float) -> list[tuple[float, str]]:
    labels = [span for span in spans if span["text"].lower() == "mat. no." and span["bbox"][1] < first_row_y]
    if not labels:
        return []
    label = max(labels, key=lambda span: span["bbox"][1])
    label_y = label["bbox"][1]
    result = []
    for span in spans:
        text = span["text"].strip().upper()
        x0, y0, x1, _ = span["bbox"]
        if not (label_y - 2 <= y0 <= label_y + 28 and 70 <= x0 <= 230):
            continue
        if re.fullmatch(r"(?:\d{1,2}|[0-9A-Z][0-9A-Z])(?:[¹²³])?", text):
            code = text.rstrip("¹²³")
            if code not in {"NO", "MAT"}:
                result.append(((x0 + x1) / 2, code))
    deduped = {}
    for x, code in result:
        deduped[(round(x, 1), code)] = (x, code)
    return list(deduped.values())


def row_materials(spans: list[dict[str, Any]], row_y: float, columns: list[tuple[float, str]], code: str) -> list[dict[str, str]]:
    selected = []
    for span in spans:
        if span["color"] != LECHLER_BLUE or abs(span["bbox"][1] - row_y) > 2.4:
            continue
        if not any(symbol in span["text"] for symbol in ("", "\uf098", "●")):
            continue
        center = (span["bbox"][0] + span["bbox"][2]) / 2
        nearest = min(columns, key=lambda item: abs(item[0] - center), default=None)
        if nearest and abs(nearest[0] - center) <= 9:
            selected.append(material_object(nearest[1]))

    parts = code.split(".")
    if len(parts) >= 3:
        candidate = parts[2].upper()
        if candidate not in {"X", "XX", "XXX"} and re.fullmatch(r"[0-9A-Z]{2}", candidate):
            selected.append(material_object(candidate))

    unique = {}
    for material in selected:
        unique[material["id"]] = material
    return list(unique.values())


def connection_map_from_page(spans: list[dict[str, Any]], first_row_y: float) -> dict[str, str]:
    result = {}
    for span in spans:
        if span["color"] != LECHLER_BLUE or span["bbox"][1] >= first_row_y - 8:
            continue
        match = re.fullmatch(r"([A-Z]{2})(?:[¹²³])?", span["text"])
        if not match:
            continue
        y = span["bbox"][1]
        same_row = [
            other["text"]
            for other in spans
            if other["color"] == BODY_TEXT
            and abs(other["bbox"][1] - y) <= 1.3
            and any(token in other["text"].upper() for token in ("BSP", "NPT", "UNF", "TRI-CLAMP", "SLIP-ON"))
        ]
        if same_row:
            result[match.group(1)] = " / ".join(dict.fromkeys(same_row))
    return result


def connection_object(code: str, label: str) -> dict[str, str]:
    standard_match = re.search(r"\b(BSPT|BSPP|NPT|UNF)\b", label.upper())
    size_match = re.search(r"\b(\d+(?:\s+\d+)?/\d+|\d+)\s*(?:\"|BSP|NPT|UNF)", label.upper())
    standard = standard_match.group(1).lower() if standard_match else "unspecified"
    size = size_match.group(1).replace(" ", "-") if size_match else slug(code)
    return {
        "id": f"unspecified-{standard}-{size}",
        "label": label,
        "code": code,
    }


def row_connections(
    spans: list[dict[str, Any]], row_y: float, mapping: dict[str, str]
) -> list[dict[str, str]]:
    selected = []
    for span in spans:
        if span["color"] != LECHLER_BLUE or abs(span["bbox"][1] - row_y) > 1.8:
            continue
        for code in CONNECTION_CODE_RE.findall(span["text"]):
            if code in mapping:
                selected.append(connection_object(code, mapping[code]))
    unique = {}
    for connection in selected:
        unique[connection["id"]] = connection
    return list(unique.values())


def record_level(code: str) -> str:
    if "x" in code.lower():
        return "ordering_template"
    return "full_ordering_number" if len(code.split(".")) >= 3 else "catalogue_type"


def occurrence_to_product(
    occurrence: dict[str, Any], spans: list[dict[str, Any]], words: list[dict[str, Any]], chars: list[dict[str, Any]],
    pressure_map: list[tuple[float, float]], material_map: list[tuple[float, str]],
    connection_map: dict[str, str]
) -> dict[str, Any]:
    code = occurrence["code"]
    row_y = occurrence["bbox"][1]
    pattern = occurrence["pattern"]
    flows = row_flow_points(chars, row_y, pressure_map) if occurrence["blue_table_code"] else []
    materials = row_materials(spans, row_y, material_map, code)
    connections = row_connections(spans, row_y, connection_map)
    angle = nominal_angle(words, row_y, occurrence["bbox"][0])
    confidence = "high" if occurrence["blue_table_code"] and len(flows) >= 2 else "medium" if occurrence["blue_table_code"] else "low"
    quality_flags = ["Dữ liệu trích tự động từ bảng catalogue; cần đối chiếu trang nguồn trước khi phát hành."]
    if not flows and pattern in {"hollow_cone", "full_cone", "flat_fan", "solid_stream", "tank_cleaning"}:
        quality_flags.append("Chưa ánh xạ chắc chắn được cột áp suất/lưu lượng cho mã này.")
    if any(
        flows[index]["flow_l_min"] > flows[index + 1]["flow_l_min"]
        for index in range(len(flows) - 1)
    ):
        quality_flags.append("Bảng nguồn có chuỗi lưu lượng không tăng đơn điệu; giữ nguyên số liệu và yêu cầu đối chiếu thủ công.")
    if any(material["id"].startswith("lechler_material_") for material in materials):
        quality_flags.append("Mã vật liệu chưa được ánh xạ sang tên vật liệu.")

    product = {
        "id": f"lechler-{slug(code)}",
        "brand": "Lechler",
        "series": occurrence["series"],
        "code": code,
        "title": f"Lechler {code} - {PATTERN_LABELS_VI[pattern]}",
        "pattern": pattern,
        "patterns": [pattern],
        "record_level": record_level(code),
        "nominal_angle_deg": angle,
        "materials": materials,
        "connections": connections,
        "flow_points": flows,
        "fluid": PATTERN_FLUIDS[pattern][0],
        "fluids": list(PATTERN_FLUIDS[pattern]),
        "source_id": "lechler-industry-221",
        "source_page": occurrence["page"],
        "source_pages": [occurrence["page"]],
        "source_row": source_row(words, row_y),
        "extraction_confidence": confidence,
        "review_required": True,
        "quality_flags": quality_flags,
        "notes": [
            "Mỗi record tương ứng một Type hoặc mã đặt hàng được in trong catalogue.",
            "Dải áp suất trong bảng chỉ là điều kiện tra thông số, không phải giới hạn áp suất thiết kế.",
        ],
    }
    if product["nominal_angle_deg"] is None:
        product.pop("nominal_angle_deg")
    return product


def merge_product(existing: dict[str, Any], incoming: dict[str, Any]) -> dict[str, Any]:
    def union_objects(key: str, id_key: str = "id") -> None:
        values = {item[id_key]: item for item in existing.get(key, [])}
        values.update({item[id_key]: item for item in incoming.get(key, [])})
        existing[key] = list(values.values())

    if len(incoming.get("flow_points", [])) > len(existing.get("flow_points", [])):
        for key in ("flow_points", "source_page", "source_row", "extraction_confidence"):
            existing[key] = incoming.get(key)
        if incoming.get("nominal_angle_deg") is not None:
            existing["nominal_angle_deg"] = incoming["nominal_angle_deg"]
    union_objects("materials")
    union_objects("connections")
    existing["patterns"] = sorted(set(existing.get("patterns", [])) | set(incoming.get("patterns", [])))
    existing["fluids"] = sorted(set(existing.get("fluids", [])) | set(incoming.get("fluids", [])))
    existing["source_pages"] = sorted(set(existing.get("source_pages", [])) | set(incoming.get("source_pages", [])))
    existing["quality_flags"] = list(dict.fromkeys(existing.get("quality_flags", []) + incoming.get("quality_flags", [])))
    if len(existing["patterns"]) > 1:
        existing["quality_flags"] = list(dict.fromkeys(existing["quality_flags"] + ["Mã này xuất hiện trong nhiều chương ứng dụng của catalogue."]))
    return existing


def write_json(path: Path, value: Any) -> None:
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main() -> int:
    args = parse_args()
    if args.dependency_dir:
        sys.path.insert(0, str(args.dependency_dir.resolve()))
    try:
        import pymupdf
    except ImportError as exc:
        raise SystemExit("PyMuPDF is required; install it or pass --dependency-dir.") from exc

    source_pdf = args.source_pdf.resolve()
    output_dir = args.output_dir.resolve()
    output_dir.mkdir(parents=True, exist_ok=True)
    document = pymupdf.open(source_pdf)
    if document.page_count != 308:
        raise SystemExit(f"Expected 308 PDF pages, found {document.page_count}.")

    page_cache = {}
    occurrences = []
    current_series = None
    current_pattern = None
    last_material_map: list[tuple[float, str]] = []
    last_connection_map: dict[str, str] = {}

    for page_number in range(1, document.page_count + 1):
        pattern = pattern_for_page(page_number)
        if not pattern:
            continue
        if pattern != current_pattern:
            current_series = None
            last_material_map = []
            last_connection_map = {}
            current_pattern = pattern

        page = document[page_number - 1]
        spans = spans_for_page(page)
        words = words_for_page(page)
        chars = chars_for_page(page)
        page_text = clean_text(page.get_text("text", sort=True))
        detected_series = series_from_spans(spans)
        if detected_series:
            current_series = detected_series

        page_occurrences = find_code_occurrences(spans, page_number, pattern, current_series)
        table_rows = [item for item in page_occurrences if item["blue_table_code"]]
        first_row_y = min((item["bbox"][1] for item in table_rows), default=800)
        page_material_map = material_columns(spans, first_row_y)
        if page_material_map:
            last_material_map = page_material_map
        page_connection_map = connection_map_from_page(spans, first_row_y)
        if page_connection_map:
            last_connection_map = page_connection_map
        page_pressure_map = pressure_columns(words, first_row_y, page_text)

        page_cache[page_number] = {
            "spans": spans,
            "words": words,
            "chars": chars,
            "pressures": page_pressure_map,
            "materials": list(last_material_map),
            "connections": dict(last_connection_map),
        }
        occurrences.extend(page_occurrences)

    by_code: dict[str, dict[str, Any]] = {}
    for occurrence in occurrences:
        cache = page_cache[occurrence["page"]]
        product = occurrence_to_product(
            occurrence,
            cache["spans"],
            cache["words"],
            cache["chars"],
            cache["pressures"],
            cache["materials"],
            cache["connections"],
        )
        if product["code"] in by_code:
            merge_product(by_code[product["code"]], product)
        else:
            by_code[product["code"]] = product

    products = sorted(by_code.values(), key=lambda item: (item["pattern"], item["series"], item["code"]))
    source = {
        "id": "lechler-industry-221",
        "title": "Lechler Precision Spray Nozzles and Accessories - General Industry, Edition 221",
        "short_title": "Lechler Industry 221",
        "local_file": "sources/nozzles/lechler-catalogue-industry-221.pdf",
        "retrieved_date": date.today().isoformat(),
        "sha256": sha256(source_pdf),
        "page_count": document.page_count,
    }
    counts = {
        "products": len(products),
        "by_pattern": dict(sorted(Counter(product["pattern"] for product in products).items())),
        "with_flow_points": sum(len(product["flow_points"]) >= 2 for product in products),
        "flow_points": sum(len(product["flow_points"]) for product in products),
        "with_materials": sum(bool(product["materials"]) for product in products),
        "with_connections": sum(bool(product["connections"]) for product in products),
        "templates": sum(product["record_level"] == "ordering_template" for product in products),
        "confidence": dict(sorted(Counter(product["extraction_confidence"] for product in products).items())),
    }
    import_data = {
        "schema_version": "nozzle-product-import/1.0.0",
        "retrieved_date": date.today().isoformat(),
        "scope": "Lechler Industry 221 product-level extraction; accessories with prefixes 013/014/017/067/090/092/095 excluded.",
        "brands": ["Lechler"],
        "sources": [source],
        "products": products,
        "counts": counts,
        "data_rules": [
            "Một record cho mỗi Type hoặc mã đặt hàng nozzle duy nhất.",
            "Chỉ lưu flow_points khi giá trị cùng hàng khớp tọa độ với cột áp suất có nhãn l/min.",
            "Không suy đoán giới hạn áp suất thiết kế từ dải áp suất tra bảng.",
            "Mã có placeholder x/xx/xxx được giữ là ordering_template.",
            "Tất cả record mới giữ review_required=true cho đến khi KIDUCO duyệt trang nguồn.",
        ],
    }
    write_json(output_dir / "lechler-products.json", import_data)
    with (output_dir / "lechler-products.jsonl").open("w", encoding="utf-8", newline="\n") as stream:
        for product in products:
            stream.write(json.dumps(product, ensure_ascii=False, separators=(",", ":")) + "\n")

    with (output_dir / "lechler-products.csv").open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.DictWriter(
            stream,
            fieldnames=[
                "code", "series", "pattern", "nominal_angle_deg", "materials", "connections",
                "flow_points", "source_page", "record_level", "extraction_confidence", "review_required",
            ],
        )
        writer.writeheader()
        for product in products:
            writer.writerow(
                {
                    "code": product["code"],
                    "series": product["series"],
                    "pattern": product["pattern"],
                    "nominal_angle_deg": product.get("nominal_angle_deg", ""),
                    "materials": " | ".join(item["label"] for item in product["materials"]),
                    "connections": " | ".join(item["label"] for item in product["connections"]),
                    "flow_points": json.dumps(product["flow_points"], ensure_ascii=False, separators=(",", ":")),
                    "source_page": product["source_page"],
                    "record_level": product["record_level"],
                    "extraction_confidence": product["extraction_confidence"],
                    "review_required": product["review_required"],
                }
            )

    existing = json.loads(args.existing_nozzle_data.read_text(encoding="utf-8"))
    existing_keys = {(product["brand"], product["code"]) for product in existing.get("products", [])}
    new_products = [product for product in products if (product["brand"], product["code"]) not in existing_keys]
    merged = dict(existing)
    merged["schema_version"] = "nozzle-data/2.0.0-import-preview"
    merged["sources"] = list(existing.get("sources", [])) + [source]
    merged["products"] = list(existing.get("products", [])) + new_products
    merged["counts"] = dict(Counter(product["brand"] for product in merged["products"]))
    merged["import_summary"] = {
        "existing_products_preserved": len(existing.get("products", [])),
        "lechler_catalogue_products": len(products),
        "exact_code_duplicates_skipped": len(products) - len(new_products),
        "new_products_added": len(new_products),
        "merged_total": len(merged["products"]),
    }
    write_json(output_dir / "nozzle-data-merged.json", merged)
    (output_dir / "nozzle-data-merged.js").write_text(
        "window.NOZZLE_DATA=" + json.dumps(merged, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8",
    )

    old_lechler = {
        product["code"]: product
        for product in existing.get("products", [])
        if product.get("brand") == "Lechler"
    }
    new_lechler = {product["code"]: product for product in products}
    overlap_codes = sorted(set(old_lechler) & set(new_lechler))
    flow_differences = []
    for code in overlap_codes:
        old_points = old_lechler[code].get("flow_points", [])
        new_points = new_lechler[code].get("flow_points", [])
        if old_points != new_points:
            flow_differences.append(code)
    nonmonotonic_rows = [
        product["code"]
        for product in products
        if any(
            product["flow_points"][index]["flow_l_min"]
            > product["flow_points"][index + 1]["flow_l_min"]
            for index in range(len(product["flow_points"]) - 1)
        )
    ]
    validation = {
        "unique_product_codes": len({product["code"] for product in products}) == len(products),
        "unique_product_ids": len({product["id"] for product in products}) == len(products),
        "positive_ordered_pressures": all(
            all(
                point["pressure_bar"] > 0
                and (index == 0 or point["pressure_bar"] > product["flow_points"][index - 1]["pressure_bar"])
                for index, point in enumerate(product["flow_points"])
            )
            for product in products
        ),
        "excluded_accessory_prefixes_absent": all(code_prefix(product["code"]) not in EXCLUDED_PREFIXES for product in products),
        "existing_lechler_overlap": len(overlap_codes),
        "overlap_flow_exact_matches": len(overlap_codes) - len(flow_differences),
        "overlap_flow_differences": flow_differences,
        "nonmonotonic_source_rows_preserved": nonmonotonic_rows,
    }
    write_json(
        output_dir / "import-report.json",
        {
            "source": source,
            "counts": counts,
            "merge": merged["import_summary"],
            "validation": validation,
            "excluded_prefixes": sorted(EXCLUDED_PREFIXES),
            "product_page_ranges": [
                {"start_page": start, "end_page": end, "pattern": pattern}
                for start, end, pattern in PRODUCT_RANGES
            ],
        },
    )
    print(json.dumps({"counts": counts, "merge": merged["import_summary"]}, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
