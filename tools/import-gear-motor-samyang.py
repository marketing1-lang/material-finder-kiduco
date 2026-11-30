"""Bóc bảng chọn từ catalogue Nara Samyang (sygear.co.kr, đã tải về database/sources/nara-samyang/gear-motor/) →
database/_incoming/gear-motor/samyang-catalogues.json.

    python tools/import-gear-motor-samyang.py

Ba dạng bảng (đọc vị trí chữ + nét kẻ, xem tools/pdf_grid.py; không OCR, không suy diễn):
  - duty: bảng chọn công suất động cơ × tỉ số truyền → mã cỡ (MAX, MAX II, Super Max, Helical Worm). Điều kiện: 1800 v/ph đầu vào, S.F = 1,0.
  - capacity: cỡ hộp × tỉ số truyền → công suất đầu vào cho phép kW (hộp số trục vít MX / MTW / SW / Stage).
  - selection: bảng chọn đầy đủ từng mã (Helical Bevel: công suất, tỉ số, v/ph ra, mô-men N·m, fB, mã, khối lượng).
Kèm hộp thông số từng mã ở trang kích thước MAX (công suất, dải tỉ số, v/ph, khối lượng, mã kiểu lắp F / V / L).
Ô "-" là "không có" → bỏ. Mỗi điểm ghi trang PDF để tra.
"""
import json
import pathlib
import re
import sys

import pymupdf

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from pdf_grid import duty_table, text_items, segments, bounds_y  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'database' / 'sources' / 'nara-samyang' / 'gear-motor'
OUT = ROOT / 'database' / '_incoming' / 'gear-motor' / 'samyang-catalogues.json'
DOC = lambda name: f'database/sources/nara-samyang/gear-motor/samyang-{name}.pdf'
KW = lambda t: float(t.replace('kW', ''))


def dashes(page, clip):
    return [((w[0] + w[2]) / 2, (w[1] + w[3]) / 2) for w in page.get_text('words', clip=clip) if w[4] in ('-', '–')]


def duty(name, page_no, clip, label_re, row_x_max, *, words=False, header_y_max=None, sub_re=None, frame=lambda t: t):
    d = pymupdf.open(SRC / f'samyang-{name}.pdf')
    p = d[page_no - 1]
    H, R, L = duty_table(p, pymupdf.Rect(*clip), r'[\d.]+kW', r'\*?\d+', label_re, row_x_max, words=words, header_y_max=header_y_max, sub_re=sub_re)
    sub_x = {(h['text'], s['text']): s['x'] for h in H for s in h['subs']}
    dsh = dashes(p, pymupdf.Rect(*clip))
    points, problems = [], []
    for lab in L:
        if not lab['columns'] or not lab['rows']:
            problems.append(f"{lab['label']} @({lab['x']:.0f},{lab['y']:.0f}) không xác định được cột / hàng")
            continue
        ys = [y for y, _ in lab['rows']]
        for hd, sub in lab['columns']:
            # cột con có dấu "-" trong cùng dải hàng → mục đó không có, không gán nhãn
            if sub and any(abs(x - sub_x[(hd, sub)]) < 6 and min(ys) - 8 <= y <= max(ys) + 8 for x, y in dsh):
                continue
            for _, r in lab['rows']:
                points.append({'power_kw': KW(hd), 'ratio': int(r.lstrip('*')), 'frame': frame(lab['label']), **({'variant': sub} if sub else {}), 'parking_only': r.startswith('*') or lab['label'].startswith('*'), 'page': page_no})
    return {'kind': 'duty', 'document': DOC(name), 'page': page_no, 'conditions': 'Tốc độ đầu vào 1800 v/ph, hệ số làm việc S.F = 1,0 (catalogue ghi: cần S.F > 1 thì hỏi hãng).',
            'powers_kw': [KW(h['text']) for h in H], 'ratios': sorted({int(r.lstrip('*')) for _, r in R}), 'points': points, 'problems': problems}


