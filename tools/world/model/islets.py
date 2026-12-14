"""Islet model: vanilla NormalNoise port + the archipelago rocks function.

Counts 3D connected bodies of rocks > 0 (with vanilla 4x8x4 cell interpolation)
in a 2048-block square of full Wilds, at 2-block steps, and measures the
distance from any water-eligible column (islands noise >= 0.3) to any column
where a rock can be solid (mask < 0).
"""
import sys, json, math
import numpy as np
from scipy import ndimage

GRAD = np.array([[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],
                 [0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1],[1,1,0],[0,-1,1],[-1,1,0],[0,-1,-1]], float)

class Improved:
    def __init__(self, rng):
        self.o = rng.random(3) * 256.0
        self.p = rng.permutation(256).astype(np.int64)
    def P(self, i):
        return self.p[i & 255]
    def noise(self, x, y, z):
        d = x + self.o[0]; e = y + self.o[1]; f = z + self.o[2]
        i = np.floor(d).astype(np.int64); j = np.floor(e).astype(np.int64); k = np.floor(f).astype(np.int64)
        g = d - i; h = e - j; l = f - k
        P = self.P
        m = P(i); n = P(i + 1)
        o = P(m + j); p_ = P(m + j + 1); q = P(n + j); r = P(n + j + 1)
        def gd(hh, a, b, c):
            G = GRAD[hh & 15]
            return G[..., 0] * a + G[..., 1] * b + G[..., 2] * c
        d0 = gd(P(o + k), g, h, l); d1 = gd(P(q + k), g - 1, h, l)
        d2 = gd(P(p_ + k), g, h - 1, l); d3 = gd(P(r + k), g - 1, h - 1, l)
        d4 = gd(P(o + k + 1), g, h, l - 1); d5 = gd(P(q + k + 1), g - 1, h, l - 1)
        d6 = gd(P(p_ + k + 1), g, h - 1, l - 1); d7 = gd(P(r + k + 1), g - 1, h - 1, l - 1)
        s = lambda t: t * t * t * (t * (t * 6 - 15) + 10)
        u, v, w = s(g), s(h), s(l)
        lerp = lambda t, a, b: a + t * (b - a)
        return lerp(w, lerp(v, lerp(u, d0, d1), lerp(u, d2, d3)), lerp(v, lerp(u, d4, d5), lerp(u, d6, d7)))

class Perlin:
    def __init__(self, rng, first, amps):
        self.amps = amps; self.oct = [Improved(rng) for _ in amps]
        n = len(amps)
        self.f0 = 2.0 ** first
        self.v0 = 2.0 ** (n - 1) / (2.0 ** n - 1)
    def value(self, x, y, z):
        out = 0.0; f = self.f0; v = self.v0
        for a, o in zip(self.amps, self.oct):
            if a != 0:
                out = out + a * o.noise(x * f, y * f, z * f) * v
            f *= 2; v /= 2
        return out

class Normal:
    def __init__(self, rng, first, amps):
        self.a = Perlin(rng, first, amps); self.b = Perlin(rng, first, amps)
        nz = [i for i, a in enumerate(amps) if a != 0]
        dev = 0.1 * (1 + 1 / (nz[-1] - nz[0] + 1))
        self.k = (1 / 6) / dev
    def __call__(self, x, y, z):
        F = 1.0181268882175227
        return (self.a.value(x, y, z) + self.b.value(x * F, y * F, z * F)) * self.k

def yclamp(y, y0, y1, v0, v1):
    t = np.clip((y - y0) / (y1 - y0), 0, 1)
    return v0 + t * (v1 - v0)

