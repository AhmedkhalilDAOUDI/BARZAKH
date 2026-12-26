"""Cuts the Gemini street, interior, portrait and animal sheets of the six regions down to game size. Run from the project folder: python3 tools/cut-regions.py   Needs Pillow.
Writes assets/regions/. Street and room positions are read off prints 2576 px wide, the same numbers src/regions.js uses."""
import os, runpy, sys
from PIL import Image, ImageDraw
from collections import deque
OUT, K, G = 'assets/regions/', 0.4, 400
os.makedirs(OUT, exist_ok=True)
src = lambda n: Image.open('assets/' + n).convert('RGB')
save = lambda im, n: (im.quantize(200, Image.FASTOCTREE, dither=0) if im.mode == 'RGBA' else im.quantize(200)).save(OUT + n + '.png', optimize=True)


def dim(im, ok, seeds, k, s):
    """Daylight joined to the seeds becomes night: every pixel ok() accepts is multiplied by k."""
    w, h = im.size; px = im.load(); q = deque(); seen = bytearray(w * h)
    for x, y in seeds: q.append((round(x * s), round(y * s)))
    while q:
        x, y = q.popleft()
        if 0 <= x < w and 0 <= y < h and not seen[y * w + x] and ok(px[x, y]):
            seen[y * w + x] = 1; q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    mask = Image.frombytes('L', (w, h), bytes(255 if v else 0 for v in seen))
    im.paste(Image.merge('RGB', [c.point(lambda v, m=m: int(v * m)) for c, m in zip(im.split(), k)]), (0, 0), mask)
    return im


def room(sheet, x0, y0, x1, y1, floor, s):
    im = sheet.crop([round(v * s) for v in (x0, y0, x1, y1)]); im = im.resize((round(im.width * K), round(im.height * K)), Image.LANCZOS)
    up = 48 if s > 1.1 else 0  # a street keeps some sky above the level's top, for the highest ledges
    out = Image.new('RGB', (im.width, 480 + up), (14, 11, 20)); top = up + round(G - (floor - y0) * s * K); out.paste(im, (0, top))
    if top + im.height < 480 + up and up: out.paste(im.transpose(Image.FLIP_TOP_BOTTOM), (0, top + im.height))  # a street's wall goes on below the picture
    return out


NIGHT = (0.16, 0.2, 0.36)
STREETS = {'rabat': ('expanded-streets', 990), 'tangier': ('expanded-streets', 1000), 'chefchaouen': ('expanded-streets', 1020), 'fes': ('expanded-streets', 1000), 'atlas': ('expanded-paths', 1000), 'erg-chebbi': ('expanded-paths', 1000)}
S, I = 2986 / 2576, 2688 / 2576
for name, (kind, floor) in STREETS.items():
    im = src(f'gemini-{name}-{kind}.jpeg')
    if name == 'erg-chebbi':  # the two landing stages meet, so that nobody walks on water
        box = [round(v * S) for v in (1062, 974, 1172, 1024)]; deck = im.crop(box); x = round(1178 * S); end = round(1396 * S)
        while x < end: part = deck.crop((0, 0, min(deck.width, end - x), deck.height)); im.paste(part, (x, box[1])); x += deck.width
    save(room(im, 0, 0, 2576, 1104, floor, S), f'{name}-street')

# ---- the long streets: the night backgrounds, each as wide as its street ----
# name: width of the whole picture, width kept, floor line, and the ground as painted: (x, y) from left to right.
# The rules need one flat floor, so every column is stretched between SKYLINE and the ground to meet it. Nothing above SKYLINE moves.
SKYLINE = 0.38
LONG = {
    'rabat': (1740, 1740, 665, [(300, 634), (385, 665)]),
    'tangier': (1720, 1720, 656, [(300, 628), (378, 656), (1192, 656), (1245, 622), (1390, 622), (1430, 634)]),
    'chefchaouen': (1700, 1700, 656, [(305, 619), (400, 654), (1108, 656), (1220, 634), (1330, 656)]),
    'fes': (1740, 1740, 665, [(305, 636), (385, 665), (705, 665), (748, 694), (1085, 694), (1122, 665)]),
    'atlas': (2125, 1750, 820, [(290, 772), (405, 820)]),
    'erg-chebbi': (1760, 1760, 672, [(310, 640), (388, 672)]),
}
def level(im, floor, ground):
    out = Image.new('RGB', im.size); top = round(im.height * SKYLINE)
    for x in range(im.width):
        i = next((n for n, q in enumerate(ground) if q[0] > x), len(ground)); a, b = ground[max(0, i - 1)], ground[min(i, len(ground) - 1)]
        y = round(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])) if a != b else a[1]
        col = im.crop((x, 0, x + 1, im.height)); out.paste(col.crop((0, 0, 1, top)), (x, 0))
        out.paste(col.crop((0, top, 1, y)).resize((1, floor - top), Image.NEAREST), (x, top)); out.paste(col.crop((0, y, 1, im.height)), (x, floor))
        for q in range(floor + im.height - y, im.height): out.putpixel((x, q), im.getpixel((x, 2 * im.height - 1 - y - (q - floor))) if 0 <= 2 * im.height - 1 - y - (q - floor) < im.height else (14, 11, 20))
    for a, b in zip(ground, ground[1:]):  # paving under a levelled flight of steps is laid again from the flat stretch beside it
        if abs(b[1] - a[1]) > 25: n = b[0] - a[0] + 8; x = b[0] + 4 if b[1] > a[1] else a[0] - 4 - n; out.paste(out.crop((x, floor - 2, x + n, im.height)), (a[0] - 4, floor - 2))
    return out
