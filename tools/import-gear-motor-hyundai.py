"""Động cơ điện Hyundai (dòng Crown Triton Premium Efficiency, NEMA) → database/_incoming/gear-motor/hyundai-motors.json.

    python tools/import-gear-motor-hyundai.py      (chạy sau tools/import-gear-motor-kiduco.py)

Nguồn:
  - 20 trang sản phẩm KIDUCO (database/_incoming/gear-motor/kiduco-pages.json): đủ thông số từng mã (nhà phân phối, cần hãng xác nhận).
  - Catalogue "Hyundai Crown Triton Series Premium Efficiency" do Worldwide Electric phát hành, bản lưu của nhà phân phối Jamieson Equipment
    (database/sources/hyundai/gear-motor/wwe-hyundai-crown-triton-premium-efficiency.pdf): bảng mã — HP, v/ph, điện áp, khung, dòng đầy tải, hiệu suất, khối lượng.
Đối chiếu từng mã KIDUCO với catalogue; chỗ lệch ghi vào "discrepancies", không tự sửa. Cột "List Price" trống trong bản lưu, không lấy.
"""
import json
import pathlib
import re
import sys

import pymupdf

ROOT = pathlib.Path(__file__).resolve().parent.parent
INC = ROOT / 'database' / '_incoming' / 'gear-motor'
PDF = 'database/sources/hyundai/gear-motor/wwe-hyundai-crown-triton-premium-efficiency.pdf'
PDF_URL = 'https://catalog.jamiesonequipment.com/Asset/WWE%20Hyundai%20Crown%20Triton%20Series%20Premium%20Efficiency%20Motors%20JEC.pdf'
NUM = lambda s: float(re.search(r'\d+(?:[.,]\d+)?', s).group(0).replace(',', '.')) if s and re.search(r'\d', s) else None


def catalogue_rows():
    d = pymupdf.open(ROOT / PDF)
    rows = []
    for pno in range(1, d.page_count + 1):
        t = d[pno - 1].get_text()
        enclosure = 'TEFC · C-Face · Rigid Base' if 'C-Face' in t[:300] else 'TEFC · Rigid Base'
        toks = [x.strip() for x in t.split('\n') if x.strip()]
        for i, tok in enumerate(toks):
            if not re.fullmatch(r'X?HHI[\d.]+-\d{2}-[A-Z0-9.-]+', tok):
                continue
            # trước mã: [HP] RPM Voltage Frame ; sau mã: FL Amps, FL Eff, Wt (cột giá trống)
            frame, volt, rpm = toks[i - 1], toks[i - 2], toks[i - 3]
            # cột HP là ô gộp (để trống ở các hàng sau) → lấy HP từ chính mã: HHI<HP>-<v/ph÷100>-<khung>
            hp = float(re.match(r'X?HHI([\d.]+)-', tok).group(1))
            after = toks[i + 1:i + 4]
            if not (re.fullmatch(r'\d{3,4}', rpm) and re.fullmatch(r'[\d./-]+', volt)):
                continue
            rows.append({'model': tok, 'hp': hp, 'rpm_sync': int(rpm), 'voltage': volt, 'frame': frame, 'fl_amps': NUM(after[0]), 'fl_eff_pct': NUM(after[1]),
                         'weight_lb': NUM(after[2]), 'enclosure': enclosure, 'page': pno})
    return rows


def kiduco_models():
    pages = json.loads((INC / 'kiduco-pages.json').read_text(encoding='utf-8'))['groups']['hyundai-motor']['pages']
    out = []
    for p in pages:
        kv = {r[0]: r[1] for t in p['tables'] for r in t if len(r) >= 2}
        code = re.search(r'HHI[\d.]+-\d{2}-[0-9A-Z]+(?:\s?S(?:BB)?)?', p['title'].replace(' ', ' '))
        model = code.group(0).replace(' ', '') if code else None
        out.append({'model': model, 'title': p['title'], 'url': p['url'], 'imageUrl': p['imageUrl'], 'spec': kv})
    return out


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    cat = catalogue_rows()
    by_model = {}
    for r in cat:
        by_model.setdefault(r['model'], r)
    models = []
    for k in kiduco_models():
        s = k['spec']
        poles = NUM(s.get('Số cực (Pole)'))
        hp = NUM(s.get('Công suất (HP)'))
        c = by_model.get(k['model'])
        disc = []
        if not c:
            disc.append('Không thấy mã này trong catalogue Crown Triton (bản lưu).')
        else:
            sync_from_poles = {2: 3600, 4: 1800, 6: 1200}.get(int(poles)) if poles else None
            if sync_from_poles and sync_from_poles != c['rpm_sync']:
                disc.append(f"KIDUCO ghi {int(poles)} cực nhưng catalogue ghi {c['rpm_sync']} v/ph đồng bộ ({ {3600: 2, 1800: 4, 1200: 6}[c['rpm_sync']] } cực).")
            if hp and c['hp'] and abs(hp - c['hp']) > 0.01:
                disc.append(f"Công suất: KIDUCO {hp} HP, catalogue {c['hp']} HP.")
            eff = NUM(s.get('Hiệu suất tải 100%'))
            if eff and c['fl_eff_pct'] and abs(eff - c['fl_eff_pct']) > 0.05:
                disc.append(f"Hiệu suất đầy tải: KIDUCO {eff} %, catalogue {c['fl_eff_pct']} %.")
            fr = (s.get('Số khung (Frame)') or '').replace(' ', '')
            if fr and fr != c['frame']:
                disc.append(f"Khung: KIDUCO {fr}, catalogue {c['frame']}.")
        models.append({**k, 'catalogue': c, 'discrepancies': disc})
        print(f"{k['model']:22} {'catalogue p' + str(c['page']) if c else 'KHÔNG CÓ':16} {disc}")
    INC.mkdir(parents=True, exist_ok=True)
    (INC / 'hyundai-motors.json').write_text(json.dumps({
        'schemaVersion': 1, 'brandId': 'hyundai', 'categoryId': 'gear-motor',
        'catalogue': {'title': 'Hyundai Crown Triton Series Premium Efficiency Motors (Worldwide Electric) — bản lưu của nhà phân phối Jamieson Equipment', 'url': PDF_URL, 'document': PDF,
                      'note': 'Bản catalogue do nhà phân phối đăng; cột giá để trống, không lấy.', 'rows': cat},
        'models': models, 'extractedBy': 'Claude 2026-11-30, tools/import-gear-motor-hyundai.py'}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(len(cat), 'hàng catalogue;', len(models), 'mã KIDUCO')


if __name__ == '__main__':
    main()
