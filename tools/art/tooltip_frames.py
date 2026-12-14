"""Tooltip Overhaul frame overlays for the pack's own tooltip language (D-383).

Each overlay is a 132x132 sheet of 3x3 cells of 44 px, the format Tooltip
Overhaul's DefaultOverlay draws 1:1 in GUI pixels: the corner cells are
centred on the tooltip's corners, the top and bottom middle cells on the
middle of those edges, the side middle cells on the middle of the sides, and
the centre cell is unused. Nothing is tinted, so the colours here are final.

Frames:
  littlestar_frame.png   gold brackets, star sparkles and the fallen star
  act1..act6_frame.png   brackets in the act's colour and the act's planet
                         (the same sprites the sky draws, sky_art.py)

Run with Pillow, e.g.  uv run --with pillow tools/art/tooltip_frames.py
Writes kubejs/assets/modpack/textures/tooltip/*.png.
"""

import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sky_art  # noqa: E402  (shares ROOT/ASSETS, hexc and the planet sprites)
from sky_art import hexc, sparkle, save  # noqa: E402

CELL = 44
# Where the tooltip's background corner lands inside a corner cell, from
# DefaultOverlay's offsets (x - cell/2 - 3, y - cell/2 - 2, ...) plus the
# 3 px the background reaches past the text box.
CORNER = 21

# Per frame: outline, dark, ink, light.  Act colours come from each act's
# planet so the tooltip and the sky tell the same map.
ACTS = {
    1: ("0b2350", "17458f", "5aa6ec", "a9dcff"),  # home ocean world
    2: ("1a1a1f", "4a4a57", "8f8f9e", "ffb43c"),  # smeltery stone, lava stud
    3: ("12360c", "2f6a1c", "97d94f", "d8ffa3"),  # ringed slime world
    4: ("2a0606", "8a1c1c", "e07050", "8af4ff"),  # Nether rack, soul stud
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


def bracket(cell, outline, dark, ink, light, arm=11):
    """An L bracket hugging the outside of the top-left corner."""
    c = CORNER - 2
    pts = set()
    for i in range(arm):
        pts |= {(c + i, c), (c + i, c + 1), (c, c + i), (c + 1, c + i)}
    for x, y in pts:
        cell.putpixel((x, y), hexc(ink))
    # light on the outer edge, dark on the inner, then a 1 px outline
    for i in range(arm):
        cell.putpixel((c + i, c), hexc(light))
        cell.putpixel((c, c + i), hexc(light))
    for i in range(2, arm):
        cell.putpixel((c + i, c + 1), hexc(dark))
        cell.putpixel((c + 1, c + i), hexc(dark))
    sky_art.outline(cell, hexc(outline))


def stud(cell, x, y, outline, ink, light):
    """A 3 px diamond stud with an outline."""
    for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
        cell.putpixel((x + dx, y + dy), hexc(ink))
    cell.putpixel((x, y), hexc(light))
    for dx, dy in ((0, -2), (-2, 0), (2, 0), (0, 2), (-1, -1), (1, -1), (-1, 1), (1, 1)):
        if cell.getpixel((x + dx, y + dy))[3] == 0:
            cell.putpixel((x + dx, y + dy), hexc(outline))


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


def blank():
    return Image.new("RGBA", (CELL, CELL), (0, 0, 0, 0))


def medallion(sprite):
    """Top-middle cell: the sprite sits on the top edge, above the title."""
    cell = blank()
    # bottom row of the 16 px sprite rests on the background's top edge
    cell.alpha_composite(sprite, (CELL // 2 - 8, CORNER - 14))
    return cell


def act_frame(act):
    outline, dark, ink, light = ACTS[act]
    corner = blank()
    bracket(corner, outline, dark, ink, light)
    stud(corner, CORNER - 2, CORNER - 2, outline, ink, light)
    side = blank()
    stud(side, CORNER, CELL // 2, outline, ink, light)
    bottom = blank()
    stud(bottom, CELL // 2, CORNER, outline, ink, light)
    planet = PLANETS[act]()
    sky_art.outline(planet, hexc(outline, 200))
    return compose(corner, medallion(planet), side, bottom)


def littlestar_frame():
    outline, dark, ink, light = STAR
    corner = blank()
    bracket(corner, outline, dark, ink, light, arm=9)
    sparkle(corner, CORNER - 2, CORNER - 2, hexc("ffffff"), big=True)
    sparkle(corner, CORNER + 12, CORNER - 6, hexc("bfefff"))
    side = blank()
    sparkle(side, CORNER - 1, CELL // 2, hexc("fff1a8"))
    bottom = blank()
    stud(bottom, CELL // 2, CORNER, outline, ink, light)
    star = Image.open(sky_art.ASSETS / "modpack" / "textures" / "item" / "fallen_star.png").convert("RGBA")
    return compose(corner, medallion(star), side, bottom)


def main():
    paths = [save(littlestar_frame(), "modpack/textures/tooltip/littlestar_frame.png")]
    for act in ACTS:
        paths.append(save(act_frame(act), f"modpack/textures/tooltip/act{act}_frame.png"))
    for p in paths:
        print(p)


if __name__ == "__main__":
    main()
