"""Pixel art for Littlestar's album rewards (docs/knowledge/little-star.md, section 2).

Draws, deterministically, the textures the rewards use:
  - the star lamp's block atlas (textures/block/star_lamp.png, 16x16; the model
    kubejs/assets/starcrumbs/models/block/star_lamp.json maps its regions),
  - the pennant with a star (HUD font glyph U+E003, 18 stickers),
  - her sleepy face (HUD font glyph U+E004 and the counter texture, all three
    secrets),
  - the album cover and its gold twin (quest book, 36 stickers).
  uv run --with pillow tools/art/littlestar_rewards.py [repo_root]
It reuses the glyph drawing of sky_art.py and the star shape of album_art.py
(keep the three scripts in one folder). Outputs go under kubejs/assets/starcrumbs/
textures/ plus a preview sheet in tools/art/out/ (git-ignored).
"""
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import album_art  # noqa: E402
import sky_art  # noqa: E402

ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parents[1]
TEX = ROOT / "kubejs" / "assets" / "starcrumbs" / "textures"
hexc = sky_art.hexc

# Palette shared with the album art (album_art.py) and the HUD star.
GOLD_HI, GOLD, GOLD_LO = "fff4a0", "ffd23a", "e09a1c"
CREAM_HI, CREAM, CREAM_MID, CREAM_EDGE = "fffdf0", "fff3c4", "f7e1a0", "e8cc86"
FRAME, FRAME_HI, FRAME_LO = "d9a02c", "f3c85a", "b07818"


def save(img, rel):
    path = TEX / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path)
    return img


# ----------------------------------------------------------------- the lamp
LAMP_STAR = (
    "...##...",
    "..####..",
    "########",
    ".######.",
    "..####..",
    "..####..",
    ".##..##.",
    ".#....#.",
)


def lamp_glass():
    """12x12 pane of cream glass lit from within, a thin gold frame and a gold
    star in the middle with a soft glow behind it."""
    n = 12
    img = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    c = (n - 1) / 2
    for y in range(n):
        for x in range(n):
            d = math.hypot(x - c, y - c) / 7.6
            tone = CREAM_HI if d < 0.38 else CREAM if d < 0.68 else CREAM_MID if d < 0.95 else CREAM_EDGE
            img.putpixel((x, y), hexc(tone))
    for i in range(n):
        for (x, y) in ((i, 0), (i, n - 1), (0, i), (n - 1, i)):
            # Frame: light along the top, shaded along the bottom, the sides
            # alike, so the pane reads straight on every face of the block.
            tone = FRAME_HI if y == 0 else FRAME_LO if y == n - 1 else FRAME
            img.putpixel((x, y), hexc(tone))
    # The star, centred on the 10x10 inside the frame (cols and rows 2..9).
    fill = lambda x, y: 0 <= x < 8 and 0 <= y < 8 and LAMP_STAR[y][x] == "#"
    for y in range(8):
        for x in range(8):
            if not fill(x, y):
                continue
            tone = "ffd45a" if not fill(x, y - 1) else "c47410" if not fill(x, y + 1) else "efa020"
            img.putpixel((x + 2, y + 2), hexc(tone))
    return img


def lamp_band(w, tones):
    """A w x len(tones) gold band, one tone per row, rivets on the wide one."""
    img = Image.new("RGBA", (w, len(tones)), (0, 0, 0, 0))
    for y, t in enumerate(tones):
        for x in range(w):
            img.putpixel((x, y), hexc(t))
    if w >= 10:
        for x in range(1, w, 3):
            img.putpixel((x, 1), hexc("fff4a0"))
    return img


def lamp_atlas():
    """16x16 atlas, regions as the model uses them:
    (0,0)-(12,12) glass side, (0,12)-(10,14) base band, (0,14)-(8,16) cap band,
    (12,0)-(14,2) gold light, (14,0)-(16,2) gold dark, (12,2)-(14,4) cream."""
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    img.paste(lamp_glass(), (0, 0))
    img.paste(lamp_band(10, (GOLD, GOLD_LO)), (0, 12))
    img.paste(lamp_band(8, (GOLD_HI, GOLD)), (0, 14))
    for (x0, y0, c) in ((12, 0, "ffd860"), (14, 0, "c98a1c"), (12, 2, CREAM), (14, 2, CREAM_MID)):
        for y in range(2):
            for x in range(2):
                img.putpixel((x0 + x, y0 + y), hexc(c))
    return img


