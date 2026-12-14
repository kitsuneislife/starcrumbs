"""Tooltip Overhaul frame overlays for the pack's own tooltip language (D-383, D-385).

Each overlay is a 132x132 sheet of 3x3 cells of 44 px, the format Tooltip
Overhaul's DefaultOverlay draws 1:1 in GUI pixels: the corner cells are
centred on the tooltip's corners, the top and bottom middle cells on the
middle of those edges, the side middle cells on the middle of the sides, and
the centre cell is unused. Nothing is tinted, so the colours here are final.

Frames:
  act1..act6_frame.png   a three-tone rail in the act's colours with a gem
                         corner, a sprig and a glint; a gem clasp on the
                         sides; the act's planet (the same sprite the sky
                         draws, sky_art.py) on a winged plaque at the top;
                         the act's motif hanging from the bottom rail
  littlestar_frame.png   the richest frame: gold rails, a five-point star on
                         every corner, star charms on the sides, the fallen
                         star in a dotted halo at the top, a pale crescent
                         moon at the bottom and sparkles throughout

Run with Pillow, e.g.  uv run --with pillow tools/art/tooltip_frames.py
Writes kubejs/assets/starcrumbs/textures/tooltip/*.png.
"""

import math
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sky_art  # noqa: E402  (shares ROOT/ASSETS, hexc and the planet sprites)
from sky_art import hexc, sparkle, save  # noqa: E402

CELL = 44
# Where the tooltip's background corner lands inside a corner cell, from
# DefaultOverlay's offsets (x - cell/2 - 3, y - cell/2 - 2, ...) plus the
# 3 px the background reaches past the text box.  The rail runs just outside.
CORNER = 21
RAIL = 17  # outermost row of the three-tone rail: light, ink, dark

# Per frame: outline, dark, ink, light.  Act colours come from each act's
# planet so the tooltip and the sky tell the same map.
ACTS = {
    1: ("0b2350", "17458f", "5aa6ec", "a9dcff"),  # home ocean world
    2: ("1a1a1f", "4a4a57", "8f8f9e", "ffb43c"),  # smeltery stone, lava glint
    3: ("12360c", "2f6a1c", "97d94f", "d8ffa3"),  # ringed slime world
    4: ("2a0606", "8a1c1c", "e07050", "8af4ff"),  # Nether rack, soul glint
    5: ("6a2a04", "b84a08", "ffc23c", "fffbe8"),  # blazing star
    6: ("2a1438", "5a2a78", "b88ad8", "e6d0f8"),  # the End
}
PLANETS = {
    1: sky_art.planet_home,
    2: sky_art.planet_smeltery,
    3: sky_art.planet_slime,
    4: sky_art.planet_nether,
    5: sky_art.planet_blaze,
    6: sky_art.planet_end,
}
STAR = ("7a4a12", "d9952b", "ffd966", "fff1a8")  # star_art.py palette
MOON = ("4a5672", "8794b5", "c4cde3", "eef2fb")  # sky_art QUIET ramp

# Act motifs, 9x9: '#' is shaded (lit top edges, dark bottom edges), '+' is
# the light tone, '*' the outline tone.
MOTIFS = {
    1: (  # a drop of the home ocean
        "....#....",
        "....#....",
        "...###...",
        "..##+##..",
        ".##+####.",
        ".#######.",
        ".#######.",
        "..#####..",
        "...###...",
    ),
    2: (  # the smeltery's anvil
        ".........",
        "########.",
        ".+#######",
        "..#####..",
        "...###...",
        "...###...",
        "..#####..",
        ".#######.",
        ".........",
    ),
    3: (  # a slime, eyes and all
        ".........",
        "..#####..",
        ".#+#####.",
        ".##*#*##.",
        ".#######.",
        ".#######.",
        "#########",
        "#########",
        ".........",
    ),
    4: (  # a soul-lit Nether flame
        "....#....",
        "...##....",
        "...###.#.",
        "..####.#.",
        "..######.",
        ".###+###.",
        ".##+++##.",
        ".##+++##.",
        "..#####..",
    ),
    5: (  # the blazing star
        "....#....",
        ".#.....#.",
        "...###...",
        "..#+###..",
        "#.#####.#",
        "..#####..",
        "...###...",
        ".#.....#.",
        "....#....",
    ),
    6: (  # an eye of the End
        ".........",
        ".........",
        "..#####..",
        ".#######.",
        "##+***+##",
        ".#######.",
        "..#####..",
        ".........",
        ".........",
    ),
}
CRESCENT = (
    "..####...",
    ".###.....",
    "###......",
    "###......",
    "###......",
    "###......",
    "###......",
    ".###.....",
    "..####...",
)


