"""Where Botania's GoG planets sit against the sun and moon track (D-307).

SkyblockSkyRenderer.renderExtra (Botania 1.20.1-456, decompiled with CFR) is
injected after the first PoseStack.mulPose of LevelRenderer.renderSky, the
yaw turn (YP -90), so its six planet quads are fixed in the sky while the sun
and the moon turn about the x axis: their track is the plane x = 0 of that
frame. Each quad is (+-s, 100, +-s) under a chain of JOML rotateAxis calls with
non-unit axes, which JOML does not normalise, so the chain also scales; this
script repeats that maths. It prints each slot's direction and gap to the
track, then searches a canvas size and a 16 px sprite position inside each
quad that keeps a planet clear of the moon (art radius 15.5 deg, measured from
moon_phases.png) and, where it can, of the sun (22 deg). sky_art.py
PLANET_SLOTS holds the chosen placements.
  python3 tools/art/planet_fit.py
"""
import math
def q_axis(deg, x, y, z):  # JOML rotateAxis on identity: no normalisation
    h = math.radians(deg) / 2; s = math.sin(h)
    return (x * s, y * s, z * s, math.cos(h))
def qmul(a, b):  # a*b (JOML mul)
    ax, ay, az, aw = a; bx, by, bz, bw = b
    return (aw*bx + ax*bw + ay*bz - az*by, aw*by - ax*bz + ay*bw + az*bx, aw*bz + ax*by - ay*bx + az*bw, aw*bw - ax*bx - ay*by - az*bz)
def mat(q):
    x, y, z, w = q
    w2, x2, y2, z2 = w*w, x*x, y*y, z*z
    dzw, dxy, dxz, dyw, dyz, dxw = 2*z*w, 2*x*y, 2*x*z, 2*y*w, 2*y*z, 2*x*w
    # columns
    c0 = (w2 + x2 - z2 - y2, dxy + dzw, dxz - dyw)
    c1 = (dxy - dzw, y2 - z2 + w2 - x2, dyz + dxw)
    c2 = (dyw + dxz, dyz - dxw, z2 - y2 - x2 + w2)
    return c0, c1, c2
def mmul(A, B):  # 3x3 column matrices, A*B
    def ap(M, v): return tuple(M[0][i]*v[0] + M[1][i]*v[1] + M[2][i]*v[2] for i in range(3))
    return tuple(ap(A, B[j]) for j in range(3))
def ap(M, v): return tuple(M[0][i]*v[0] + M[1][i]*v[1] + M[2][i]*v[2] for i in range(3))
I = ((1,0,0),(0,1,0),(0,0,1))
M = mat(q_axis(90, .5, .5, 0))
steps = [q_axis(70, 1, 0, 0), q_axis(120, 0, 0, 1), q_axis(80, 1, 0, 1), q_axis(100, 0, 0, 1), q_axis(-60, 1, 0, .5)]
scales = [20, 12, 15, 25, 10, 40]
for p in range(6):
    c = ap(M, (0, 100, 0)); n = math.sqrt(sum(v*v for v in c)); d = tuple(v / n for v in c)
    r = math.degrees(math.atan(scales[p] / n)); off = math.degrees(math.asin(abs(d[0])))
    print(f"planet{p} dir=({d[0]:+.2f},{d[1]:+.2f},{d[2]:+.2f}) dist={n:.0f} half={scales[p]} radius={r:.1f} track_offset={off:.1f} moon_clear={off - r - 15.5:+.1f}")
    if p < 5: M = mmul(M, mat(steps[p]))

print("---- placement search (frame after YP-90; moon/sun path = plane x=0)")
R_MOON, R_SUN, MARGIN = 15.5, 22.0, 1.5
def dirdeg(M, s, u, v):
    p = ap(M, (-s + 2*s*u, 100, -s + 2*s*v)); n = math.sqrt(sum(c*c for c in p))
    return p, n
M = mat(q_axis(90, .5, .5, 0)); Ms = []
for p in range(6):
    Ms.append(M)
    if p < 5: M = mmul(M, mat(steps[p]))
for p in range(6):
    s = scales[p]; best = None
    for T in (16, 20, 24, 28, 32, 40, 48, 64):
        for px in range(0, T - 15):
            for py in range(0, T - 15):
                u, v = (px + 8) / T, (py + 8) / T
                c, n = dirdeg(Ms[p], s, u, v)
                off = math.degrees(math.asin(abs(c[0]) / n))
                rad = math.degrees(math.atan(s * 16 / T / n))  # sprite half-size: s*16/T units
                gap = off - rad
                if gap >= R_MOON + MARGIN and (best is None or (T, -gap) < (best[0], -best[3])):
                    best = (T, px, py, gap, rad, off - rad - R_SUN)
        if best: break
    print(f"slot{p}: canvas={best[0]} at=({best[1]},{best[2]}) moon_gap={best[3]:.1f} planet_r={best[4]:.1f} sun_clear={best[5]:+.1f}" if best else f"slot{p}: no fit")

print("---- clearing the sun too (r 22 + margin)")
def fits(p, T, px, py, need):
    s = scales[p]; u, v = (px + 8) / T, (py + 8) / T
    c, n = dirdeg(Ms[p], s, u, v)
    off = math.degrees(math.asin(abs(c[0]) / n)); rad = math.degrees(math.atan(s * 16 / T / n))
    return off - rad >= need, off - rad, rad
for p in (0, 5):
    for T in (16, 20, 24, 28, 32, 40, 48):
        ok = [(px, py) for px in range(T - 15) for py in range(T - 15) if fits(p, T, px, py, R_SUN + MARGIN)[0]]
        if ok:
            print(f"slot{p} canvas={T} spots={len(ok)} e.g. {ok[:3]} r={fits(p, T, *ok[0], 0)[2]:.1f}")
            break
# two sprites in slot 5 without overlapping each other
for T in (24, 28, 32, 40, 48):
    ok = [(px, py) for px in range(T - 15) for py in range(T - 15) if fits(5, T, px, py, R_SUN + MARGIN)[0]]
    pair = None
    for a in ok:
        for b in ok:
            if abs(a[0] - b[0]) >= 17 or abs(a[1] - b[1]) >= 17:
                pair = (a, b); break
        if pair: break
    if pair:
        print(f"slot5 two planets canvas={T} at {pair} r={fits(5, T, *pair[0], 0)[2]:.1f}"); break

print("---- slot 5 pair, moon only")
for T in (24, 28, 32, 40):
    ok = [(px, py) for px in range(T - 15) for py in range(T - 15) if fits(5, T, px, py, R_MOON + MARGIN)[0]]
    best = None
    for a in ok:
        for b in ok:
            if (abs(a[0] - b[0]) >= 17 or abs(a[1] - b[1]) >= 17):
                g = min(fits(5, T, *a, 0)[1], fits(5, T, *b, 0)[1])
                if best is None or g > best[0]: best = (g, a, b)
    if best:
        print(f"T={T} {best[1]} {best[2]} min_moon_gap={best[0]:.1f} r={fits(5, T, *best[1], 0)[2]:.1f} sun={best[0]-R_SUN:+.1f}"); break
