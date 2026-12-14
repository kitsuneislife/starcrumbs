"""Stepping-stone model: the exact 2D/3D formulas of rocks.json's stone term,
evaluated at vanilla cell corners (4 x 8 x 4) and trilinearly interpolated to
1-block voxels around every slot-grid corner. Reports bodies per band, their
size, and the clearance from every home disk, the axes and the hub."""
import sys, json
import numpy as np
from scipy import ndimage
from islets import Normal

P = dict(r0=480.0, rout=1300.0, hub=300.0, ramp0=512.0, ramp=600.0,
         rmin=8.0, rgrow=16.0, jit=6.0, warp=0.3, y0=70.0, ygrow=50.0, yvar=10.0,
         dome=3.0, domek=0.2, depthk=1.3, home=144.0, axis=64.0)

def clamp(v, a, b):
    return np.minimum(np.maximum(v, a), b)

def stone_parts(X, Z, alt, rel, isl=None, p=P):
    r = np.hypot(X, Z)
    dx0 = np.mod(X - 6, 256) - 128
    dz0 = np.mod(Z - 6, 256) - 128
    rc = np.hypot(X - dx0, Z - dz0)  # the stone's corner: one value per stone
    t = clamp((rc - p['ramp0']) / p['ramp'], 0, 1)
    R = p['rmin'] + p['rgrow'] * t
    jx = p['jit'] * clamp(alt(X * 3.0, 0.0, Z * 3.0), -1, 1)
    jz = p['jit'] * clamp(alt(X * 3.0 + 4096.0, 0.0, Z * 3.0), -1, 1)
    dx = dx0 + jx; dz = dz0 + jz
    h2 = dx * dx + dz * dz
    w = 1 + p['warp'] * clamp(rel(X * 2.0, 0.0, Z * 2.0), -1, 1)
    u = h2 * w / (R * R)
    yc = p['y0'] + p['ygrow'] * t + p['yvar'] * clamp(alt(X * 0.7, 0.0, Z * 0.7), -1, 1)
    one = 1 - u
    top = yc - 2 + (p['dome'] + p['domek'] * R) * one
    bot = yc - 2 - p['depthk'] * R * one
    home = np.hypot(128 - np.abs(dx0), 128 - np.abs(dz0)) - p['home']
    axis = np.minimum(np.abs(X), np.abs(Z)) - p['axis']
    band = np.where((rc >= p['r0']) & (rc < p['rout']), 1000.0, -100.0)
    gate = np.minimum(np.minimum(4 * home, 4 * axis), np.minimum(band, 4 * (r - p['hub'])))
    if isl is not None:
        wilds = clamp(-4 + 0.004 * r, 0, 1)
        mask = isl(X, 0.0, Z) - 0.1 - 2 + 2 * wilds
        gate = np.minimum(gate, -100 * mask)
    return top, bot, gate, r

def run(seed, ext=1400):
    rng = np.random.default_rng(seed)
    alt = Normal(rng, -10, [1.0, 0.5])
    rel = Normal(rng, -7, [1.0, 0.5, 0.25])
    isl = Normal(np.random.default_rng(seed + 77), -8, [1.0, 1.0, 0.5, 0.25])
    corners = []
    for i in range(-6, 6):
        for j in range(-6, 6):
            cx, cz = 134 + 256 * i, 134 + 256 * j
            if np.hypot(cx, cz) < 1450:
                corners.append((cx, cz))
    W = 56  # half window, blocks
    bodies = []
    worst = dict(home=1e9, axis=1e9, hub=1e9)
    for cx, cz in corners:
        x0 = cx - W; z0 = cz - W
        xs = x0 + np.arange(0, 2 * W + 1, 4, dtype=float)
        zs = z0 + np.arange(0, 2 * W + 1, 4, dtype=float)
        XX, ZZ = np.meshgrid(xs, zs, indexing='ij')
        top, bot, gate, r = stone_parts(XX, ZZ, alt, rel, isl)
        ys = np.arange(0, 257, 8, dtype=float)
        D = np.empty((len(xs), len(ys), len(zs)))
        for k, y in enumerate(ys):
            D[:, k, :] = np.minimum(gate, np.minimum(top - y, y - bot))
        fx = np.arange(0, 2 * W) / 4.0
        fy = np.arange(0, 256) / 8.0
        V = ndimage.map_coordinates(D, np.meshgrid(fx, fy, fx, indexing='ij'), order=1) > 0
        if not V.any():
            continue
        lab, nb = ndimage.label(V)
        for sl in ndimage.find_objects(lab):
            ax = sl[0].stop - sl[0].start; az = sl[2].stop - sl[2].start
            ay = sl[1].stop - sl[1].start
            bodies.append(dict(cx=cx, cz=cz, r=float(np.hypot(cx, cz)), across=max(ax, az), tall=ay,
                               top=int(sl[1].stop)))
        cols = V.any(axis=1)
        ii, kk = np.nonzero(cols)
        bx = x0 + ii; bz = z0 + kk
        dxm = np.mod(bx - 6, 256); dzm = np.mod(bz - 6, 256)
        hd = np.hypot(np.minimum(dxm, 256 - dxm), np.minimum(dzm, 256 - dzm))
        worst['home'] = min(worst['home'], float(hd.min()))
        worst['axis'] = min(worst['axis'], float(np.minimum(np.abs(bx), np.abs(bz)).min()))
        worst['hub'] = min(worst['hub'], float(np.hypot(bx, bz).min()))
    return bodies, worst

if __name__ == '__main__':
    bands = [(0, 480), (480, 640), (640, 800), (800, 1000), (1000, 1250), (1250, 1450)]
    for seed in [1, 2, 3]:
        bodies, worst = run(seed)
        print('seed', seed, 'clearance', {k: round(v, 1) for k, v in worst.items()})
        for a, b in bands:
            sel = [x for x in bodies if a <= x['r'] < b]
            if not sel:
                print(f'  r {a}-{b}: none'); continue
            ac = np.array([x['across'] for x in sel]); tl = np.array([x['tall'] for x in sel])
            tp = np.array([x['top'] for x in sel])
            print(f'  r {a}-{b}: {len(sel)} bodies, across min {ac.min()} med {np.median(ac):.0f} max {ac.max()}, '
                  f'tall med {np.median(tl):.0f}, top y {tp.min()}-{tp.max()}, under 10 across: {(ac < 10).sum()}')
        per = {}
        for x in bodies:
            per[(x['cx'], x['cz'])] = per.get((x['cx'], x['cz']), 0) + 1
        print('  corners with >1 body:', sum(1 for v in per.values() if v > 1), 'of', len(per))
