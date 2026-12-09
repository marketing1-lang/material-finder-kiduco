"""Bóc bảng chọn động cơ giảm tốc TECO (catalogue Motovario do TECO đăng) -> database/_incoming/gear-motor/teco-catalogues.json.

Chạy: python -I tools/import-gear-motor-teco.py
Nguồn: database/sources/teco/gear-motor/*.pdf (không vào git), tải từ industrialproducts.teco.com.tw ngày 2026-12-09.
Mỗi hàng: công suất động cơ (tiêu đề "x,xx kW" phía trên), n2, M2, f.s., i, mã hộp số, mã động cơ, Fr2 — giữ nguyên chuỗi số của catalogue
(dấu phẩy thập phân) và thêm giá trị số. Hàng không đủ cột hoặc sai kiểu số thì ghi vào "skipped", không đoán.
"""
import json, re, sys, pathlib
import pymupdf

ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT / 'database' / 'sources' / 'teco' / 'gear-motor'
OUT = ROOT / 'database' / '_incoming' / 'gear-motor' / 'teco-catalogues.json'
BASE = 'https://industrialproducts.teco.com.tw/upload/f2e/product/gear%20reducer'
DOCS = {
    'b': ('teco-b-type-catalog-20161028.pdf', BASE + '/B%20type/Catalog_B%20%E5%9E%8B%E6%B8%9B%E9%80%9F%E6%A9%9F_20161028.pdf', 'B Series — Helical bevel geared motors (Motovario, 2016-10-28)'),
    'h': ('teco-h-type-catalog-20161028.pdf', BASE + '/H%20type/Catalog_H%20%E5%9E%8B%E6%B8%9B%E9%80%9F%E6%A9%9F_20161028.pdf', 'H Series — Helical geared motors (Motovario, 2016-10-28)'),
    'vsf': ('teco-vsf-catalogo-20161027.pdf', BASE + '/worm%20gear/Catalogo_VSF_20161027.zip', 'NMRV / NMRV-power / HW / SW — Worm gear reducers (Motovario, 2016-10-27, file zip)'),
}
NUM = re.compile(r'^\d{1,3}(?:\.\d{3})*(?:,\d+)?$|^\d+(?:,\d+)?$')
KW = re.compile(r'^(\d+(?:,\d+)?)\s*kW$')


def num(s):
    return float(s.replace('.', '').replace(',', '.')) if s not in ('-', '') else None


def lines(page):
    words = sorted(page.get_text('words'), key=lambda w: (round(w[3]), w[0]))
    out = []
    for w in words:
        if out and abs(out[-1]['y'] - w[3]) <= 2.5:
            out[-1]['t'].append((w[0], w[4])); out[-1]['x1'] = w[2]
        else:
            out.append({'y': w[3], 'x1': w[2], 't': [(w[0], w[4])]})
    for l in out:
        l['t'].sort()
    return out


def headings(page):
    res = []
    for b in page.get_text('dict')['blocks']:
        for l in b.get('lines', []):
            s = ''.join(x['text'] for x in l['spans']).strip()
            m = KW.match(s)
            if m:
                res.append((l['bbox'][3], (l['bbox'][0] + l['bbox'][2]) / 2, m.group(1)))
    return res


def parse(key):
    fname, url, title = DOCS[key]
    d = pymupdf.open(SRC / fname)
    rows, skipped, cur = [], [], {}
    for pno, page in enumerate(d, 1):
        hs = headings(page)
        mid = page.rect.width / 2
        for l in lines(page):
            l['t'] = [(x, t) for x, t in l['t'] if 30 < x < page.rect.width - 30]  # bỏ nhãn dọc ở mép trang (BA/B, HA/H, NMRVpower)
            if not l['t']:
                continue
            toks = [t for _, t in l['t']]
            x0 = l['t'][0][0]
            if len(toks) < 4 or not NUM.match(toks[0]) or not NUM.match(toks[1]):
                continue
            side = 0 if x0 < mid - 20 else 1
            above = [h for h in hs if h[0] < l['y'] and (abs(h[1] - x0) < mid * 0.9)]
            kw = max(above)[2] if above else cur.get(side) or cur.get(0)
            # nhận diện hàng bảng chọn: n2 M2 f.s. i MÃ ĐỘNG-CƠ Fr...
            if len(toks) >= 7 and all(NUM.match(t) for t in toks[:4]) and re.match(r'^[A-Z]', toks[4]) and re.match(r'^[0-9A-Z]', toks[5]) and all(NUM.match(t) or t in ('-', '/') for t in toks[6:]):
                if kw is None:
                    skipped.append({'page': pno, 'tokens': toks, 'reason': 'không xác định được công suất động cơ'}); continue
                rows.append({'power_kw': num(kw), 'power_text': f'{kw} kW', 'n2_rpm': num(toks[0]), 'm2_nm': num(toks[1]), 'service_factor': num(toks[2]), 'ratio': num(toks[3]),
                             'type': toks[4], 'motor': toks[5], 'fr2_n': [t for t in toks[6:]], 'raw': toks, 'page': pno})
            elif len(toks) >= 6 and all(NUM.match(t) for t in toks[:4]) and kw is not None and any(re.match(r'^[A-Z]{1,5}\d', t) for t in toks):
                skipped.append({'page': pno, 'tokens': toks, 'reason': 'số cột khác mẫu bảng chọn'})
        if hs:
            for h in hs:
                cur[0 if h[1] < mid + 40 else 1] = h[2]
            cur[0] = max(hs)[2]
    return {'title': title, 'url': url, 'document': f'database/sources/teco/gear-motor/{fname}', 'pages': len(d), 'rows': rows, 'skipped': skipped}


