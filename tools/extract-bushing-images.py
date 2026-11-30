"""Ảnh Bạc lót tự bôi trơn cho app: chọn 1 ảnh mỗi họ từ ảnh Codex đã lưu (database/sources/*/bushing/, không tải gì mới)
→ app/assets/bushing/<id>.webp + database/_incoming/bushing/bushing-images.json ({id: {file, pageUrl|document+page, kind, title}}).

    python tools/extract-bushing-images.py

Ưu tiên: ảnh sản phẩm (product-photo / product-illustration / manufacturer-image / manufacturer-group-photo), không có thì bản vẽ.
"""
import json
import pathlib
import sys

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
INC = ROOT / 'database' / '_incoming' / 'bushing'
OUT = ROOT / 'app' / 'assets' / 'bushing'
FILES = ['kiduco-bushing-research.json', 'oiles-500sp-research.json', 'skf-bushings-research.json', 'ggb-bushing-research.json', 'schaeffler-bushing-research.json', 'igus-iglidur-research.json']
PHOTO = ['product-photo', 'product-illustration', 'manufacturer-image', 'manufacturer-group-photo']
MAX = 600


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    OUT.mkdir(parents=True, exist_ok=True)
    result = {}
    for f in FILES:
        for p in json.loads((INC / f).read_text(encoding='utf-8'))['products']:
            imgs = [im for im in p.get('images') or [] if (im.get('file') or im.get('localPath'))]
            imgs.sort(key=lambda im: (0 if im.get('kind') in PHOTO else 1 if im.get('kind') == 'technical-drawing' else 2))
            if not imgs:
                continue
            im = imgs[0]
            src = ROOT / (im.get('file') or im['localPath'])
            img = Image.open(src)
            if img.mode in ('RGBA', 'LA', 'P'):
                img = img.convert('RGBA')
                bg = Image.new('RGB', img.size, 'white')
                bg.paste(img, mask=img.split()[-1])
                img = bg
            img = img.convert('RGB')
            img.thumbnail((MAX, MAX), Image.LANCZOS)
            name = f"{p['id']}.webp"
            img.save(OUT / name, 'WEBP', quality=82, method=6)
            source = im.get('source') or {}
            page_url = im.get('pageUrl') or source.get('url') or im.get('url')
            entry = {'file': f'assets/bushing/{name}', 'kind': im.get('kind') or 'image'}
            if page_url and page_url.startswith('https://'):
                entry['pageUrl'] = page_url
            elif source.get('document'):
                entry.update({'document': source['document'], 'page': source.get('page') or 1})
            result[p['id']] = entry
    (INC / 'bushing-images.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(len(result), 'ảnh;', sum(1 for v in result.values() if v['kind'] in PHOTO), 'ảnh sản phẩm,', sum(1 for v in result.values() if v['kind'] == 'technical-drawing'), 'bản vẽ')


if __name__ == '__main__':
    main()
