"""Cuts the townspeople sheets of assets/gemini-2026-12-26 into casa/folk.png, and the seven men of the night crew into casa/crew.png.
Originals are never changed. Run from the project folder: python3 tools/cut-folk.py (needs Pillow).
Every cell is 84 x 92 with the feet at (40, 88). src/cast.js says who stands in which row."""
import runpy, sys
from PIL import Image

W, H, FX, FY = 84, 92, 40, 88


def stand(cell, k, cut=70):
    """One figure, shrunk by k, standing on its own feet."""
    solid = cell.getchannel('A').point(lambda v: 255 if v > 90 else 0); half = solid.resize((cell.width // 4, cell.height // 4), Image.BOX).point(lambda v: 255 if v > 200 else 0)
    x0, y0, x1, y1 = [v * 4 for v in half.getbbox()]; feet = solid.crop((x0, y1 - (y1 - y0) // 14, x1, y1)).getbbox()
    small = cell.convert('RGBa').resize((round(cell.width * k), round(cell.height * k)), Image.LANCZOS).convert('RGBA'); small.putalpha(small.getchannel('A').point(lambda v: 0 if v < cut else min(255, round(v * 1.25))))
    out = Image.new('RGBA', (W, H)); out.paste(small, (FX - round((x0 + (feet[0] + feet[2]) / 2) * k), FY - round(y1 * k))); return out


def hoofed(man, goat, i):
    """The same man as his double: the shoes go, and the feet of the painted jinn sheet come out from under the hem. Rows 7 to 13 of crew.png."""
    q = [0, 1, 4, 5, 7, 8, 0, 1][i]; feet = goat.crop((q % 4 * W, q // 4 * H + 78, q % 4 * W + W, q // 4 * H + 90)); body = man.copy(); body.paste((0, 0, 0, 0), (0, 82, W, H))
    mid = lambda im: (im.getbbox()[0] + im.getbbox()[2]) // 2; out = Image.new('RGBA', (W, H)); shoes = man.crop((0, 82, W, H)); out.paste(feet, (mid(shoes) - mid(feet), 78)); out.alpha_composite(body); return out


def main():
    out = Image.new('RGBA', (W * 4, H * 24)); r = 0
    for name in ['casa-women', 'folk-rabat-tangier', 'folk-tangier-chaouen', 'folk-chaouen-fes', 'folk-atlas', 'folk-desert']:
        sheet = Image.open(f'assets/gemini-2026-12-26/{name}.png').convert('RGBA'); c = sheet.width // 4
        for row in range(4):
            for i in range(4):
                cell = sheet.crop((i * c, row * c, (i + 1) * c, (row + 1) * c)); out.paste(stand(cell, 0.134), (i * W, r * H))
            r += 1
    out.quantize(256, Image.FASTOCTREE, dither=0).save('assets/casa/folk.png', optimize=True)

    sys.argv = ['parts']; casa = runpy.run_path('tools/cut-casa.py', run_name='parts')
    im, found = casa['figures'](Image.open('assets/gemini-quest-npc-sprites.jpeg').convert('RGB'), [(i * 148 + 20, i * 148 + 168) for i in range(10)], 150)
    out = Image.new('RGBA', (W * 8, H * 14)); goat = Image.open('assets/casa/h-hassan.png').convert('RGBA')
    for r, row in enumerate([8, 2, 7, 6, 5, 4, 3]):  # Karim, Bouchaib, Nabil, Said, Taher, Lahcen, Hachem
        for i, box in enumerate(found[row][:8]):
            cell = im.crop(box)
            if row in (5, 7):  # paper shut in between a robe and a walking stick
                px = cell.load()
                for y in range(cell.height // 2, cell.height):
                    for x in range(cell.width):
                        if min(px[x, y][:3]) > 196 and max(px[x, y][:3]) - min(px[x, y][:3]) < 20: px[x, y] = (0, 0, 0, 0)
            man = stand(cell, 0.46, 110); out.paste(man, (i * W, r * H)); out.paste(hoofed(man, goat, i), (i * W, (r + 7) * H))
    out.quantize(256, Image.FASTOCTREE, dither=0).save('assets/casa/crew.png', optimize=True)


if __name__ == '__main__': main()