def blank():
    return Image.new("RGBA", (CELL, CELL), (0, 0, 0, 0))


def put(img, x, y, color):
    if 0 <= x < img.width and 0 <= y < img.height:
        img.putpixel((x, y), hexc(color) if isinstance(color, str) else color)


def rail(layer, x0, x1, pal, y=RAIL):
    """A horizontal three-tone rail, light on the outside, with rivets."""
    _, dark, ink, light = pal
    for x in range(x0, x1 + 1):
        put(layer, x, y, light)
        put(layer, x, y + 1, ink)
        put(layer, x, y + 2, dark)
    for x in range(x0 + 6, x1 - 2, 6):
        put(layer, x, y + 1, light)


def bead(layer, x, y, pal):
    """A 3x3 knob that caps a rail."""
    _, dark, ink, light = pal
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            put(layer, x + dx, y + dy, ink)
    put(layer, x - 1, y - 1, light)
    put(layer, x + 1, y + 1, dark)


def gem(layer, cx, cy, r, pal):
    """A faceted diamond: lit top left, shaded bottom right, one glint."""
    _, dark, ink, light = pal
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if abs(dx) + abs(dy) > r - 1:
                continue
            s = dx + dy
            put(layer, cx + dx, cy + dy, light if s < -1 else dark if s > 1 else ink)
    put(layer, cx - 1, cy - 1, "ffffff")


def sprig(layer, x, y, pal):
    """A thin rail ending in a two-leaf sprig, pointing right from (x, y)."""
    _, dark, ink, light = pal
    for i in range(10):
        put(layer, x + i, y, ink)
    for px, py, c in ((x + 10, y - 1, ink), (x + 11, y - 1, light), (x + 11, y - 2, ink),
                      (x + 12, y - 2, light), (x + 10, y + 1, dark), (x + 11, y + 1, ink)):
        put(layer, px, py, c)


def glint(layer, x, y, pal):
    """A small four-point glint."""
    _, _, ink, light = pal
    for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
        put(layer, x + dx, y + dy, ink)
    put(layer, x, y, light)


def glyph(rows, pal):
    """A 9x9 motif, shaded like sky_art.star_glyph, outlined to 11x11."""
    outline, dark, ink, light = pal
    fill = lambda x, y: 0 <= y < 9 and 0 <= x < 9 and rows[y][x] != "."
    img = Image.new("RGBA", (11, 11), (0, 0, 0, 0))
    for y in range(9):
        for x in range(9):
            ch = rows[y][x]
            if ch == ".":
                continue
            tone = {"+": light, "*": outline}.get(ch) or (
                light if not fill(x, y - 1) else dark if not fill(x, y + 1) else ink)
            img.putpixel((x + 1, y + 1), hexc(tone))
    return sky_art.outline(img, hexc(outline))


def mirror_diag(layer):
    """Make the corner symmetric about its diagonal."""
    out = layer.copy()
    out.alpha_composite(layer.transpose(Image.TRANSPOSE))
    return out


def compose(corner, top, side, bottom):
    """Mirror the top-left corner into all four and place the middles."""
    sheet = Image.new("RGBA", (CELL * 3, CELL * 3), (0, 0, 0, 0))
    flip_x = corner.transpose(Image.FLIP_LEFT_RIGHT)
    flip_y = corner.transpose(Image.FLIP_TOP_BOTTOM)
    flip_xy = flip_x.transpose(Image.FLIP_TOP_BOTTOM)
    sheet.alpha_composite(corner, (0, 0))
    sheet.alpha_composite(flip_x, (CELL * 2, 0))
    sheet.alpha_composite(flip_y, (0, CELL * 2))
    sheet.alpha_composite(flip_xy, (CELL * 2, CELL * 2))
    sheet.alpha_composite(top, (CELL, 0))
    sheet.alpha_composite(side, (0, CELL))
    sheet.alpha_composite(side.transpose(Image.FLIP_LEFT_RIGHT), (CELL * 2, CELL))
    sheet.alpha_composite(bottom, (CELL, CELL * 2))
    return sheet


