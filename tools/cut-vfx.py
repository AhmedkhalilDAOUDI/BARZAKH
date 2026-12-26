"""Cuts the water and sound of assets/gemini-attack-cast-vfx.jpeg into assets/vfx.png: what the guerab and the Gnawa
musician send out. Two rows (water, sound) of four 56 px cells: in flight, stronger, striking, fading.
The row with the hand and the signs is left alone. Run from the project folder: python3 tools/cut-vfx.py (needs Pillow)."""
from PIL import Image

CELL, W, H = 56, 2688 // 8, 1512 // 4
# row, column on the sheet (from 0), longest side in the game
CUTS = [[(0, 4, 26), (0, 4, 38), (0, 5, 50), (0, 6, 50)], [(1, 1, 30), (1, 1, 44), (1, 0, 48), (1, 7, 48)]]
src = Image.open('assets/gemini-attack-cast-vfx.jpeg').convert('RGB')
out = Image.new('RGBA', (CELL * 4, CELL * 2))
for y, row in enumerate(CUTS):
    for x, (r, c, size) in enumerate(row):
        im = src.crop((c * W, r * H + 60, c * W + W, r * H + H))
        solid = im.convert('L').point(lambda v: 255 if v > 62 else 0)
        im, solid = im.crop(solid.getbbox()), solid.crop(solid.getbbox())
        k = size / max(im.size)
        to = (max(1, round(im.width * k)), max(1, round(im.height * k)))
        # the colour of the light alone, without the dark paper around it
        cover = solid.resize(to, Image.BOX)
        lit = Image.composite(im, Image.new('RGB', im.size), solid).resize(to, Image.BOX)
        for j in range(to[1]):
            for i in range(to[0]):
                a = cover.getpixel((i, j))
                if a > 70:
                    out.putpixel((x * CELL + (CELL - to[0]) // 2 + i, y * CELL + (CELL - to[1]) // 2 + j), tuple(min(255, v * 255 // a) for v in lit.getpixel((i, j))) + (255,))
out.save('assets/vfx.png', optimize=True)
