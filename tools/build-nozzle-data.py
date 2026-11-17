"""LƯU Ý (2026-11-17): Dữ liệu béc phun nay lấy từ database/catalogs/industrial/nozzle/products.json.
app/nozzle-data.json và app/nozzle-data.js được sinh bằng `node tools/build/build-runtime-data.js --global NOZZLE_DATA`.
KHÔNG chạy script này để ghi đè app/nozzle-data.*; nếu cần nhập lại từ PDF, đưa kết quả vào database/_incoming để kiểm duyệt.

Build auditable nozzle records from saved manufacturer PDFs and checked table transcriptions.

Run inspect-nozzle-pdfs.py first. PDF word coordinates preserve material columns,
connection restrictions and table row boundaries. No operating limits are inferred.
"""
import copy
import hashlib
import json
import math
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / 'app'
EXTRACT = ROOT / 'tmp' / 'nozzle-extract'
SRC = APP / 'sources' / 'nozzles'
MATERIALS = {
    'ss316l': ('AISI 316L', '1Y'), 'brass': ('Đồng thau', '30'),
    'pvdf': ('PVDF', '5E'), 'pp': ('PP', '53'),
    'ss303': ('AISI 303', 'B1'), 'ptfe': ('PTFE', 'E1'),
    'hastelloy_c22': ('Hastelloy C22', 'L61'),
    'stainless_generic': ('Thép không gỉ SS (chưa ghi mác)', 'SS')
}
LECHLER_CONNECTIONS = {'CA': ('1/8', 'BSPT'), 'CC': ('1/4', 'BSPT'), 'CE': ('3/8', 'BSPT'),
                       'CG': ('1/2', 'BSPT'), 'CK': ('3/4', 'BSPT'), 'AK': ('3/4', 'BSPP'), 'AM': ('1', 'BSPP')}
SOURCES = [
    ('lechler-490-491', 'Lechler 490/491 – Axial-flow full cone nozzles', 'https://www.lechler.com/fileadmin/media/kataloge/pdfs/industrie/katalog/EN/03_vollkegel/lechler_full_cone_nozzles_series_490_491.pdf'),
    ('lechler-460-461', 'Lechler 460/461 – Axial-flow full cone nozzles', 'https://www.lechler.com/fileadmin/media/kataloge/pdfs/industrie/katalog/EN/03_vollkegel/lechler_full_cone_nozzles_series_460_461.pdf'),
    ('lechler-468-494', 'Lechler 468/494 – Axial-flow full cone nozzles', 'https://www.lechler.com/fileadmin/media/kataloge/pdfs/industrie/katalog/EN/03_vollkegel/lechler_full_cone_nozzles_series_468_494.pdf'),
    ('pnr-nozzles-accessories', 'PNR Italia – Spray nozzles & assembly fittings', 'https://www.pnr.eu/wp-content/uploads/2024/06/PNR-ITALIA-catalogue-nozzles-accessories.pdf'),
    ('cyco-bb', 'CYCO / CCNOZZLE – BB Series Full Cone Spray Nozzle', 'https://drive.google.com/file/d/1yq09ixFzl-Jog0oEoRvKrjPd-E2qhVUY/view'),
    ('cyco-af', 'CYCO – AF Series Hollow Cone Spray Nozzle', 'https://drive.google.com/file/d/1acx75hj9EnrR8_MgtaQZqSDbhhGMU_XS/view'),
    ('cyco-flat-fan', 'CYCO / CCNOZZLE – Flat Fan Nozzle Performance Data 1', 'https://drive.google.com/file/d/1TngUcu5MjrE0bYZmVSZBLOZL6a5TSsfB/view')
]

def material(key, code=None):
    label, default_code = MATERIALS[key]
    return {'id': key, 'label': label, 'code': code or default_code}

def connection(size, standard, sex='male', code=None):
    labels = {'male': 'Ren ngoài', 'female': 'Ren trong', 'retaining_nut': 'Đai ốc giữ', 'unspecified': 'Ren'}
    result = {'id': f'{sex}-{standard.lower()}-{size}', 'label': f'{labels[sex]} {size}″ {standard}'}
    if code:
        result['code'] = code
    return result

def points(pressures, values):
    assert len(pressures) == len(values)
    return [{'pressure_bar': pressure, 'flow_l_min': flow} for pressure, flow in zip(pressures, values)]

def row_words(page, model):
    words = [w for w in page['words'] if abs(w[1] - model[1]) < 2]
    seen = set()
    return [w for w in sorted(words, key=lambda w: w[0])
            if not ((key := (round(w[0], 1), w[4])) in seen or seen.add(key))]

