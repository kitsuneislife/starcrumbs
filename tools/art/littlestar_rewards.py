"""Pixel art for Littlestar's album rewards (docs/knowledge/little-star.md, section 2).

Draws, deterministically, the textures the rewards use:
  - the star lamp's block atlas (textures/block/star_lamp.png, 16x16; the model
    kubejs/assets/modpack/models/block/star_lamp.json maps its regions),
  - the pennant with a star (HUD font glyph U+E003, 18 stickers),
  - her sleepy face (HUD font glyph U+E004 and the counter texture, all three
    secrets),
  - the album cover and its gold twin (quest book, 36 stickers).
  uv run --with pillow tools/art/littlestar_rewards.py [repo_root]
It reuses the glyph drawing of sky_art.py and the star shape of album_art.py
(keep the three scripts in one folder). Outputs go under kubejs/assets/modpack/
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
TEX = ROOT / "kubejs" / "assets" / "modpack" / "textures"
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
            # Frame: light along the top and left, shaded along the bottom and right.
            tone = FRAME_HI if (y == 0 or x == 0) and not (y == n - 1 or x == n - 1) else FRAME_LO if (y == n - 1 or x == n - 1) else FRAME
            img.putpixel((x, y), hexc(tone))
    img.putpixel((0, n - 1), hexc(FRAME))
    img.putpixel((n - 1, 0), hexc(FRAME))
    # The star, centred on the 10x10 inside the frame (cols and rows 2..9).
    fill = lambda x, y: 0 <= x < 8 and 0 <= y < 8 and LAMP_STAR[y][x] == "#"
    for y in range(8):
        for x in range(8):
            if not fill(x, y):
                continue
            tone = "ffd45a" if not fill(x, y - 1) else "c47410" if not fill(x, y + 1) else "efa020"
            img.putpixel((x + 2, y + 2), hexc(tone))
    # A soft highlight on the glass and two sparkles.
    for (x, y) in ((2, 1), (1, 2)):
        img.putpixel((x, y), hexc("ffffff"))
    img.putpixel((10, 3), hexc("ffffff"))
    img.putpixel((9, 10), hexc("fffbe0"))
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
    # A "z" in the free corner, light with a shaded lower row.
    for (x, y, t) in ((8, 0, "e9f3ff"), (9, 0, "e9f3ff"), (10, 0, "bcd4f0"), (9, 1, "bcd4f0"),
                      (8, 2, "e9f3ff"), (9, 2, "bcd4f0"), (10, 2, "bcd4f0")):
        img.putpixel((x, y), hexc(t))
    return img


# -------------------------------------------------------------------- cover
def cover(gold):
    """The album cover, 32x40: a cloth-bound book with a spine, page edges and
    a star on the front. Red when closed, gold once the album is complete."""
    w, h = 32, 40
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    if gold:
        base, hi, lo, edge, spine, ink = "ffd23a", "fff0a0", "e09a1c", "a8680c", "e8a622", "8a5208"
    else:
        base, hi, lo, edge, spine, ink = "e8607a", "ff8fa3", "c4485f", "7a2638", "c4485f", "7a2638"
    inside = lambda x, y: 0 <= x < w and 0 <= y < h and not ((x in (0, w - 1)) and (y in (0, h - 1)))
    body = {(x, y) for y in range(h) for x in range(w) if inside(x, y)}
    d = ImageDraw.Draw(img)
    for (x, y) in body:
        tone = base
        if y <= 2 or x <= 2:
            tone = hi
        if y >= h - 3 or x >= w - 3:
            tone = lo
        img.putpixel((x, y), hexc(tone))
    # Pages along the bottom: a cream strip with ruled lines.
    for y in range(h - 5, h - 2):
        for x in range(4, w - 2):
            img.putpixel((x, y), hexc("fbf1da" if y != h - 4 else "e8d8b8"))
    # The spine, with stitches.
    for y in range(1, h - 1):
        for x in range(1, 6):
            img.putpixel((x, y), hexc(spine))
        img.putpixel((5, y), hexc(ink if gold else lo))
    for y in range(4, h - 6, 5):
        img.putpixel((3, y), hexc("fffbe0" if gold else "ffe0e6"))
    # The edge, a one pixel outline.
    for (x, y) in list(body):
        if any((x + dx, y + dy) not in body for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            img.putpixel((x, y), hexc(edge))
    # A star emblem on a round patch, centred on the cover face.
    cx, cy = 19.0, 17.5
    patch = {(x, y) for y in range(h) for x in range(7, w - 2) if (x - cx) ** 2 + (y - cy) ** 2 <= 10.5 ** 2}
    for (x, y) in patch:
        ring = (x - cx) ** 2 + (y - cy) ** 2 > 9.4 ** 2
        img.putpixel((x, y), hexc(ink if ring and gold else "fff8dc" if gold else "fbf1da" if not ring else "e8d8b8"))
    star = album_art.star_shape(32, 8.4, 4.6, cx - 0.5, cy + 0.6)
    outline = album_art.grow(star, 1) - star
    for (x, y) in outline:
        img.putpixel((x, y), hexc("b86a10" if gold else "a83a50"))
    for (x, y) in star:
        t = min(1.0, max(0.0, ((x - cx) + (y - cy)) / 18 + 0.5))
        tones = ("ffe98a", "ffd755", "fbcb42", "f4b838", "ec9f22") if gold else ("ff8fa3", "f2748c", "e8607a", "d9506a", "c4485f")
        img.putpixel((x, y), hexc(tones[min(4, int(t * 5))]))
    for (x, y) in ((17, 12), (16, 13), (17, 13), (18, 13), (17, 14)):
        img.putpixel((x, y), hexc("fffbe0" if gold else "ffd0d8"))
    if gold:
        # Sparkles at the corners of the patch.
        for (sx, sy) in ((9, 5), (28, 9), (10, 30)):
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
    big.alpha_composite(parts["atlas"].resize((16 * 8, 16 * 8), Image.NEAREST), (210, 76))
    # Covers.
    big.alpha_composite(parts["cover"].resize((32 * 4, 40 * 4), Image.NEAREST), (380, 20))
    big.alpha_composite(parts["gold"].resize((32 * 4, 40 * 4), Image.NEAREST), (530, 20))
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