def lamp_front(atlas):
    """A front view as the model draws it (base, pane, cap), 16x16."""
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    img.alpha_composite(atlas.crop((0, 12, 10, 14)), (3, 14))
    img.alpha_composite(atlas.crop((0, 0, 12, 12)), (2, 2))
    img.alpha_composite(atlas.crop((0, 14, 8, 16)), (4, 0))
    return img


# ------------------------------------------------------------------- glyphs
def bunting_star():
    """The red pennant with a small gold star on it (HUD font U+E003)."""
    img = sky_art.bunting_glyph()
    star = (".#.", "###", ".#.")
    for y, row in enumerate(star):
        for x, ch in enumerate(row):
            if ch == "#":
                tone = "fff4a0" if y == 0 or (y == 1 and x == 0) else "ffd23a" if y == 1 else "e09a1c"
                img.putpixel((3 + x, 2 + y), hexc(tone))
    img.putpixel((4, 3), hexc("fffbe0"))
    return img


def star_sleepy():
    """Her sleepy face: closed eyes, cheeks, a tiny mouth and a z by her head
    (HUD font U+E004; the counter texture under the coin)."""
    fill = lambda x, y: 0 <= y < 9 and 0 <= x < 9 and sky_art.STAR_FILL[y][x] == "#"
    img = Image.new("RGBA", (11, 11), (0, 0, 0, 0))
    face = {(2, 5): "ff9a8a", (6, 5): "ff9a8a",           # cheeks
            (2, 4): "4a2a10", (3, 4): "4a2a10",           # closed eyes, two-pixel lids
            (5, 4): "4a2a10", (6, 4): "4a2a10",
            (4, 5): "a0603a"}                              # a small, sleepy mouth
    for y in range(9):
        for x in range(9):
            if not fill(x, y):
                continue
            tone = "fff4a0" if not fill(x, y - 1) else "e09a1c" if not fill(x, y + 1) else "ffd23a"
            if (x, y) in face:
                tone = face[(x, y)]
            img.putpixel((x + 1, y + 1), hexc(tone))
    sky_art.outline(img, hexc("6b3a0c"))
    # No "z": at 11 px it read as an "I" and tipped the glyph sideways; the
    # closed lids carry the sleep on their own.
    return img


# -------------------------------------------------------------------- cover
def cover(gold):
    """The album cover as a sticker booster pack, 33x40: a foil packet with
    crimped seals top and bottom, a big star on the front and a label band.
    Red while the album fills, gold (the rare foil) once it is complete.
    Every part is mirrored on the axis x 16 (pixel centres are x + 0.5, the
    convention of album_art.star_shape), so nothing sits crooked."""
    w, h, ax = 33, 40, 16
    if gold:
        foil = ("fff0a0", "ffe070", "ffd23a", "f4bc38", "e09a1c")
        seal, seal_lo, edge, star_line = "ffe98a", "fbd860", "a8680c", "8a5208"
        stars = ("ffffff", "fffbe0", "fff4c0", "ffeaa0", "ffe08a")
        band, band_ink = "fff8dc", "e09a1c"
    else:
        foil = ("ff9fb0", "f27a90", "e8607a", "d9506a", "c4485f")
        seal, seal_lo, edge, star_line = "ffb8c4", "f7a4b4", "7a2638", "b86a10"
        stars = ("ffe98a", "ffe070", "ffd755", "fbcb42", "f4bc38")
        band, band_ink = "fbf1da", "c4485f"
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    left, right = 1, w - 2                       # body columns 1..31, axis 16
    crimp = 4                                    # seal rows at each end
    for y in range(h):
        for x in range(left, right + 1):
            sealed = y < crimp or y >= h - crimp
            if sealed:
                # Soft ridged seal with rounded corners, no zigzag.
                if (y == 0 or y == h - 1) and x in (left, right):
                    continue
                tone = seal if (x - ax) % 2 == 0 else seal_lo
            else:
                # Foil: light at the top, deeper toward the bottom and the
                # sides, the same on both sides.
                t = (y - crimp) / (h - 2 * crimp)
                k = min(4, int(t * 4) + (1 if abs(x - ax) >= 13 else 0))
                tone = foil[k]
            img.putpixel((x, y), hexc(tone))
    # The pack's outline: sides and the line under/over each seal.
    for y in range(crimp - 1, h - crimp + 1):
        img.putpixel((left, y), hexc(edge))
        img.putpixel((right, y), hexc(edge))
    for x in range(left, right + 1):
        img.putpixel((x, crimp - 1), hexc(edge))
        img.putpixel((x, h - crimp), hexc(edge))
    # The big star, centred in the art area (rows 4..28).
    # Drawn by hand, row by row, as |dx| ranges from the axis: a rasterised
    # polygon left the legs falling straight down. Arms flat across row 13,
    # legs spreading outward from a notch at row 20.
    rows = {7: (0, 0), 8: (0, 1), 9: (0, 1), 10: (0, 2), 11: (0, 2), 12: (0, 3),
            13: (0, 9), 14: (0, 8), 15: (0, 7), 16: (0, 6), 17: (0, 5), 18: (0, 5),
            19: (0, 6), 20: (1, 6), 21: (2, 6), 22: (3, 7), 23: (4, 7), 24: (6, 7)}
    star = {(ax + s * d, y) for y, (a, b) in rows.items() for d in range(a, b + 1) for s in (-1, 1)}
    cy = 7
    for (x, y) in album_art.grow(star, 1) - star:
        img.putpixel((x, y), hexc(star_line))
    for (x, y) in star:
        t = min(1.0, max(0.0, (y - cy) / 18.0))
        img.putpixel((x, y), hexc(stars[min(4, int(t * 5))]))
    for (x, y) in ((ax, 10), (ax - 1, 11), (ax, 11), (ax + 1, 11), (ax, 12)):
        img.putpixel((x, y), hexc("ffffff"))
    # The label band near the bottom, with three tiny stars on it.
    for y in range(28, 35):
        for x in range(left + 1, right):
            img.putpixel((x, y), hexc(band if y not in (28, 34) else band_ink))
    for sx in (ax - 6, ax, ax + 6):
        for (dx, dy) in ((0, 0), (-1, 0), (1, 0), (0, -1), (0, 1)):
            img.putpixel((sx + dx, 31 + dy), hexc(band_ink))
    if gold:
        # Rare foil: four sparkles mirrored on the axis.
        for (sx, sy) in ((ax - 11, 7), (ax + 11, 7), (ax - 11, 24), (ax + 11, 24)):
            for (dx, dy, t) in ((0, 0, "ffffff"), (1, 0, "fffbe0"), (-1, 0, "fffbe0"), (0, 1, "fffbe0"), (0, -1, "fffbe0")):
                img.putpixel((sx + dx, sy + dy), hexc(t))
    return img


