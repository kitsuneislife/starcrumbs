"""Mock-ups of the Starcrumbs screens for review (docs/knowledge/identity.md).

Composes the art at 1920x1080 with GUI scale 3, the way Minecraft lays out the
vanilla title screen, so kitsuneislife can judge the screens before anything ships.
Text uses the real bitmap font (Smooth Font 32x, D-401) with Minecraft's shadow;
buttons are the global ones from menu_art.py, nine-sliced like vanilla.
  uv run --with pillow tools/art/menu_mockup.py ART_DIR FONT_DIR [out_dir]
ART_DIR holds bg_day.png and bg_night.png (1920x1080), logo.png, icon.png and the
menu_art.py preview outputs (button_*.png) plus bar_track.png and bar_fill.png.
FONT_DIR holds default.json (vanilla 1.20.1) and ascii.png (the font pack's).
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw

ART = Path(sys.argv[1])
FONT_DIR = Path(sys.argv[2])
OUT = Path(sys.argv[3]) if len(sys.argv) > 3 else Path(__file__).resolve().parent / "out" / "mockups"
S = 3  # GUI scale
T = 4  # texels per GUI pixel in our textures
W, H = 1920, 1080


def hexc(s, a=255):
    s = s.lstrip("#")
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), a)


def nine(img, w, h, bx, by):
    """Nine-slice a texture (T texels per GUI px) to w x h GUI px with bx x by corners,
    then show it at GUI scale S with nearest sampling, as Minecraft does."""
    bx, by = bx * T, by * T
    w, h = w * T, h * T
    out = Image.new("RGBA", (w, h))
    sw, sh = img.size
    bx = min(bx, w // 2)
    xs = [(0, bx, 0, bx), (bx, sw - bx, bx, w - bx), (sw - bx, sw, w - bx, w)]
    ys = [(0, by, 0, by), (by, sh - by, by, h - by), (sh - by, sh, h - by, h)]
    for sx0, sx1, dx0, dx1 in xs:
        for sy0, sy1, dy0, dy1 in ys:
            if dx1 > dx0 and dy1 > dy0:
                part = img.crop((sx0, sy0, sx1, sy1)).resize((dx1 - dx0, dy1 - dy0), Image.NEAREST)
                out.paste(part, (dx0, dy0))
    return out.resize((w * S // T, h * S // T), Image.NEAREST)


class Font:
    """Minecraft's bitmap font: a 16x16 grid, glyph height 8 GUI px, advance = ink width + 1."""

    def __init__(self, d):
        spec = json.loads((d / "default.json").read_text())
        prov = next(p for p in spec["providers"] if p.get("file", "").endswith("font/ascii.png"))
        self.sheet = Image.open(d / "ascii.png").convert("RGBA")
        cell = self.sheet.width // 16
        self.k = cell / 8  # texels per GUI px
        self.glyphs = {}
        for row, chars in enumerate(prov["chars"]):
            for col, ch in enumerate(chars):
                g = self.sheet.crop((col * cell, row * cell, (col + 1) * cell, (row + 1) * cell))
                box = g.getchannel("A").getbbox()
                wid = (box[2] if box else 0) / self.k
                self.glyphs[ch] = (g, wid)

    def width(self, s):
        return sum((4 if ch == " " else self.glyphs.get(ch, (None, 5))[1] + 1) for ch in s)

    def draw(self, canvas, gx, gy, s, color, shadow=True, scale=1.0):
        """Draw s with its top-left at GUI (gx, gy)."""
        def run(dx, dy, c):
            x = gx + dx
            for ch in s:
                if ch == " ":
                    x += 4 * scale
                    continue
                g, wid = self.glyphs.get(ch, self.glyphs["?"])
                size = round(8 * S * scale)
                tinted = Image.new("RGBA", g.size, hexc(c))
                tinted.putalpha(g.getchannel("A"))
                canvas.alpha_composite(tinted.resize((size, size), Image.NEAREST), (round(x * S), round((gy + dy) * S)))
                x += (wid + 1) * scale
        if shadow:
            c = hexc(color)
            run(scale, scale, "%02X%02X%02X" % (c[0] // 4, c[1] // 4, c[2] // 4))
        run(0, 0, color)


FONT = Font(FONT_DIR)


def centered(canvas, cx, gy, s, color, **kw):
    FONT.draw(canvas, cx - FONT.width(s) * kw.get("scale", 1.0) / 2, gy, s, color, **kw)


def button(canvas, state, gx, gy, gw, label):
    tex = Image.open(ART / f"button_{state}.png")
    canvas.alpha_composite(nine(tex, gw, 20, 20, 4), (gx * S, gy * S))
    centered(canvas, gx + gw / 2, gy + 6, label, "A0A0A0" if state == "disabled" else "FFFFFF")


def title():
    c = Image.open(ART / "bg_day.png").convert("RGBA").resize((W, H))
    logo = Image.open(ART / "logo.png").convert("RGBA")
    lw = 330 * S
    logo = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    c.alpha_composite(logo, ((W - lw) // 2, 14 * S))
    gw, top = 200, 360 // 4 + 48 + 12
    x = (640 - gw) // 2
    button(c, "hover", x, top, gw, "Singleplayer")
    button(c, "normal", x, top + 24, gw, "Multiplayer")
    button(c, "normal", x, top + 48, 98, "Mods")
    button(c, "disabled", x + 102, top + 48, 98, "Minecraft Realms")
    button(c, "normal", x, top + 84, 98, "Options...")
    button(c, "normal", x + 102, top + 84, 98, "Quit Game")
    # Splash, tilted like vanilla.
    sp = Image.new("RGBA", (200 * S, 24 * S))
    centered(sp, 100, 6, "Made of star crumbs!", "3B2A4A", scale=1.2)
    sp = sp.rotate(20, expand=True, resample=Image.BICUBIC)
    c.alpha_composite(sp, (int(W / 2 + 95 * S), int(70 * S)))
    FONT.draw(c, 2, 360 - 10, "Starcrumbs 0.1 (Forge 1.20.1)", "3B2A4A", shadow=False)
    s = "Copyright Mojang AB. Do not distribute!"
    FONT.draw(c, 640 - 2 - FONT.width(s), 360 - 10, s, "3B2A4A", shadow=False)
    return c


def loading():
    c = Image.open(ART / "bg_night.png").convert("RGBA").resize((W, H))
    logo = Image.open(ART / "logo.png").convert("RGBA")
    lw = 280 * S
    logo = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    c.alpha_composite(logo, ((W - lw) // 2, 70 * S))
    bw, by = 220, 262
    bx = (640 - bw) // 2
    c.alpha_composite(nine(Image.open(ART / "bar_track.png"), bw, 10, 4, 4), (bx * S, by * S))
    c.alpha_composite(nine(Image.open(ART / "bar_fill.png"), int(bw * 0.62), 10, 4, 4), (bx * S, by * S))
    star = Image.open(ART / "icon.png").convert("RGBA").resize((18 * S, 18 * S), Image.LANCZOS)
    c.alpha_composite(star, (int((bx + bw * 0.62 - 10) * S), (by - 4) * S))
    centered(c, 320, by + 16, "62%  Loading the sky...", "FFF6E0")
    centered(c, 320, by + 32, "Tip: Littlestar naps by day and wakes for the stars.", "B8A1E3")
    return c


def buttons_closeup():
    k = 2  # extra zoom on top of the GUI scale
    c = Image.new("RGBA", (232 * S, 92 * S), hexc("8FD3F4"))
    for i, (state, label) in enumerate(
        [("normal", "Multiplayer"), ("hover", "Singleplayer"), ("disabled", "Minecraft Realms")]
    ):
        button(c, state, 16, 10 + i * 26, 200, label)
    return c.resize((c.width * k, c.height * k), Image.NEAREST)


def icon_sheet():
    icon = Image.open(ART / "icon.png").convert("RGBA")
    c = Image.new("RGBA", (1100, 420), hexc("FFF6E0"))
    d = ImageDraw.Draw(c)
    # A window title bar with the icon, as the launcher shows the game.
    d.rounded_rectangle((20, 20, 1080, 90), 10, fill=hexc("2B2F5E"))
    c.alpha_composite(icon.resize((40, 40), Image.LANCZOS), (40, 35))
    FONT.draw(c, 32, 14, "Starcrumbs", "FFF6E0", shadow=False)
    x = 40
    for size in (256, 64, 48, 32, 16):
        c.alpha_composite(icon.resize((size, size), Image.LANCZOS), (x, 130))
        FONT.draw(c, x / S, (130 + 266) / S, f"{size}px", "3B2A4A", shadow=False, scale=0.67)
        x += size + 40
    return c


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, fn in (("title", title), ("loading", loading), ("buttons", buttons_closeup), ("icon", icon_sheet)):
        fn().convert("RGB").save(OUT / f"mockup_{name}.png")
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
