"""Cuts the seven Casablanca districts, the back lane and the terraces in assets/gemini-2026-12-26 down to game size, for src/districts.js.
Originals are never changed. Run from the project folder: python3 tools/cut-districts.py (needs Pillow)."""
from PIL import Image

SRC, W, H = 'assets/gemini-2026-12-26/', 1194, 512
# room: file, the line people walk on in the shrunken picture (the same numbers as FLOOR in src/districts.js)
ROOMS = {'bab': ('bab-marrakech', 456), 'marche': ('marche-central', 424), 'ville': ('centre-ville', 462), 'twin': ('twin-center', 458),
         'cathedrale': ('cathedrale', 452), 'corniche': ('hassan-ii-waterfront', 400), 'cfc': ('cfc', 474), 'back': ('back-lane', 446), 'terraces': ('terraces', 432)}
# Where tram rails cross the road, the road below this row is stretched; elsewhere the paving is mirrored.
ROAD = {'ville': 484, 'cfc': 494}
# Towers behind places where people fight: left, right, top, bottom. The sky on both sides closes over them.
TOWERS = {'bab': [(366, 398, 116, 196)], 'marche': [(884, 908, 194, 252)]}
for room, (name, floor) in ROOMS.items():
    im = Image.open(f'{SRC}casa-{name}-night.jpeg').convert('RGB').resize((W, H), Image.LANCZOS); px = im.load()
    for x0, x1, y0, y1 in TOWERS.get(room, []):
        for y in range(y0, y1):
            a, b = ([sum(px[x + i, y][c] for i in range(4)) / 4 for c in range(3)] for x in (x0 - 5, x1 + 1))
            for x in range(x0, x1): t = (x - x0) / (x1 - x0); px[x, y] = tuple(round(p + (q - p) * t) for p, q in zip(a, b))
    out = Image.new('RGB', (W, floor + 80)); out.paste(im, (0, 0))  # 80 rows of paving below the walking line, like every other street
    k = out.height - H
    if room in ROAD: y = ROAD[room]; out.paste(im.crop((0, y, W, H)).resize((W, out.height - y), Image.LANCZOS), (0, y))
    elif k > 0: out.paste(im.crop((0, H - k, W, H)).transpose(Image.FLIP_TOP_BOTTOM), (0, H))
    out.quantize(256, Image.Quantize.MAXCOVERAGE, kmeans=3, dither=Image.Dither.NONE).save(f'assets/casa/{room}.png', optimize=True)
