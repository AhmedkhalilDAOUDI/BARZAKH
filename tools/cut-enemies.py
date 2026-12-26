"""Cuts the Gemini boss and caller sheets (4 x 4 poses, 512 px cells) down to game size. Run from the project folder: python3 tools/cut-enemies.py   Needs Pillow.
Writes assets/enemies/<name>.png: 4 columns, feet on one line; rows 4-7 repeat only the parts that shine."""
import os
from PIL import Image, ImageChops
os.makedirs('assets/enemies', exist_ok=True)

# name, sheet, height of the standing figure in the game, cell, sole
for name, sheet, high, cell, sole in [('mule', 'mule-of-graves', 104, 170, 160), ('ghoula', 'ghoula', 126, 170, 160), ('antaeus', 'antaeus', 132, 190, 180), ('aisha', 'lalla-aisha', 122, 170, 160),
                                      ('boughattat', 'boughattat', 118, 170, 160), ('warden', 'warden-of-the-hoard', 130, 180, 170), ('caller', 'ember-caller', 70, 96, 84)]:
    im = Image.open(f'assets/gemini-{sheet}.png').convert('RGBA'); solid = im.getchannel('A').point(lambda a: 255 if a > 200 else 0)
    at = lambda i: (i % 4 * 512, i // 4 * 512, i % 4 * 512 + 512, i // 4 * 512 + 512)
    first = solid.crop(at(0)).getbbox(); k = high / (first[3] - first[1]); line = first[3]; size = round(512 * k)
    out = Image.new('RGBA', (cell * 4, cell * 8))
    for i in range(16):
        small = im.crop(at(i)).convert('RGBa').resize((size, size), Image.BOX).convert('RGBA')
        small.putalpha(solid.crop(at(i)).resize((size, size), Image.BOX).point(lambda a: 255 if a > 127 else 0))
        body = Image.new('RGBA', (cell, cell)); body.paste(small, (cell // 2 - size // 2, sole - round(line * k)))
        r, g, b, a = body.split(); hi = ImageChops.lighter(ImageChops.lighter(r, g), b); lo = ImageChops.darker(ImageChops.darker(r, g), b)
        shine = ImageChops.multiply(ImageChops.multiply(hi.point(lambda v: 255 if v > 185 else 0), ImageChops.subtract(hi, lo).point(lambda v: 255 if v > 95 else 0)), a)
        glow = Image.merge('RGBA', [c.point(lambda v: v * 6 // 10) for c in (r, g, b)] + [shine])
        out.paste(body, (i % 4 * cell, i // 4 * cell)); out.paste(glow, (i % 4 * cell, (i // 4 + 4) * cell))
    out.quantize(220, Image.FASTOCTREE, dither=0).save(f'assets/enemies/{name}.png', optimize=True); print(name, out.size, 'cell', cell, 'sole', sole)
