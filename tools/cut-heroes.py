"""Cuts assets/heroes-sheet.webp into assets/heroes.png: 26 frames by 4 outfits at half size, feet on one point,
with the blue light on its own rows underneath. Run from the project folder: python3 tools/cut-heroes.py (needs Pillow)."""
from PIL import Image

W, H, OX, OY, N = 112, 96, 56, 90, 26
COLS = [c - 172 for c in (200, 258, 316, 375, 462, 520, 576, 636, 692, 748, 826, 884, 940, 995, 1050, 1144, 1222, 1306, 1386, 1504, 1561, 1619, 1680, 1766, 1829, 1912)]
src = Image.open('assets/heroes-sheet.webp').convert('RGBA')
out = Image.new('RGBA', (W * N, H * 8))


def close(x):
    return min(range(N), key=lambda i: abs(COLS[i] - x))


def parts(cells):
    """Connected groups of a set of (x, y), corners included."""
    left = set(cells)
    while left:
        todo, got = [left.pop()], []
        while todo:
            x, y = todo.pop()
            got.append((x, y))
            for q in [(x + i, y + j) for i in (-1, 0, 1) for j in (-1, 0, 1)]:
                if q in left:
                    left.remove(q)
                    todo.append(q)
        yield got


for row in range(4):
    top = round(103 + row * 268.7)
    im = src.crop((172, top, 2000, top + 172))
    px = im.load()
    solid, blue, shade = set(), set(), {}
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a > 170:
                (blue if b > r + 38 and b > 125 and g > 85 and b >= g - 12 else solid).add((x, y))
            elif 60 < a and y > 145 and r < 90:
                shade.setdefault(y, []).append(x)
    # blue thread sewn into a shirt touches no empty space; light does
    light = []
    for p in parts(blue):
        s = set(p)
        open_ = sum(any(px[min(max(x + i, 0), im.width - 1), min(max(y + j, 0), im.height - 1)][3] < 90 for i, j in ((0, 3), (3, 0), (0, -3), (-3, 0))) for x, y in p)
        if open_ > len(p) * 0.2:
            light.append(p)
        else:
            solid |= s
    # the outfits share one set of columns, so a figure that light has cut in two still finds its own half
    body = [[] for _ in range(N)]
    for g in parts(solid):
        lo, hi = min(x for x, _ in g), max(x for x, _ in g)
        held = [i for i, c in enumerate(COLS) if lo < c < hi]
        if len(held) > 1:
            for i in held:
                body[i].append([c for c in g if min(held, key=lambda k: abs(COLS[k] - c[0])) == i])
        elif len(g) > 5:
            body[held[0] if held else close(sum(x for x, _ in g) / len(g))].append(g)
    big = [[c for g in b if len(g) > 60 for c in g] for b in body]
    box = [(min(x for x, _ in b), max(x for x, _ in b)) for b in big]
    glow = [[] for _ in range(N)]
    for g in light:
        lo, hi = min(x for x, _ in g), max(x for x, _ in g)
        if hi - lo < 95:
            glow[close((lo + hi) / 2)] += g
        else:
            for x, y in g:
                glow[close(x)].append((x, y))
    # feet: the middle of the shadow, on the lowest pixel of the figure
    dark = sorted({x for r_ in shade.values() for x in r_})
    for i, b in enumerate(body):
        mine = [x for x in dark if box[i][0] - 14 <= x <= box[i][1] + 14 and close(x) == i]
        cx = (mine[0] + mine[-1]) // 2 if mine and i < N - 1 else sum(box[i]) // 2
        base = max(y for _, y in big[i]) + 1
        for lit, cells in ((0, [c for g in b for c in g] + glow[i]), (4, glow[i])):
            sums = {}
            for x, y in cells:
                k = ((x - cx) // 2 + OX, (y - base) // 2 + OY)
                s = sums.setdefault(k, [0, 0, 0, 0])
                for c in range(3):
                    s[c] += px[x, y][c]
                s[3] += 1
            for (x, y), s in sums.items():
                if s[3] > 1 and 0 <= x < W and 0 <= y < H:
                    out.putpixel((i * W + x, (row + lit) * H + y), tuple(round(c / s[3]) for c in s[:3]) + (255,))
    # few colours, hard edges, like everything else on screen
    strip = out.crop((0, row * H, W * N, row * H + H))
    flat = strip.convert('RGB').quantize(56, dither=Image.Dither.NONE).convert('RGB')
    flat.putalpha(strip.getchannel('A'))
    out.paste(flat, (0, row * H))
    print(row + 1, 'heights', [round((max(y for _, y in b) - min(y for _, y in b)) / 2) for b in big])
out.save('assets/heroes.png', optimize=True)