def corner_cell(pal, jewel=None):
    """Rails along both outer edges, a sprig on each, the corner jewel."""
    arm = blank()
    rail(arm, RAIL, 36, pal)
    bead(arm, 38, RAIL + 1, pal)
    sprig(arm, 21, RAIL - 3, pal)
    cell = mirror_diag(arm)
    if jewel is None:
        gem(cell, RAIL, RAIL, 5, pal)
        glint(cell, 10, 10, pal)
    sky_art.outline(cell, hexc(pal[0]))
    if jewel is not None:
        cell.alpha_composite(jewel, (RAIL - 5, RAIL - 5))
    return cell


def side_cell(pal, charm=None):
    """A vertical clasp on the left edge, a gem or a charm on it."""
    cell = blank()
    _, dark, ink, light = pal
    for y in range(12, 33):
        put(cell, RAIL, y, light)
        put(cell, RAIL + 1, y, ink)
        put(cell, RAIL + 2, y, dark)
    bead(cell, RAIL + 1, 11, pal)
    bead(cell, RAIL + 1, 33, pal)
    if charm is None:
        gem(cell, RAIL + 1, CELL // 2, 4, pal)
    sky_art.outline(cell, hexc(pal[0]))
    if charm is not None:
        cell.alpha_composite(charm, (RAIL + 1 - charm.width // 2, CELL // 2 - charm.height // 2))
    return cell


def top_cell(pal, sprite):
    """The plaque on the top edge: rail, wings and the sprite resting on it."""
    cell = blank()
    rail(cell, 4, 39, pal)
    bead(cell, 3, RAIL + 1, pal)
    bead(cell, 40, RAIL + 1, pal)
    wing = blank()
    sprig(wing, 30, RAIL - 3, pal)
    cell.alpha_composite(wing)
    cell.alpha_composite(wing.transpose(Image.FLIP_LEFT_RIGHT))
    sky_art.outline(cell, hexc(pal[0]))
    # the 16 px sprite's bottom row rests on the rail's outline
    cell.alpha_composite(sprite, (CELL // 2 - 8, RAIL - 17))
    return cell


def bottom_cell(pal, motif):
    """The bottom rail (drawn as a top rail and flipped), the motif below it."""
    cell = blank()
    rail(cell, 8, 35, pal)
    bead(cell, 7, RAIL + 1, pal)
    bead(cell, 36, RAIL + 1, pal)
    sky_art.outline(cell, hexc(pal[0]))
    cell = cell.transpose(Image.FLIP_TOP_BOTTOM)
    cell.alpha_composite(motif, (CELL // 2 - 6, CELL - 1 - RAIL + 1))
    return cell


def act_frame(act):
    pal = ACTS[act]
    planet = PLANETS[act]()
    sky_art.outline(planet, hexc(pal[0], 200))
    return compose(corner_cell(pal), top_cell(pal, planet), side_cell(pal),
                   bottom_cell(pal, glyph(MOTIFS[act], pal)))


def halo(cell, cx, cy, r, color):
    """A dotted half ring over the sprite."""
    for deg in range(180, 361, 15):
        a = math.radians(deg)
        put(cell, round(cx + r * math.cos(a)), round(cy + r * math.sin(a)), color)


def littlestar_frame():
    pal = STAR
    star = sky_art.star_glyph()
    corner = corner_cell(pal, jewel=star)
    for x, y in ((7, 7), (30, 9), (9, 30)):
        sparkle(corner, x, y, hexc("ffffff" if x == y else "bfefff"), big=x == y)
    side = side_cell(pal, charm=star)
    sparkle(side, 9, 14, hexc("bfefff"))
    sparkle(side, 10, 31, hexc("fff1a8"))
    fallen = Image.open(sky_art.ASSETS / "starcrumbs" / "textures" / "item" / "fallen_star.png").convert("RGBA")
    top = top_cell(pal, fallen)
    halo(top, CELL // 2 - 1, RAIL - 9, 11, hexc("fff1a8"))
    for x, y, big in ((5, 6, True), (38, 6, True), (12, 2, False), (32, 2, False)):
        sparkle(top, x, y, hexc("ffffff" if big else "bfefff"), big=big)
    bottom = bottom_cell(pal, glyph(CRESCENT, MOON))
    for x, y, c in ((12, 33, "bfefff"), (31, 35, "ffffff"), (29, 30, "fff1a8")):
        sparkle(bottom, x, y, hexc(c), big=c == "ffffff")
    return compose(corner, top, side, bottom)


def main():
    paths = [save(littlestar_frame(), "modpack/textures/tooltip/littlestar_frame.png")]
    for act in ACTS:
        paths.append(save(act_frame(act), f"modpack/textures/tooltip/act{act}_frame.png"))
    for p in paths:
        print(p)


if __name__ == "__main__":
    main()
