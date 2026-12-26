"""Cuts the Gemini sheets for Casablanca down to game size. Run from the project folder: python3 tools/cut-casa.py   Needs Pillow.
Writes assets/casa/: one picture per room (room width x 480, feet on y 400), kit-*.png street pieces, people.png and animals.png.
Sheet positions are in pixels of the original sheets. The matching collision is in src/rooms.js."""
from PIL import Image, ImageDraw, ImageFilter
from collections import deque

A, OUT, G, K = 'assets/', 'assets/casa/', 400, 0.4
src = lambda n: Image.open(A + n).convert('RGB')
KIT, CLIMB, STREET = src('gemini-modular-terrain-atlas.jpeg'), src('Gemini_Generated_Image_85cc5f63.jpeg'), src('Gemini_Generated_Image_6a848e25.jpeg')
QUARTERS, HOUSE, FOOD = src('Gemini_Generated_Image_14f4ae62.jpeg'), src('gemini-riad-shop-interiors.jpeg'), src('gemini-restaurant-bar-interiors.jpeg')
save = lambda im, n: (im.quantize(200, Image.FASTOCTREE, dither=0) if im.mode == 'RGBA' else im.quantize(200)).save(OUT + n, optimize=True)


def panel(sheet, x0, y0, x1, y1, floor, flip=False):
    """A painted room, scaled, with `floor` (sheet y) brought to the game's floor line."""
    im = sheet.crop((x0, y0, x1, y1)); w, h = round((x1 - x0) * K), round((y1 - y0) * K)
    im = im.resize((w, h), Image.LANCZOS)
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    out = Image.new('RGB', (w, 480), (14, 11, 20)); out.paste(im, (0, round(G - (floor - y0) * K)))
    return out


def night(sheet, arches):
    """Daylight in the windows becomes night. Each arch: middle, half width, top, springing line, sill."""
    mask = Image.new('L', sheet.size); d = ImageDraw.Draw(mask)
    for x, r, top, spring, sill in arches: d.ellipse((x - r, top, x + r, 2 * spring - top), fill=255); d.rectangle((x - r, spring, x + r, sill), fill=255)
    dark = Image.merge('RGB', [c.point(lambda v, k=k: int(v * k)) for c, k in zip(sheet.split(), (0.2, 0.25, 0.4))])
    return Image.composite(dark, sheet, mask)


def flood(im, ok, seeds):
    """Everything joined to the seeds and accepted by ok() becomes transparent."""
    w, h = im.size; px = im.load(); gone = bytearray(w * h); q = deque()
    def add(x, y):
        if 0 <= x < w and 0 <= y < h and not gone[y * w + x] and ok(px[x, y]): gone[y * w + x] = 1; q.append((x, y))
    for s in seeds: add(*s)
    while q:
        x, y = q.popleft(); add(x + 1, y); add(x - 1, y); add(x, y + 1); add(x, y - 1)
    return Image.frombytes('L', (w, h), bytes(0 if v else 255 for v in gone))


def cutout(im, holes=False, peel=3, top=256):
    """Lifts a piece off its pale sheet. The dark outline stops the fill; holes also clears paper that is shut in."""
    paper = lambda p: min(p) > 178 and max(p) - min(p) < 16 and max(p) < top  # top: white fur and feathers are brighter than grey paper
    w, h = im.size
    edge = [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)]
    if holes: edge += [(x, y) for x in range(0, w, 3) for y in range(0, h, 3)]
    if top < 256: edge += [(x, y) for x in range(2, w - 2, 3) for y in range(2, h - 2, 3) if all(abs(im.getpixel((x + i, y + j))[0] - 232) < 3 for i in (-2, 0, 2) for j in (-2, 0, 2))]
    alpha = flood(im, paper, edge)
    # the sheets are JPEGs: peel the pale ring the compression leaves outside each outline
    for _ in range(peel):
        rim, a, px = alpha.filter(ImageFilter.MinFilter(3)).load(), alpha.load(), im.load()
        for x, y in [(x, y) for y in range(h) for x in range(w) if a[x, y] and not rim[x, y] and min(px[x, y]) > 128 and max(px[x, y]) - min(px[x, y]) < 34]: a[x, y] = 0
    out = im.convert('RGBA'); out.putalpha(alpha); return out


