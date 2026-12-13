"""Pixel art for the P12 sky and HUD polish (docs/knowledge/polish-p12.md).

Draws every texture from code so it can be tuned and rebuilt:
  uv run --with pillow tools/art/sky_art.py [repo_root]
Outputs go under kubejs/assets/ (vanilla moon and sun, Botania planets and
aurora, the moon plaque, Stardew HUD season icons) plus a preview sheet in
tools/art/out/ (git-ignored).
"""
import math
import random
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[2]
ASSETS = ROOT / "kubejs" / "assets"

BAYER4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]


def hexc(s, a=255):
    s = s.lstrip("#")
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), a)


def ramp_pick(ramp, t, x, y):
    """Pick a color from a ramp for t in [0, 1] with ordered dithering."""
    t = min(max(t, 0.0), 1.0) * (len(ramp) - 1)
    i = int(t)
    frac = t - i
    if i >= len(ramp) - 1:
        return ramp[-1]
    return ramp[i + 1] if frac * 16 > BAYER4[y % 4][x % 4] + 0.5 else ramp[i]


def band(top, bottom, t, steps=4):
    """Flat colour bands from top to bottom, the Stardew way (no dithering)."""
    k = min(steps - 1, int(t * steps)) / (steps - 1)
    return tuple(int(top[i] + (bottom[i] - top[i]) * k) for i in range(3)) + (255,)


def scale_rgb(c, k):
    return tuple(min(255, int(v * k)) for v in c[:3]) + (c[3] if len(c) > 3 else 255,)


def add_px(img, x, y, c):
    """Additive paint, for the additive-blended sky textures."""
    if 0 <= x < img.width and 0 <= y < img.height:
        o = img.getpixel((x, y))
        img.putpixel((x, y), tuple(min(255, o[i] + c[i]) for i in range(3)) + (255,))


def save(img, rel):
    path = ASSETS / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path)
    return path


# ------------------------------------------------------------------- moons
# Light direction per vanilla phase (0 full, 4 new); +x is the right side.
PHASE_LIGHT = []
for p in range(8):
    ang = math.pi * p / 4.0          # 0 → toward viewer, pi → behind
    side = -1 if p < 4 else 1        # waning lit on the left, waxing on the right
    PHASE_LIGHT.append((side * abs(math.sin(ang)), 0.0, math.cos(ang)))

QUIET = [hexc("1b2233"), hexc("4a5672"), hexc("8794b5"), hexc("c4cde3"), hexc("eef2fb")]
MOONS = {
    0: dict(ramp=[hexc("0d2a0c"), hexc("2f6a1c"), hexc("5ea82e"), hexc("97d94f"), hexc("d8ffa3")], halo=hexc("1e4a10")),
    1: dict(ramp=[hexc("1a2236"), hexc("56638a"), hexc("9aa8cf"), hexc("d5ddf2"), hexc("ffffff")], halo=hexc("1d2740")),
    2: dict(ramp=[hexc("1e1a1a"), hexc("4b4747"), hexc("7d7a7c"), hexc("b0aeb2"), hexc("e2e1e6")], halo=hexc("3a1810")),
    3: dict(ramp=QUIET, halo=hexc("161c2c")),
    4: dict(ramp=[hexc("0c0614"), hexc("1a0d2a"), hexc("2a1640"), hexc("3a1f57"), hexc("4b2a6e")], halo=hexc("2a1046")),
    5: dict(ramp=QUIET, halo=hexc("161c2c")),
    6: dict(ramp=QUIET, halo=hexc("161c2c")),
    7: dict(ramp=[hexc("24170f"), hexc("6a4a35"), hexc("b08a6a"), hexc("e6cfb4"), hexc("fff6e6")], halo=hexc("3a1c08")),
}


def crater_field(seed, size, radius):
    rnd = random.Random(seed)
    craters = []
    for _ in range(int(radius * 0.9)):
        a = rnd.random() * math.tau
        d = rnd.random() ** 0.7 * radius * 0.85
        craters.append((size / 2 + math.cos(a) * d, size / 2 + math.sin(a) * d, 0.8 + rnd.random() * radius * 0.22))
    return craters


