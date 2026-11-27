"""Lấy ảnh sản phẩm van từ PDF đã lưu (database/sources/) vào app/assets/industrial-valve/ — không tải gì từ mạng.

    python tools/extract-valve-images.py

- SANKING datasheet: vùng ảnh phía trên bên phải mỗi trang (hợp các ảnh nhúng có y0 < 330 pt, x0 > 240 pt; bỏ logo).
  Ảnh nửa dưới trang là bản vẽ kích thước, không lấy.
- KLINGER Product Overview 2024: ảnh lớn nhất của mỗi dòng (đã lưu bởi tools/import-klinger-valve-overview.py, kể cả JPEG2000).
- Garlock / Reineke (PDF scan): vùng cắt khai báo tay trong database/_incoming/industrial-valve/valve-image-crops.json (trang + bbox pt),
  đã xem ảnh trang trước khi khai báo.
Ghi database/_incoming/industrial-valve/valve-images.json: {product_id: {file, document, page}}.
"""
import io
import json
import pathlib
import sys

import pymupdf
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
INC = ROOT / 'database' / '_incoming' / 'industrial-valve'
OUT = ROOT / 'app' / 'assets' / 'industrial-valve'
MAX = 600


def save(img, name):
    img = img.convert('RGB')
    img.thumbnail((MAX, MAX), Image.LANCZOS)
    OUT.mkdir(parents=True, exist_ok=True)
    img.save(OUT / name, 'WEBP', quality=82, method=6)
    return f'assets/industrial-valve/{name}'


def render(doc, page_no, rect, zoom=3):
    pix = doc[page_no - 1].get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), clip=rect, alpha=False)
    return Image.open(io.BytesIO(pix.tobytes('png')))


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    result = {}
    # SANKING
    research = json.loads((INC / 'sanking-plastic-valves-research.json').read_text(encoding='utf-8'))
    doc_path = 'database/sources/sanking/industrial-valve/sanking-true-union-ball-valve-datasheet.pdf'
    doc = pymupdf.open(ROOT / doc_path)
    for p in research['products']:
        page_no = p['sources'][0]['page']
        page = doc[page_no - 1]
        rects = [r for im in page.get_images(full=True) for r in page.get_image_rects(im[0]) if r.y0 < 330 and r.x0 > 240 and r.width > 40]
        if not rects:
            print('không có ảnh', p['id'])
            continue
        box = rects[0]
        for r in rects[1:]:
            box |= r
        result[p['id']] = {'file': save(render(doc, page_no, box + (-4, -4, 4, 4)), f"{p['id']}.webp"), 'document': doc_path, 'page': page_no}
    # KLINGER overview
    ov = json.loads((INC / 'klinger-overview-2024.json').read_text(encoding='utf-8'))
    # Ảnh nhúng lớn nhất thường là lớp mặt nạ trong suốt (hiện thành bóng đen) → chụp lại vùng ảnh trên trang (ghép đủ lớp)
    ovdoc = pymupdf.open(ROOT / ov['source']['document'])
    # bản sao trong bộ nhớ đã gỡ chữ và đường kẻ bảng (redaction), chỉ giữ ảnh → vùng chụp không dính chữ / bảng của trang
    for page in ovdoc:
        for b in page.get_text('blocks'):
            page.add_redact_annot(pymupdf.Rect(b[:4]))
        page.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE, graphics=pymupdf.PDF_REDACT_LINE_ART_REMOVE_IF_TOUCHED)
    for s in ov['series']:
        pid = 'klinger-' + s['series'].lower().replace(' series', '').replace(' / ', '-').replace(' ', '-').replace('/', '-')
        best = None
        for page_no in s['pdfPages']:
            page = ovdoc[page_no - 1]
            for im in page.get_images(full=True):
                for r in page.get_image_rects(im[0]):
                    r = r & page.rect  # phần nằm trong trang
                    if r.is_empty or r.width < 80 or r.height < 60:
                        continue
                    if not best or r.width * r.height > best[1].width * best[1].height:
                        best = (page_no, r)
        if not best:
            print('không có ảnh', pid)
            continue
        page_no, rect = best
        result[pid] = {'file': save(render(ovdoc, page_no, rect & ovdoc[page_no - 1].rect), f'{pid}.webp'), 'document': ov['source']['document'], 'page': page_no}
    # Garlock / Reineke: vùng cắt khai báo tay
    crops_file = INC / 'valve-image-crops.json'
    if crops_file.exists():
        for pid, c in json.loads(crops_file.read_text(encoding='utf-8')).get('crops', {}).items():
            d = pymupdf.open(ROOT / c['document'])
            img = render(d, c['page'], pymupdf.Rect(*c['bbox']), zoom=2)
            if c.get('trim'):  # bản vẽ scan: xén theo đường bao phần có nét (bỏ lề trắng)
                gray = img.convert('L').point(lambda v: 255 if v < 200 else 0)
                box = gray.getbbox()
                if box:
                    pad = 10
                    img = img.crop((max(0, box[0] - pad), max(0, box[1] - pad), min(img.width, box[2] + pad), min(img.height, box[3] + pad)))
            result[pid] = {'file': save(img, f'{pid}.webp'), 'document': c['document'], 'page': c['page'], 'kind': c.get('kind', 'catalogue-photo')}
    (INC / 'valve-images.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(len(result), 'ảnh van')


if __name__ == '__main__':
    main()
