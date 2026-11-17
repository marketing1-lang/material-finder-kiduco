"""Extract source text and positions; render reference pages for table verification."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tmp' / 'nozzle-deps'))
import pymupdf

sys.stdout.reconfigure(encoding='utf-8')
out = ROOT / 'tmp' / 'nozzle-extract'
out.mkdir(parents=True, exist_ok=True)
for path in (ROOT / 'app' / 'sources' / 'nozzles').glob('*.pdf'):
    try:
        doc = pymupdf.open(path)
        pages = []
        for i, page in enumerate(doc):
            pages.append({'page': i + 1, 'width': page.rect.width, 'height': page.rect.height,
                          'text': page.get_text(sort=True), 'words': page.get_text('words')})
        (out / (path.stem + '.json')).write_text(json.dumps(pages, ensure_ascii=False), encoding='utf-8')
        print(path.name, len(pages), 'pages', sum(len(p['text']) for p in pages), 'text characters')
        reference_pages = list(range(min(3, len(doc))))
        if path.name.startswith('pnr'):
            reference_pages += [24, 25, 51]
        for i in reference_pages:
            doc[i].get_pixmap(matrix=pymupdf.Matrix(1.5, 1.5)).save(out / f'{path.stem}-p{i+1}.png')
        if path.name == 'cyco-bb.pdf':
            doc[0].get_pixmap(matrix=pymupdf.Matrix(4, 4), clip=pymupdf.Rect(205, 322, 472, 463)).save(out / 'cyco-bb-table-top.png')
        if path.name == 'cyco-flat-fan.pdf':
            doc[0].get_pixmap(matrix=pymupdf.Matrix(4, 4), clip=pymupdf.Rect(136, 226, 460, 309)).save(out / 'cyco-flat-fan-table-top.png')
        assets = ROOT / 'app' / 'assets' / 'nozzles'
        assets.mkdir(parents=True, exist_ok=True)
        if path.name.startswith('lechler'):
            images = doc[0].get_images()
            if images:
                info = doc.extract_image(images[-1][0])
                (assets / f'{path.stem}.{info["ext"]}').write_bytes(info['image'])
    except Exception as exc:
        print(path.name, 'ERROR', str(exc))