def moon_pixel(phase, x, y, cx, cy, r, craters):
    """Color of one moon pixel (RGBA) or None outside the disc."""
    dx, dy = (x + 0.5 - cx) / r, (y + 0.5 - cy) / r
    d2 = dx * dx + dy * dy
    if d2 > 1.0:
        return None
    nz = math.sqrt(1.0 - d2)
    lx, ly, lz = PHASE_LIGHT[phase]
    lit = dx * lx + dy * ly + nz * lz
    style = MOONS[phase]
    ramp = style["ramp"]
    # Craters darken the surface a little; the slime and arcane moons have none.
    shade = 1.0
    if phase not in (0, 4):
        for (qx, qy, qr) in craters:
            q = math.hypot(x + 0.5 - qx, y + 0.5 - qy)
            if q < qr:
                shade -= 0.18 * (1 - q / qr) + 0.06
    if phase == 4:
        # New moon: the disc stays dark; the rune ring is painted later.
        t = 0.15 + 0.35 * (1 - d2)
        return ramp_pick(ramp, t, x, y)
    if lit <= 0.0:
        # Earthshine: the dark limb barely shows against the sky.
        return ramp[0]
    t = (0.35 + 0.65 * min(1.0, lit * 1.25)) * shade
    # Rim light on the lit edge reads well at sky distance.
    if d2 > 0.72 and lit > 0.25:
        t += 0.12
    return ramp_pick(ramp, t, x, y)


def paint_halo(img, ox, oy, size, cx, cy, r, color, reach):
    for y in range(size):
        for x in range(size):
            d = math.hypot(x + 0.5 - cx, y + 0.5 - cy)
            if r - 0.5 < d < r + reach:
                k = (1 - (d - r) / reach) ** 2
                if k * 16 > BAYER4[y % 4][x % 4] * 0.5:
                    add_px(img, ox + x, oy + y, scale_rgb(color, k))


def sparkle(img, x, y, color, big=False):
    add_px(img, x, y, color)
    arm = scale_rgb(color, 0.55)
    for ddx, ddy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        add_px(img, x + ddx, y + ddy, arm)
        if big:
            add_px(img, x + 2 * ddx, y + 2 * ddy, scale_rgb(color, 0.25))


def moon_decor(img, phase, ox, oy, size, cx, cy, r):
    """Event details drawn over the disc, additive."""
    if phase == 0:
        # A slime's inner cube with eyes and a mouth, and drips under the moon.
        core = hexc("2c6b16")
        for y in range(int(cy - 3), int(cy + 3)):
            for x in range(int(cx - 3), int(cx + 3)):
                o = img.getpixel((ox + x, oy + y))
                img.putpixel((ox + x, oy + y), scale_rgb(o, 0.72))
        for (ex, ey) in ((cx - 2, cy - 2), (cx + 1, cy - 2)):
            img.putpixel((ox + int(ex), oy + int(ey)), hexc("0a1f06"))
            img.putpixel((ox + int(ex), oy + int(ey) + 1), hexc("0a1f06"))
        img.putpixel((ox + int(cx), oy + int(cy + 1)), hexc("0a1f06"))
        # Glossy highlight, top left.
        for (hx, hy) in ((-4, -5), (-5, -4), (-3, -5), (-5, -3)):
            img.putpixel((ox + int(cx + hx), oy + int(cy + hy)), hexc("f2ffd8"))
        for (dxp, length) in ((-3, 3), (1, 2), (4, 2)):
            x = int(cx + dxp)
            y0 = int(cy + math.sqrt(max(0, r * r - dxp * dxp))) - 1
            for k in range(length):
                c = MOONS[0]["ramp"][3] if k < length - 1 else MOONS[0]["ramp"][2]
                img.putpixel((ox + x, oy + y0 + k), c)
        _ = core
    elif phase == 1:
        for (sx, sy, big) in ((4, 5, True), (26, 8, False), (24, 25, True), (6, 24, False), (28, 17, False)):
            sparkle(img, ox + sx, oy + sy, hexc("e6eeff"), big)
    elif phase == 2:
        # Rivets along two plate seams and rust patches on the lit half.
        rnd = random.Random(2)
        for y in range(size):
            for x in range(size):
                if math.hypot(x + 0.5 - cx, y + 0.5 - cy) < r - 0.6:
                    o = img.getpixel((ox + x, oy + y))
                    if sum(o[:3]) < 60:
                        continue
                    if abs(x - int(cx) + 2) == 0 or abs(y - int(cy) - 1) == 0:
                        img.putpixel((ox + x, oy + y), scale_rgb(o, 0.62))
                    elif rnd.random() < 0.11 and x < cx:
                        img.putpixel((ox + x, oy + y), hexc("b3561d") if rnd.random() < 0.6 else hexc("e08a3a"))
        for (rx, ry) in ((-5, -3), (-5, 3), (-1, -6), (-1, 5), (-4, 0)):
            x, y = ox + int(cx + rx), oy + int(cy + ry)
            if sum(img.getpixel((x, y))[:3]) > 60:
                img.putpixel((x, y), hexc("fbf7ff"))
    elif phase == 4:
        # The convergence ring: violet runes around the dark disc.
        for i in range(48):
            a = math.tau * i / 48
            x = cx + math.cos(a) * (r + 1.2)
            y = cy + math.sin(a) * (r + 1.2)
            bright = 1.0 if i % 6 in (0, 1) else 0.55
            add_px(img, ox + int(x), oy + int(y), scale_rgb(hexc("c070ff"), bright))
        for a in (0, math.pi / 2, math.pi, 3 * math.pi / 2):
            sparkle(img, ox + int(cx + math.cos(a) * (r + 4)), oy + int(cy + math.sin(a) * (r + 4)), hexc("e2a8ff"))
        add_px(img, ox + int(cx), oy + int(cy), hexc("5a2a8a"))
    elif phase == 7:
        # A comet crossing in front of the moon, head top left, tail to the right.
        hx, hy = cx - 6, cy - 6
        for k in range(16):
            x = hx + k * 1.0
            y = hy + k * 0.55
            fade = (1 - k / 16) ** 1.2
            col = hexc("ffe9a8") if k < 3 else hexc("ff8a2a") if k < 9 else hexc("b0381a")
            add_px(img, ox + int(x), oy + int(y), scale_rgb(col, 0.4 + 0.6 * fade))
            if 2 < k < 12:
                add_px(img, ox + int(x), oy + int(y) + 1, scale_rgb(col, 0.35 * fade))
        sparkle(img, ox + int(hx), oy + int(hy), hexc("fff8e0"), True)


