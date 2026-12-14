"""Mock-up renders of the P12 sky and corner HUD, one per moon phase.

Not a game screenshot: it composites the committed textures (kubejs/assets),
the vanilla font and the HUD art the way sky_hud.js lays them out, so
the art can be judged without launching a client.
  uv run --with pillow tools/art/sky_preview.py <repo_root> <ref_assets_dir>
<ref_assets_dir> holds vanilla assets extracted from the client jar
(minecraft/textures/font/ascii.png).
Output: tools/art/out/preview_phase<N>.png (1920x1080, GUI scale 4).
"""
import json
import math
import random
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(sys.argv[1])
REF = Path(sys.argv[2])
A = ROOT / "kubejs" / "assets"
OUT = Path(__file__).resolve().parent / "out"
S = 4                      # screen px per GUI px
W, H = 480, 270            # GUI size of a 1920x1080 screen at GUI scale 4

LANG = json.loads((A / "modpack/lang/en_us.json").read_text(encoding="utf-8"))


def rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def load(p):
    return Image.open(p).convert("RGBA")


# ---------------------------------------------------------------- font
FONT = load(REF / "minecraft/textures/font/ascii.png")


def glyph(ch):
    c = ord(ch)
    gx, gy = (c % 16) * 8, (c // 16) * 8
    g = FONT.crop((gx, gy, gx + 8, gy + 8))
    if ch == " ":
        return g, 4
    cols = [x for x in range(8) if any(g.getpixel((x, y))[3] for y in range(8))]
    return g, (max(cols) + 2 if cols else 4)


def draw_text(img, text, x, y, color, px):
    """Draw at screen position (x, y) with `px` screen pixels per font pixel."""
    for ch in text:
        g, w = glyph(ch)
        tinted = Image.new("RGBA", g.size, rgb(color) + (255,))
        tinted.putalpha(g.getchannel("A"))
        img.alpha_composite(tinted.resize((8 * px, 8 * px), Image.NEAREST), (int(x), int(y)))
        x += w * px


# ----------------------------------------------------------------- sky
def additive(dst, src, pos):
    """Additive blend of an RGB texture (black = transparent)."""
    x0, y0 = pos
    for y in range(src.height):
        for x in range(src.width):
            X, Y = x0 + x, y0 + y
            if 0 <= X < dst.width and 0 <= Y < dst.height:
                s = src.getpixel((x, y))
                if s[0] + s[1] + s[2] == 0:
                    continue
                d = dst.getpixel((X, Y))
                dst.putpixel((X, Y), (min(255, d[0] + s[0]), min(255, d[1] + s[1]), min(255, d[2] + s[2]), 255))


def sky(phase, night=True, seed=1):
    lo = Image.new("RGBA", (W, H))
    top, bottom = ((6, 8, 22), (26, 30, 62)) if night else ((84, 150, 236), (170, 210, 250))
    for y in range(H):
        t = y / H
        c = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)) + (255,)
        for x in range(W):
            lo.putpixel((x, y), c)
    rnd = random.Random(seed)
    if night:
        for _ in range(260):
            v = rnd.choice((90, 140, 200, 255))
            tint = rnd.choice(((1, 1, 1), (0.5, 1, 1), (1, .75, .75)))
            lo.putpixel((rnd.randrange(W), rnd.randrange(H)), tuple(int(v * k) for k in tint) + (255,))
    # Aurora: the band, tinted white / red / green as Botania does, sheared across the sky.
    band = load(A / "botania/textures/misc/skybox.png")
    for k, (tint, dy, slope) in enumerate((((1, 1, 1), 40, 0.12), ((1, .4, .4), 70, -0.08), ((.4, 1, .7), 25, 0.05))):
        alpha = 0.55 if night else 0.12
        for x in range(W):
            col = band.crop(((x * 2) % 256, 0, (x * 2) % 256 + 1, 32)).resize((1, 24))
            y0 = int(dy + slope * x + 6 * math.sin(x / 40 + k))
            for y in range(24):
                p = col.getpixel((0, y))
                a = p[3] / 255 * alpha
                if a <= 0:
                    continue
                Y = y0 + y
                if 0 <= Y < H:
                    d = lo.getpixel((x, Y))
                    lo.putpixel((x, Y), tuple(min(255, int(d[i] + p[i] * tint[i] * a)) for i in range(3)) + (255,))
    big = lo.resize((W * S, H * S), Image.NEAREST)
    # Planets (alpha blended), placed for the composition, faded by day.
    for i, (px, py, size) in enumerate(((300, 330, 120), (980, 120, 80), (1560, 200, 150), (560, 90, 70), (1280, 420, 50), (40, 560, 260))):
        p = load(A / f"botania/textures/misc/planet{i}.png").resize((size, size), Image.NEAREST)
        if not night:
            p.putalpha(p.getchannel("A").point(lambda a: int(a * 0.35)))
        big.alpha_composite(p, (px, py))
    if night:
        cell = load(A / "minecraft/textures/environment/moon_phases.png").convert("RGB")
        c = cell.crop(((phase % 4) * 32, (phase // 4) * 32, (phase % 4) * 32 + 32, (phase // 4) * 32 + 32))
        additive(big, c.resize((32 * 6, 32 * 6), Image.NEAREST), (820, 330))
    else:
        sun = load(A / "minecraft/textures/environment/sun.png").convert("RGB")
        additive(big, sun.resize((32 * 6, 32 * 6), Image.NEAREST), (820, 260))
    # A floating island silhouette so the sky has a horizon.
    for x in range(0, W * S, S):
        h = int(150 + 40 * math.sin(x / 300) + 20 * math.sin(x / 90))
        for y in range(H * S - h, H * S):
            big.putpixel((x, y), (14, 18, 22, 255) if night else (58, 110, 40, 255))
        for k in range(1, S):
            for y in range(H * S - h, H * S):
                if x + k < W * S:
                    big.putpixel((x + k, y), (14, 18, 22, 255) if night else (58, 110, 40, 255))
    return big


# ----------------------------------------------------------------- HUD
SEASON_INK = ["#9be36a", "#ffd75a", "#ff9a4a", "#bfe6ff"]
EVENT_INK = {0: "#8fe04a", 1: "#ffe58a", 2: "#ff9a5a", 4: "#d08aff", 7: "#ffb050"}


def gui_blit(img, tex, gx, gy, gw, gh):
    img.alpha_composite(tex.resize((round(gw * S), round(gh * S)), Image.NEAREST), (round(gx * S), round(gy * S)))


def shadow_text(img, text, gx, gy, color):
    """Vanilla text with its drop shadow (one GUI px, a quarter as bright)."""
    shade = "#%02x%02x%02x" % tuple(c // 4 for c in rgb(color))
    draw_text(img, text, (gx + 1) * S, (gy + 1) * S, shade, S)
    draw_text(img, text, gx * S, gy * S, color, S)


def text_width(text):
    return sum(glyph(ch)[1] for ch in text)


def tinted(tex, color):
    k = rgb(color)
    bands = tex.split()
    return Image.merge("RGBA", (*[bands[i].point(lambda v, m=k[i]: v * m // 255) for i in range(3)], bands[3]))


def hud(img, icon, sky, night, season, sday, weekday, clock, cash, event, festival=False):
    """sky_hud.js layout: sky window 40x40 at (4,4), text at x 48, coin top right."""
    X, Y, TX = 4, 4, 48
    gui_blit(img, tinted(load(A / "modpack/textures/gui/sky/window_sky.png"), sky), X, Y, 40, 40)
    gui_blit(img, load(A / f"modpack/textures/gui/sky/{icon}.png"), X + 8, Y + 8, 24, 24)
    gui_blit(img, load(A / f"modpack/textures/gui/sky/window_{'night' if night else 'day'}.png"), X, Y, 40, 40)
    shadow_text(img, LANG[f"starcrumbs.hud.season.{season}"] % sday, TX, Y + 6, SEASON_INK[season])
    if festival:
        # The pennant glyph (ascent 8, one pixel above the text), after a space,
        # with the text shadow (the glyph at a quarter brightness, one pixel down right).
        glyph = load(A / "modpack/textures/font/bunting.png")
        gx = TX + text_width(LANG[f"starcrumbs.hud.season.{season}"] % sday) + text_width(" ")
        shade = Image.merge("RGBA", (*[b.point(lambda v: v // 4) for b in glyph.split()[:3]], glyph.split()[3]))
        gui_blit(img, shade, gx + 1, Y + 6, glyph.width, glyph.height)
        gui_blit(img, glyph, gx, Y + 5, glyph.width, glyph.height)
    shadow_text(img, LANG[f"starcrumbs.hud.weekday.{weekday}"] % clock, TX, Y + 17, "#f4ead8")
    if event:
        shadow_text(img, event[0], TX, Y + 28, event[1])
    gui_blit(img, load(A / "modpack/textures/gui/coin.png"), W - 4 - 12, Y, 12, 12)
    shadow_text(img, str(cash), W - 19 - text_width(str(cash)), Y + 2, "#ffe9a0")


def event_line(phase, night, locked=False, clouded=False):
    if phase not in EVENT_INK:
        return None
    if locked:
        return LANG["starcrumbs.sky.status.mystery"], "#b8a8c8"
    status = "clouded" if clouded else "now" if night else "tonight"
    return LANG[f"starcrumbs.sky.status.{status}"] % LANG[f"starcrumbs.sky.moon.{phase}"], EVENT_INK[phase]


def render(name, phase, night=True, icon=None, locked=False, clouded=False, season=2, sday=9, weekday=4,
           clock="21:30", cash=42, sky_color=None, festival=False, event=None):
    img = sky(phase, night, seed=phase + 3)
    sky_color = sky_color or ("#2a3566" if night else "#7ab8f0")
    hud(img, icon or (f"moon_{phase}" if night else "sun"), sky_color, night, season, sday, weekday, clock, cash,
        event or event_line(phase, night, locked, clouded), festival)
    OUT.mkdir(exist_ok=True)
    img.convert("RGB").save(OUT / name)
    # Both top corners side by side at 2x, to judge the pixels.
    left, right = img.crop((0, 0, 760, 200)), img.crop((W * S - 280, 0, W * S, 200))
    both = Image.new("RGBA", (1060, 200), (30, 30, 30, 255))
    both.paste(left, (0, 0))
    both.paste(right, (780, 0))
    both.resize((2120, 400), Image.NEAREST).convert("RGB").save(OUT / name.replace(".png", "_hud.png"))
    print(OUT / name)


if __name__ == "__main__":
    for ph in range(8):
        render(f"preview_phase{ph}.png", ph, season=ph % 4, sday=3 + ph * 2, weekday=ph % 7)
    render("preview_locked.png", 4, locked=True)
    render("preview_day.png", 0, night=False, season=1, sday=18, clock="15:20", cash=307)
    render("preview_sunset.png", 0, night=False, season=1, sday=18, clock="17:40", cash=307, sky_color="#d88aa8")
    render("preview_rain.png", 1, night=False, icon="rain", season=0, sday=5, weekday=2, clock="09:40", cash=12, sky_color="#8a9ab0")
    render("preview_clouded.png", 1, icon="moon_1", clouded=True, season=0, sday=5, weekday=2, clock="22:10", cash=12, sky_color="#232a40")
    render("preview_festival.png", 3, night=False, season=1, sday=6, weekday=3, clock="11:10", cash=58, festival=True,
           event=(LANG["starcrumbs.sky.status.soon"] % (LANG["starcrumbs.sky.moon.0"], 5), "#8fe04a"))
