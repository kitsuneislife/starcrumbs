"""Mock-ups of the Starcrumbs screens for review (docs/knowledge/identity.md).

Composes the art at 1920x1080 with GUI scale 3, the way Minecraft lays out the
vanilla title screen, so kitsuneislife can judge the screens before anything ships.
  uv run --with pillow tools/art/menu_mockup.py ART_DIR FONT.ttf [out_dir]
ART_DIR holds bg_day.png and bg_night.png (1920x1080), logo.png, icon.png and
the menu_art.py outputs. The font is a stand-in for Minecraft's (Monocraft).
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ART = Path(sys.argv[1])
FONT = sys.argv[2]
OUT = Path(sys.argv[3]) if len(sys.argv) > 3 else Path(__file__).resolve().parent / "out" / "mockups"
S = 3  # GUI scale
W, H = 1920, 1080


def hexc(s, a=255):
    s = s.lstrip("#")
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), a)


def nine(img, w, h, b):
    """Nine-slice img to w x h texels with border b, then scale by S, nearest."""
    out = Image.new("RGBA", (w, h))
    sw, sh = img.size
    xs = [(0, b, 0, b), (b, sw - b, b, w - b), (sw - b, sw, w - b, w)]
    ys = [(0, b, 0, b), (b, sh - b, b, h - b), (sh - b, sh, h - b, h)]
    for sx0, sx1, dx0, dx1 in xs:
        for sy0, sy1, dy0, dy1 in ys:
            part = img.crop((sx0, sy0, sx1, sy1)).resize((dx1 - dx0, dy1 - dy0), Image.NEAREST)
            out.paste(part, (dx0, dy0))
    return out.resize((w * S, h * S), Image.NEAREST)


def text(d, xy, s, color, size=8, anchor="mm", shadow=True):
    f = ImageFont.truetype(FONT, size * S)
    x, y = xy
    if shadow:
        c = hexc(color)
        d.text((x + S, y + S), s, font=f, anchor=anchor, fill=(c[0] // 4, c[1] // 4, c[2] // 4, 255))
    d.text((x, y), s, font=f, anchor=anchor, fill=hexc(color))


def button(canvas, d, state, gx, gy, gw, label):
    tex = Image.open(ART / f"button_{state}.png")
    canvas.alpha_composite(nine(tex, gw, 20, 8), (gx * S, gy * S))
    color = {"normal": "3B2A4A", "hover": "3B2A4A", "disabled": "8A7FA0"}[state]
    text(d, ((gx + gw / 2) * S, (gy + 10) * S), label, color)


def title():
    c = Image.open(ART / "bg_day.png").convert("RGBA").resize((W, H))
    logo = Image.open(ART / "logo.png").convert("RGBA")
    lw = 330 * S
    logo = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    c.alpha_composite(logo, ((W - lw) // 2, 14 * S))
    d = ImageDraw.Draw(c)
    gw, top = 200, 360 // 4 + 48 + 12
    x = (640 - gw) // 2
    button(c, d, "hover", x, top, gw, "Singleplayer")
    button(c, d, "normal", x, top + 24, gw, "Multiplayer")
    button(c, d, "normal", x, top + 48, 98, "Mods")
    button(c, d, "disabled", x + 102, top + 48, 98, "Minecraft Realms")
    button(c, d, "normal", x, top + 84, 98, "Options...")
    button(c, d, "normal", x + 102, top + 84, 98, "Quit Game")
    # Splash, tilted like vanilla.
    sp = Image.new("RGBA", (200 * S, 20 * S))
    text(ImageDraw.Draw(sp), (100 * S, 10 * S), "Made of star crumbs!", "3B2A4A", size=9)
    sp = sp.rotate(20, expand=True, resample=Image.BICUBIC)
    c.alpha_composite(sp, (int(W / 2 + 95 * S), int(70 * S)))
    text(d, (2 * S, H - 6 * S), "Starcrumbs 0.1 (Forge 1.20.1)", "3B2A4A", anchor="lm", shadow=False)
    text(d, (W - 2 * S, H - 6 * S), "Copyright Mojang AB. Do not distribute!", "3B2A4A", anchor="rm", shadow=False)
    return c


def loading():
    c = Image.open(ART / "bg_night.png").convert("RGBA").resize((W, H))
    logo = Image.open(ART / "logo.png").convert("RGBA")
    lw = 280 * S
    logo = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    c.alpha_composite(logo, ((W - lw) // 2, 70 * S))
    d = ImageDraw.Draw(c)
    bw, by = 220, 262
    bx = (640 - bw) // 2
    c.alpha_composite(nine(Image.open(ART / "bar_track.png"), bw, 10, 4), (bx * S, by * S))
    c.alpha_composite(nine(Image.open(ART / "bar_fill.png"), int(bw * 0.62), 10, 4), (bx * S, by * S))
    star = Image.open(ART / "icon.png").convert("RGBA").resize((18 * S, 18 * S), Image.LANCZOS)
    c.alpha_composite(star, (int((bx + bw * 0.62 - 10) * S), (by - 4) * S))
    text(d, (W / 2, (by + 20) * S), "62%  Loading the sky...", "FFF6E0")
    text(d, (W / 2, (by + 36) * S), "Tip: Littlestar naps by day and wakes for the stars.", "B8A1E3")
    return c


def buttons_closeup():
    k = 2  # extra zoom on top of the GUI scale
    c = Image.new("RGBA", (232 * S, 92 * S), hexc("8FD3F4"))
    d = ImageDraw.Draw(c)
    for i, (state, label) in enumerate(
        [("normal", "Multiplayer"), ("hover", "Singleplayer"), ("disabled", "Minecraft Realms")]
    ):
        button(c, d, state, 16, 10 + i * 26, 200, label)
    return c.resize((c.width * k, c.height * k), Image.NEAREST)


def icon_sheet():
    icon = Image.open(ART / "icon.png").convert("RGBA")
    c = Image.new("RGBA", (1100, 420), hexc("FFF6E0"))
    d = ImageDraw.Draw(c)
    # A window title bar with the icon, as the launcher shows the game.
    d.rounded_rectangle((20, 20, 1080, 90), 10, fill=hexc("2B2F5E"))
    c.alpha_composite(icon.resize((40, 40), Image.LANCZOS), (40, 35))
    f = ImageFont.truetype(FONT, 26)
    d.text((95, 55), "Starcrumbs", font=f, anchor="lm", fill=hexc("FFF6E0"))
    x = 40
    for size in (256, 64, 48, 32, 16):
        img = icon.resize((size, size), Image.LANCZOS)
        c.alpha_composite(img, (x, 130))
        d.text((x, 130 + 256 + 10), f"{size}px", font=ImageFont.truetype(FONT, 16), fill=hexc("3B2A4A"))
        x += size + 40
    return c


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, fn in (("title", title), ("loading", loading), ("buttons", buttons_closeup), ("icon", icon_sheet)):
        fn().convert("RGB").save(OUT / f"mockup_{name}.png")
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
