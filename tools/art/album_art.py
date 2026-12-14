"""Pixel art for the Littlestar album (docs/knowledge/little-star.md).

Draws the album pieces the quest book chapter "album" places (see
tools/album/album.ps1): the paper page card, the page ribbon, the empty slot,
the secret slot and the gold sticker the item icon sits on.
  uv run --with pillow tools/art/album_art.py [repo_root]
Outputs: kubejs/assets/starcrumbs/textures/gui/album/*.png and a preview sheet in
tools/art/out/album_preview.png (git-ignored).
"""
import math
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[2]
OUT = ROOT / "kubejs" / "assets" / "starcrumbs" / "textures" / "gui" / "album"

# The star's palette (sky_art.py star_glyph) plus paper and ribbon tones.
GOLD_HI, GOLD, GOLD_LO, BROWN = "fff4a0", "ffd23a", "e09a1c", "6b3a0c"
PAPER, PAPER_EDGE, PAPER_LINE = "fbf1da", "d9c29c", "efe2c4"
SOFT_GOLD = ("ffe98a", "ffe070", "ffd755", "fbcb42", "f4bc38")
RIBBON, RIBBON_HI, RIBBON_LO, RIBBON_TAIL = "e8607a", "ff8fa3", "c4485f", "a83a50"


def hexc(s, a=255):
    s = s.lstrip("#")
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), a)


def disc(size, r, cx=None, cy=None):
    """Pixels inside a circle of radius r centred in a size x size grid."""
    cx = (size - 1) / 2 if cx is None else cx
    cy = (size - 1) / 2 if cy is None else cy
    return {(x, y) for y in range(size) for x in range(size) if (x - cx) ** 2 + (y - cy) ** 2 <= r * r}


def star_shape(n, outer, inner, cx, cy):
    """Pixels of a chubby five-point star (point up), 4x4 supersampled."""
    pts = []
    for k in range(10):
        r = outer if k % 2 == 0 else inner
        a = -math.pi / 2 + k * math.pi / 5
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))

    def inside(px, py):
        hit = False
        for i in range(10):
            (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % 10]
            if (y1 > py) != (y2 > py) and px < x1 + (py - y1) * (x2 - x1) / (y2 - y1):
                hit = not hit
        return hit

    out = set()
    for y in range(n):
        for x in range(n):
            cover = sum(inside(x + (i + 0.5) / 4, y + (j + 0.5) / 4) for i in range(4) for j in range(4))
            if cover >= 7:
                out.add((x, y))
    return out


def grow(cells, steps=1):
    for _ in range(steps):
        cells = cells | {(x + dx, y + dy) for (x, y) in cells for dx in (-1, 0, 1) for dy in (-1, 0, 1) if abs(dx) + abs(dy) == 1}
    return cells


def sticker():
    """A gold star sticker, die-cut: soft shadow, white rim, a gold face lit
    from the top left with a darker lower edge, two sparkles. The sticker's
    item icon sits over its middle. A paper disc under it hides the empty
    slot (ring) the quest book still draws beneath an earned sticker."""
    n = 32
    img = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    for p in disc(n, 14.2):
        img.putpixel(p, hexc(PAPER))
    face = star_shape(n, 13.4, 7.4, 16.0, 16.6)
    rim = grow(face, 2)
    shadow = {(x + 1, y + 1) for (x, y) in rim}
    put = lambda cells, c: [img.putpixel(p, c) for p in cells if 0 <= p[0] < n and 0 <= p[1] < n]
    put(shadow - rim, hexc("5a3a20", 80))
    put(rim, hexc("ffffff"))
    put({(x, y) for (x, y) in rim - grow(face, 1) if (x + 1, y + 1) not in rim}, hexc("e6d8c0"))
    c = 16.0
    for (x, y) in face:
        # Soft light from the top left: five close gold steps, and only a
        # slightly warmer lower edge, so the star reads round, not faceted.
        t = min(1.0, max(0.0, ((x - c) + (y - c)) / 30 + 0.5))
        tone = SOFT_GOLD[min(len(SOFT_GOLD) - 1, int(t * len(SOFT_GOLD)))]
        if (x, y + 1) not in face or (x + 1, y) not in face:
            tone = "eaa62a"
        img.putpixel((x, y), hexc(tone))
    put({(14, 7), (13, 8), (14, 8), (15, 8), (14, 9)}, hexc("fffbe0"))
    return img


def ring(color, alpha, inner_alpha):
    """Dashed die-cut outline with a faint fill: an empty slot."""
    n = 32
    img = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    c = (n - 1) / 2
    r = 13.0
    for (x, y) in disc(n, r):
        img.putpixel((x, y), hexc(color, inner_alpha))
    # A one-pixel circle (each column and each row crossed once per side), so
    # the dashes are equally thin all round, cardinal points included.
    outline = set()
    for i in range(n):
        d = (i - c) ** 2
        if d <= r * r:
            h = math.sqrt(r * r - d)
            for v in (round(c - h), round(c + h)):
                outline.add((i, v))
                outline.add((v, i))
    for (x, y) in outline:
        ang = math.atan2(y - c, x - c)
        if int((ang + math.pi) / (2 * math.pi) * 20) % 2 == 0:
            img.putpixel((x, y), hexc(color, alpha))
    return img