def value(text):
    return float(text.replace(',', ''))

products = []
for family in ['490-491', '460-461', '468-494']:
    source_id = f'lechler-{family}'
    pages = json.loads((EXTRACT / f'{source_id}.json').read_text(encoding='utf-8'))
    for page in pages:
        models = [w for w in page['words'] if re.fullmatch(r'(490|491|460|461|468|494)\.\d{3}', w[4]) and w[0] < 150]
        for model in sorted(models, key=lambda w: w[1]):
            row = row_words(page, model)
            cells = [value(token) for w in row if w[0] > model[2] and re.fullmatch(r'[\d.,]+', w[4])
                     for token in re.findall(r'\d[\d,]*\.\d{2}|\d[\d,]*', w[4])]
            if len(cells) != 11:
                # Source footer ordering examples are not product rows.
                if len(cells) < 5:
                    continue
                raise ValueError((source_id, page['page'], model[4], cells))
            code = model[4]
            angle = {'3': 45, '4': 60, '6': 90, '8': 120}[code[-1]]
            if family == '468-494':
                material_keys = []
                centers = [(49.8, 'ss316l'), (72.5, 'brass'), (95.2, 'pvdf')]
                for word in row:
                    if any(0xE000 <= ord(c) <= 0xF8FF for c in word[4]):
                        material_keys.append(min(centers, key=lambda c: abs(c[0] - (word[0] - model[0])))[1])
                connections = [connection('3/8', 'BSPP', 'retaining_nut')]
                bore, passage, length = cells[:3]
                flows, pressures = cells[3:9], [.5, 1, 2, 3, 5, 10]
            else:
                if family == '460-461':
                    material_keys = ['pp' if code == '461.048' else 'pvdf']
                else:
                    material_keys = ['ss316l' if word[0] - model[0] < 48 else 'brass' for word in row
                                     if any(0xE000 <= ord(c) <= 0xF8FF for c in word[4])]
                codes = list(dict.fromkeys(word[4][:2] for word in row if word[4][:2] in LECHLER_CONNECTIONS))
                connections = [connection(*LECHLER_CONNECTIONS[c], code=c) for c in codes]
                bore, passage = cells[:2]
                flows, pressures = cells[2:9], [.5, 1, 2, 3, 5, 7, 10]
                length = None
            assert material_keys and connections, (source_id, page['page'], code, row)
            configurations = []
            for key in dict.fromkeys(material_keys):
                for conn in connections:
                    if code in ('490.603', '490.643') and conn.get('code') == 'CE' and key != 'brass':
                        continue  # Footnote 1 on source page 1: CE only in material 30.
                    suffix = MATERIALS[key][1] + ('.' + conn['code'] if conn.get('code') else '')
                    configurations.append({'material_id': key, 'connection_id': conn['id'], 'ordering_suffix': suffix})
            product = {
                'id': 'lechler-' + code.replace('.', '-'), 'brand': 'Lechler', 'series': family.replace('-', '/'),
                'code': code, 'title': f'Lechler {code} – Béc nón đặc', 'pattern': 'full_cone',
                'record_level': 'catalogue_type', 'nominal_angle_deg': angle,
                'materials': [material(key) for key in dict.fromkeys(material_keys)], 'connections': connections,
                'configurations': configurations, 'bore_diameter_mm': bore, 'free_passage_mm': passage,
                'flow_points': points(pressures, flows), 'fluid': 'water',
                'spray_diameters': [{'distance_mm': h, 'diameter_mm': d, 'pressure_bar': 2} for h, d in zip([250, 500], cells[-2:])],
                'source_id': source_id, 'source_page': page['page'],
                'image': 'assets/nozzles/' + next((APP / 'assets' / 'nozzles').glob(source_id + '.*')).name, 'image_scope': 'series',
                'source_row': ' | '.join(w[4] for w in row),
                'notes': ['Mã Type của catalogue; chọn vật liệu và đầu nối để xác định mã đặt hàng.']
            }
            if length is not None:
                product['length_mm'] = length
            ref = next(p['flow_l_min'] for p in product['flow_points'] if p['pressure_bar'] == 2)
            if all(abs(flow / (ref * (pressure / 2) ** .4) - 1) < .025 for pressure, flow in zip(pressures, flows)):
                product['flow_conversion'] = {'exponent': .4, 'reference_bar': 2, 'min_bar': .5, 'max_bar': 10,
                                              'source_page': len(pages)}
            else:
                product['quality_flags'] = ['Các điểm bảng không khớp công thức quy đổi của dòng; giữ nguyên số liệu, chỉ tra các điểm gốc.']
            products.append(product)

