"""Pixel art for the Wilds items (docs/knowledge/hub-wilds.md, P13-L27).

Draws, deterministically, the 16x16 item textures of the five relics a wild
chest can hold and of the two guides that lead to wild structures:
  - relic_wind_feather, relic_starglass, relic_clockwork_heart,
    relic_moon_idol, relic_drift_crown (hand-drawn grids below),
  - wayfinder_village, wayfinder_dungeon (a brass compass, the gem and needle
    tell the kind) and wild_chart (a parchment with a dotted trail to an X).
  uv run --with pillow tools/art/wilds_art.py [repo_root]
Outputs go to kubejs/assets/starcrumbs/textures/item/ plus a preview sheet in
tools/art/out/ (git-ignored).
"""
import math
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parents[1]
TEX = ROOT / "kubejs" / "assets" / "starcrumbs" / "textures" / "item"
N = 16


def hexc(s, a=255):
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), a)


def grid(rows, palette):
    """A sprite from 16 rows of 16 characters; '.' is transparent."""
    assert len(rows) == N, len(rows)
    img = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    for y, row in enumerate(rows):
        assert len(row) == N, (y, row)
        for x, ch in enumerate(row):
            if ch != ".":
                img.putpixel((x, y), hexc(palette[ch]))
    return img


# ------------------------------------------------------------------ relics
# Wind Feather: a pale feather caught mid-gust (drawn along its axis so the
# vanes taper), a notch in one vane and two curls of wind beside it.
def feather():
    img = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    ax, ay, bx, by = 2.0, 14.0, 14.0, 2.0
    length = math.hypot(bx - ax, by - ay)
    dx, dy = (bx - ax) / length, (by - ay) / length
    filled = {}
    for y in range(N):
        for x in range(N):
            px, py = x + 0.5 - ax, y + 0.5 - ay
            u = px * dx + py * dy
            v = px * -dy + py * dx
            t = u / length
            if t < 0 or t > 1:
                continue
            if t < 0.22:
                if abs(v) < 0.6:
                    filled[(x, y)] = "c9b48a"
                continue
            h = 2.7 * math.sin(math.pi * (t - 0.22) / 0.78) ** 0.6
            if abs(v) > h or (abs(t - 0.56) < 0.045 and v > 0.9):
                continue
            if abs(v) < 0.55:
                tone = "ffffff"
            elif v > 0:
                tone = "eefaff" if t > 0.86 else "cdeffd"
            else:
                tone = "a8d8f0" if abs(v) < h - 0.9 else "8ac6e8"
            filled[(x, y)] = tone
    for (x, y), tone in filled.items():
        img.putpixel((x, y), hexc(tone))
    for y in range(N):
        for x in range(N):
            if (x, y) in filled:
                continue
            if any(filled.get((x + i, y + j), "c9b48a") != "c9b48a" for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                img.putpixel((x, y), hexc("3b4a6b"))
    for (x, y) in ((1, 7), (2, 6), (3, 7), (2, 8), (10, 12), (11, 11), (12, 12), (13, 13), (11, 13)):
        img.putpixel((x, y), hexc("a8e4ff"))
    return img


FEATHER = feather()
# Starglass: a shard of sky glass with a little gold star caught inside.
STARGLASS = grid((
    "................",
    ".......o........",
    "......oho.......",
    "......ohgo......",
    ".....ohhgo......",
    ".....ohygo......",
    "....ohhygo......",
    "....oyYYYyo.....",
    "....ohYYygo.....",
    "...ohhyhygo.....",
    "...ohhhhggo.....",
    "...ohhhgggo.....",
    "....ohhggo......",
    ".....ohgo.......",
    "......oo........",
    "................",
), {"o": "4a5a8a", "h": "eaf6ff", "g": "a9c8f0", "y": "ffd23a", "Y": "fff4a0"})

# Clockwork Heart: a brass heart with a steel gear and a keyhole.
HEART = grid((
    "................",
    "................",
    "..ooo....ooo....",
    ".oHHBo..oHBBo...",
    "oHHBBBooHBBBDo..",
    "oHBBBGGGGBBBDo..",
    "oHBBGggggGBBDo..",
    "oBBGggkkgGBDDo..",
    ".oBGggkkgGBDo...",
    ".oBBGggggGDDo...",
    "..oBBGGGGBDo....",
    "...oBBBBBDo.....",
    "....oBBBDo......",
    ".....oBDo.......",
    "......oo........",
    "................",
), {"o": "5a3a0a", "H": "ffe08a", "B": "d9a02c", "D": "9a6414", "G": "8a8f99", "g": "c8ccd4", "k": "2a1a08"})

# Moon Idol: a lavender stone figure with open arms and glowing eyes, a
# silver crescent resting on its head, on a dark plinth.
IDOL = grid((
    ".......mmm......",
    "......mMm.......",
    "......mM........",
    "......mMm.......",
    ".......mmm......",
    "......oooo......",
    ".....oSSSso.....",
    ".....okSSko.....",
    ".....oSSSso.....",
    "....oooSSooo....",
    "...oSSoSSoSso...",
    "...oSoSlSsoso...",
    "....ooSlSsoo....",
    "....oSSlSSso....",
    "...oPPPPPPPPo...",
    "...oooooooooo...",
), {"o": "3a3550", "m": "e8ecff", "M": "ffffff", "S": "9a94b8", "s": "6f6890", "k": "b8f0ff", "l": "c4bfe0",
    "P": "5a5478"})

# Crown of the Drifting King: gold, three gems, resting on a cloud.
CROWN = grid((
    "................",
    "................",
    "..Y.....Y....Y..",
    ".oYo...oYo..oYo.",
    ".oyyo.oyyyo.oyo.",
    ".oYyyoyyyyyoyyo.",
    ".oYyyyyyyyyyyyo.",
    ".oyyGyyyRyyyByo.",
    ".oYyyyyyyyyyyyo.",
    ".oddddddddddddo.",
    "..oooooooooooo..",
    "..wwcc....ccww..",
    ".wwwwwc..cwwwww.",
    "..cwwc....cwwc..",
    "................",
    "................",
), {"o": "7a4a08", "y": "ffd23a", "Y": "fff4a0", "d": "c47e14", "R": "e0405a", "B": "5a8cff",
    "G": "40d080", "w": "ffffff", "c": "d4e4f4"})


# ------------------------------------------------------------------ guides
def compass(gem, gem_hi):
    """A brass compass: a lit ring, a cream face, a needle whose north half
    wears the kind's colour, and a small gem on the bail."""
    img = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    cx, cy = 7.5, 8.5
    for y in range(N):
        for x in range(N):
            d = math.hypot(x - cx, y - cy)
            if d > 6.9:
                continue
            if d > 6.0:
                tone = "5a3a0a"
            elif d > 4.9:
                # The ring: light from the top left, shade to the bottom right.
                lit = (cx - x) + (cy - y)
                tone = "ffe08a" if lit > 3 else "d9a02c" if lit > -3 else "9a6414"
            else:
                tone = "fffdf0" if d < 2.5 else "f3e6c0"
            img.putpixel((x, y), hexc(tone))
    # Ticks at north, east, south, west.
    for (x, y) in ((7, 4), (8, 4), (11, 8), (11, 9), (7, 13), (8, 13), (4, 8), (4, 9)):
        img.putpixel((x, y), hexc("b07818"))
    # Needle: north-east half in the gem colour, south-west half in steel.
    for i, (x, y) in enumerate(((7, 9), (8, 8), (9, 7), (10, 6), (6, 10), (5, 11))):
        tone = gem if i < 4 else "8a8f99"
        if i in (2, 3):
            tone = gem_hi if i == 3 else gem
        img.putpixel((x, y), hexc(tone))
    img.putpixel((8, 9), hexc("2a1a08"))
    # Bail and gem on top.
    for (x, y, t) in ((6, 1, "5a3a0a"), (7, 1, gem_hi), (8, 1, gem), (9, 1, "5a3a0a"),
                      (7, 0, "5a3a0a"), (8, 0, "5a3a0a"), (7, 2, "9a6414"), (8, 2, "9a6414")):
        img.putpixel((x, y), hexc(t))
    return img


def chart():
    """A curled parchment: rolled ends, a dotted trail and a red X."""
    img = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    for y in range(3, 14):
        for x in range(1, 15):
            edge = x in (1, 14) or y in (3, 13)
            roll = x in (2, 13)
            tone = "6b4a1e" if edge else "d8bf86" if roll else "f2e2b0"
            img.putpixel((x, y), hexc(tone))
    # Rolled ends stick out a pixel above and below.
    for x in (1, 2, 13, 14):
        for y in (2, 14):
            img.putpixel((x, y), hexc("6b4a1e"))
    for y in (2, 14):
        img.putpixel((2, y), hexc("b8955a"))
        img.putpixel((13, y), hexc("b8955a"))
    # A coastline smudge and the trail.
    for (x, y) in ((4, 5), (5, 5), (4, 6), (5, 7), (6, 7), (11, 11), (12, 10)):
        img.putpixel((x, y), hexc("a9c8a0"))
    for (x, y) in ((4, 11), (6, 11), (7, 10), (8, 8), (9, 7)):
        img.putpixel((x, y), hexc("8a5a2a"))
    for (x, y) in ((10, 4), (12, 4), (11, 5), (10, 6), (12, 6)):
        img.putpixel((x, y), hexc("d0342c"))
    return img


SPRITES = {
    "relic_wind_feather": FEATHER,
    "relic_starglass": STARGLASS,
    "relic_clockwork_heart": HEART,
    "relic_moon_idol": IDOL,
    "relic_drift_crown": CROWN,
    "wayfinder_village": compass("3aa860", "8ff0a8"),
    "wayfinder_dungeon": compass("c03040", "ff8a8a"),
    "wild_chart": chart(),
}


def preview(parts):
    scale, pad = 12, 8
    w = len(parts) * (N * scale + pad) + pad
    big = Image.new("RGBA", (w, N * scale + 2 * pad), hexc("30343c"))
    for i, img in enumerate(parts):
        big.alpha_composite(img.resize((N * scale, N * scale), Image.NEAREST), (pad + i * (N * scale + pad), pad))
    out = HERE / "out"
    out.mkdir(exist_ok=True)
    big.save(out / "wilds_preview.png")


if __name__ == "__main__":
    TEX.mkdir(parents=True, exist_ok=True)
    for name, img in SPRITES.items():
        img.save(TEX / f"{name}.png")
    preview(list(SPRITES.values()))
    print(f"{len(SPRITES)} textures in {TEX}")
