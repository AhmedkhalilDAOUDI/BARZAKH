"""Cuts the 26 December jinn and guardian sheets (4 x 4 poses: waiting, walking, blow, hurt to fallen) down to game size.
Run from the project folder: python3 tools/cut-jinn.py   Needs Pillow. Originals are never changed.
Writes assets/enemies/<name>.png: 4 columns; rows 4-7 repeat only the parts that shine. Hoofed people have no shining rows. Prints cell and sole."""
import sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageChops, ImageDraw

D = 'assets/gemini-2026-12-26/'
# name: sheet, height of the standing figure in the game, cell, sole, shine
SHEETS = {
    'keeper': ('boss-doorkeeper-new.png', 134, 190, 180), 'warden': ('boss-rabat-warden-new.png', 134, 190, 180), 'antaeus': ('boss-tangier-antaeus-new.png', 134, 190, 180), 'aisha': ('boss-lalla-aisha-new.png', 124, 180, 170),
    'boughattat': ('boss-boughattat-new.png', 122, 190, 180), 'mule': ('boss-mule-of-graves-new.png', 116, 180, 170), 'ghoula': ('boss-ghoula-new.png', 128, 190, 180),
    'stalker': ('jinn-medina-stalker.png', 66, 96, 88), 'ambusher': ('jinn-rooftop-ambusher.png', 58, 96, 88), 'sentinel': ('jinn-goat-sentinel.png', 70, 96, 88), 'charger': ('jinn-goat-charger.png', 72, 96, 88),
    'guardian': ('jinn-heavy-guardian.png', 78, 108, 98), 'ash': ('jinn-ash-caster.png', 70, 96, 88), 'sand': ('jinn-desert-caster.jpeg', 72, 104, 94), 'illusionist': ('jinn-illusionist.png', 72, 96, 88),
    'h-rachid': ('jinn-hidden-rachid.png', 60, 84, 88), 'h-fatna': ('jinn-hidden-fatna.png', 60, 84, 88), 'h-zahra': ('jinn-hidden-zahra.png', 60, 84, 88), 'h-hassan': ('jinn-hidden-hassan.png', 60, 84, 88), 'h-batoul': ('jinn-hidden-lalla-batoul.png', 60, 84, 88), 'h-driss': ('jinn-hidden-driss.png', 60, 84, 88),
}


def lift(im):
    """The one sheet that came as a JPEG stands on white: everything pale joined to the edge goes, and so do the pale gaps the limbs shut in."""
    im = im.convert('RGB'); mark = im.copy(); px = mark.load()
    for x in range(0, im.width, 8):
        for y in (0, 511, 1023, 1535, 2047):
            if min(px[x, y]) > 235: ImageDraw.floodfill(mark, (x, y), (255, 0, 255), thresh=60)
    r, g, b = im.split(); lo = ImageChops.darker(ImageChops.darker(r, g), b); m = mark.split()
    gone = ImageChops.multiply(ImageChops.multiply(m[0].point(lambda v: 255 if v == 255 else 0), m[1].point(lambda v: 255 if v == 0 else 0)), m[2].point(lambda v: 255 if v == 255 else 0))
    gone = ImageChops.lighter(gone, lo.point(lambda v: 255 if v > 226 else 0)); out = im.convert('RGBA'); out.putalpha(ImageChops.invert(gone)); return out


def cut(name):
    sheet, high, cell, sole = SHEETS[name]; im = Image.open(D + sheet); im = lift(im) if im.mode == 'RGB' else im.convert('RGBA'); solid = im.getchannel('A').point(lambda a: 255 if a > 170 else 0)
    at = lambda i: (i % 4 * 512, i // 4 * 512, i % 4 * 512 + 512, i // 4 * 512 + 512)
    def box(i):  # ignoring sparks and drips smaller than a finger
        b = solid.crop(at(i)).resize((64, 64), Image.BOX).point(lambda v: 255 if v > 150 else 0).getbbox(); return [v * 8 for v in b]
    first = box(0); k = high / (first[3] - first[1]); size = round(512 * k); people = name[:2] == 'h-'; rows = 4 if people else 8
    out = Image.new('RGBA', (cell * 4, cell * rows if not people else 92 * 4)); step = 92 if people else cell
    for i in range(16):
        small = im.crop(at(i)).convert('RGBa').resize((size, size), Image.BOX).convert('RGBA'); small.putalpha(solid.crop(at(i)).resize((size, size), Image.BOX).point(lambda a: 255 if a > 127 else 0))
        x0, _, x1, y1 = box(i); mid = (x0 + x1) / 2 if i < 8 or people else 256 + ((first[0] + first[2]) / 2 - 256)
        body = Image.new('RGBA', (cell, step)); body.paste(small, ((40 if people else cell // 2) - round(mid * k), sole - round(y1 * k)))
        out.paste(body, (i % 4 * cell, i // 4 * step))
        if people: continue
        r, g, b, a = body.split(); hi = ImageChops.lighter(ImageChops.lighter(r, g), b); lo = ImageChops.darker(ImageChops.darker(r, g), b)
        shine = ImageChops.multiply(ImageChops.multiply(hi.point(lambda v: 255 if v > 185 else 0), ImageChops.subtract(hi, lo).point(lambda v: 255 if v > 95 else 0)), a)
        out.paste(Image.merge('RGBA', [c.point(lambda v: v * 6 // 10) for c in (r, g, b)] + [shine]), (i % 4 * cell, (i // 4 + 4) * cell))
    out.quantize(220, Image.FASTOCTREE, dither=0).save(f'assets/{"casa" if people else "enemies"}/{name}.png', optimize=True); return f'{name}: cell {cell} sole {sole} scale {k:.3f}'


def key():
    """What the Doorkeeper lets fall at the end of his chain: his own key, bit down, and two links of the chain. Both from his first pose."""
    im = Image.open(D + SHEETS['keeper'][0]).convert('RGBA'); hard = lambda p: (p.putalpha(p.getchannel('A').point(lambda v: 255 if v > 120 else 0)), p)[1]
    part = im.crop((364, 74, 476, 222)); ImageDraw.Draw(part).rectangle((0, 60, 18, 148), fill=(0, 0, 0, 0)); part = part.rotate(11, Image.BICUBIC, expand=True).transpose(Image.FLIP_TOP_BOTTOM); part = part.crop(part.getchannel('A').point(lambda v: 255 if v > 120 else 0).getbbox())
    hard(part.resize((round(part.width * 0.46), round(part.height * 0.46)), Image.LANCZOS)).save('assets/enemies/key.png', optimize=True)
    link = im.crop((104, 302, 134, 366)); hard(link.resize((9, 19), Image.LANCZOS)).save('assets/enemies/link.png', optimize=True)


if __name__ == '__main__':
    with ProcessPoolExecutor(4) as pool: print('\n'.join(pool.map(cut, sys.argv[1:] or SHEETS)))
    key()