# PNR catalogue pages 25–26 (printed pages 24–25): BA/BC round and BB/BD square.
pnr_pages = json.loads((EXTRACT / 'pnr-nozzles-accessories.json').read_text(encoding='utf-8'))
for page_number in [25, 26]:
    page = pnr_pages[page_number - 1]
    models = sorted([w for w in page['words'] if re.fullmatch(r'\d{4}', w[4]) and 70 < w[0] < 180 and 320 < w[1] < 700], key=lambda w: w[1])
    current_size = '1/8'
    for model in models:
        row = row_words(page, model)
        thread = next((re.match(r'(\d+/\d+)"', w[4]).group(1) for w in row if re.fullmatch(r'\d+/\d+"', w[4])), None)
        if thread:
            current_size = thread
        raw = [w[4] for w in row if w[0] > model[2] + 2 and (re.fullmatch(r'\d+(?:\.\d+)?°?', w[4]) or w[4] == '--')]
        if len(raw) != 12:
            raise ValueError(('PNR', page_number, model[4], raw))
        bore, passage = map(float, raw[:2])
        flows = list(map(float, raw[2:9]))
        is_wide = page_number == 25 and model[1] > 500
        angle_pressures = [.3, .7, 6] if is_wide else [.5, 1.5, 6]
        angle_points = [{'pressure_bar': p, 'angle_deg': float(v.rstrip('°'))} for p, v in zip(angle_pressures, raw[9:]) if v != '--']
        prefixes = ['BAW', 'BCW'] if is_wide else ['BAQ', 'BCQ'] if page_number == 25 else ['BBQ', 'BDQ']
        for prefix in prefixes:
            sex, std = ('female', 'BSP') if prefix.startswith(('BA', 'BB')) else ('male', 'BSPT')
            mats = [material('ss303', 'B1'), material('ss316l', 'B31'), material('brass', 'T1')]
            if page_number == 25:
                mats += [material('ptfe'), material('hastelloy_c22')]
            code = f'{prefix} {model[4]}'
            products.append({
                'id': f'pnr-{prefix.lower()}-{model[4]}', 'brand': 'PNR Italia', 'series': 'BA/BC' if page_number == 25 else 'BB/BD',
                'code': code, 'title': code, 'record_level': 'catalogue_type',
                'pattern': 'full_cone' if page_number == 25 else 'square_full_cone',
                'nominal_angle_deg': 120 if is_wide else 60, 'angle_points': angle_points,
                'materials': mats, 'connections': [connection(current_size, std, sex), connection(current_size, 'NPT', sex)],
                'bore_diameter_mm': bore, 'free_passage_mm': passage,
                'flow_points': points([.7, 1, 2, 3, 5, 7, 10], flows), 'fluid': 'water',
                'source_id': 'pnr-nozzles-accessories', 'source_page': page_number, 'printed_page': page_number - 1,
                'source_row': ' | '.join(w[4] for w in row), 'notes': [
                    'Góc Q = 60° hoặc W = 120° là góc danh định trong mã; các góc thực theo áp suất được lưu riêng.',
                    'Chưa nội suy lưu lượng hoặc góc giữa các điểm của bảng. Bổ sung mã vật liệu và chuẩn ren khi đặt hàng.'
                ]
            })