def capacity(name, page_no, clip, row_x_max, header_y_max, type_x=None):
    """Bảng công suất cho phép: tiêu đề = cỡ hộp (số), hàng = tỉ số, ô = kW.
    type_x=(x0, x1): cột "kiểu" (vd. WU, WB, WV / MTWM) — mỗi nhãn kiểu phủ các hàng giữa hai nét ngang bao quanh nó."""
    d = pymupdf.open(SRC / f'samyang-{name}.pdf')
    p = d[page_no - 1]
    H, R, L = duty_table(p, pymupdf.Rect(*clip), r'\d{2,3}', r'\d+', r'\d+[.,]\d+', row_x_max, header_y_max=header_y_max, words=True)
    groups = []
    if type_x:
        _, hs = segments(p)
        words = [w for w in p.get_text('words', clip=pymupdf.Rect(type_x[0], header_y_max, type_x[1], clip[3])) if re.search(r'[A-Z]', w[4])]
        seen = {}
        for w in words:
            cx, cy = (w[0] + w[2]) / 2, (w[1] + w[3]) / 2
            t0, t1 = bounds_y(hs, cx, cy)
            seen.setdefault((round(t0 or 0), round(t1 or 0)), []).append((cy, w[4]))
        groups = [(a, b, ' '.join(t for _, t in sorted(v)).replace(',', '').replace('  ', ' ')) for (a, b), v in seen.items()]
    points, problems = [], []
    for lab in L:
        if not lab['columns'] or not lab['rows']:
            problems.append(f"{lab['label']} @({lab['x']:.0f},{lab['y']:.0f})")
            continue
        val = float(lab['label'].replace(',', '.'))
        for hd, _ in lab['columns']:
            for ry, r in lab['rows']:
                g = next((g[2] for g in groups if g[0] <= ry <= g[1]), None)
                points.append({'frame': hd, 'ratio': int(r), 'input_kw_max': val, 'group': g, 'page': page_no})
    return {'kind': 'capacity', 'document': DOC(name), 'page': page_no, 'conditions': 'Công suất đầu vào cho phép (kW) ở 1800 v/ph, S.F = 1,0.',
            'frames': [h['text'] for h in H], 'points': points, 'problems': problems}


def helical_bevel():
    d = pymupdf.open(SRC / 'samyang-helical-bevel-geared-motor.pdf')
    rows, problems = [], []
    for pno in range(1, d.page_count + 1):
        p = d[pno - 1]
        t = p.get_text()
        if 'Service Factor' not in t or 'Output torque' not in t or '선정 예' in t:  # trang 34 là ví dụ chọn (선정 예), không phải bảng
            continue
        cond = re.search(r'(\dP x \d+Hz x \d+rpm)', t)
        items = text_items(p, p.rect, True)
        head = next((w for w in items if w[4] == 'Model'), None)
        if not head:
            continue
        # x tâm cột từ khối tiêu đề; dữ liệu bắt đầu ngay dưới chữ tiêu đề thấp nhất (N-m / kg-m / kg)
        cols, hdr = {}, [w for w in items if head[1] - 30 < w[1] < head[3] + 14 and w[4] in ('Ratio', 'rpm', 'N-m', 'kg-m', 'Model', 'kg', '(kW)')]
        for w in hdr:
            cols.setdefault(w[4], (w[0] + w[2]) / 2)
        top = max(w[3] for w in hdr) + 0.5
        if 'Factor' in t:
            fb = next(((w[0] + w[2]) / 2 for w in items if w[4] == 'Factor'), None)
            cols['fB'] = fb
        nums = [w for w in items if w[1] > top and re.fullmatch(r'\d+(?:\.\d+)?', w[4])]
        near = lambda w, key: cols.get(key) is not None and abs((w[0] + w[2]) / 2 - cols[key]) < 18
        ratio_ws = sorted([w for w in nums if near(w, 'Ratio')], key=lambda w: w[1])
        vs, hs = segments(p)
        power_ws = [w for w in items if w[1] > top and near(w, '(kW)') and re.fullmatch(r'\d+(?:\.\d+)?', w[4])]
        model_ws = [w for w in items if w[1] > top and re.fullmatch(r'HB\d+', w[4])]
        mass_ws = [w for w in nums if near(w, 'kg')]

        def owner(cands, y, x_key):
            for w in cands:
                cx, cy = (w[0] + w[2]) / 2, (w[1] + w[3]) / 2
                t0, t1 = bounds_y(hs, cx, cy)
                if t0 is not None and t1 is not None and t0 < y < t1:
                    return w[4]
            return None
        for rw in ratio_ws:
            y = (rw[1] + rw[3]) / 2
            same = lambda key: next((w[4] for w in nums if near(w, key) and abs((w[1] + w[3]) / 2 - y) < 3), None)
            row = {'power_kw': owner(power_ws, y, '(kW)'), 'ratio': float(rw[4]), 'output_rpm': same('rpm'), 'torque_nm': same('N-m'), 'torque_kgm': same('kg-m'),
                   'service_factor': same('fB'), 'model': owner(model_ws, y, 'Model'), 'mass_kg': owner(mass_ws, y, 'kg'), 'page': pno}
            if None in (row['power_kw'], row['output_rpm'], row['torque_nm'], row['model']):
                problems.append(f'trang {pno} tỉ số {rw[4]}: thiếu {[k for k, v in row.items() if v is None]}')
            for k in ('power_kw', 'output_rpm', 'torque_nm', 'torque_kgm', 'service_factor', 'mass_kg'):
                row[k] = float(row[k]) if row[k] is not None else None
            rows.append(row)
    return {'kind': 'selection', 'document': DOC('helical-bevel-geared-motor'), 'conditions': 'Động cơ 4 cực × 60 Hz × 1750 v/ph (ghi ở đầu bảng chọn, trang 10).', 'rows': rows, 'problems': problems}


