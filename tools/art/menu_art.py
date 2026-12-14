"""Pixel art for the Starcrumbs menus (docs/knowledge/identity.md).

Buttons and the loading bar are drawn at one texel per GUI pixel so Minecraft
shows them crisp at any GUI scale; each is nine-slice friendly (corners inside
the border, flat middle rows and columns).
  uv run --with pillow tools/art/menu_art.py [out_dir]
Writes button_normal/hover/disabled.png (64x20, nine-slice border 8), bar_track.png and
bar_fill.png (32x10, nine-slice border 4) and a 6x preview sheet, by default to
tools/art/out/menu/ (git-ignored).
"""
import sys
from pathlib import Path

from PIL import Image

OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent / "out" / "menu"

INK = "3B2A4A"
STATES = {
    # fill, highlight row, lip (bottom shade), outline
    "normal": ("FFF6E0", "FFFFFF", "F2D9A6", INK),
    "hover": ("FFD966", "FFF1A8", "E9A23B", INK),
    "disabled": ("D9CFE8", "E6DFF0", "B8A1E3", "8A7FA0"),
}


def hexc(s, a=255):
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), a)


def rounded_mask(w, h, r):
    """Pixel rounded rectangle: True inside."""
    inside = [[False] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            cx = min(max(x, r), w - 1 - r)
            cy = min(max(y, r), h - 1 - r)
            dx, dy = x - cx, y - cy
            inside[y][x] = dx * dx + dy * dy <= r * r + r * 0.8
    return inside


def pill(w, h, r, fill, hi, lip, ink, lip_rows=2):
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    m = rounded_mask(w, h, r)
    px = img.load()
    for y in range(h):
        for x in range(w):
            if not m[y][x]:
                continue
            edge = any(
                not (0 <= x + dx < w and 0 <= y + dy < h and m[y + dy][x + dx])
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
            )
            if edge:
                px[x, y] = hexc(ink)
            elif not m[y + lip_rows + 1][x] if y + lip_rows + 1 < h else True:
                px[x, y] = hexc(lip)
            elif not m[y - 2][x] if y >= 2 else True:
                px[x, y] = hexc(hi)
            else:
                px[x, y] = hexc(fill)
    # A 2 px bottom line gives the sticker its weight.
    for x in range(w):
        ys = [y for y in range(h) if m[y][x]]
        if len(ys) > 4:
            px[x, ys[-1] - 1] = hexc(ink)
    return img


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    tiles = []
    for name, (fill, hi, lip, ink) in STATES.items():
        img = pill(64, 20, 7, fill, hi, lip, ink, lip_rows=3)
        img.save(OUT / f"button_{name}.png")
        tiles.append(img)
    track = pill(32, 10, 4, "2B2F5E", "34386E", "23264D", "FFF6E0", lip_rows=2)
    fill = pill(32, 10, 4, "FFD966", "FFF1A8", "E9A23B", INK, lip_rows=2)
    track.save(OUT / "bar_track.png")
    fill.save(OUT / "bar_fill.png")
    tiles += [track, fill]

    scale = 6
    sheet = Image.new("RGBA", (70 * scale, sum(t.height + 4 for t in tiles) * scale), hexc("8FD3F4"))
    y = 2 * scale
    for t in tiles:
        sheet.alpha_composite(t.resize((t.width * scale, t.height * scale), Image.NEAREST), (3 * scale, y))
        y += (t.height + 4) * scale
    sheet.save(OUT / "menu_preview.png")
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
