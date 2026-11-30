"""Cắt ảnh sản phẩm Động cơ & hộp số từ PDF đã lưu (database/sources/*/gear-motor/) → app/assets/gear-motor/*.webp
và database/_incoming/gear-motor/gear-motor-images.json ({product_id: {file, document, page}}). Không tải gì từ mạng.

    python tools/extract-gear-motor-images.py

Vùng cắt khai báo tay trong database/_incoming/gear-motor/gear-motor-image-crops.json (đã xem ảnh trang trước khi khai báo).
Mục có "shared": "hyundai" là ảnh dòng Crown Triton, gán cho mọi bản ghi hãng Hyundai (ghi rõ là ảnh dòng).
"""
import io
import json
import pathlib
import sys

import pymupdf
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
INC = ROOT / 'database' / '_incoming' / 'gear-motor'
OUT = ROOT / 'app' / 'assets' / 'gear-motor'
MAX = 600


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    crops = json.loads((INC / 'gear-motor-image-crops.json').read_text(encoding='utf-8'))['crops']
    products = json.loads((ROOT / 'database' / 'catalogs' / 'industrial' / 'gear-motor' / 'products.json').read_text(encoding='utf-8'))
    OUT.mkdir(parents=True, exist_ok=True)
    result = {}
    for key, c in crops.items():
        d = pymupdf.open(ROOT / c['document'])
        page = d[c['page'] - 1]
        pix = page.get_pixmap(matrix=pymupdf.Matrix(3, 3), clip=pymupdf.Rect(*c['bbox']) & page.rect, alpha=False)
        img = Image.open(io.BytesIO(pix.tobytes('png'))).convert('RGB')
        img.thumbnail((MAX, MAX), Image.LANCZOS)
        name = f'{key}.webp'
        img.save(OUT / name, 'WEBP', quality=82, method=6)
        entry = {'file': f'assets/gear-motor/{name}', 'document': c['document'], 'page': c['page']}
        targets = [p['id'] for p in products if p['brandId'] == c['shared']] if c.get('shared') else [key]
        for t in targets:
            result[t] = {**entry, **({'kind': 'series-photo'} if c.get('shared') else {})}
    (INC / 'gear-motor-images.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(len(crops), 'ảnh,', len(result), 'bản ghi có ảnh')


if __name__ == '__main__':
    main()