def max_boxes():
    """Hộp thông số ở trang kích thước MAX: Output(kW) → Weight (kg) → Gear Ratio <một dải hoặc nhiều tỉ số> → RPM <các giá trị> → khối lượng → mã (F/V/L…)."""
    d = pymupdf.open(SRC / 'samyang-max-geared-motor.pdf')
    out, problems = [], []
    for pno in range(1, d.page_count + 1):
        t = ' | '.join(l.strip() for l in d[pno - 1].get_text().split('\n') if l.strip())
        for m in re.finditer(r'Output\s*\(kW\) \| ([\d.]+) \| Weight \| \(kg\) \| Gear Ratio(.*?)\| RPM \|(.*?)\| ([FVLH]{1,2}\s?\d{2,3}[A-Z0-9+]*)(?= \||$)', t):
            kw, ratio_part, rpm_part, code = m.groups()
            ratios = re.findall(r'1/\s?[\d.]+(?:\s?~\s?1/\s?[\d.]+)?', ratio_part)
            nums = [x.strip() for x in rpm_part.split('|') if x.strip()]
            if not ratios or not nums:
                problems.append(f'trang {pno} {code}')
                continue
            kg = nums[-1]
            rpm = nums[:-1]
            out.append({'code': code.replace(' ', ''), 'mounting': {'F': 'Chân đế (F)', 'V': 'Mặt bích (V)', 'L': 'Line power (L)'}.get(code[0], code[0]), 'power_kw': float(kw),
                        'ratio_text': ', '.join(r.replace(' ', '') for r in ratios), 'rpm_text': ', '.join(rpm), 'mass_kg': float(kg) if re.fullmatch(r'[\d.]+', kg) else None, 'page': pno})
    return {'kind': 'models', 'document': DOC('max-geared-motor'), 'rows': out, 'problems': problems}


