"""Hộp số góc côn (rinvii angolari) Marzorati — catalogue tiếng Ý tải từ marzorati.it → database/_incoming/gear-motor/marzorati-bevel-gearboxes.json.

    python tools/import-gear-motor-marzorati.py

Chép nguyên văn các bảng dạng chữ: cỡ, tỉ số truyền (i = n1/n2), đặc tính kỹ thuật, công suất truyền được theo nhiệt độ môi trường
(giới hạn nhiệt, hệ số sử dụng 40 %), mô-men tối đa + đường kính trục theo gamma N / P (rinvii collegati in serie), khối lượng.
Đường cong mô-men theo tốc độ (Curve di coppia) là đồ thị → KHÔNG số hóa, chỉ ghi trang.
Catalogue Hygienic (wr-italiano) chỉ có mô tả + bảng kích thước → bản ghi mức họ.
"""
import json
import pathlib
import re
import sys

import pymupdf

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = 'database/sources/marzorati/gear-motor/'
OUT = ROOT / 'database' / '_incoming' / 'gear-motor' / 'marzorati-bevel-gearboxes.json'
URL = 'https://www.marzorati.it/gestione/allegati/'
NUM = lambda s: float(s.replace(',', '.'))


def toks(doc, n):
    return [l.strip() for l in doc[n - 1].get_text().split('\n') if l.strip()]


def table_after(tk, start_word, sizes, ncols):
    i = tk.index(start_word)
    out = {}
    j = i
    while j < len(tk) and len(out) < len(sizes):
        if tk[j] in sizes and tk[j] not in out:
            vals = tk[j + 1:j + 1 + ncols]
            if all(re.fullmatch(r'[\d.,]+', v) for v in vals):
                out[tk[j]] = [NUM(v) for v in vals]
                j += ncols
        j += 1
    return out


def series(file, sizes, pages):
    d = pymupdf.open(ROOT / SRC / f'marzorati-{file}.pdf')
    tc = toks(d, pages['tech'])
    order = ' '.join(toks(d, pages['order']))
    ratios = [float(x) for x in re.search(r'n2 rpm dell.albero in uscita\. ([\d.\s-]+?) ALBERI', order).group(1).replace(' ', '').split('-')]
    gamma = re.search(r'GAMMA Tipologia del rinvio angolare ([A-Z –-]+?) RAPPORTO', order).group(1)
    thermal = table_after(toks(d, pages['thermal']), 'POTENZE TRASMISSIBILI kW', sizes, 7)
    tp = toks(d, pages['torque'])
    gi = tp.index('GAMMA P')
    n_tab = table_after(tp[:gi], 'GAMMA N', sizes, 2)
    p_tab = table_after(tp[gi:], 'GAMMA P', sizes, 2)
    wi = next(i for i, t in enumerate(tp) if t.startswith('PESI'))
    mass = table_after(tp[wi:], tp[wi], sizes, 1)
    temps = [0, 10, 20, 30, 40, 50, 60]
    rows = []
    for s in sizes:
        rows.append({'size': s, 'thermal_kw_by_ambient_c': dict(zip(temps, thermal.get(s, []))), 'gamma_n_shaft_mm': n_tab.get(s, [None])[0], 'gamma_n_torque_max_nm': n_tab.get(s, [None, None])[1],
                     'gamma_p_shaft_mm': p_tab.get(s, [None])[0], 'gamma_p_torque_max_nm': p_tab.get(s, [None, None])[1], 'mass_kg': mass.get(s, [None])[0]})
    lit = ' '.join(tc)
    return {'document': SRC + f'marzorati-{file}.pdf', 'url': URL + f'{file}.pdf', 'sizes': sizes, 'ratios': ratios, 'gammas': [g.strip() for g in re.split(r'[–-]', gamma) if g.strip()],
            'technical': {'housing': re.search(r'CASSA \| ?(.*?) \|', ' | '.join(tc)).group(1) if 'CASSA' in tc else None, 'literal': lit[:1500]},
            'rows': rows, 'pages': pages}


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    ra = series('ra-ita', ['2005', '2010', '2020', '2040', '2080', '2160', '2320', '2640'], {'order': 5, 'tech': 8, 'thermal': 29, 'torque': 31, 'curves': '12–27'})
    nra = series('nra-ita', ['100', '125', '150', '170', '210'], {'order': 7, 'tech': 10, 'thermal': 29, 'torque': 32, 'curves': '14–28'})
    wr = pymupdf.open(ROOT / SRC / 'marzorati-wr-italiano.pdf')
    hyg = {'document': SRC + 'marzorati-wr-italiano.pdf', 'url': URL + 'wr-italiano.pdf',
           'text_pages': {n: ' '.join(toks(wr, n))[:2500] for n in (9, 12)},
           'dimension_page': 10, 'sizes_on_dimension_page': sorted(set(re.findall(r'RA (20\d\d)', ' '.join(toks(wr, 10)))))}
    for k, s in (('RA', ra), ('NRA', nra)):
        print(k, 'tỉ số', s['ratios'], 'gamma', s['gammas'])
        for r in s['rows']:
            print('  ', r['size'], r['thermal_kw_by_ambient_c'].get(20), r['gamma_n_torque_max_nm'], r['gamma_p_torque_max_nm'], r['mass_kg'])
    print('Hygienic cỡ', hyg['sizes_on_dimension_page'])
    OUT.write_text(json.dumps({'schemaVersion': 1, 'brandId': 'marzorati', 'publisher': 'Marzorati Sistemi di Trasmissione (marzorati.it, mục Downloads)',
                               'series': {'ra': ra, 'nra': nra, 'hygienic': hyg}, 'extractedBy': 'Claude 2026-11-30, tools/import-gear-motor-marzorati.py'}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
