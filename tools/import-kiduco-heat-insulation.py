"""Đọc trang sản phẩm vật liệu chịu nhiệt trên kiduco.com.vn vào database/_incoming/heat-insulation/ (nhập một lần).

    python tools/import-kiduco-heat-insulation.py

Ra:
  database/_incoming/heat-insulation/kiduco-pages.json   — mỗi trang: tiêu đề, mục mô tả (đoạn / gạch đầu dòng), bảng thông số
                                                          (giữ ô gộp colspan), ảnh sản phẩm, URL, ngày đọc.
  database/sources/kiduco/heat-insulation/<slug>.txt      — nội dung chính của trang (văn bản) để đối chiếu.
Không suy diễn thông số; chỉ chép nguyên văn. Bông gốm dạng giấy / tấm / khối / chăn bị loại theo quyết định chủ dự án (2026-11-26).
"""
import html
import json
import pathlib
import re
import sys
import urllib.request
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'database' / '_incoming' / 'heat-insulation'
ARCHIVE = ROOT / 'database' / 'sources' / 'kiduco' / 'heat-insulation'
BASE = 'https://www.kiduco.com.vn'
CATEGORY_PAGES = ['vai-ceramic-chiu-nhiet', 'vai-thuy-tinh-chiu-nhiet', 'vai-soi-silica-chong-chay', 'kinh-quan-sat-chiu-nhiet', 'ao-cach-nhiet']
EXCLUDED = {  # bông gốm — không thuộc 6 danh mục cách nhiệt
    'bong-gom-cach-nhiet-dang-giay-kiduco-ceramic-fiber-paper', 'bong-gom-cach-nhiet-dang-tam-kiduco-ceramic-fiber-board',
    'bong-gom-dang-khoi-kiduco-ceramic-fiber-moudle', 'chan-soi-gom-cach-nhiet-kiduco-ceramic-fiber-blanket'}
UA = {'User-Agent': 'Mozilla/5.0 (KIDUCO Material Finder data import)'}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
        return r.read().decode('utf-8', 'replace')