SMALL_STAR = ("..#..", ".###.", "#####", ".###.", ".#.#.")
QUESTION = (".###.", "#...#", "...#.", "..#..", ".....", "..#..")


def stamp(img, rows, color, scale=1):
    h, w = len(rows) * scale, len(rows[0]) * scale
    ox, oy = (img.width - w) // 2, (img.height - h) // 2
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch == "#":
                for dy in range(scale):
                    for dx in range(scale):
                        img.putpixel((ox + x * scale + dx, oy + y * scale + dy), color)
    return img


def slot():
    return stamp(ring("8a6a4a", 150, 40), SMALL_STAR, hexc("8a6a4a", 70), 2)


def slot_secret():
    return stamp(ring("7a5aa0", 170, 50), QUESTION, hexc("7a5aa0", 190), 2)


def page():
    """Cream paper card: a soft edge and faint ruled lines."""
    w, h = 152, 112
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    for y in range(h):
        for x in range(w):
            corner = (x in (0, w - 1)) and (y in (0, h - 1))
            if corner:
                continue
            edge = x in (0, w - 1) or y in (0, h - 1)
            inner = x in (1, w - 2) or y in (1, h - 2)
            if edge:
                img.putpixel((x, y), hexc(PAPER_EDGE))
            elif inner:
                img.putpixel((x, y), hexc("fffaf0"))
            elif y % 8 == 0 and 6 < x < w - 7 and y > 20:
                img.putpixel((x, y), hexc(PAPER_LINE))
            else:
                img.putpixel((x, y), hexc(PAPER))
    # Drop shadow along the bottom and the right.
    for x in range(2, w):
        img.putpixel((x, h - 1), hexc("b89a70"))
    for y in range(2, h):
        img.putpixel((w - 1, y), hexc("b89a70"))
    return img


def ribbon():
    """Banner ribbon with folded tails; the page icon sits in its middle."""
    w, h = 96, 24
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    # Tails: notched ends behind the body.
    for y in range(6, 22):
        for x in range(0, 14):
            notch = abs(y - 14) < (14 - x) // 3 and x < 6
            if not notch:
                img.putpixel((x, y), hexc(RIBBON_TAIL))
                img.putpixel((w - 1 - x, y), hexc(RIBBON_TAIL))
    for y in range(2, 19):
        for x in range(8, w - 8):
            tone = RIBBON_HI if y < 5 else RIBBON_LO if y > 16 else RIBBON
            img.putpixel((x, y), hexc(tone))
    # Stitches along both edges.
    for x in range(11, w - 11, 3):
        img.putpixel((x, 4), hexc("ffe0e6"))
        img.putpixel((x, 16), hexc("ffd0d8"))
    # Fold shadows where the body meets the tails.
    for y in range(18, 22):
        img.putpixel((8, y), hexc("7a2638"))
        img.putpixel((w - 9, y), hexc("7a2638"))
    return img


def save(img, name):
    OUT.mkdir(parents=True, exist_ok=True)
    img.save(OUT / name)
    return img


def preview(parts):
    """A mock album page at 4x, as the quest book will roughly draw it."""
    s = 4
    sheet = Image.new("RGBA", (180 * s, 140 * s), hexc("2b2233"))
    pg = parts["page"].resize((152 * s, 112 * s), Image.NEAREST)
    sheet.alpha_composite(pg, (14 * s, 18 * s))
    rb = parts["ribbon"].resize((96 * s, 24 * s), Image.NEAREST)
    sheet.alpha_composite(rb, (42 * s, 8 * s))
    for i in range(8):
        x, y = 22 + (i % 4) * 36, 42 + (i // 4) * 36
        # The book draws the slot always and an earned sticker over it.
        keys = ["slot_secret"] if i == 7 else ["slot", "sticker"] if i in (0, 2, 5) else ["slot"]
        for key in keys:
            sheet.alpha_composite(parts[key].resize((32 * s, 32 * s), Image.NEAREST), (x * s, y * s))
    out = ROOT / "tools" / "art" / "out"
    out.mkdir(parents=True, exist_ok=True)
    sheet.save(out / "album_preview.png")


if __name__ == "__main__":
    parts = {
        "sticker": save(sticker(), "sticker.png"),
        "slot": save(slot(), "slot.png"),
        "slot_secret": save(slot_secret(), "slot_secret.png"),
        "page": save(page(), "page.png"),
        "ribbon": save(ribbon(), "ribbon.png"),
    }
    preview(parts)
    print("album art:", ", ".join(sorted(parts)))