def draw_moon(img, phase, ox, oy, size=32, r=7.5, halo=True, alpha_bg=False):
    cx = cy = size / 2
    craters = crater_field(100 + phase % 4, size, r)
    if halo:
        paint_halo(img, ox, oy, size, cx, cy, r, MOONS[phase]["halo"], 7.5)
    for y in range(size):
        for x in range(size):
            c = moon_pixel(phase, x, y, cx, cy, r, craters)
            if c is not None:
                img.putpixel((ox + x, oy + y), c)
    moon_decor(img, phase, ox, oy, size, cx, cy, r)


def build_moon_phases():
    img = Image.new("RGBA", (128, 64), (0, 0, 0, 255))
    for p in range(8):
        draw_moon(img, p, (p % 4) * 32, (p // 4) * 32)
    return save(img.convert("RGB"), "minecraft/textures/environment/moon_phases.png")


# --------------------------------------------------------------------- sun
def build_sun():
    img = Image.new("RGBA", (32, 32), (0, 0, 0, 255))
    cx = cy = 16
    ramp = [hexc("7a3a08"), hexc("d9781c"), hexc("ffb43c"), hexc("ffe38a"), hexc("fffbe8")]
    paint_halo(img, 0, 0, 32, cx, cy, 6.5, hexc("5a3008"), 9)
    for i in range(12):
        a = math.tau * i / 12
        length = 4 if i % 2 == 0 else 2
        for k in range(length):
            d = 8.0 + k
            add_px(img, int(cx + math.cos(a) * d), int(cy + math.sin(a) * d), scale_rgb(hexc("ffcc55"), 1 - k / (length + 1)))
    for y in range(32):
        for x in range(32):
            d = math.hypot(x + 0.5 - cx, y + 0.5 - cy)
            if d < 6.5:
                img.putpixel((x, y), ramp_pick(ramp, 1.05 - d / 9.0, x, y))
    return save(img.convert("RGB"), "minecraft/textures/environment/sun.png")


# ----------------------------------------------------------------- planets
def sphere(img, cx, cy, r, ramp, texture=None, light=(-0.55, -0.55, 0.63)):
    for y in range(img.height):
        for x in range(img.width):
            dx, dy = (x + 0.5 - cx) / r, (y + 0.5 - cy) / r
            d2 = dx * dx + dy * dy
            if d2 > 1:
                continue
            nz = math.sqrt(1 - d2)
            lit = max(0.0, dx * light[0] + dy * light[1] + nz * light[2])
            t = 0.12 + 0.88 * lit
            col = ramp
            if texture:
                col = texture(x, y, dx, dy, nz) or ramp
            img.putpixel((x, y), ramp_pick(col, t, x, y))


def planet_home():
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    sea = [hexc("0b2350"), hexc("17458f"), hexc("2a74c9"), hexc("5aa6ec"), hexc("a9dcff")]
    land = [hexc("173a10"), hexc("2c6a1c"), hexc("4f9a2a"), hexc("86c94a"), hexc("c6ee8a")]
    cloud = [hexc("8a94a8"), hexc("c8d0de"), hexc("eef2f8"), hexc("ffffff"), hexc("ffffff")]
    rnd = random.Random(7)
    isles = [(6, 7, 2.6), (10, 10, 1.6), (9, 5, 1.2)]
    clouds = [(4.5, 10.5), (11, 6.5), (7, 3.5)]

    def tex(x, y, dx, dy, nz):
        if any(abs(x - cx) + abs(y - cy) * 1.8 < 1.6 for cx, cy in clouds) and rnd.random() < 0.85:
            return cloud
        if any(math.hypot(x - ix, y - iy) < ir for ix, iy, ir in isles):
            return land
        return sea
    sphere(img, 8, 8, 7.4, sea, tex)
    return img


def planet_smeltery():
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    stone = [hexc("1a1a1f"), hexc("2f2f38"), hexc("4a4a57"), hexc("6b6b7a"), hexc("8f8f9e")]
    lava = [hexc("7a1a04"), hexc("c8400a"), hexc("ff7a14"), hexc("ffb43c"), hexc("ffe38a")]
    cracks = {(4, 6), (5, 6), (6, 7), (7, 7), (8, 8), (9, 8), (9, 9), (10, 10), (6, 11), (7, 10), (11, 5), (12, 6), (5, 3), (6, 4)}

    def tex(x, y, dx, dy, nz):
        if (x, y) in cracks:
            return [lava[2], lava[2], lava[3], lava[4], lava[4]]
        return stone
    sphere(img, 8, 8, 6.8, stone, tex)
    return img


def planet_slime():
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    ramp = [hexc("12360c"), hexc("2f6a1c"), hexc("5ea82e"), hexc("97d94f"), hexc("d8ffa3")]
    ring = hexc("b8f07a")
    ring_back = hexc("5a8a30")
    # Back half of the ring, then the planet, then the front half.
    pts = [(8 + math.cos(a) * 7.6, 8 + math.sin(a) * 2.2) for a in [i * math.tau / 64 for i in range(64)]]
    for (x, y) in pts:
        if y < 8:
            img.putpixel((int(x), int(y)), ring_back)
    sphere(img, 8, 8, 4.8, ramp)
    for (hx, hy) in ((6, 5), (5, 6)):
        img.putpixel((hx, hy), hexc("f2ffd8"))
    for (x, y) in pts:
        if y >= 8:
            img.putpixel((int(x), int(y)), ring)
    return img


def planet_nether():
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    rack = [hexc("2a0606"), hexc("5a0e0e"), hexc("8a1c1c"), hexc("b83a2a"), hexc("e07050")]
    soul = [hexc("0a2a30"), hexc("1a6a78"), hexc("3fd0e0"), hexc("8af4ff"), hexc("d8ffff")]
    rnd = random.Random(44)
    spots = {(rnd.randrange(2, 14), rnd.randrange(2, 14)) for _ in range(5)}
    bumps = {(rnd.randrange(1, 15), rnd.randrange(1, 15)) for _ in range(22)}

    def tex(x, y, dx, dy, nz):
        if (x, y) in spots:
            return soul
        if (x, y) in bumps:
            return [rack[0], rack[0], rack[1], rack[2], rack[3]]
        return rack
    sphere(img, 8, 8, 7.2, rack, tex)
    return img


def planet_blaze():
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    core = [hexc("b84a08"), hexc("f08a14"), hexc("ffc23c"), hexc("ffec9a"), hexc("fffbe8")]
    for i in range(8):
        a = math.tau * i / 8 + 0.3
        for k in range(2):
            x, y = int(8 + math.cos(a) * (5.6 + k)), int(8 + math.sin(a) * (5.6 + k))
            img.putpixel((x, y), hexc("ffb43c", 220 - k * 90))
    sphere(img, 8, 8, 4.6, core, light=(0, 0, 1))
    return img


def planet_end():
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    stone = [hexc("4a4630"), hexc("8a8458"), hexc("c8c28a"), hexc("e8e4b0"), hexc("fbf8d8")]
    chorus = [hexc("2a1438"), hexc("5a2a78"), hexc("8a4ab0"), hexc("b88ad8"), hexc("e6d0f8")]
    rnd = random.Random(66)
    flowers = {(rnd.randrange(2, 14), rnd.randrange(2, 14)) for _ in range(7)}

    def tex(x, y, dx, dy, nz):
        if (x, y) in flowers:
            return chorus
        if (x + y) % 5 == 0 and nz < 0.6:
            return [stone[0], stone[0], stone[1], stone[2], stone[3]]
        return stone
    sphere(img, 8, 8, 7.4, stone, tex)
    return img


def build_planets():
    makers = [planet_home, planet_smeltery, planet_slime, planet_nether, planet_blaze, planet_end]
    return [save(m(), f"botania/textures/misc/planet{i}.png") for i, m in enumerate(makers)]


# ------------------------------------------------------------------ aurora
def build_aurora():
    """Additive band: soft curtains, brightest along the middle, with sparkles."""
    w, h = 256, 32
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    rnd = random.Random(9)
    for x in range(w):
        curtain = 0.55 + 0.45 * math.sin(x * math.tau / 64) * math.sin(x * math.tau / 23 + 1.3)
        for y in range(h):
            v = 1 - abs(y - h / 2 + 0.5) / (h / 2)
            k = (v ** 1.6) * (0.45 + 0.55 * curtain)
            if (y + x // 3) % 7 == 0:
                k *= 1.25
            if k * 16 > BAYER4[y % 4][x % 4] * 0.6:
                c = int(255 * min(1, k))
                img.putpixel((x, y), (min(255, c + 30), c, min(255, c + 15), int(255 * min(1, k * 1.1))))
        if rnd.random() < 0.08:
            y = rnd.randrange(6, h - 6)
            img.putpixel((x, y), (255, 255, 255, 255))
    return save(img, "botania/textures/misc/skybox.png")


# --------------------------------------------------------- HUD moon plaque
WOOD_DARK = hexc("5b2a0c")
WOOD_EDGE = hexc("8a3d0b")
WOOD_MID = hexc("d4761a")
WOOD_HI = hexc("f2a33a")
PANEL = hexc("f9d58e")
PANEL_HI = hexc("fde7b5")
PANEL_LO = hexc("e8b766")


def rounded_rect(img, x0, y0, x1, y1, fill, radius=2):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            cx = min(max(x, x0 + radius), x1 - radius)
            cy = min(max(y, y0 + radius), y1 - radius)
            if math.hypot(x - cx, y - cy) <= radius + 0.1:
                img.putpixel((x, y), fill)


def build_plaque():
    """96x38: two cords from the HUD, a wooden board, a moon porthole on the left,
    a light panel for two text lines and a groove for the 8-phase strip."""
    w, h = 96, 38
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    for cx in (22, 74):                       # cords hanging from the HUD
        for y in range(0, 5):
            img.putpixel((cx, y), WOOD_DARK)
            img.putpixel((cx + 1, y), WOOD_EDGE if y % 2 else hexc("a8541a"))
    rounded_rect(img, 0, 4, w - 1, h - 1, WOOD_DARK, 4)
    rounded_rect(img, 1, 5, w - 2, h - 2, WOOD_EDGE, 3)
    rounded_rect(img, 2, 6, w - 3, h - 3, WOOD_MID, 3)
    for x in range(4, w - 4):                 # top highlight and wood grain
        img.putpixel((x, 6), WOOD_HI)
        if x % 9 in (2, 3):
            img.putpixel((x, h - 4), hexc("b85e14"))
    # Moon porthole: dark night sky behind the 16x16 moon icon.
    rounded_rect(img, 4, 8, 25, 29, WOOD_DARK, 4)
    rounded_rect(img, 5, 9, 24, 28, hexc("1a2040"), 3)
    rnd = random.Random(3)
    for _ in range(6):
        img.putpixel((rnd.randrange(7, 23), rnd.randrange(11, 27)), hexc("9aa8cf"))
    # Text panel.
    rounded_rect(img, 28, 8, w - 6, 27, WOOD_DARK, 2)
    rounded_rect(img, 29, 9, w - 7, 26, PANEL, 2)
    for x in range(30, w - 7):
        img.putpixel((x, 9), PANEL_HI)
        img.putpixel((x, 26), PANEL_LO)
    # Groove for the phase strip.
    rounded_rect(img, 28, 29, w - 6, 33, WOOD_DARK, 1)
    for x in range(29, w - 6):
        for y in (30, 31, 32):
            img.putpixel((x, y), hexc("3a1a08"))
    # Nails.
    for (nx, ny) in ((3, 33), (w - 4, 33), (w - 4, 7)):
        img.putpixel((nx, ny), hexc("c9c2b8"))
    return save(img, "modpack/textures/gui/sky/plaque.png")


def build_moon_icons():
    paths = []
    for p in range(8):
        img = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        tmp = Image.new("RGBA", (32, 32), (0, 0, 0, 255))
        draw_moon(tmp, p, 0, 0, size=32, r=7.5, halo=False)
        # Downsample the disc area 2:1 would blur; instead redraw at icon size.
        icon = Image.new("RGBA", (16, 16), (0, 0, 0, 255))
        draw_moon(icon, p, 0, 0, size=16, r=6.5, halo=False)
        for y in range(16):
            for x in range(16):
                c = icon.getpixel((x, y))
                if math.hypot(x + 0.5 - 8, y + 0.5 - 8) <= 6.6 or (p in (0, 4, 7) and sum(c[:3]) > 40):
                    img.putpixel((x, y), c)
        if p == 4:   # the arcane ring on a 16 px icon
            for i in range(32):
                a = math.tau * i / 32
                img.putpixel((int(8 + math.cos(a) * 7.2), int(8 + math.sin(a) * 7.2)), hexc("c070ff") if i % 4 else hexc("f0d0ff"))
        paths.append(save(img, f"modpack/textures/gui/sky/moon_{p}.png"))
        _ = tmp
    return paths


# -------------------------------------------------------- season icons
def build_seasons():
    """41x17 framed scenes, drawn at the size Stardew HUD shows them."""
    w, h = 41, 17
    scenes = {}

    def frame(img):
        rounded_rect(img, 0, 0, w - 1, h - 1, WOOD_DARK, 2)
        rounded_rect(img, 1, 1, w - 2, h - 2, WOOD_EDGE, 1)

    def sky(img, top, bottom, ground, ground_hi, hills=True):
        for y in range(2, h - 2):
            t = (y - 2) / (h - 5)
            for x in range(2, w - 2):
                img.putpixel((x, y), band(top, bottom, t))
        for x in range(2, w - 2):
            gy = 12 - int(1.6 * math.sin(x / 5.0)) if hills else 12
            for y in range(gy, h - 2):
                img.putpixel((x, y), ground_hi if y == gy else ground)

    # Spring: blossom tree on green hills.
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    frame(img)
    sky(img, hexc("8fd3ff"), hexc("d8f2ff"), hexc("4f9a2a"), hexc("86c94a"))
    for y in range(8, 13):
        img.putpixel((12, y), hexc("6a3a18"))
    for (x, y) in [(10, 6), (11, 5), (12, 5), (13, 5), (14, 6), (9, 7), (10, 7), (11, 6), (12, 6), (13, 6), (14, 7), (15, 7), (11, 7), (12, 7), (13, 7), (10, 8), (14, 8)]:
        img.putpixel((x, y), hexc("ff9ccf") if (x + y) % 3 else hexc("ffd6ec"))
    for (x, y) in [(22, 13), (27, 12), (32, 13), (35, 12)]:
        img.putpixel((x, y), hexc("ffe14a"))
        img.putpixel((x, y - 1), hexc("ff8fc8"))
    for (x, y) in [(20, 5), (26, 7)]:
        img.putpixel((x, y), hexc("ffffff"))
    scenes["spring"] = img

    # Summer: big sun over a field.
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    frame(img)
    sky(img, hexc("3aa0f0"), hexc("aee0ff"), hexc("5aa02a"), hexc("9ad04a"))
    for y in range(2, 12):
        for x in range(24, 38):
            d = math.hypot(x - 31, y - 6)
            if d < 3.6:
                img.putpixel((x, y), hexc("fff1a0") if d < 2.2 else hexc("ffc83c"))
            elif d < 5.2 and (x + y) % 2 == 0:
                img.putpixel((x, y), hexc("ffe27a"))
    for x in range(4, 20, 3):
        img.putpixel((x, 11), hexc("e8c440"))
        img.putpixel((x, 10), hexc("f8dc5a"))
    scenes["summer"] = img

    # Autumn: orange tree, falling leaves.
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    frame(img)
    sky(img, hexc("f0a060"), hexc("ffd9a0"), hexc("8a6a2a"), hexc("b8902a"))
    for y in range(8, 13):
        img.putpixel((28, y), hexc("5a2a10"))
    for (x, y) in [(26, 5), (27, 4), (28, 4), (29, 4), (30, 5), (25, 6), (26, 6), (27, 5), (28, 5), (29, 5), (30, 6), (31, 6), (27, 6), (28, 6), (29, 6), (26, 7), (30, 7), (28, 7)]:
        img.putpixel((x, y), hexc("d8501a") if (x + y) % 3 else hexc("ffa030"))
    for (x, y) in [(8, 5), (12, 8), (18, 4), (15, 10), (34, 9)]:
        img.putpixel((x, y), hexc("e0601a"))
    scenes["autumn"] = img

    # Winter: snowy hills, pine, snowflakes.
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    frame(img)
    sky(img, hexc("4a6aa8"), hexc("a8c4ec"), hexc("dce8f8"), hexc("ffffff"))
    for (row, half) in ((5, 1), (6, 1), (7, 2), (8, 2), (9, 3), (10, 3)):
        for x in range(12 - half, 13 + half):
            img.putpixel((x, row), hexc("1f5a3a") if (x + row) % 4 else hexc("ffffff"))
    img.putpixel((12, 11), hexc("5a3a1a"))
    for (x, y) in [(20, 4), (26, 7), (31, 3), (36, 8), (6, 6), (23, 10)]:
        img.putpixel((x, y), hexc("ffffff"))
        if (x + y) % 2 == 0:
            for ddx, ddy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                img.putpixel((x + ddx, y + ddy), hexc("d8e8ff"))
    scenes["winter"] = img

    return [save(img, f"stardewhud/textures/icons/fortune/{name}.png") for name, img in scenes.items()]


def preview(paths):
    out = Path(__file__).resolve().parent / "out"
    out.mkdir(exist_ok=True)
    imgs = [Image.open(p).convert("RGBA") for p in paths]
    k = 6
    width = sum(i.width * k + 8 for i in imgs)
    height = max(i.height * k for i in imgs)
    sheet = Image.new("RGBA", (width, height), (20, 22, 34, 255))
    x = 0
    for i in imgs:
        sheet.alpha_composite(i.resize((i.width * k, i.height * k), Image.NEAREST), (x, 0))
        x += i.width * k + 8
    sheet.save(out / "preview.png")


if __name__ == "__main__":
    made = [build_moon_phases(), build_sun(), *build_planets(), build_aurora(), build_plaque(), *build_moon_icons(), *build_seasons()]
    for p in made:
        print(p.relative_to(ROOT))
    preview([made[0], made[1], made[9]] + made[2:9])
    seasons = made[-4:]
    Path(__file__).resolve().parent.joinpath("out").mkdir(exist_ok=True)
    s = Image.new("RGBA", (41 * 4 + 12, 17), (20, 22, 34, 255))
    for i, p in enumerate(seasons):
        s.alpha_composite(Image.open(p).convert("RGBA"), (i * 44, 0))
    s.resize((s.width * 6, s.height * 6), Image.NEAREST).save(Path(__file__).resolve().parent / "out" / "seasons.png")
    icons = made[10:18]
    s = Image.new("RGBA", (18 * 8, 16), (60, 40, 20, 255))
    for i, p in enumerate(icons):
        s.alpha_composite(Image.open(p).convert("RGBA"), (i * 18, 0))
    s.resize((s.width * 6, s.height * 6), Image.NEAREST).save(Path(__file__).resolve().parent / "out" / "icons.png")