for name, (w, keep, floor, ground) in LONG.items():
    im = src(f'gemini-{name}-background.jpeg'); im = level(im.resize((w, round(im.height * w / im.width)), Image.LANCZOS), floor, ground)
    out = Image.new('RGB', (keep, floor + 80), (14, 11, 20)); out.paste(im, (0, 0))
    if im.height < floor + 80: out.paste(im.crop((0, 2 * im.height - floor - 80, w, im.height)).transpose(Image.FLIP_TOP_BOTTOM), (0, im.height))
    if name == 'chefchaouen':  # a minaret stood beside the street, where people fight: the mist on its right and the houses on its left go on across it
        out.paste(out.crop((833, 324, 895, 418)).transpose(Image.FLIP_LEFT_RIGHT), (895, 324)); out.paste(out.crop((948, 250, 990, 324)).transpose(Image.FLIP_LEFT_RIGHT), (906, 250))
    save(out, name)

# name: (left, top, right, bottom, floor), then daylight to put out
HOUSES = {
    'rabat': [('salon', (52, 52, 1238, 705, 650), [(125, 450)]), ('barber', (1338, 52, 2398, 705, 650), [(1400, 450)]), ('fort', (52, 770, 1238, 1432, 1360), [(620, 800), (425, 1100), (642, 1100), (115, 1090), (115, 1250)]), ('store', (1305, 770, 2560, 1432, 1360), [])],
    'tangier': [('home', (50, 50, 1255, 692, 650), [(505, 330), (470, 410), (920, 215)]), ('cafe', (1322, 50, 2527, 692, 650), [(1680, 310), (1850, 310), (2015, 310)]), ('depot', (50, 755, 1255, 1398, 1360), []), ('lighthouse', (1322, 755, 2527, 1398, 1360), [(1685, 880), (2200, 1080)])],
    'chefchaouen': [('house', (82, 82, 1246, 686, 645), [(145, 450), (1190, 450)]), ('weaver', (1328, 82, 2495, 686, 640), [(1385, 450), (2435, 450)]), ('loft', (82, 765, 1162, 1368, 1345), [(145, 1150), (412, 1080)]), ('spring', (1328, 765, 2495, 1368, 1270), [])],
    'fes': [('riad', (73, 97, 1243, 679, 640), []), ('tannery', (1334, 97, 2370, 679, 655), [(1702, 370), (1918, 370), (2130, 350)]), ('salon', (73, 770, 1115, 1355, 1310), []), ('library', (1334, 770, 2503, 1355, 1320), [])],
    'atlas': [('house', (70, 72, 1252, 690, 640), [(570, 350), (900, 230)]), ('kitchen', (1324, 72, 2342, 690, 635), []), ('refuge', (70, 760, 1252, 1378, 1325), []), ('cave', (1340, 780, 2500, 1378, 1310), [])],
    'erg-chebbi': [('house', (54, 55, 1260, 696, 640), [(128, 400), (375, 300), (655, 300), (930, 270), (140, 230)]), ('inn', (1315, 55, 2522, 696, 635), []), ('tent', (54, 752, 1260, 1394, 1350), [(170, 1120), (1140, 1120)]), ('hall', (1315, 752, 2355, 1394, 1345), [(1900, 765)])],
}
for name, rooms in HOUSES.items():
    sheet = src(f'gemini-{name}-interiors.jpeg')
    for what, box, seeds in rooms:
        if seeds: dim(sheet, lambda p: min(p) > 120 and max(p) > 165 and p[2] > p[0] - 60, seeds, NIGHT, I)
        save(room(sheet, *box, I), f'{name}-{what}')

# ---- six people and five animals, cut the same way as in Casablanca ----
sys.argv = ['parts']; casa = runpy.run_path('tools/cut-casa.py', run_name='parts')
figures, shrink = casa['figures'], casa['shrink']
im, found = figures(src('gemini-quest-npc-sprites.jpeg'), [(i * 148 + 20, i * 148 + 168) for i in range(10)], 150)
out = Image.new('RGBA', (84 * 3, 92 * 6))
for r, row in enumerate([8, 0, 5, 3, 7, 4]):
    for c, i in enumerate([0, 1, 5]):
        x0, y0, x1, y1 = found[row][i]; p = shrink(im.crop((x0, y0, x1, y1)), round((x1 - x0) * 0.46), round((y1 - y0) * 0.46)); out.paste(p, (c * 84 + 40 - round(min(x1 - x0, 70) * 0.23), r * 92 + 88 - p.height))