def shrink(im, w, h):
    small = im.convert('RGBa').resize((w, h), Image.BOX).convert('RGBA')
    small.putalpha(small.getchannel('A').point(lambda a: 255 if a > 127 else 0)); return small


def figures(sheet, rows, least):
    """Finds the separate figures and sorts them into rows by where their middle falls."""
    im = cutout(sheet, top=238); half = cutout(sheet, peel=0, top=238).getchannel('A').resize((im.width // 4, im.height // 4), Image.BOX).point(lambda a: 255 if a > 60 else 0)
    px, seen, found = half.load(), set(), [[] for _ in rows]
    for y in range(half.height):
        for x in range(half.width):
            if not px[x, y] or (x, y) in seen: continue
            q, box = deque([(x, y)]), [x, y, x, y]; seen.add((x, y)); n = 0
            while q:
                a, b = q.popleft(); n += 1; box = [min(box[0], a), min(box[1], b), max(box[2], a), max(box[3], b)]
                for c in ((a + i, b + j) for i in (-1, 0, 1) for j in (-1, 0, 1)):
                    if 0 <= c[0] < half.width and 0 <= c[1] < half.height and px[c] and c not in seen: seen.add(c); q.append(c)
            if n < least: continue
            mid = (box[1] + box[3]) * 2
            for i, (a, b) in enumerate(rows):
                if a <= mid < b: found[i].append((box[0] * 4, box[1] * 4, box[2] * 4 + 4, box[3] * 4 + 4))
    return im, [sorted(f) for f in found]


def main():
    # ---- rooms ----
    save(panel(QUARTERS, 84, 817, 1284, 1430, 1385), 'cafe.png')
    save(panel(HOUSE, 65, 50, 1281, 712, 673), 'riad.png')
    save(panel(HOUSE, 75, 812, 1166, 1462, 1424), 'shop.png')
    save(panel(night(QUARTERS, [(2028, 104, 253, 372, 562)]), 1405, 83, 2168, 698, 668), 'flat.png')
    save(panel(night(HOUSE, [(1724, 39, 348, 396, 500), (1840, 38, 348, 396, 500), (2016, 74, 320, 398, 566)]), 1503, 58, 2628, 712, 668), 'sixth.png')
    save(panel(FOOD, 1386, 193, 2369, 713, 689), 'canteen.png')
    left, right = panel(QUARTERS, 1513, 817, 2494, 1430, 1403, flip=True), panel(HOUSE, 1518, 793, 2624, 1462, 1419)
    im = Image.new('RGB', (left.width + right.width, 480), (14, 11, 20)); im.paste(left, (0, 0)); im.paste(right, (left.width, 0))
    post = panel(HOUSE, 2619, 803, 2657, 1445, 1419); im.paste(post, (left.width - 8, 0)); save(im, 'cellar.png')
    print('cellar joins at', left.width, 'of', im.width)

    # Spice street keeps its walls; the painted daytime sky is taken out so the game's own night shows behind them.
    im = STREET.crop((0, 100, 2050, 1280)); w, h = im.size
    sky = lambda p: p[2] > 175 and p[2] - p[0] > 14 and p[1] > 150
    mask = flood(im, sky, [(x, 0) for x in range(0, 1000, 5)] + [(600, 300), (590, 270), (520, 330)] + [(x, y) for x in range(1300, 1700, 4) for y in range(0, 420, 4)])
    im = im.convert('RGBA'); im.putalpha(mask); small = shrink(im, round(w * K), round(h * K))
    out = Image.new('RGBA', (820, 480)); foot = round(G - 1000 * K); out.paste(small, (0, foot))
    for y in range(foot + small.height, 480): out.paste(small.crop((0, 2 * small.height - 1 - y + foot, 820, 2 * small.height - y + foot)), (0, y))
    save(out, 'spice.png')

    # ---- street pieces: name, sheet, box, height in the game ----
    for name, sheet, box, high, holes in [
        ('door', KIT, (84, 438, 230, 672), 84, 0), ('gate', KIT, (402, 106, 588, 379), 88, 0), ('shutter', KIT, (636, 438, 778, 604), 58, 0), ('lattice', KIT, (262, 440, 416, 592), 56, 0),
        ('plank', KIT, (1718, 836, 1858, 914), 26, 0), ('slab', KIT, (424, 842, 492, 884), 18, 2), ('stone', KIT, (88, 842, 156, 916), 30, 2), ('cope', KIT, (256, 1012, 324, 1088), 30, 2),
        ('crates', KIT, (1592, 636, 1722, 762), 46, 0), ('barrels', KIT, (1832, 600, 1966, 762), 56, 0), ('sacks', KIT, (1180, 680, 1280, 762), 28, 0), ('plant', KIT, (1996, 484, 2104, 648), 52, 0), ('bloom', KIT, (2114, 456, 2360, 762), 104, 1),
        ('lantern', KIT, (1346, 374, 1446, 488), 40, 1), ('awning', KIT, (1906, 96, 2118, 202), 42, 0), ('merlon', KIT, (1652, 372, 1868, 494), 44, 0),
        ('ladder', CLIMB, (410, 72, 494, 364), 100, 1), ('rope', CLIMB, (2444, 72, 2478, 354), 100, 0), ('holds', CLIMB, (2480, 468, 2606, 632), 56, 0), ('rubble', CLIMB, (2392, 1280, 2606, 1430), 48, 0)]:
        im = sheet.crop(box).convert('RGBA') if holes == 2 else cutout(sheet.crop(box), holes)  # 2: a tile, kept whole
        im = im.crop(im.getchannel('A').getbbox()); save(shrink(im, round(im.width * high / im.height), high), f'kit-{name}.png')

    # ---- people: waiting, waiting, talking; 84 x 92, feet at (40, 88) ----
    sheet = src('gemini-quest-npc-sprites.jpeg'); rows = [(i * 148 + 20, i * 148 + 168) for i in range(10)]
    im, found = figures(sheet, rows, 150); print('people', [len(f) for f in found])
    def dye(p, k):
        """The sheet has one woman. Her russet robe in another colour gives the other two their own look."""
        px = p.load()
        for y in range(19, p.height):
            for x in range(p.width):
                r, g, b, a = px[x, y]
                if a and r < 172 and r - b > 22 and r - g > 18: v = (r + g + b) / 3; px[x, y] = tuple(min(255, int(v * q)) for q in k) + (a,)
        return p


    out = Image.new('RGBA', (84 * 3, 92 * 5))
    for r, (row, tint) in enumerate([(9, 0), (6, 0), (1, 0), (9, (0.62, 1.12, 1.2)), (9, (1.3, 0.72, 1.1))]):  # Fatna, Ba Jilali, Idder, Lalla Batoul, Samira
        for c, i in enumerate([0, 1, 5]):
            x0, y0, x1, y1 = found[row][i]; k = 0.46; p = shrink(im.crop((x0, y0, x1, y1)), round((x1 - x0) * k), round((y1 - y0) * k)); p = dye(p, tint) if tint else p
            out.paste(p, (c * 84 + 40 - round(min(x1 - x0, 70) * k / 2), r * 92 + 88 - p.height))
    save(out, 'people.png')

    # ---- animals: eight poses each, 88 x 72, feet at (44, 66) ----
    sheet = src('Gemini_Generated_Image_1998dd7d.jpeg'); rows = [(90, 285), (285, 500), (500, 745), (745, 1015), (1015, 1200), (1200, 1500)]
    im, found = figures(sheet, rows, 60); print('animals', [len(f) for f in found])
    out = Image.new('RGBA', (88 * 8, 72 * 6))
    for r, (k, row) in enumerate(zip([0.115, 0.115, 0.17, 0.25, 0.1, 0.2], found)):
        base = sorted(b[3] for b in row)[len(row) // 2]
        for c, (x0, y0, x1, y1) in enumerate(row[:8]):
            p = shrink(im.crop((x0, y0, x1, y1)), max(1, round((x1 - x0) * k)), max(1, round((y1 - y0) * k)))
            out.paste(p, (c * 88 + 44 - p.width // 2, r * 72 + 66 - p.height + min(0, round((y1 - base) * k))))
    save(out, 'animals.png')


if __name__ == '__main__': main()
