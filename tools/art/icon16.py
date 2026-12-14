"""The 16x16 window icon, hand-placed pixels (the vector icon turns to mud at 16 px).
  uv run --with pillow tools/art/icon16.py OUT.png
"""
import sys

from PIL import Image

ROWS = [
    ".......KK.......",
    "......KYYK......",
    "......KHYK......",
    ".....KYHYYK.....",
    "KKKKKYYYYYYKKKKK",
    "KYHYYYYYYYYYYYOK",
    ".KYYKYYYYYYKYOK.",
    "..KYKYYYYYYKOK..",
    "...KPYKYYKYPOK..",
    "...KYYYKKYYYOK..",
    "...KYYYYYYYYOK..",
    "..KYYYYKKYYYYOK.",
    "..KYYYK..KYYYOK.",
    ".KYYOK....KYOOK.",
    ".KOKK......KKOK.",
    ".KK..........KK.",
]
COLORS = {"K": "3B2A4A", "Y": "FFD966", "H": "FFF1A8", "O": "E9A23B", "P": "FFB3C1"}

img = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
for y, row in enumerate(ROWS):
    assert len(row) == 16, (y, row)
    for x, ch in enumerate(row):
        if ch in COLORS:
            c = COLORS[ch]
            img.putpixel((x, y), (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16), 255))
img.save(sys.argv[1])
