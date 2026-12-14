"""Pixel art for the fallen star item (starcrumbs:fallen_star, Act 1).

It used to borrow minecraft:item/firework_star, whose base layer is a grey
ring with a transparent middle (vanilla fills it with a tinted overlay), so the
held item showed holes. This draws a solid golden star with a small sparkle.
  uv run --with pillow tools/art/star_art.py [repo_root]
Output: kubejs/assets/starcrumbs/textures/item/fallen_star.png
"""
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parents[1]
TEX = ROOT / "kubejs" / "assets" / "starcrumbs" / "textures" / "item"
N = 16

PALETTE = {
    "o": "7a4a12",  # outline, dark amber
    "D": "d9952b",  # shade
    "Y": "ffd966",  # body, the old tint
    "L": "fff1a8",  # light edge
    "W": "ffffff",  # glint
    "s": "bfefff",  # sparkle
}

ROWS = [
    ".......o.....s..",
    "......oLo...sWs.",
    "......oLo....s..",
    ".....oLYDo......",
    "....oLYYYDo.....",
    "oLLLLYYWYYYYDDo.",
    ".oLYYYWYYYYYDo..",
    "..oYYYYYYYYDo...",
    "...oYYYYYYDo....",
    "...oYYYYYYDo....",
    "..oYYYDoYYYDo...",
    "..oYYDo.oYYDo...",
    ".oYYDo...oYYDo..",
    ".oYDo.....oYDo..",
    "oDDo.......oDDo.",
    "................",
]


def main():
    assert len(ROWS) == N
    img = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    for y, row in enumerate(ROWS):
        assert len(row) == N, (y, row)
        for x, ch in enumerate(row):
            if ch != ".":
                c = PALETTE[ch]
                img.putpixel((x, y), (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16), 255))
    TEX.mkdir(parents=True, exist_ok=True)
    img.save(TEX / "fallen_star.png")
    img.resize((N * 16, N * 16), Image.NEAREST).save(HERE / "out" / "fallen_star_zoom.png")


if __name__ == "__main__":
    main()
