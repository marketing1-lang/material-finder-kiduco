"""Đọc bảng có ô gộp trong PDF dạng chữ (không scan) dựa vào vị trí chữ + nét kẻ vector.

Bảng chọn (duty table) của catalogue Nara Samyang: hàng = tỉ số truyền, cột = công suất (hoặc cỡ hộp); một nhãn chiếm
một ô gộp kéo dài nhiều hàng / cột. Cách đọc:
  - các cột của nhãn = những ô tiêu đề có tâm nằm giữa hai nét dọc bao quanh nhãn;
  - các hàng của nhãn = những nhãn hàng có tâm nằm giữa nét ngang gần nhất phía trên và phía dưới nhãn.
Nhãn không thuộc cột / hàng nào → để rỗng, người gọi phải kiểm tra (không đoán).
"""
import re


def segments(page, min_len=3):
    vs, hs = [], []
    for d in page.get_drawings():
        for it in d['items']:
            if it[0] == 'l':
                a, b = it[1], it[2]
                if abs(a.x - b.x) < 0.8 and abs(a.y - b.y) >= min_len:
                    vs.append((a.x, min(a.y, b.y), max(a.y, b.y)))
                elif abs(a.y - b.y) < 0.8 and abs(a.x - b.x) >= min_len:
                    hs.append((a.y, min(a.x, b.x), max(a.x, b.x)))
            elif it[0] == 're':
                r = it[1]
                if r.width < 40 and r.height < 16:  # nhãn nhỏ đóng khung (vd. "주차기") nằm trong ô, không phải nét kẻ bảng
                    continue
                vs += [(r.x0, r.y0, r.y1), (r.x1, r.y0, r.y1)]
                hs += [(r.y0, r.x0, r.x1), (r.y1, r.x0, r.x1)]
    return vs, hs


def bounds_x(vs, x, y, tol=1.0):
    left = max((s[0] for s in vs if s[0] < x - tol and s[1] - tol <= y <= s[2] + tol), default=None)
    right = min((s[0] for s in vs if s[0] > x + tol and s[1] - tol <= y <= s[2] + tol), default=None)
    return left, right


def bounds_y(hs, x, y, tol=1.0):
    top = max((s[0] for s in hs if s[0] < y - tol and s[1] - tol <= x <= s[2] + tol), default=None)
    bottom = min((s[0] for s in hs if s[0] > y + tol and s[1] - tol <= x <= s[2] + tol), default=None)
    return top, bottom


def text_items(page, clip, words=False):
    """[(x0,y0,x1,y1,text)] theo dòng PDF (mặc định) hoặc theo từng chữ (words=True)."""
    if words:
        return [tuple(w[:5]) for w in page.get_text('words', clip=clip)]
    out = []
    for b in page.get_text('dict', clip=clip)['blocks']:
        for l in b.get('lines', []):
            t = ''.join(s['text'] for s in l['spans']).strip()
            if t:
                out.append((*l['bbox'], t))
    return out


lines_of_words = text_items


def duty_table(page, clip, header_re, row_re, label_re, row_x_max, words=False, header_y_max=None, sub_re=None):
    """Trả về (headers, rows, labels).
    headers: [{text,x0,x1,y,subs:[{text,x}]}]; rows: [(y,text)]; labels: [{label,columns:[(header,sub)],rows:[(y,text)],x,y}].
    sub_re: nhãn cột con (vd. HT / LP / VT) nằm dưới tiêu đề chính."""
    vs, hs = segments(page)
    items = text_items(page, clip, words)
    headers = []
    for x0, y0, x1, y1, t in items:
        if re.fullmatch(header_re, t) and (header_y_max is None or y1 <= header_y_max):
            cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
            l, r = bounds_x(vs, cx, cy)
            headers.append({'text': t, 'x0': l, 'x1': r, 'y': cy, 'subs': []})
    sub_words = []
    if sub_re:
        for x0, y0, x1, y1, t in text_items(page, clip, True):
            if re.fullmatch(sub_re, t) and (header_y_max is None or y1 <= header_y_max):
                cx = (x0 + x1) / 2
                h = next((h for h in headers if h['x0'] is not None and h['x0'] <= cx <= h['x1']), None)
                if h:
                    h['subs'].append({'text': t, 'x': cx})
                    sub_words.append((cx, (y0 + y1) / 2, t, h['text']))
    head_bottom = max([h['y'] for h in headers] + [s[1] for s in sub_words]) if headers else 0
    rows = [((y0 + y1) / 2, t) for x0, y0, x1, y1, t in items if x1 <= row_x_max and (y0 + y1) / 2 > head_bottom + 2 and re.fullmatch(row_re, t)]
    labels = []
    for x0, y0, x1, y1, t in items:
        cy = (y0 + y1) / 2
        if x0 <= row_x_max or cy <= head_bottom + 2 or not re.fullmatch(label_re, t):
            continue
        cx = (x0 + x1) / 2
        cl, cr = bounds_x(vs, cx, cy)
        cols = []
        if cl is not None and cr is not None:
            if sub_words:
                cols = [(hd, st) for sx, sy, st, hd in sub_words if cl - 1 <= sx <= cr + 1]
            else:
                cols = [(h['text'], None) for h in headers if h['x0'] is not None and cl - 1 <= (h['x0'] + h['x1']) / 2 <= cr + 1]
        if not cols:  # ô nằm trong cột con hẹp của một tiêu đề rộng → tiêu đề chứa tâm nhãn
            cols = [(h['text'], None) for h in headers if h['x0'] is not None and h['x1'] is not None and h['x0'] <= cx <= h['x1']]
        top, bottom = bounds_y(hs, cx, cy)
        rs = [(ry, rt) for ry, rt in rows if top is not None and bottom is not None and top < ry < bottom]
        labels.append({'label': t, 'columns': cols, 'rows': rs, 'x': cx, 'y': cy})
    return headers, rows, labels
