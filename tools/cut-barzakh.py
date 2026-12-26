"""Cuts assets/gemini-2026-12-26: the menu's sigil, title and city, and the three night streets joined into Casablanca's long street.
Originals are never changed. Run from the project folder: python3 tools/cut-barzakh.py (needs Pillow)."""
from PIL import Image

SRC, S = 'assets/gemini-2026-12-26/', 0.4
im = Image.open(SRC + 'barzakh-sigil-logo.png').convert('RGBA')
im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
im.resize((960, round(im.height * 960 / im.width)), Image.LANCZOS).save('assets/sigil.png', optimize=True)
im = Image.open(SRC + 'barzakh-readable-title-logo.png').convert('RGBA')
im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
im.resize((960, round(im.height * 960 / im.width)), Image.LANCZOS).save('assets/title-name.png', optimize=True)
Image.open(SRC + 'casa-title-citywide.jpeg').convert('RGB').resize((1920, 1080), Image.LANCZOS).save('assets/title-city.jpg', quality=88)

# ---- the long street: 3 x 1194, all brought to one walking line ----
W, FLOOR = 1194, 448
OWN = [440, 448, 428]  # where each picture's own walking line is
# Minarets behind places where people fight: left, right, top, bottom. The sky on both sides closes over them.
TOWERS = [[(860, 916, 92, 156)], [(452, 500, 128, 234), (958, 1002, 134, 204), (1016, 1060, 128, 208)], [(546, 588, 212, 294)]]
out = Image.new('RGB', (W * 3, FLOOR + 80))
for n in range(3):
    im = Image.open(f'{SRC}casa-street-{n + 1}-night.jpeg').convert('RGB').resize((W, 512), Image.LANCZOS); px = im.load()
    for x0, x1, y0, y1 in TOWERS[n]:
        for y in range(y0, y1):
            a, b = ([sum(px[x + i, y][c] for i in range(4)) / 4 for c in range(3)] for x in (x0 - 5, x1 + 1))
            for x in range(x0, x1): t = (x - x0) / (x1 - x0); px[x, y] = tuple(round(p + (q - p) * t) for p, q in zip(a, b))
    if n == 2:  # the open trench stays behind; the pavement of the same picture goes on in front of it, where people walk
        strip = im.crop((20, 424, 284, 512))
        for i, x in enumerate(range(284, W, 264)): im.paste(strip if i % 2 else strip.transpose(Image.FLIP_LEFT_RIGHT), (x, 424))
    dy = FLOOR - OWN[n]
    if dy: out.paste(im.crop((0, 0, W, 1)).resize((W, dy)), (n * W, 0))
    out.paste(im, (n * W, dy))
    if dy + 512 < out.height: k = out.height - dy - 512; out.paste(im.crop((0, 512 - k, W, 512)).transpose(Image.FLIP_TOP_BOTTOM), (n * W, dy + 512))
# the sky and the paving run into each other where two pictures meet; the houses simply stand side by side
px = out.load()
for seam, sky in ((W, 84), (W * 2, 100)):
    for y in list(range(sky)) + list(range(FLOOR, out.height)):
        a, b = px[seam - 41, y], px[seam + 40, y]
        for x in range(seam - 40, seam + 40): t = (x - seam + 40) / 80; k = 1 - abs(2 * t - 1); m = [p + (q - p) * t for p, q in zip(a, b)]; px[x, y] = tuple(round(v * (1 - k) + w * k) for v, w in zip(px[x, y], m))
out.quantize(256, dither=Image.Dither.NONE).save('assets/regions/casa.png', optimize=True)