class Page(HTMLParser):
    """Lấy h1, ảnh sản phẩm, và trong vùng mô tả (div.tab-content.rte đầu tiên): tiêu đề mục, đoạn, gạch đầu dòng, bảng."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title, self.images, self.blocks, self.tables = '', [], [], []
        self.stack, self.in_h1, self.desc_depth, self.desc_done = [], False, 0, False
        self.buf, self.kind = None, None
        self.table, self.row, self.cell, self.colspan = None, None, None, 1

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        cls = a.get('class') or ''
        if tag == 'h1':
            self.in_h1 = True
        if tag == 'img':
            src = a.get('data-src') or a.get('src') or ''
            if '/products/' in src and '/thumb/large/' in src or ('/products/' in src and 'product-image' in ' '.join(s for s in self.stack)):
                self.images.append(src)
            if self.desc_depth and '/files/' in src and not re.search(r'zalo|logo|icon', src):
                self.blocks.append({'type': 'image', 'src': src})
        if tag == 'div':
            self.stack.append(cls)
            if self.desc_depth:
                self.desc_depth += 1
            elif not self.desc_done and 'tab-content' in cls and 'rte' in cls:
                self.desc_depth = 1
        if not self.desc_depth:
            return
        if tag == 'table':
            self.table = []
        elif tag == 'tr' and self.table is not None:
            self.row = []
        elif tag in ('td', 'th') and self.row is not None:
            self.cell, self.colspan = [], int(a.get('colspan') or 1)
        elif self.table is None and tag in ('h2', 'h3', 'h4', 'p', 'li'):
            self.buf, self.kind = [], {'h2': 'heading', 'h3': 'heading', 'h4': 'heading', 'p': 'para', 'li': 'item'}[tag]
        elif tag == 'br' and self.cell is not None:
            self.cell.append('\n')

    def handle_endtag(self, tag):
        if tag == 'h1':
            self.in_h1 = False
        if tag == 'div':
            if self.stack:
                self.stack.pop()
            if self.desc_depth:
                self.desc_depth -= 1
                if not self.desc_depth:
                    self.desc_done = True
        if not self.desc_depth and tag != 'div':
            return
        if tag in ('td', 'th') and self.cell is not None and self.row is not None:
            text = re.sub(r'[ \t\r\f\v]+', ' ', ''.join(self.cell)).strip()
            text = re.sub(r'\s*\n\s*', '\n', text)
            self.row.append({'text': text, 'colspan': self.colspan} if self.colspan > 1 else text)
            self.cell = None
        elif tag == 'tr' and self.row is not None and self.table is not None:
            if any((c['text'] if isinstance(c, dict) else c) for c in self.row):
                self.table.append(self.row)
            self.row = None
        elif tag == 'table' and self.table is not None:
            if self.table:
                self.tables.append(self.table)
                self.blocks.append({'type': 'table', 'index': len(self.tables) - 1})
            self.table = None
        elif tag in ('h2', 'h3', 'h4', 'p', 'li') and self.buf is not None:
            text = re.sub(r'\s+', ' ', ''.join(self.buf)).strip()
            if text:
                self.blocks.append({'type': self.kind, 'text': text})
            self.buf = None

    def handle_data(self, data):
        if self.in_h1:
            self.title += data
        if self.cell is not None:
            self.cell.append(data)
        elif self.buf is not None:
            self.buf.append(data)


def product_links(slug):
    body = get(f'{BASE}/{slug}')
    links = re.findall(r'<h3[^>]*class="[^"]*product-name[^"]*"[^>]*>\s*<a[^>]*href="([^"]+)"', body)
    links += re.findall(r'class="product-name"[^>]*>\s*<a[^>]*href="([^"]+)"', body)
    return [l.split('?')[0].strip('/') for l in dict.fromkeys(links)]


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    OUT.mkdir(parents=True, exist_ok=True)
    ARCHIVE.mkdir(parents=True, exist_ok=True)
    listed = {}
    for cat in CATEGORY_PAGES:
        for slug in product_links(cat):
            listed.setdefault(slug, []).append(cat)
    pages = []
    for slug, cats in sorted(listed.items()):
        if slug in EXCLUDED:
            continue
        url = f'{BASE}/{slug}'
        p = Page()
        p.feed(get(url))
        images = []
        for src in p.images:
            src = 'https:' + src if src.startswith('//') else src
            src = re.sub(r'/thumb/(large|medium|small|compact|grande)/', '/', src)
            if src not in images:
                images.append(src)
        text = '\n'.join(b.get('text', '') for b in p.blocks if b.get('text'))
        (ARCHIVE / f'{slug}.txt').write_text(f'{html.unescape(p.title.strip())}\n{url}\nĐọc ngày 2026-11-26\n\n{text}\n\n' +
                                             '\n\n'.join('\n'.join(' | '.join(c['text'] if isinstance(c, dict) else c for c in row) for row in t) for t in p.tables) + '\n', encoding='utf-8')
        pages.append({'slug': slug, 'url': url, 'listedIn': cats, 'title': html.unescape(p.title.strip()), 'retrievedAt': '2026-11-26',
                      'images': images[:4], 'blocks': p.blocks, 'tables': p.tables, 'archive': f'database/sources/kiduco/heat-insulation/{slug}.txt'})
        print(f'{slug}: {len(p.tables)} bảng, {len(p.blocks)} khối, {len(images)} ảnh')
    (OUT / 'kiduco-pages.json').write_text(json.dumps({'schemaVersion': 1, 'source': 'kiduco.com.vn', 'retrievedAt': '2026-11-26',
        'excluded': sorted(EXCLUDED), 'pages': pages}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'{len(pages)} trang')


if __name__ == '__main__':
    main()