save(out, 'people')
im, found = figures(src('gemini-rural-wildlife.jpeg'), [(60, 360), (360, 650), (650, 900), (900, 1210), (1210, 1500)], 60); print('wildlife', [len(f) for f in found])
out = Image.new('RGBA', (128 * 8, 104 * 5))
for r, (k, row) in enumerate(zip([0.36, 0.2, 0.2, 0.32, 0.2], found)):
    base = sorted(b[3] for b in row)[len(row) // 2]
    for c, (x0, y0, x1, y1) in enumerate(row[:8]):
        p = shrink(im.crop((x0, y0, x1, y1)), round((x1 - x0) * k), round((y1 - y0) * k)); out.paste(p, (c * 128 + 64 - p.width // 2, r * 104 + 98 - p.height + min(0, round((y1 - base) * k))))
save(out, 'wildlife')

# ---- portraits: 84 x 88, silent on the left and speaking on the right ----
order = ['hassan', 'zahra', 'allal', 'driss', 'mehdi', 'ghita', 'yamina', 'abdeslam', 'rhimou', 'larbi', 'rachid', 'tamou', 'hammou', 'itto', 'bilmawen', 'moha', 'zineb', 'salem', 'zhor', 'maalem', 'guerrab', 'rahma', 'aghali']
def runs(a, least):
    """Stretches of a mask's columns or rows that hold something."""
    out, start = [], None
    for i, v in enumerate(list(a) + [0]):
        if v and start is None: start = i
        if not v and start is not None:
            if i - start > least: out.append((start, i))
            start = None
    return out
faces = []
for name in ['regional', 'old-medina']:
    im = Image.open(f'assets/gemini-{name}-npc-portraits.png').convert('RGBA'); solid = im.getchannel('A').point(lambda v: 255 if v > 200 else 0)
    bands = runs([v > 0 for v in solid.resize((1, im.height), Image.BOX).tobytes()], 60); rows = []
    for a, b in bands: rows.append([(x0, a, x1, b) for x0, x1 in runs([v > 0 for v in solid.crop((0, a, im.width, b)).resize((im.width, 1), Image.BOX).tobytes()], 60)])
    print(name, [len(r) for r in rows])
    for i in range(0, len(rows), 2): faces += [(im, p, q) for p, q in zip(rows[i], rows[i + 1])]
out = Image.new('RGBA', (168, 88 * len(faces)))
for r, (im, *pair) in enumerate(faces):
    for c, box in enumerate(pair):
        k = min(84 / (box[2] - box[0]), 88 / (box[3] - box[1])); p = shrink(im.crop(box), round((box[2] - box[0]) * k), round((box[3] - box[1]) * k)); out.paste(p, (c * 84 + 42 - p.width // 2, r * 88 + 88 - p.height))
save(out, 'faces'); assert len(faces) == len(order)

# ---- six keepsakes, 30 x 30 each, and the map of the country with its frame cut off ----
im = src('gemini-keepsake-icons.jpeg'); W = im.width / 740; out = Image.new('RGBA', (180, 30))
for i, (x, y) in enumerate([(66, 28), (287, 28), (508, 28), (66, 222), (287, 222), (508, 222)]):  # feather, clay bird, khamsa, bowl, fibula, bone
    p = im.crop([round(v * W) for v in (x + 18, y + 18, x + 149, y + 149)]); w, h = p.size; px = p.load(); ground = px[2, 2]; away = bytearray(w * h); q = deque([(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)])
    while q:
        a, b = q.popleft()
        if 0 <= a < w and 0 <= b < h and not away[b * w + a] and max(abs(v - g) for v, g in zip(px[a, b], ground)) < 12: away[b * w + a] = 1; q.extend(((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)))
    if i == 4: away = bytearray(max(abs(v - g) for v, g in zip(q, ground)) < 14 for q in (px[n % w, n // w] for n in range(w * h)))  # the ring of the fibula is open
    p.putalpha(Image.frombytes('L', (w, h), bytes(0 if v else 255 for v in away))); box = p.getchannel('A').getbbox(); p = p.crop(box); k = 28 / max(p.size); p = shrink(p, round(p.width * k), round(p.height * k)); out.paste(p, (i * 30 + 15 - p.width // 2, 15 - p.height // 2))
save(out, 'keepsakes')
im = src('gemini-morocco-world-map.jpeg'); W = im.width / 1100; save(im.crop([round(v * W) for v in (150, 45, 1070, 565)]).resize((396, 224), Image.LANCZOS), 'morocco')
