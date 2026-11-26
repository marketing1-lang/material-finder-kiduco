"""Cắt ảnh khớp nối xoay từ catalogue PDF đã lưu (database/sources/) theo vùng đã ghi trong ledger nghiên cứu.

    python tools/crop-rotary-joint-images.py

Đọc database/_incoming/rotary-joint/image-crops.json (do tools/build-rotary-joint-catalog.js sinh),
ghi app/assets/rotary-joint/<id>.webp (rộng tối đa 800 px). Không tải gì từ mạng.
"""
import io
import json
import pathlib
import sys

import pymupdf
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
JOBS = ROOT / 'database' / '_incoming' / 'rotary-joint' / 'image-crops.json'
OUT = ROOT / 'app'
MAX_WIDTH = 800


def segments(profile, min_gap):
    """Các đoạn liên tục có mực, ngăn cách bởi khoảng trắng dài ít nhất min_gap."""
    out, start, gap = [], None, 0
    for i, ink in enumerate(profile):
        if ink:
            if start is None:
                start = i
            gap = 0
        elif start is not None:
            gap += 1
            if gap >= min_gap:
                out.append((start, i - gap + 1))
                start, gap = None, 0
    if start is not None:
        out.append((start, len(profile) - gap))
    return out


def keep_photo(image):
    """Giữ khối hình cao nhất (ảnh sản phẩm), bỏ các dòng chữ / bảng bên dưới hoặc bên trên.
    Trả về None nếu khối cao nhất quá thấp so với vùng cắt (vùng chủ yếu là chữ)."""
    gray = image.convert('L')
    w, h = gray.size
    px = gray.load()
    step = max(1, w // 300)
    rows = [sum(1 for x in range(0, w, step) if px[x, y] < 235) > (w / step) * 0.01 for y in range(h)]
    segs = segments(rows, max(4, h // 60))
    if not segs:
        return None
    top, bottom = max(segs, key=lambda s: s[1] - s[0])
    if (bottom - top) < h * 0.35 or (bottom - top) < 80:
        return None
    band = gray.crop((0, top, w, bottom))
    bp = band.load()
    cols = [sum(1 for y in range(0, bottom - top, step) if bp[x, y] < 235) > 0 for x in range(w)]
    csegs = segments(cols, max(6, w // 40))
    left, right = (min(s[0] for s in csegs), max(s[1] for s in csegs)) if csegs else (0, w)
    pad = 8
    return image.crop((max(0, left - pad), max(0, top - pad), min(w, right + pad), min(h, bottom + pad)))


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    jobs = json.loads(JOBS.read_text(encoding='utf-8'))
    docs = {}
    done = 0
    rejected = []
    for job in jobs:
        pdf = ROOT / job['document']
        if job['document'] not in docs:
            docs[job['document']] = pymupdf.open(pdf)
        page = docs[job['document']][job['page'] - 1]
        x0, y0, x1, y1 = job['bbox']
        clip = pymupdf.Rect(x0, y0, x1, y1) & page.rect
        zoom = min(4, max(2, MAX_WIDTH / max(clip.width, 1)))
        pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), clip=clip, alpha=False)
        image = Image.open(io.BytesIO(pix.tobytes('png'))).convert('RGB')
        if job.get('kind') != 'catalogue-drawing':
            trimmed = keep_photo(image)
            if trimmed is None:
                rejected.append({'file': job['file'], 'reason': 'vùng cắt chủ yếu là chữ, không có ảnh sản phẩm đủ lớn'})
                continue
            image = trimmed
        if image.width > MAX_WIDTH:
            image = image.resize((MAX_WIDTH, round(image.height * MAX_WIDTH / image.width)), Image.LANCZOS)
        target = OUT / job['file']
        target.parent.mkdir(parents=True, exist_ok=True)
        image.save(target, 'WEBP', quality=82, method=6)
        done += 1
    (JOBS.parent / 'image-crops-result.json').write_text(json.dumps({'done': done, 'rejected': rejected}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'{done} ảnh -> {OUT / "assets" / "rotary-joint"}; bỏ {len(rejected)} vùng chỉ có chữ')


if __name__ == '__main__':
    sys.exit(main())
