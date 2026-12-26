"""Cuts the Old Medina ghoul sheet (4 x 4 poses, 512 px cells) down to game size.
Run from the project folder: python3 tools/cut-ghoul.py   Needs Pillow.
Writes assets/ghoul-medina.png: 4 columns of 96 x 90, feet at (48, 84); rows 4-7 repeat only the fire and the eyes."""
from PIL import Image

sheet, K, CW, CH, SOLE = Image.open('assets/old-medina-ghoul-gemini.png').convert('RGBA'), 6, 96, 90, (48, 84)
out = Image.new('RGBA', (CW * 4, CH * 8))
for i in range(16):
    c, r = i % 4, i // 4
    cell = sheet.crop((c * 512, r * 512, c * 512 + 512, r * 512 + 512))
    solid = cell.getchannel('A').point(lambda a: 255 if a > 200 else 0)
    x0, _, x1, y1 = solid.getbbox()
    small = cell.resize((512 // K, 512 // K), Image.BOX)
    edge = solid.resize(small.size, Image.BOX).point(lambda a: 255 if a > 127 else 0)
    small.putalpha(edge)
    # poses are lined up on the feet: the shadow under them is the widest thing at the bottom of the cell
    foot = solid.crop((0, y1 - 24, 512, y1)).getbbox()
    at = (c * CW + SOLE[0] - round((foot[0] + foot[2]) / 2 / K), r * CH + SOLE[1] - round(y1 / K))
    body = Image.new('RGBA', (CW, CH)); body.paste(small, (at[0] - c * CW, at[1] - r * CH), small)
    glow = Image.new('RGBA', (CW, CH))
    for y in range(CH):
        for x in range(CW):
            R, G, B, A = body.getpixel((x, y))
            if A and R > 205 and R - B > 90: glow.putpixel((x, y), (R * 3 // 4, G * 3 // 4, B * 3 // 4, 255))
    out.paste(body, (c * CW, r * CH)); out.paste(glow, (c * CW, (r + 4) * CH))
out.save('assets/ghoul-medina.png', optimize=True)
print(out.size)