# CYCO scanned tables: checked against the original PDF renderings, not OCR guesses.
bb_rows = [
    ('1/8', '1', .79, .64, [.29,.33,.38,.54,.62,.74,.85,1,1.1,1.3], [None,58,53]),
    ('1/8', '1.5', 1.2, .64, [.44,.49,.57,.81,.93,1.1,1.3,1.5,1.6,1.9], [52,65,59]),
    ('1/8', '2', 1.2, 1, [.59,.65,.76,1.1,1.2,1.5,1.7,2,2.2,2.6], [43,50,46]),
    ('1/8', '3', 1.5, 1, [.88,.98,1.1,1.6,1.9,2.2,2.5,3.1,3.3,3.9], [52,65,59]),
    ('1/8', '3.5', 1.6, 1.3, [1,1.1,1.3,1.9,2.2,2.6,3,3.6,3.8,4.5], [43,50,46]),
    ('1/8', '3.9', 2, 1, [1.1,1.3,1.5,2.1,2.4,2.9,3.3,4,4.3,5.1], [77,84,79]),
    ('1/8', '5', 2, 1.3, [1.5,1.6,1.9,2.7,3.1,3.7,4.2,5.1,5.5,6.5], [52,65,59]),
    ('1/8', '6.1', 2.3, 1.3, [1.8,2,2.3,3.3,3.8,4.5,5.2,6.2,6.7,7.9], [69,74,68]),
    ('1/4', '6.5', 2.4, 1.6, [1.9,2.1,2.5,3.5,4,4.8,5.5,6.7,7.1,8.4], [45,50,46]),
    ('1/4', '10', 3.2, 1.6, [2.9,3.3,3.8,5.4,6.2,7.4,8.5,10.2,11,13], [58,67,61]),
    ('1/4', '12.5', 3.2, 1.6, [3.7,4.1,4.8,6.8,7.7,9.3,10.6,12.8,13.7,16.2], [69,74,68])
]
for size, capacity, bore, passage, flows, angles in bb_rows:
    products.append({
        'id': f'cyco-bb-{size.replace("/", "-")}-{capacity.replace(".", "-")}', 'brand': 'CYCO', 'series': 'BB',
        'code': f'BB series / {size}″ / capacity {capacity}', 'title': 'BB Series Full Cone',
        'record_level': 'capacity_family', 'pattern': 'full_cone', 'capacity_size': capacity,
        'materials': [], 'connections': [connection(size, 'chưa ghi chuẩn', 'unspecified')],
        'bore_diameter_mm': bore, 'free_passage_mm': passage,
        'flow_points': points([.4,.5,.7,1.5,2,3,4,6,7,10], flows),
        'angle_points': [{'pressure_bar': p, 'angle_deg': a} for p, a in zip([.5,1.5,6], angles) if a is not None],
        'fluid': 'water', 'source_id': 'cyco-bb', 'source_page': 1,
        'notes': ['Hồ sơ theo hàng Capacity Size của dòng BB; các thân BG/BBG/B/BB có mức sẵn có khác nhau trong bảng.',
                  'Datasheet này chưa gắn rõ chuẩn ren, chiều ren và mác vật liệu cho từng hàng; chưa tự gán mã đặt hàng.']
    })
af_rows = [
    ('1/8','0.37',[1.1,1.4,2.1,3,3.4,4.2,4.5]),
    ('1/8','0.5',[1.4,1.9,2.6,4,4.6,5.6,6]),
    ('1/8','0.75',[2.2,2.9,4.2,5.9,6.8,8.4,9]),
    ('1/4','1',[2.9,3.8,5.6,7.9,9.1,11.2,12.1]),
    ('1/4','1.5',[4.3,5.7,8.3,11.8,13.7,16.8,18.1]),
    ('1/4','2',[5.8,7.7,11.2,15.8,18.2,22,24]),
    ('1/4','2.5',[7.2,9.5,13.9,19.7,23,28,30]),
    ('3/8','3',[8.8,11.6,17,24,27,34,36]),
    ('3/8','3.5',[10.4,13.7,20,28,32,39,42]),
    ('3/8','4',[11.9,15.7,23,32,36,45,48]),
    ('3/8','4.5',[12.9,17.1,25,36,41,50,54]),
    ('3/8','5',[14.4,19.1,28,39,46,56,60])
]
for size, capacity, flows in af_rows:
    products.append({
        'id': f'cyco-af-{size.replace("/", "-")}-{capacity.replace(".", "-")}', 'brand': 'CYCO', 'series': 'AF',
        'code': f'AF / {size}″ / capacity {capacity}', 'title': 'AF Hollow Cone',
        'record_level': 'capacity_family', 'pattern': 'hollow_cone', 'capacity_size': capacity,
        'angle_options_deg': [120,150,180], 'angle_reference_pressure_bar': .7,
        'materials': [material('stainless_generic')],
        'connections': [connection(size, 'NPT'), connection(size, 'BSPT')],
        'flow_points': points([.4,.7,1.5,3,4,6,7], flows), 'fluid': 'water',
        'source_id': 'cyco-af', 'source_page': 1,
        'notes': ['Góc 120° / 150° / 180° là các lựa chọn nắp hướng dòng ở 0,7 bar; chưa có góc tại áp suất khác.',
                  'Mã vật liệu SS được ghi trong ví dụ đặt hàng; chưa có mác inox cụ thể.']
    })
