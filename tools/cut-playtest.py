"""Cuts the ten sheets of assets/gemini-playtest-20261226 down to game size. Originals are never changed.
Run from the project folder: python3 tools/cut-playtest.py (needs Pillow). It writes
  casa/modern.png       84 x 92 cells, feet at (40, 88): 12 modern people, 4 modern jinn, 4 people of the old quarter
  casa/faces-new.png    two portraits taken from those same bodies
  casa/climb.png        the climbing pieces; KIT in src/marks.js says where each one lies
  hero-alim.png         112 x 96 cells, feet at (56, 90): sheet A in columns 0-15, sheet B in 16-31
Not cut: the guerab. His sheet has no blows, and two of its climbing poses are cut off at the lower edge."""
import runpy
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageDraw

D = 'assets/gemini-playtest-20261226/'
opened = lambda f: Image.open(D + f + '.png').convert('RGBA')
cell_of = lambda im, i: im.crop((i % 4 * 512, i // 4 * 512, i % 4 * 512 + 512, i // 4 * 512 + 512))


def clean(cell):
    """Takes away the grey floor shadow, the grey dust, and every loose speck, so that nothing floats when the figure leaves the ground."""
    px = cell.load(); w, h = cell.size; foot = cell.getchannel('A').point(lambda v: 255 if v > 170 else 0).getbbox()[3]
    grey = lambda c: c[3] and max(c[:3]) - min(c[:3]) < 24 and 84 < c[0] < 190
    for y in range(foot - 26, h):
        x = 0
        while x < w:  # a shadow is a long flat run of grey; the light on a shoe is a short one
            n = x
            while n < w and grey(px[n, y]): n += 1
            if n - x > 15:
                for k in range(x, n): px[k, y] = (0, 0, 0, 0)
            x = max(n, x + 1)
    solid = cell.getchannel('A').point(lambda v: 255 if v > 110 else 0); mark = solid.copy(); best = (0, None); seen = 1
    for y in range(0, h, 4):
        for x in range(0, w, 4):
            if mark.getpixel((x, y)) == 255:
                ImageDraw.floodfill(mark, (x, y), seen); n = mark.histogram()[seen]; best = max(best, (n, seen)); seen = min(seen + 1, 250)
    body = mark.point(lambda v, k=best[1]: 255 if v == k else 0); out = Image.new('RGBA', cell.size); out.paste(cell, (0, 0), body); return out


def hero():
    W, H, OX, OY, k = 112, 96, 56, 90, 0.149; out = Image.new('RGBA', (W * 32, H))
    for s, name in enumerate(['08-alim-hero-a', '09-alim-hero-b']):
        sheet = opened(name)
        for i in range(16):
            cell = cell_of(sheet, i)
            if s and i == 1:  # the painted trail of the staff would hang still in the air; the game draws its own where the blow lands
                p = cell.load()
                for x in range(345, 512):
                    for y in range(0, round(283 + (x - 307) * 0.55)): p[x, y] = (0, 0, 0, 0)
            if not (s and i == 4): cell = clean(cell)  # the parry keeps its sparks
            else:
                sparks = cell.crop((330, 0, 512, 250)); cell = clean(cell); cell.alpha_composite(sparks, (330, 0))
            solid = cell.getchannel('A').point(lambda v: 255 if v > 170 else 0); x0, y0, x1, y1 = solid.getbbox()
            low = solid.crop((0, max(y0, y1 - 150), 512, y1)).getbbox(); mid = (low[0] + low[2]) / 2 if i not in (10, 11, 12) or s else (x0 + x1) / 2
            small = cell.convert('RGBa').resize((round(512 * k), round(512 * k)), Image.LANCZOS).convert('RGBA'); small.putalpha(small.getchannel('A').point(lambda v: 255 if v > 120 else 0))
            frame = Image.new('RGBA', (W, H)); frame.paste(small, (OX - round(mid * k), OY - round(y1 * k))); out.paste(frame, ((s * 16 + i) * W, 0))
    out.quantize(200, Image.FASTOCTREE, dither=0).save('assets/hero-alim.png', optimize=True)


def people():
    stand = runpy.run_path('tools/cut-folk.py', run_name='parts')['stand']; W, H = 84, 92; out = Image.new('RGBA', (W * 4, H * 20)); r = 0
    for name in ['03-cfc-office-npcs', '04-urban-commuters', '05-service-workers', '06-modern-hidden-jinn', '07-missing-traditional-npcs']:
        sheet = opened(name)
        for row in range(4):
            for i in range(4): out.paste(stand(clean(cell_of(sheet, row * 4 + i)), 0.138), (i * W, r * H))
            r += 1
    out.quantize(256, Image.FASTOCTREE, dither=0).save('assets/casa/modern.png', optimize=True)
    old = opened('07-missing-traditional-npcs'); faces = Image.new('RGBA', (84, 176))  # Maalem Barka, then Ba Hmad
    for i, (x, y) in enumerate([(162, 40), (160, 40)]):
        c = cell_of(old, (i + 1) * 4).crop((x, y, x + 176, y + 184)); faces.paste(c.resize((84, 88), Image.LANCZOS), (0, i * 88))
    faces.save('assets/casa/faces-new.png', optimize=True)


# name, sheet, box on the sheet, size in the game. The boxes repeat without a seam.
PIECES = [
    ('stone', 0, (563, 213, 973, 284), (40, 7)), ('wood', 0, (1075, 1586, 1485, 1645), (42, 6)), ('steel', 1, (546, 796, 992, 836), (68, 6)),
    ('ladder', 0, (1192, 230, 1368, 372), (20, 16)), ('ropes', 0, (1704, 180, 1880, 348), (16, 15)), ('steps', 1, (737, 208, 829, 375), (16, 29)), ('rung', 1, (1264, 1596, 1376, 1630), (13, 4)),
]


def climb():
    a, b = opened('01-medina-traversal'), opened('02-cfc-traversal'); out = Image.new('RGBA', (72, 120)); y = 0
    for name, sheet, box, size in PIECES:
        piece = (a, b)[sheet].crop(box).convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA'); piece.putalpha(piece.getchannel('A').point(lambda v: 255 if v > 110 else 0))
        out.paste(piece, (0, y)); print(f'{name}: [{0}, {y}, {size[0]}, {size[1]}]'); y += size[1] + 1
    out.crop((0, 0, 72, y)).save('assets/casa/climb.png', optimize=True)


if __name__ == '__main__':
    with ProcessPoolExecutor(3) as pool:
        for job in [pool.submit(f) for f in (hero, people, climb)]: job.result()