# ------------------------------------------------------------------ preview
def preview(parts):
    bg = hexc("2b2233")
    big = Image.new("RGBA", (860, 400), bg)
    # The lamp: a soft glow behind its front view, then the atlas.
    glow = Image.new("RGBA", (860, 400), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    for r, a in ((110, 10), (90, 16), (70, 24), (52, 34)):
        gd.ellipse((130 - r, 140 - r, 130 + r, 140 + r), fill=(255, 226, 140, a))
    big.alpha_composite(glow)
    big.alpha_composite(parts["front"].resize((16 * 8, 16 * 8), Image.NEAREST), (66, 76))
    # Covers (the lamp atlas is a texture sheet, not a look; it stays out).
    big.alpha_composite(parts["cover"].resize((33 * 4, 40 * 4), Image.NEAREST), (380, 20))
    big.alpha_composite(parts["gold"].resize((33 * 4, 40 * 4), Image.NEAREST), (530, 20))
    # Glyphs: the old ones beside the new ones, at 6x, as they sit in a text line.
    row = [sky_art.star_glyph(), sky_art.star_glyph(True), parts["sleepy"], sky_art.bunting_glyph(), parts["bunting"]]
    x = 380
    for g in row:
        big.alpha_composite(g.resize((g.width * 6, g.height * 6), Image.NEAREST), (x, 250))
        x += g.width * 6 + 14
    # The same glyphs at 2x, as they show in the HUD.
    x = 380
    for g in row:
        big.alpha_composite(g.resize((g.width * 2, g.height * 2), Image.NEAREST), (x, 360))
        x += g.width * 2 + 14
    out = ROOT / "tools" / "art" / "out"
    out.mkdir(parents=True, exist_ok=True)
    big.save(out / "littlestar_rewards_preview.png")


if __name__ == "__main__":
    atlas = save(lamp_atlas(), "block/star_lamp.png")
    parts = {
        "atlas": atlas,
        "front": lamp_front(atlas),
        "bunting": save(bunting_star(), "font/bunting_star.png"),
        "sleepy": save(star_sleepy(), "font/star_sleepy.png"),
        "cover": save(cover(False), "gui/album/cover.png"),
        "gold": save(cover(True), "gui/album/cover_gold.png"),
    }
    preview(parts)
    print("rewards art:", ", ".join(sorted(parts)))
