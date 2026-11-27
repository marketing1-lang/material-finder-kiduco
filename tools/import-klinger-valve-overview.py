"""Bóc khối tóm tắt từng dòng van trong KLINGER Product Overview Industrial Valves (11/2024, KLINGER Denmark / KLINGER Die Erste).

    python tools/import-klinger-valve-overview.py

Vào: database/sources/klinger/industrial-valve/klinger-valves-product-overview-2024.pdf (Codex đã tải).
Ra:  database/_incoming/industrial-valve/klinger-overview-2024.json — mỗi dòng: trang PDF, tên series, danh sách mã + mô tả (trang đầu),
     khối tóm tắt nguyên văn (Type, Nominal sizes, Pressure range, Temperature, Material of body, End connections, Accessories…),
     chứng nhận, thiết kế đặc biệt, ưu điểm; ảnh lớn nhất của trang đầu lưu ở database/sources/klinger/industrial-valve/overview/.
Bảng theo mã ở trang đầu bị đảo cột khi trích chữ nên KHÔNG bóc; bản ghi ghi trang PDF để tra. Không suy diễn.
"""
import json
import pathlib
import re
import sys

import pymupdf

ROOT = pathlib.Path(__file__).resolve().parent.parent
PDF = ROOT / 'database' / 'sources' / 'klinger' / 'industrial-valve' / 'klinger-valves-product-overview-2024.pdf'
OUT = ROOT / 'database' / '_incoming' / 'industrial-valve' / 'klinger-overview-2024.json'
IMG_DIR = PDF.parent / 'overview'
URL = 'https://www.klinger.dk/media/2jufni15/2024-klinger-product-overview-brochure_dk.pdf'
LABELS = ['Type:', 'Nominal sizes:', 'Pressure range:', 'Temperature:', 'Material of body:', 'Material of disc:', 'Material of seat:', 'End connections:', 'Accessories:', 'Operation:', 'Seat:', 'Media:', 'Application:']
LISTS = ['CERTIFICATES AND APPROVALS', 'SPECIAL DESIGNS', 'PRODUCT ADVANTAGES', 'STANDARDS']
KEY = {'Type:': 'type', 'Nominal sizes:': 'nominal_sizes', 'Pressure range:': 'pressure_range', 'Temperature:': 'temperature', 'Material of body:': 'body_material',
       'Material of disc:': 'disc_material', 'Material of seat:': 'seat_material', 'End connections:': 'end_connections', 'Accessories:': 'accessories', 'Operation:': 'operation',
       'Seat:': 'seat', 'Media:': 'media', 'Application:': 'application'}
# Dòng của bảng mã / bảng chiều dài lắp lẫn vào sau khối tóm tắt khi trích chữ → dừng mục đang đọc
STOP = re.compile(r'^(Flanged$|Threaded$|Manufacturer Standard|EN 558|ASME|JIS B|F-F LENGTH|END CONNECTION|SIZE$|BODY MATERIAL|RATING|TEMPERATURE|[-–]$|\d{2}$|-?\d+ ?°C to .*with |[A-Z]{2,4}-lined:)')


def lines(page):
    return [l.strip() for l in page.get_text().split('\n') if l.strip()]


def summary(ls):
    out, lists, cur, cur_list = {}, {}, None, None
    for l in ls:
        if l in LABELS:
            cur, cur_list = KEY[l], None
            out[cur] = []
            continue
        if l in LISTS:
            cur_list, cur = l, None
            lists[l] = []
            continue
        if cur_list and l.startswith('»'):
            lists[cur_list].append(l.lstrip('» ').strip())
            continue
        if cur:
            if out[cur] and (STOP.match(l) and cur != 'temperature' or l in LABELS):
                cur = None
                continue
            if cur == 'temperature' and out[cur] and not re.search(r'°C|°F|seat', l):
                cur = None
                continue
            out[cur].append(l)
        elif cur_list and not l.startswith('»'):
            cur_list = None
    out = {k: v for k, v in out.items() if v}
    # KHD-MS: ô "Material of body" in bảng vật liệu bề mặt đế / bi, không phải vật liệu thân
    if out.get('body_material') and re.search(r'Seat Surface', out['body_material'][0], re.I):
        out['seat_ball_surface'] = out.pop('body_material')
    return out, lists


def models(ls):
    """Cặp mã + mô tả trên trang đầu: 'KHD-2E' rồi 'Ball Valve - 2pc Flanged'."""
    out = []
    for i, l in enumerate(ls[:-1]):
        if re.fullmatch(r'K[A-Z]{1,3}-[A-Z0-9]{1,6}(?:-[A-Z0-9]+)?', l) and not re.fullmatch(r'K[A-Z]{1,3}-[A-Z0-9]{1,6}(?:-[A-Z0-9]+)?', ls[i + 1]) and re.search(r'[a-z]', ls[i + 1]):
            out.append({'code': l, 'description': ls[i + 1]})
    return out


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    doc = pymupdf.open(PDF)
    IMG_DIR.mkdir(parents=True, exist_ok=True)
    series = []
    SPECIAL = {'Lined Ball Valve': 'Lined Valve Series', 'Fully Welded Ball Valve': 'District Heating / Cooling Valves'}
    for j in range(1, doc.page_count):
        b, a = lines(doc[j]), lines(doc[j - 1])  # b: trang có khối "Type:", a: trang trước (giới thiệu + bảng mã)
        if 'Type:' not in b:
            continue
        typ = b[b.index('Type:') + 1]
        head = ' '.join(b[:6] + a[:6])
        m = re.search(r'\b(K[A-Z]{1,3}(?:-[A-Z0-9]{1,5})? Series)\b', head)
        name = next((v for k, v in SPECIAL.items() if typ.startswith(k)), None) or (m.group(1) if m else None)
        if not name or any(s['series'] == name for s in series):
            continue
        summ, lists = summary(b)
        title = next((l for l in a[1:6] + b[1:6] if not re.search(r'Series|^\d+$|^(PN|CL|DN|BODY|SIZE)', l) and len(l) > 6), '')
        pool = [(pg, im) for pg in (j - 1, j) for im in doc[pg].get_images(full=True)]
        pool.sort(key=lambda t: -doc.extract_image(t[1][0])['width'] * doc.extract_image(t[1][0])['height'])
        image = None
        if pool:
            pg, im = pool[0]
            x = doc.extract_image(im[0])
            slug = re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')
            image = f'database/sources/klinger/industrial-valve/overview/p{pg + 1:02d}-{slug}.{x["ext"]}'
            (ROOT / image).write_bytes(x['image'])
        mods = models(a) + [x for x in models(b) if x not in models(a)]
        series.append({'series': name, 'title': title, 'pdfPages': [j, j + 1], 'models': mods, 'summary': summ, 'lists': lists, 'image': image})
        print(f'{name:34} trang {j}-{j + 1}: {len(mods)} mã, khóa {list(summ)}')
    OUT.write_text(json.dumps({'schemaVersion': 1, 'categoryId': 'industrial-valve', 'brandId': 'klinger',
        'source': {'title': 'KLINGER Product Overview — Industrial Valves (11/2024, KLINGER Denmark)', 'url': URL, 'document': str(PDF.relative_to(ROOT)).replace('\\', '/')},
        'note': 'Khối tóm tắt chép nguyên văn từ trang thứ hai của mỗi dòng. Bảng theo mã ở trang đầu bị đảo cột khi trích chữ nên chưa bóc; tra trang PDF.',
        'series': series}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(len(series), 'dòng')


if __name__ == '__main__':
    main()