def motor_table(page_no):
    """Bảng đặc tính động cơ SK / SC (catalogue SAMYANG MOTOR). find_tables cho khung ô; chữ trong ô dựng lại từ vị trí từng ký tự
    (trích chữ thường làm rơi dấu thập phân xuống dòng sau). Ô công suất gộp → mang xuống các hàng dưới."""
    d = pymupdf.open(SRC / 'samyang-motor.pdf')
    p = d[page_no - 1]
    chars = [(c['bbox'], c['c']) for b in p.get_text('rawdict')['blocks'] for l in b.get('lines', []) for s in l['spans'] for c in s['chars']]

    def cell(bb):
        if bb is None:
            return None
        x0, y0, x1, y1 = bb
        cs = sorted(((c[0][0], c[0][1], c[1]) for c in chars if x0 - .5 <= (c[0][0] + c[0][2]) / 2 <= x1 + .5 and y0 - .5 <= (c[0][1] + c[0][3]) / 2 <= y1 + .5), key=lambda c: (round(c[1] / 4), c[0]))
        return ''.join(c[2] for c in cs).strip()
    t = p.find_tables().tables[0]
    head = ' '.join(filter(None, (cell(c) for c in t.rows[1].cells)))
    has440 = '440V' in head
    cols = ['power_kw', 'poles', 'frame', 'rated_rpm', 'eff_high_pct', 'eff_premium_pct', 'pf_pct', 'current_220v_a', 'current_380v_a'] + (['current_440v_a'] if has440 else []) + \
        ['torque_rated_kgm', 'torque_start_ratio', 'torque_max_ratio', 'start_current_ratio']
    if not has440:  # SK: thứ tự cột kết thúc bằng mô-men định mức, khởi động, cực đại, dòng khởi động
        pass
    rows, last_kw = [], None
    for r in t.rows[2:]:
        vals = [cell(c) for c in r.cells]
        if not any(vals):
            continue
        row = dict(zip(cols, vals))
        if row['power_kw']:
            last_kw = row['power_kw']
        row['power_kw'] = last_kw
        out = {}
        for k, v in row.items():
            if k == 'frame':
                out[k] = v
            else:
                out[k] = float(v) if v and re.fullmatch(r'\d+(?:\.\d+)?', v) else None
        out['page'] = page_no
        rows.append(out)
    return {'kind': 'motor', 'document': DOC('motor'), 'page': page_no, 'conditions': '60 Hz, vỏ kín (전폐형). 0,2–0,4 kW là hiệu suất thường; hiệu suất premium đặt hàng riêng.', 'columns': cols, 'rows': rows}


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    series = {
        'max': {'title': 'MAX Geared Motor', 'tables': [duty('max-geared-motor', 2, (60, 125, 600, 740), r'MG\d+C?|\+V\d+', 82), max_boxes()]},
        'max2': {'title': 'MAX II Geared Motor', 'tables': [duty('max2-geared-motor', 3, (40, 100, 600, 600), r'\d{2,3}', 100, frame=lambda t: f'M2{int(t):03d}')]},
        'super-max': {'title': 'Super Max Geared Motor', 'tables': [duty('super-max-geared-motor', 4, (30, 450, 600, 750), r'\d{4}', 82, words=True, header_y_max=493, sub_re=r'HT|LP|VT')]},
        'helical-worm': {'title': 'Helical Worm Gear Reducer', 'tables': [duty('helical-worm-reducer', 3, (40, 440, 600, 735), r'\*?HW\d+|\d{4}', 90)]},
        'helical-bevel': {'title': 'Helical Bevel Geared Motor', 'tables': [helical_bevel()]},
        'max21-worm': {'title': 'MAX21 Worm Reducer (MX)', 'tables': [capacity('max21-worm-reducer', 7, (55, 130, 600, 660), 145, 169, (90, 120))]},
        'mighty-worm': {'title': 'Mighty Worm Reducer (MTW)', 'tables': [capacity('mtw-worm-reducer', 4, (55, 130, 600, 490), 118, 168, (55, 95))]},
        'standard-worm': {'title': 'Standard Worm Reducer (SW)', 'tables': [capacity('standard-worm-reducer', 3, (55, 215, 600, 500), 167, 241, (100, 130))]},
        'sk-motor': {'title': 'Samyang Motor SK Series', 'tables': [motor_table(5)]},
        'sc-motor': {'title': 'Samyang Motor SC Series', 'tables': [motor_table(6)]},
        'stage-worm': {'title': 'Stage Worm Reducer (SR)', 'tables': [capacity('stage-worm-reducer', 2, (55, 445, 600, 615), 96, 480)]},
    }
    # MAX: "+V105" là bộ giảm tốc phụ ghép vào cỡ chính ngay phía trên trong cùng ô → gộp thành "MG153+V105"
    t = series['max']['tables'][0]
    merged = []
    for pt in t['points']:
        if pt['frame'].startswith('+'):
            host = next((q for q in reversed(merged) if q['power_kw'] == pt['power_kw'] and q['ratio'] == pt['ratio'] and '+' not in q['frame']), None)
            if host:
                host['frame'] += pt['frame']
            else:
                t['problems'].append(f"{pt['frame']} không tìm được cỡ chính")
            continue
        merged.append(pt)
    t['points'] = merged
    for key, s in series.items():
        for tb in s['tables']:
            n = len(tb.get('points', tb.get('rows', [])))
            print(f"{key:14} {tb['kind']:9} {n:4} điểm/hàng; lỗi {len(tb.get('problems', []))}", (tb.get('problems') or [''])[:3])
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({'schemaVersion': 1, 'brandId': 'nara-samyang', 'source': {'publisher': 'Nara Samyang (sygear.co.kr, 자료실)', 'url': 'http://www.sygear.co.kr/bbs/board.php?tbl=data'},
                               'extractedBy': 'Claude 2026-11-30, tools/import-gear-motor-samyang.py', 'series': series}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