PBH = ('teco-pbh-technical-catalogue-2018.pdf', BASE + '/PBH/TECHNICAL%20CATALOGUE_PBH_IEC_STD_EN_rev0_2018.pdf', 'PBH Series — Parallel and bevel helical gear reducers, technical catalogue IEC rev0 2018 (Motovario)')
HEAD = re.compile(r'^([PB]\dH)\s+(\d{3})$')


def parse_pbh():
    """Trang "2.2.5 Range" (Mn2 max, i min/max ở 1400 rpm) và bảng hiệu năng "7.x … GEAR REDUCER - n rpm": Mn2, i, Pn1, n2 theo cỡ."""
    fname, url, title = PBH
    d = pymupdf.open(SRC / fname)
    rng, perf, skipped = [], [], []
    for pno, page in enumerate(d, 1):
        text = page.get_text()
        if '2.2.5 Range' in text:
            kind = None
            for l in lines(page):
                toks = [t for _, t in l['t']]
                if toks and toks[0] in ('PH', 'BH'):
                    kind = toks[0]
                elif kind and len(toks) == 4 and re.match(r'^\d{3}$', toks[0]) and all(NUM.match(t) for t in toks[1:]):
                    rng.append({'type': kind, 'size': toks[0], 'mn2_max_nm': num(toks[1]), 'ratio_min': num(toks[2]), 'ratio_max': num(toks[3]), 'raw': toks, 'page': pno})
            continue
        m = re.search(r'GEAR REDUCER\s*-\s*(\d+)\s*rpm', text)
        if not m:
            continue
        n1 = int(m.group(1)); mid = page.rect.width / 2
        heads = []
        for b in page.get_text('dict')['blocks']:
            for ln in b.get('lines', []):
                t = ''.join(x['text'] for x in ln['spans']).strip(); h = HEAD.match(t)
                if h:
                    heads.append((ln['bbox'][3], 0 if ln['bbox'][0] < mid else 1, h.group(1), h.group(2)))
        for l in lines(page):
            for side in (0, 1):
                toks = [t for x, t in l['t'] if (x < mid) == (side == 0)]
                if len(toks) != 4 or not all(NUM.match(t) for t in toks):
                    continue
                above = [h for h in heads if h[1] == side and h[0] < l['y']]
                if not above:
                    skipped.append({'page': pno, 'tokens': toks, 'reason': 'không có tiêu đề cỡ phía trên'}); continue
                h = max(above)
                perf.append({'n1_rpm': n1, 'arrangement': h[2], 'size': h[3], 'mn2_nm': num(toks[0]), 'ratio': num(toks[1]), 'pn1_kw': num(toks[2]), 'n2_rpm': num(toks[3]), 'raw': toks, 'page': pno})
    return {'title': title, 'url': url, 'document': f'database/sources/teco/gear-motor/{fname}', 'pages': len(d), 'range': rng, 'performance': perf, 'skipped': skipped}


def main():
    data = {'retrievedAt': '2026-12-09', 'publisher': 'TECO Electric & Machinery (industrialproducts.teco.com.tw); catalogue in tên Motovario — công ty con của TECO',
            'series': {k: parse(k) for k in DOCS}, 'pbh': parse_pbh()}
    # mỗi hàng bảng nằm trên một dòng cho gọn và dễ đối chiếu
    text = json.dumps(data, ensure_ascii=False, indent=2)
    text = re.sub(r'\{\n\s+"(?:power_kw|n1_rpm|type|page)"[^{}]*?\n\s+\}', lambda m: json.dumps(json.loads(m.group(0)), ensure_ascii=False), text)
    OUT.write_text(text + '\n', encoding='utf-8')
    sys.stdout.reconfigure(encoding='utf-8')
    for k, s in data['series'].items():
        types = sorted({re.sub(r'\d+$', '', r['type']) for r in s['rows']})
        print(k, len(s['rows']), 'hàng; bỏ', len(s['skipped']), '; kiểu', types, '; kW', sorted({r['power_kw'] for r in s['rows']})[:3], '…', sorted({r['power_kw'] for r in s['rows']})[-2:])

    p = data['pbh']
    print('pbh range', len(p['range']), '; performance', len(p['performance']), '; n1', sorted({r['n1_rpm'] for r in p['performance']}), '; arrangements', sorted({r['arrangement'] for r in p['performance']}), '; bỏ', len(p['skipped']))


if __name__ == '__main__':
    main()
