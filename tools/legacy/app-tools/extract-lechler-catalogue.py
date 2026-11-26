#!/usr/bin/env python3
"""Convert the Lechler Industry 221 PDF into an AI-ingestion data pack.

The extractor intentionally preserves page text and positioned text blocks.
It does not guess table columns or promote detected product codes to verified
catalogue records. This makes the result safe to use as staging data for a
later, schema-specific product import.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
import unicodedata
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


SECTIONS = (
    {"id": "front_matter", "title": "Front matter", "start_page": 1, "end_page": 3},
    {"id": "introduction", "title": "Introduction", "start_page": 4, "end_page": 23},
    {
        "id": "pneumatic_atomizing_nozzles",
        "title": "Pneumatic atomizing nozzles",
        "start_page": 24,
        "end_page": 59,
    },
    {"id": "hollow_cone_nozzles", "title": "Hollow cone nozzles", "start_page": 60, "end_page": 77},
    {"id": "full_cone_nozzles", "title": "Full cone nozzles", "start_page": 78, "end_page": 101},
    {"id": "flat_fan_nozzles", "title": "Flat fan nozzles", "start_page": 102, "end_page": 151},
    {"id": "solid_stream_nozzles", "title": "Solid stream nozzles", "start_page": 152, "end_page": 159},
    {
        "id": "compressed_air_nozzles",
        "title": "Compressed air nozzles",
        "start_page": 160,
        "end_page": 195,
    },
    {
        "id": "tank_cleaning_nozzles",
        "title": "Tank cleaning nozzles",
        "start_page": 196,
        "end_page": 253,
    },
    {
        "id": "nozzle_valve_combinations",
        "title": "Nozzle-valve combinations",
        "start_page": 254,
        "end_page": 263,
    },
    {"id": "accessories", "title": "Accessories", "start_page": 264, "end_page": 291},
    {"id": "planning_aids", "title": "Planning aids", "start_page": 292, "end_page": 308},
)


LIGATURES = str.maketrans(
    {
        "\ufb00": "ff",
        "\ufb01": "fi",
        "\ufb02": "fl",
        "\ufb03": "ffi",
        "\ufb04": "ffl",
        "\ufb05": "st",
        "\ufb06": "st",
    }
)

SERIES_RE = re.compile(r"\bSeries\s+([0-9A-Za-z][0-9A-Za-z./-]{0,24})", re.IGNORECASE)
ORDERING_RE = re.compile(
    r"(?<![0-9A-Za-z])(?:[0-9A-Z]{1,4}\.){1,4}[0-9A-Zx]{1,6}(?:\.[0-9A-Zx]{1,6})?(?![0-9A-Za-z])",
    re.IGNORECASE,
)

PAGE_SCHEMA = {
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    "$id": "https://kiduco.com.vn/schemas/lechler-catalogue-page.schema.json",
    "title": "Lechler catalogue physical PDF page",
    "type": "object",
    "required": [
        "document_id",
        "pdf_page_number",
        "section_id",
        "section_title",
        "text",
        "positioned_text_blocks",
        "quality_flags",
    ],
    "properties": {
        "document_id": {"const": "lechler-industry-221"},
        "pdf_page_number": {"type": "integer", "minimum": 1, "maximum": 308},
        "section_id": {"type": "string"},
        "section_title": {"type": "string"},
        "page_width_pt": {"type": "number", "exclusiveMinimum": 0},
        "page_height_pt": {"type": "number", "exclusiveMinimum": 0},
        "rotation_deg": {"type": "integer"},
        "text": {"type": "string"},
        "headings": {"type": "array", "items": {"type": "object"}},
        "positioned_text_blocks": {
            "type": "array",
            "items": {
                "type": "object",
                "required": ["bbox", "text"],
                "properties": {
                    "bbox": {
                        "type": "array",
                        "prefixItems": [{"type": "number"}, {"type": "number"}, {"type": "number"}, {"type": "number"}],
                        "minItems": 4,
                        "maxItems": 4,
                    },
                    "text": {"type": "string"},
                },
            },
        },
        "images": {"type": "array", "items": {"type": "object"}},
        "external_links": {"type": "array", "items": {"type": "string"}},
        "detected_series_candidates": {"type": "array", "items": {"type": "string"}},
        "detected_ordering_number_candidates": {"type": "array", "items": {"type": "string"}},
        "quality_flags": {"type": "array", "items": {"type": "string"}},
    },
}


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("source_pdf", type=Path)
    parser.add_argument("output_dir", type=Path)
    parser.add_argument(
        "--dependency-dir",
        type=Path,
        help="Optional directory containing the PyMuPDF package.",
    )
    parser.add_argument(
        "--source-reference",
        default="../../sources/nozzles/lechler-catalogue-industry-221.pdf",
        help="Portable source reference written into the manifest.",
    )
    return parser.parse_args()


def clean_text(value: str) -> str:
    value = unicodedata.normalize("NFC", value.translate(LIGATURES))
    value = value.replace("\u00ad", "")
    value = "".join(ch for ch in value if ch in "\n\t" or ord(ch) >= 32)
    lines = [line.rstrip() for line in value.splitlines()]
    value = "\n".join(lines).strip()
    return re.sub(r"\n{4,}", "\n\n\n", value)


def hash_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def section_for_page(page_number: int) -> dict[str, Any]:
    for section in SECTIONS:
        if section["start_page"] <= page_number <= section["end_page"]:
            return section
    raise ValueError(f"No section configured for PDF page {page_number}")


def compact_bbox(values: Any) -> list[float]:
    return [round(float(value), 2) for value in values]


def unique_sorted(values: list[str]) -> list[str]:
    return sorted({value.strip(".,;:()[]") for value in values if value.strip(".,;:()[]")})


def extract_headings(page: Any) -> list[dict[str, Any]]:
    headings: list[dict[str, Any]] = []
    seen: set[tuple[str, float]] = set()
    page_dict = page.get_text("dict", sort=True)
    for block in page_dict.get("blocks", []):
        if block.get("type") != 0:
            continue
        for line in block.get("lines", []):
            for span in line.get("spans", []):
                text = clean_text(span.get("text", ""))
                size = round(float(span.get("size", 0)), 1)
                if not text or size < 12 or len(text) > 160:
                    continue
                key = (text, size)
                if key in seen:
                    continue
                seen.add(key)
                headings.append(
                    {
                        "text": text,
                        "font_size": size,
                        "bbox": compact_bbox(span.get("bbox", (0, 0, 0, 0))),
                    }
                )
    headings.sort(key=lambda item: (-item["font_size"], item["bbox"][1], item["bbox"][0]))
    return headings[:12]


def extract_page(page: Any, page_number: int) -> dict[str, Any]:
    section = section_for_page(page_number)
    raw_text = clean_text(page.get_text("text", sort=True))

    blocks = []
    for block in page.get_text("blocks", sort=True):
        block_type = int(block[6])
        if block_type != 0:
            continue
        text = clean_text(block[4])
        if not text:
            continue
        blocks.append({"bbox": compact_bbox(block[:4]), "text": text})

    images = []
    for image in page.get_image_info(xrefs=True):
        images.append(
            {
                "bbox": compact_bbox(image.get("bbox", (0, 0, 0, 0))),
                "width_px": int(image.get("width", 0)),
                "height_px": int(image.get("height", 0)),
                "xref": int(image.get("xref", 0)),
            }
        )

    links = unique_sorted(
        [link.get("uri", "") for link in page.get_links() if link.get("uri")]
    )
    quality_flags = []
    if not raw_text:
        quality_flags.append("no_extractable_text")
    elif len(raw_text) < 80 and images:
        quality_flags.append("image_dominant_or_separator_page")
    if "\ufffd" in raw_text:
        quality_flags.append("contains_replacement_character")
    if len(blocks) >= 40:
        quality_flags.append("dense_layout_use_positioned_blocks")

    return {
        "document_id": "lechler-industry-221",
        "pdf_page_number": page_number,
        "section_id": section["id"],
        "section_title": section["title"],
        "page_width_pt": round(float(page.rect.width), 2),
        "page_height_pt": round(float(page.rect.height), 2),
        "rotation_deg": int(page.rotation),
        "text": raw_text,
        "headings": extract_headings(page),
        "positioned_text_blocks": blocks,
        "images": images,
        "external_links": links,
        "detected_series_candidates": unique_sorted(SERIES_RE.findall(raw_text)),
        "detected_ordering_number_candidates": unique_sorted(ORDERING_RE.findall(raw_text)),
        "quality_flags": quality_flags,
    }


def write_json(path: Path, value: Any) -> None:
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def write_markdown_sections(output_dir: Path, pages: list[dict[str, Any]], source_name: str) -> None:
    sections_dir = output_dir / "sections"
    sections_dir.mkdir(parents=True, exist_ok=True)
    section_order = {section["id"]: index for index, section in enumerate(SECTIONS)}
    grouped: dict[str, list[dict[str, Any]]] = {section["id"]: [] for section in SECTIONS}
    for page in pages:
        grouped[page["section_id"]].append(page)

    for section in SECTIONS:
        index = section_order[section["id"]]
        path = sections_dir / f"{index:02d}-{section['id'].replace('_', '-')}.md"
        lines = [
            f"# {section['title']}",
            "",
            f"Source: `{source_name}`",
            f"PDF pages: {section['start_page']}-{section['end_page']}",
            "",
        ]
        for page in grouped[section["id"]]:
            lines.extend([f"## PDF page {page['pdf_page_number']}", "", page["text"] or "[No extractable text]", ""])
        path.write_text("\n".join(lines).rstrip() + "\n", encoding="utf-8")


def main() -> int:
    args = parse_args()
    source_pdf = args.source_pdf.resolve()
    output_dir = args.output_dir.resolve()
    if args.dependency_dir:
        sys.path.insert(0, str(args.dependency_dir.resolve()))

    try:
        import pymupdf
    except ImportError as exc:
        raise SystemExit("PyMuPDF is required. Pass --dependency-dir or install pymupdf.") from exc

    output_dir.mkdir(parents=True, exist_ok=True)
    document = pymupdf.open(source_pdf)
    if document.page_count != 308:
        raise SystemExit(f"Expected 308 pages, found {document.page_count}; section map must be reviewed.")

    pages = [extract_page(document[index], index + 1) for index in range(document.page_count)]
    sha256 = hash_file(source_pdf)
    generated_at = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    metadata = document.metadata or {}

    all_series = unique_sorted(
        [candidate for page in pages for candidate in page["detected_series_candidates"]]
    )
    all_ordering = unique_sorted(
        [candidate for page in pages for candidate in page["detected_ordering_number_candidates"]]
    )
    quality_counts = Counter(flag for page in pages for flag in page["quality_flags"])
    manifest = {
        "schema_version": "1.0.0",
        "document_id": "lechler-industry-221",
        "title": "Precision Spray Nozzles and Accessories for Industrial Spray Solutions",
        "edition": "221",
        "brand": "Lechler",
        "language": "en",
        "generated_at": generated_at,
        "source": {
            "original_filename": source_pdf.name,
            "portable_reference": args.source_reference,
            "sha256": sha256,
            "size_bytes": source_pdf.stat().st_size,
            "pdf_metadata": {
                "title": metadata.get("title", ""),
                "creator": metadata.get("creator", ""),
                "producer": metadata.get("producer", ""),
                "creation_date": metadata.get("creationDate", ""),
                "modification_date": metadata.get("modDate", ""),
            },
        },
        "page_count": document.page_count,
        "sections": list(SECTIONS),
        "files": {
            "readme": "README.md",
            "catalogue_json": "catalogue.json",
            "pages_jsonl": "pages.jsonl",
            "schema": "schema.json",
            "markdown_sections": "sections/*.md",
        },
        "counts": {
            "pages_with_text": sum(bool(page["text"]) for page in pages),
            "text_characters": sum(len(page["text"]) for page in pages),
            "positioned_text_blocks": sum(len(page["positioned_text_blocks"]) for page in pages),
            "images": sum(len(page["images"]) for page in pages),
            "distinct_series_candidates": len(all_series),
            "distinct_ordering_number_candidates": len(all_ordering),
            "quality_flags": dict(sorted(quality_counts.items())),
        },
        "detected_series_candidates": all_series,
        "data_contract": {
            "page_numbering": "pdf_page_number is the one-based physical PDF page index.",
            "tables": "Use positioned_text_blocks and bbox coordinates to reconstruct table columns.",
            "candidates": "Detected series and ordering numbers are search aids, not verified product records.",
            "unknown_values": "Missing or ambiguous values must remain null or unverified; do not infer them.",
        },
    }

    write_json(output_dir / "manifest.json", manifest)
    write_json(output_dir / "schema.json", PAGE_SCHEMA)
    write_json(output_dir / "catalogue.json", {"manifest": manifest, "pages": pages})
    with (output_dir / "pages.jsonl").open("w", encoding="utf-8", newline="\n") as stream:
        for page in pages:
            stream.write(json.dumps(page, ensure_ascii=False, separators=(",", ":")) + "\n")
    write_markdown_sections(output_dir, pages, source_pdf.name)

    print(json.dumps(manifest["counts"], ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
