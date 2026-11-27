"""Chuyển ảnh hãng đã lưu (database/sources/klinger|yamei/...) sang webp trong app/assets/ cho van và bơm.

    python tools/convert-valve-pump-images.py

Đọc database/_incoming/valve-pump-image-jobs.json (do tools/build-valve-pump-catalog.js sinh). Không tải gì từ mạng.
"""
import json
import pathlib
import sys

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
MAX = 600


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    jobs = json.loads((ROOT / 'database' / '_incoming' / 'valve-pump-image-jobs.json').read_text(encoding='utf-8'))
    done = 0
    for job in jobs:
        src = ROOT / job['source']
        if not src.exists():
            print('thiếu', job['source'])
            continue
        image = Image.open(src)
        if image.mode in ('RGBA', 'LA', 'P'):
            image = image.convert('RGBA')
            bg = Image.new('RGB', image.size, 'white')
            bg.paste(image, mask=image.split()[-1])
            image = bg
        else:
            image = image.convert('RGB')
        image.thumbnail((MAX, MAX), Image.LANCZOS)
        out = ROOT / 'app' / job['file']
        out.parent.mkdir(parents=True, exist_ok=True)
        image.save(out, 'WEBP', quality=82, method=6)
        done += 1
    print(f'{done} ảnh')


if __name__ == '__main__':
    main()
