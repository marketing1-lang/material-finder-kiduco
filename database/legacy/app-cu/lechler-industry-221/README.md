# Lechler Industry 221 - dữ liệu nguồn và sản phẩm

This folder is a machine-readable conversion of the 308-page Lechler catalogue
"Precision Spray Nozzles and Accessories for Industrial Spray Solutions",
Edition 221.

## Dữ liệu sản phẩm để nạp

Ưu tiên thư mục `products/`. Tệp `products/nozzle-data-merged.json` đã chia
catalogue thành từng sản phẩm nozzle và giữ lại toàn bộ dữ liệu hiện có. Hướng
dẫn nhập chi tiết nằm trong `products/README.md`.

Các tệp `pages.jsonl`, `catalogue.json` và `sections/*.md` bên dưới chỉ là dữ
liệu nguồn theo trang để truy vết hoặc chạy lại bộ tách, không phải tệp sản phẩm
dùng trực tiếp cho giao diện.

## Dữ liệu nguồn theo trang

- Load `manifest.json` first for document metadata, section boundaries, checksum,
  counts, and the data contract.
- Stream `pages.jsonl` for retrieval or indexing. Each line is one complete JSON
  object for one physical PDF page.
- Use `catalogue.json` when the importer requires one consolidated JSON document.
- Use `sections/*.md` when the consuming agent works better with Markdown.
- Validate JSONL page objects against `schema.json`.

## Important data rules

1. `pdf_page_number` is the one-based physical page in the PDF. It is the stable
   source locator for this data pack.
2. `text` is the readable page text. Product tables can be visually complex, so
   use `positioned_text_blocks` and each block's `[x0, y0, x1, y1]` `bbox` to
   reconstruct rows and columns.
3. `detected_series_candidates` and
   `detected_ordering_number_candidates` are search aids only. They are not
   verified product records and must not be inserted directly into the website's
   `nozzle-data.json`.
4. Keep missing or ambiguous fields as `null` or `unverified`. Do not infer
   pressure, flow, spray angle, material, thread standard, or ordering suffix.
5. Before promoting a row to the production nozzle schema, verify the table
   headings, units, footnotes, material codes, and source page.

## Suggested Antigravity import prompt

```text
Read data/lechler-industry-221/manifest.json, then ingest
data/lechler-industry-221/pages.jsonl one JSON object per line. Use
pdf_page_number and section_id as source metadata. For dense product tables,
reconstruct columns using positioned_text_blocks.bbox. Treat detected code and
series values as candidates only. Do not invent missing specifications. Convert
only verified rows into the existing nozzle-data.json schema and preserve a
source-page reference for every imported record.
```

## Rebuild

The repeatable extractor is `tools/extract-lechler-catalogue.py`. The source PDF
is stored at `sources/nozzles/lechler-catalogue-industry-221.pdf`; its SHA-256 is
recorded in `manifest.json`.

Install `pymupdf==1.26.5`, then run the extractor with the source PDF and this
directory as its two positional arguments. If PyMuPDF is installed in a local
target folder, pass that folder with `--dependency-dir`.