def run(seed, thr, first, amps, yscale, ylo, yhi, X0=3000, Z0=3000, S=2048, edge=40.0, mult=60.0):
    rng = np.random.default_rng(seed)
    islands = Normal(rng, -8, [1.0, 1.0, 0.5, 0.25])
    rocks = Normal(np.random.default_rng(seed + 1000), first, amps)
    # cell corners: xz every 4, y every 8 from 32 to 240
    xs = X0 + np.arange(0, S + 1, 4, dtype=float)
    zs = Z0 + np.arange(0, S + 1, 4, dtype=float)
    ys = np.arange(32, 241, 8, dtype=float)
    XX, ZZ = np.meshgrid(xs, zs, indexing='ij')
    isl = islands(XX, 0.0, ZZ)
    mask = isl - 0.1  # full Wilds: the wilds term is 0
    dens = np.empty((len(xs), len(ys), len(zs)), np.float32)
    for yi, y in enumerate(ys):
        n = rocks(XX, y * yscale, ZZ)
        r = mult * (n - thr)
        r = np.minimum(r, -100.0 * mask)
        r = np.minimum(r, np.minimum(yclamp(y, ylo, ylo + edge, 0, 40), yclamp(y, yhi - edge, yhi, 40, 0)))
        dens[:, yi, :] = r
    # trilinear interpolation to 2-block steps (cell 4 x 8 x 4)
    fx = np.arange(0, S, 2) / 4.0; fy = (np.arange(32, 240, 2) - 32) / 8.0
    D = ndimage.map_coordinates(dens, np.meshgrid(fx, fy, fx, indexing='ij'), order=1).astype(np.float32)
    solid = D > 0
    lab, nb = ndimage.label(solid)
    objs = ndimage.find_objects(lab)
    km2 = (S / 1000.0) ** 2
    sizes = []
    for sl in objs:
        dx = (sl[0].stop - sl[0].start) * 2; dz = (sl[2].stop - sl[2].start) * 2
        sizes.append(max(dx, dz))
    sizes = np.array(sizes)
    vol = ndimage.sum_labels(solid, lab, np.arange(1, nb + 1)) * 8
    # island land share (column-wise mask > 0)
    land = float((mask > 0).mean())
    # distance from water-eligible columns (isl >= 0.3) to rock-possible columns (mask < 0)
    fine = np.arange(0, S, 1, dtype=float)
    res = dict(seed=seed, bodies_km2=nb / km2,
               specks_km2=float((sizes < 10).sum()) / km2,
               small_10_20_km2=float(((sizes >= 10) & (sizes < 20)).sum()) / km2,
               islets_20_80_km2=float(((sizes >= 20) & (sizes <= 80)).sum()) / km2,
               big_80p_km2=float((sizes > 80).sum()) / km2,
               median_across=float(np.median(sizes)) if nb else 0,
               p90_across=float(np.percentile(sizes, 90)) if nb else 0,
               max_across=int(sizes.max()) if nb else 0,
               rock_blocks_per_km2=float(vol.sum()) / km2,
               solid_voxel_share=float(solid.mean()), land=land)
    return res, isl

def water_gap(seed, X0=3000, Z0=3000, S=1024):
    rng = np.random.default_rng(seed)
    islands = Normal(rng, -8, [1.0, 1.0, 0.5, 0.25])
    xs = X0 + np.arange(S, dtype=float)
    XX, ZZ = np.meshgrid(xs, Z0 + np.arange(S, dtype=float), indexing='ij')
    isl = islands(XX, 0.0, ZZ)
    water = isl >= 0.3
    rock = (isl - 0.1) < 0
    if not water.any() or not rock.any():
        return None
    dist = ndimage.distance_transform_edt(~rock)
    gx, gz = np.gradient(isl)
    return dict(seed=seed, min_dist_water_to_rock_column=float(dist[water].min()),
                max_gradient_per_block=float(np.hypot(gx, gz).max()))

if __name__ == '__main__':
    cfg = json.loads(sys.argv[1])
    seeds = cfg.pop('seeds', [1, 2, 3])
    if cfg.pop('gap', False):
        for s in seeds:
            print(json.dumps(water_gap(s)), flush=True)
        sys.exit()
    rows = []
    for s in seeds:
        r, _ = run(s, **cfg)
        rows.append(r)
        print(json.dumps({k: (round(v, 2) if isinstance(v, float) else v) for k, v in r.items()}), flush=True)
    keys = [k for k in rows[0] if k != 'seed']
    print('MEAN', json.dumps({k: round(float(np.mean([r[k] for r in rows])), 2) for k in keys}), flush=True)
