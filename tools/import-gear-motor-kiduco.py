"""Đọc các trang sản phẩm Động cơ & hộp số giảm tốc trên kiduco.com.vn (trang web, không tải file) → database/_incoming/gear-motor/kiduco-pages.json.

    python tools/import-gear-motor-kiduco.py

Lấy nguyên văn: tiêu đề, mọi bảng thông số (từng hàng, từng ô), đoạn mô tả chính, đường dẫn ảnh đại diện (chỉ ghi URL, không tải).
Danh sách trang lấy từ 3 danh mục KIDUCO (đọc lại mỗi lần chạy): động cơ điện Hyundai, động cơ giảm tốc Samyang, hộp số Samyang.
Danh mục Marzorati trên KIDUCO không có sản phẩm (kiểm tra 2026-11-30). Không suy diễn giá trị.
"""
import html
import json
import pathlib
import re
import sys
import time
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'database' / '_incoming' / 'gear-motor' / 'kiduco-pages.json'
BASE = 'https://www.kiduco.com.vn'
CATEGORIES = {
    'hyundai-motor': '/dong-co-dien-cong-nghiep-hyundai',
    'samyang-geared-motor': '/dong-co-giam-toc-nara-samyang-1',
    'samyang-reducer': '/hop-so-giam-toc-nara-samyang',
}
SKIP = re.compile(r'^/(dong-co-va-hop|dong-co-dien-cong-nghiep-hyundai|dong-co-giam-toc-nara-samyang(-1)?$|hop-so-giam-toc-nara-samyang$|dong-co-hop-so)')


def get(path):
    req = urllib.request.Request(BASE + path, headers={'User-Agent': 'Mozilla/5.0 (material-finder data import)'})
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.read().decode('utf-8', errors='replace')


def text(fragment):
    return html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', fragment))).strip()


def product_links(cat_path):
    links = []
    for page in range(1, 6):
        t = get(f'{cat_path}?page={page}')
        found = [h for h in re.findall(r'<h3[^>]*class="[^"]*product-name[^"]*"[^>]*>\s*<a[^>]+href="([^"]+)"', t)]
        if not found:
            found = [h for h in re.findall(r'class="product-name"[^>]*>\s*<a[^>]+href="([^"]+)"', t)]
        fresh = [h for h in found if h not in links and not SKIP.match(h)]
        if not fresh:
            break
        links += fresh
    return links


def page_data(path):
    t = get(path)
    title = text((re.search(r'<h1[^>]*>(.*?)</h1>', t, re.S) or re.search(r'<title>(.*?)</title>', t, re.S)).group(1))
    tables = []
    for tb in re.findall(r'<table.*?</table>', t, re.S):
        rows = []
        for r in re.findall(r'<tr.*?</tr>', tb, re.S):
            cells = [text(c) for c in re.findall(r'<t[dh][^>]*>.*?</t[dh]>', r, re.S)]
            if any(cells):
                rows.append(cells)
        # bỏ bảng giỏ hàng của theme
        if rows and not any('Bizweb' in c or 'Thành tiền' in c or 'TỔNG TIỀN' in c for row in rows for c in row):
            tables.append(rows)
    desc = re.search(r'<div[^>]*class="[^"]*(?:product-description|rte)[^"]*"[^>]*>(.*?)</div>\s*</div>', t, re.S)
    image = re.search(r'property="og:image" content="([^"]+)"', t)
    return {'url': BASE + path, 'title': title, 'tables': tables, 'description': text(desc.group(1))[:6000] if desc else '', 'imageUrl': image.group(1).replace('http://', 'https://') if image else None}


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    out = {'schemaVersion': 1, 'categoryId': 'gear-motor', 'retrievedAt': time.strftime('%Y-%m-%d'),
           'note': 'Chép nguyên văn từ trang KIDUCO (nhà phân phối). Giá trị chỉ có ở KIDUCO cần hãng xác nhận. Ảnh chỉ ghi URL, chưa tải.', 'groups': {}}
    for key, cat in CATEGORIES.items():
        pages = []
        for link in product_links(cat):
            pages.append(page_data(link))
            time.sleep(0.4)
        out['groups'][key] = {'categoryUrl': BASE + cat, 'pages': pages}
        print(key, len(pages), 'trang;', sum(len(p['tables']) for p in pages), 'bảng')
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