cc_rows = [
    ('11001', .66, [.12,.23,.32,.39,.46,.51,.56,.60,.72,1,1.3], [94,110,121,124]),
    ('110015', .79, [.19,.34,.48,.59,.68,.76,.84,.90,1.1,1.5,2], [97,110,121,124]),
    ('11002', .91, [.25,.46,.64,.79,.91,1,1.1,1.2,1.4,2,2.7], [98,110,120,123]),
    ('11003', 1.1, [.37,.68,.97,1.2,1.4,1.5,1.7,1.8,2.2,3.1,4], [99,110,120,123]),
    ('11004', 1.3, [.50,.91,1.3,1.6,1.8,2,2.2,2.4,2.9,4.1,5.4], [100,110,119,122]),
    ('11005', 1.4, [.62,1.1,1.6,2,2.3,2.5,2.8,3,3.6,5.1,6.7], [100,110,118,122]),
    ('11006', 1.6, [.75,1.4,1.9,2.4,2.7,3.1,3.3,3.6,4.3,6.1,8.1], [101,110,117,122]),
    ('11008', 1.8, [1,1.8,2.6,3.2,3.6,4.1,4.5,4.8,5.8,8.2,10.8], [102,110,117,121])
]
for capacity, diameter, flows, angles in cc_rows:
    products.append({
        'id': 'cyco-cc-' + capacity, 'brand': 'CYCO', 'series': 'CC', 'code': 'CC ' + capacity,
        'title': 'CC Flat Fan', 'record_level': 'catalogue_type', 'pattern': 'flat_fan',
        'nominal_angle_deg': 110, 'angle_reference_pressure_bar': 3, 'equivalent_orifice_diameter_mm': diameter,
        'materials': [], 'connections': [connection('1/8', 'NPT'), connection('1/4', 'NPT')],
        'flow_points': points([.3,1,2,3,4,5,6,7,10,20,35], flows),
        'angle_points': [{'pressure_bar': p, 'angle_deg': a} for p, a in zip([1.5,3,6,14], angles)],
        'fluid': 'water', 'source_id': 'cyco-flat-fan', 'source_page': 1,
        'notes': ['Nhập thân CC, cột NPT 1/8″ và 1/4″ của bảng; không tự gộp các thân CC-L, CC-N, CC-M.',
                  'Đường kính trong bảng là đường kính lỗ tương đương, được lưu riêng với đường kính lỗ thực.',
                  'Tài liệu này chưa ghi vật liệu cho từng mã.']
    })

assert len({p['id'] for p in products}) == len(products), 'Duplicate nozzle IDs'
for product in products:
    assert product['flow_points'] and product['source_page'] > 0
    assert all(point['pressure_bar'] > 0 and point['flow_l_min'] > 0 for point in product['flow_points'])

sources = []
for source_id, title, url in SOURCES:
    path = SRC / f'{source_id}.pdf'
    sources.append({'id': source_id, 'title': title, 'short_title': title.split(' – ')[0], 'url': url,
                    'local_file': f'sources/nozzles/{path.name}', 'retrieved_date': '2026-10-29',
                    'sha256': hashlib.sha256(path.read_bytes()).hexdigest(),
                    **({'publisher_index_url': 'https://www.cycospraynozzle.com/document-download/'} if source_id.startswith('cyco') else {})})
data = {
    'schema_version': 1, 'retrieved_date': '2026-10-29',
    'scope': 'Các mã/biến thể catalogue đã nhập từ 7 tài liệu của 3 hãng; chưa phải toàn bộ catalogue hoặc danh sách tồn kho.',
    'brands': [{'id':'Lechler', 'label':'Lechler', 'country':'Đức'}, {'id':'CYCO','label':'CYCO / Changyuan','country':'Trung Quốc'}, {'id':'PNR Italia','label':'PNR Italia','country':'Ý'}],
    'sources': sources, 'products': products,
    'counts': dict(Counter(p['brand'] for p in products)),
    'data_rules': ['Không gán giới hạn áp suất thiết kế từ dải áp suất tra lưu lượng.',
                   'Không giả định tiêu chuẩn ren, vật liệu hay mức tồn kho nếu tài liệu không ghi rõ.',
                   'Chỉ quy đổi lưu lượng bằng công thức hãng trong dải cho phép; các dòng sai khác giữ điểm gốc.',
                   'Không tự kết luận sản phẩm các hãng thay thế trực tiếp cho nhau.']
}
(APP / 'nozzle-data.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
(APP / 'nozzle-data.js').write_text('window.NOZZLE_DATA = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
report = {'products': len(products), 'counts': data['counts'], 'sources': len(sources),
          'water_flow_points': sum(len(p['flow_points']) for p in products),
          'source_quality_flags': [{'id': p['id'], 'flags': p['quality_flags']} for p in products if p.get('quality_flags')]}
(APP / 'nozzle-import-report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps(report, ensure_ascii=True, indent=2))
