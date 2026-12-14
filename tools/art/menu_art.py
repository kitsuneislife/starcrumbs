"""Button, slider and loading-bar art for the Starcrumbs menus (docs/knowledge/identity.md).

Everything is drawn smooth at 4 texels per GUI pixel, to sit beside the Smooth
Font 32x pack (D-401). The buttons replace the vanilla ones in every screen:
widgets.png and slider.png are rebuilt at 1024x1024 from the vanilla 1.20.1 files,
the button and slider rows redrawn and every other sprite (hotbar, icons) only
scaled 4x nearest, so it looks exactly as before.
Minecraft draws a button label white (grey when disabled) and nine-slices the
200x20 sprite with 20x4 GUI pixel corners, so the fills are dark enough for white
text and the corner radius stays at 4 GUI pixels.
  uv run --with pillow tools/art/menu_art.py VANILLA_GUI_DIR [repo_root] [preview_dir]
VANILLA_GUI_DIR holds widgets.png and slider.png from the 1.20.1 client jar
(assets/minecraft/textures/gui). Writes kubejs/assets/minecraft/textures/gui/,
config/fancymenu/assets/starcrumbs/bar_track.png and bar_fill.png (the 200x10 GUI px
loading bar; FancyMenu draws them whole and crops the fill, its nine-slice borders
would be in texels, too big at 4x) and a preview sheet (default tools/art/out/menu/, git-ignored).
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

VANILLA = Path(sys.argv[1])
ROOT = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).resolve().parents[2]
PREVIEW = Path(sys.argv[3]) if len(sys.argv) > 3 else Path(__file__).resolve().parent / "out" / "menu"

T = 4  # texels per GUI pixel in the shipped textures
SS = 4  # supersampling for smooth edges
INK = "3B2A4A"

# fill, top highlight, bottom lip, outline
BUTTON = {
    "normal": ("8B78C9", "A898DD", "6A58A8", INK),
    "hover": ("E9A23B", "FFC65A", "C47A1E", INK),
    "disabled": ("5C5470", "6A6280", "4A4360", "2E2638"),
}
SLIDER_TRACK = ("4E4470", "5C5282", "3E3560", INK)
BAR_TRACK = ("2B2F5E", "34386E", "23264D", "FFF6E0")
BAR_FILL = ("FFD966", "FFF1A8", "E9A23B", INK)


def hexc(s, a=255):
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), a)


def sticker(w, h, colors, radius=4.0):
    """A w x h GUI pixel rounded sticker at T texels per pixel: a 1 px ink line
    (2 px at the bottom), a lip along the bottom and a soft highlight on top."""
    fill, hi, lip, ink = colors
    u = T * SS
    img = Image.new("RGBA", (w * u, h * u), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    r = radius * u
    d.rounded_rectangle((0, 0, w * u - 1, h * u - 1), r, fill=hexc(ink))
    d.rounded_rectangle((u, u, (w - 1) * u - 1, (h - 2) * u - 1), r - u, fill=hexc(lip))
    body_bottom = (h - 2 - max(1.5, h / 10)) * u
    d.rounded_rectangle((u, u, (w - 1) * u - 1, body_bottom), r - u, fill=hexc(fill))
    if h >= 8:
        d.rounded_rectangle((2.5 * u, 1.8 * u, (w - 2.5) * u, 3.0 * u), 0.6 * u, fill=hexc(hi))
    return img.resize((w * T, h * T), Image.LANCZOS)


def handle(colors):
    """The 8x20 slider handle, drawn inside a 200x20 row (vanilla nine-slices it)."""
    row = Image.new("RGBA", (200 * T, 20 * T), (0, 0, 0, 0))
    row.alpha_composite(sticker(200, 20, colors, radius=3.0))
    return row


def upscale(path):
    return Image.open(path).convert("RGBA").resize((256 * T, 256 * T), Image.NEAREST)


def clear(img, y):
    img.paste((0, 0, 0, 0), (0, y * T, 200 * T, (y + 20) * T))


def main():
    gui = ROOT / "kubejs" / "assets" / "minecraft" / "textures" / "gui"
    gui.mkdir(parents=True, exist_ok=True)

    widgets = upscale(VANILLA / "widgets.png")
    for y, state in ((46, "disabled"), (66, "normal"), (86, "hover")):
        clear(widgets, y)
        widgets.alpha_composite(sticker(200, 20, BUTTON[state]), (0, y * T))
    widgets.save(gui / "widgets.png")

    slider = upscale(VANILLA / "slider.png")
    for y, colors in ((0, SLIDER_TRACK), (20, BUTTON["normal"]), (40, BUTTON["normal"]), (60, BUTTON["hover"])):
        clear(slider, y)
        slider.alpha_composite(sticker(200, 20, colors) if y < 40 else handle(colors), (0, y * T))
    slider.save(gui / "slider.png")

    assets = ROOT / "config" / "fancymenu" / "assets" / "starcrumbs"
    assets.mkdir(parents=True, exist_ok=True)
    track = sticker(200, 10, BAR_TRACK, radius=4.0)
    fill = sticker(200, 10, BAR_FILL, radius=4.0)
    track.save(assets / "bar_track.png")
    fill.save(assets / "bar_fill.png")

    PREVIEW.mkdir(parents=True, exist_ok=True)
    rows = [sticker(200, 20, BUTTON[s]) for s in ("normal", "hover", "disabled")]
    rows += [sticker(200, 20, SLIDER_TRACK), track, fill]
    sheet = Image.new("RGBA", (210 * T, sum(r.height + 6 * T for r in rows)), hexc("8FD3F4"))
    y = 3 * T
    for r in rows:
        sheet.alpha_composite(r, (5 * T, y))
        y += r.height + 6 * T
    sheet.save(PREVIEW / "menu_preview.png")
    for state in BUTTON:
        sticker(200, 20, BUTTON[state]).save(PREVIEW / f"button_{state}.png")
    print(f"wrote {gui}, {assets} and {PREVIEW}")


if __name__ == "__main__":
    main()
