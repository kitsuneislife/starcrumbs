"""Mock-up renders of the P12 sky and moon plaque, one per moon phase.

Not a game screenshot: it composites the committed textures (kubejs/assets),
the vanilla font and the Stardew HUD frames the way the game lays them out, so
the art can be judged without launching a client.
  uv run --with pillow tools/art/sky_preview.py <repo_root> <ref_assets_dir>
<ref_assets_dir> holds the extracted vanilla and Stardew HUD assets
(assets/minecraft/textures/font/ascii.png, assets/stardewhud/textures/gui/*).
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
EVENTS = {0: "#2f6a1c", 1: "#3a4a7a", 2: "#8a3a10", 4: "#5a1a8a", 7: "#a8400a"}
PIPS = {0: "#7bd13a", 1: "#cfd8f0", 2: "#c8662a", 4: "#a84ae0", 7: "#ff8a2a"}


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
def gui_blit(img, tex, gx, gy, gw, gh):
    img.alpha_composite(tex.resize((round(gw * S), round(gh * S)), Image.NEAREST), (round(gx * S), round(gy * S)))


def stardew_hud(img, season):
    """HudRenderer at scale 1: everything at 0.8, top right, 5 px margin."""
    k = 0.8
    x0 = W - 120 * k - 5
    y0 = 5
    gui = REF / "stardewhud/textures/gui"
    gui_blit(img, load(gui / "counter_bg.png"), x0 + 20 * k, y0 + 63 * k, 100 * k, 32 * k)
    gui_blit(img, load(gui / "clock_bg.png"), x0, y0, 40 * k, 65 * k)
    gui_blit(img, load(gui / "info_bg.png"), x0 + 40 * k, y0, 80 * k, 65 * k)
    icons = REF / "stardewhud/textures/icons"
    gui_blit(img, load(icons / "weather/sunny.png"), x0 + 55 * k, y0 + 26 * k, 12 * k * 1.6, 8 * k * 1.6)
    gui_blit(img, load(A / f"stardewhud/textures/icons/fortune/{season}.png"), x0 + 71 * k, y0 + 24 * k, 41 * k, 17 * k)
    draw_text(img, "Day 9", (x0 + 52 * k) * S, (y0 + 8 * k) * S, "#5b2a0c", 3)
    draw_text(img, "9:30 pm", (x0 + 55 * k) * S, (y0 + 46 * k) * S, "#5b2a0c", 3)
    draw_text(img, "42", (x0 + 70 * k) * S, (y0 + 74 * k) * S, "#5b2a0c", 3)


def plaque(img, phase, status, unlocked=True):
    left = W - 101
    top = 79
    gui_blit(img, load(A / "modpack/textures/gui/sky/plaque.png"), left, top, 96, 38)
    gui_blit(img, load(A / f"modpack/textures/gui/sky/moon_{phase}.png"), left + 7, top + 11, 16, 16)
    event = phase in EVENTS
    name = LANG["modpack.sky.locked"] if event and not unlocked else LANG[f"modpack.sky.moon.{phase}"]
    ink = EVENTS[phase] if event and unlocked else "#5b2a0c"
    draw_text(img, name, (left + 32) * S, (top + 11) * S, ink, 3)
    sink = EVENTS[phase] if status == "now" and event else "#8a5a2a"
    draw_text(img, LANG[f"modpack.sky.status.{status}"], (left + 32) * S, (top + 19) * S, sink, 3)
    for p in range(8):
        now = p == phase
        color = PIPS.get(p, "#6a7390") if (p not in EVENTS or unlocked) else "#8a7a6a"
        block = Image.new("RGBA", (6 * S, (4 if now else 2) * S), rgb(color) + (255,))
        img.alpha_composite(block, ((left + 31 + p * 7) * S, (top + (29 if now else 30)) * S))


def render(phase, night=True, status=None, unlocked=True, season="autumn", name=None):
    img = sky(phase, night, seed=phase + 3)
    stardew_hud(img, season)
    if status is None:
        status = ("now" if night else "tonight") if phase in EVENTS else "quiet"
    plaque(img, phase, status, unlocked)
    OUT.mkdir(exist_ok=True)
    out = OUT / (name or f"preview_phase{phase}.png")
    img.convert("RGB").save(out)
    print(out)


if __name__ == "__main__":
    for ph in range(8):
        render(ph, season=("spring", "summer", "autumn", "winter")[ph % 4])
    render(4, status="mystery", unlocked=False, name="preview_locked.png")
    render(0, night=False, status="tonight", season="summer", name="preview_day.png")
