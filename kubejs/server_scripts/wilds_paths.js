// priority: 0
// Q1: measures and checks the wild paths, river water and biome patches of the
// Archipelago (docs/knowledge/wilds-paths.md). Op-only console tools; the
// selftest is seed-independent and runs from tools/tests/q1-worldgen.txt.
//   /wildpaths selftest                  networks, templates, chances, a path
//                                        near a Wilds point, no open water
//   /wildpaths census <x0> <z0> <size>   planned paths in a square: region
//                                        origins and why they failed, paths out
//                                        of structures, length and decoration
//                                        slots per network (numeric seed only:
//                                        Rhino holds a long seed as a double)
//   /wildpaths decor <x0> <z0> <size>    what the paths laid in loaded chunks:
//                                        signs, lanterns, barrels, path blocks
//   /wildpaths water <x0> <z0> <size>    generates the chunks and checks every
//                                        surface water block: no flowing water,
//                                        no air beside or under a source; river
//                                        width as the shorter run across
//   /wildpaths biomes <x0> <z0> <size> <step>
//                                        land biome patches on a noise grid:
//                                        count and mean area, for biome size
// Searches run on the server thread: keep squares to about 2048 blocks.
(() => {
  const BlockPos = Java.loadClass('net.minecraft.core.BlockPos')
  const TagKey = Java.loadClass('net.minecraft.tags.TagKey')
  const Registries = Java.loadClass('net.minecraft.core.registries.Registries')
  const ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  const Heightmap = Java.loadClass('net.minecraft.world.level.levelgen.Heightmap$Types')
  const QuartPos = Java.loadClass('net.minecraft.core.QuartPos')
  const PathRegs = Java.loadClass('com.finndog.moogs_paths.data.MoogsPathsDatapackRegistries')
  const RegionSelector = Java.loadClass('com.finndog.moogs_paths.world.PathRegionSelector')
  const ChunkFeature = Java.loadClass('com.finndog.moogs_paths.world.PathChunkFeature')
  const Anchors = Java.loadClass('com.finndog.moogs_paths.world.StructureAnchors')
  const PathsConfig = Java.loadClass('com.finndog.moogs_paths.config.MoogsPathsConfig')
  const Locator = Java.loadClass('com.finndog.moogs_paths.api.MoogsPathsLocator')
  const ArrayList = Java.loadClass('java.util.ArrayList')

  const rl = (s) => new ResourceLocation(s)
  const overworld = (server) => server.getLevel('minecraft:overworld')
  const NO_PATHS = TagKey.create(Registries.BIOME, rl('moogs_paths:has_no_paths'))
  const WILDS = TagKey.create(Registries.BIOME, rl('starcrumbs:wilds'))

  // Our networks (kubejs/data/starcrumbs/moogs_paths/path_network) and the
  // decoration templates they place (kubejs/data/starcrumbs/structures/paths).
  const NETWORKS = [
    'starcrumbs:wilds_road', 'starcrumbs:trail_meadow', 'starcrumbs:trail_woodland', 'starcrumbs:trail_stone',
    'starcrumbs:trail_dry', 'starcrumbs:trail_snowy', 'starcrumbs:trail_wet', 'starcrumbs:trail_blossom',
    'starcrumbs:wilds_structure_trails', 'starcrumbs:wilds_village_roads', 'starcrumbs:wilds_way_sign_forks'
  ]
  const TEMPLATES = [
    'lantern_post_oak', 'lantern_post_spruce', 'lantern_post_dark_oak', 'lantern_post_cherry',
    'lantern_post_stone', 'lantern_post_sandstone', 'lantern_post_mangrove',
    'signpost_oak', 'signpost_spruce', 'signpost_cherry', 'signpost_birch',
    'barrels', 'crates', 'bench_oak', 'bench_spruce', 'pebbles', 'pebbles_mossy', 'pebbles_sand'
  ].map(n => 'starcrumbs:paths/' + n)

  function isSafeSeed(level) {
    let seed = Number(level.getSeed())
    return Number.isSafeInteger(seed) ? seed : null
  }

  // Holder.is(TagKey) is ambiguous to Rhino; ask the biome tag instead.
  function inTag(level, holder, tag) {
    let set = level.registryAccess().registryOrThrow(Registries.BIOME).getTag(tag)
    return set.isPresent() && set.get().contains(holder)
  }

  function biomeAt(level, x, y, z) {
    let source = level.getChunkSource()
    return source.getGenerator().getBiomeSource().getNoiseBiome(
      QuartPos.fromBlock(x), QuartPos.fromBlock(y), QuartPos.fromBlock(z), source.randomState().sampler())
  }

  // Interval decorations a path of this length gets, per structure set; an
  // endpoint set gives two. Flatness and water checks drop some in game.
  function decorSlots(access, network, length) {
    let slots = 0
    let sets = new ArrayList(network.structureSets())
    for (let i = 0; i < sets.size(); i++) {
      let set = PathRegs.getStructureSet(access, sets.get(i))
      if (!set.isPresent()) continue
      let s = set.get()
      if (String(s.placement()).toLowerCase().indexOf('endpoint') >= 0) slots += 2
      else slots += Math.floor(length / Math.max(1, s.spacing() + (s.spacingVariance() - 1) / 2))
    }
    return slots
  }

  function census(server, x0, z0, size) {
    let level = overworld(server)
    let seed = isSafeSeed(level)
    if (seed === null) return [`wildpaths census needs a numeric level-seed under 2^53 (this world's seed is not one)`]
    let access = level.registryAccess()
    let source = level.getChunkSource()
    let generator = source.getGenerator()
    let randomState = source.randomState()
    let started = Date.now()
    let cx0 = x0 >> 4, cz0 = z0 >> 4, cx1 = (x0 + size - 1) >> 4, cz1 = (z0 + size - 1) >> 4
    let inside = (cx, cz) => cx >= cx0 && cx <= cx1 && cz >= cz0 && cz <= cz1
    let by = {}
    let add = (id, length, slots) => {
      let s = by[id] || (by[id] = { n: 0, len: 0, slots: 0 })
      s.n++; s.len += length; s.slots += slots
    }
    let origins = 0, sky = 0, missed = 0, paths = 0, total = 0, slots = 0

    let byRegion = PathRegs.networksByRegionSize(access)
    let sizes = new ArrayList(byRegion.keySet())
    for (let g = 0; g < sizes.size(); g++) {
      let regionSize = Number(sizes.get(g))
      let networks = byRegion.get(sizes.get(g))
      for (let rx = Math.floor(cx0 / regionSize); rx <= Math.floor(cx1 / regionSize); rx++) {
        for (let rz = Math.floor(cz0 / regionSize); rz <= Math.floor(cz1 / regionSize); rz++) {
          let origin = RegionSelector.originChunk(seed, rx, rz, regionSize)
          if (!inside(origin[0], origin[1])) continue
          origins++
          let found = ChunkFeature.evaluateOrigin(level, generator, randomState, seed, origin[0], origin[1], regionSize, networks)
          if (found.isPresent()) {
            let e = found.get()
            let length = e.cachedPath().waypointCount()
            let id = String(PathRegs.networkId(access, e.network()).orElse(rl('unknown:network')))
            let n = decorSlots(access, e.network(), length)
            add(id, length, n); paths++; total += length; slots += n
          } else {
            let biome = biomeAt(level, (origin[0] << 4) + 8, 64, (origin[1] << 4) + 8)
            if (inTag(level, biome, NO_PATHS)) sky++; else missed++
          }
        }
      }
    }

    let structures = 0, empty = 0
    let anchored = new ArrayList(PathRegs.anchoredNetworks(access))
    let mid = (v) => (v + size / 2) >> 4
    let reach = Math.ceil(size * 0.75)
    for (let i = 0; i < anchored.size(); i++) {
      let a = anchored.get(i)
      let id = String(a.id())
      let chunks = new ArrayList(Anchors.candidatesInRange(level, a.network().origin().get(), mid(x0), mid(z0), reach))
      for (let j = 0; j < chunks.size(); j++) {
        let chunk = chunks.get(j)
        if (!inside(chunk.x(), chunk.z())) continue
        let laid = new ArrayList(Anchors.pathsAt(level, a, chunk))
        if (laid.size() == 0) { empty++; continue }
        structures++
        for (let k = 0; k < laid.size(); k++) {
          let length = laid.get(k).waypointCount()
          let n = decorSlots(access, a.network(), length)
          add(id, length, n); paths++; total += length; slots += n
        }
      }
    }

    let km2 = (size / 1000) * (size / 1000)
    let lines = Object.keys(by).sort((a, b) => by[b].len - by[a].len).map(id =>
      `wildpaths census ${id}: ${by[id].n} paths, ${by[id].len} blocks long, ${by[id].slots} decoration slots`)
    lines.push(`wildpaths census ${x0} ${z0} +${size}: region origins ${origins} (${sky} in open sky, ${missed} without a path), ` +
      `${structures} structures with paths (${empty} candidates without), ${paths} paths, ${total} blocks, ${slots} decoration slots; ` +
      `per km2 ${(paths / km2).toFixed(1)} paths, ${Math.round(total / km2)} blocks, ${(slots / km2).toFixed(1)} slots; ${Date.now() - started} ms`)
    return lines
  }

  function decor(server, x0, z0, size) {
    let level = overworld(server)
    let counts = { signs: 0, way_signs: 0, lanterns: 0, barrels: 0, dirt_path: 0, chunks: 0, unloaded: 0 }
    let pos = new BlockPos.MutableBlockPos()
    for (let cx = x0 >> 4; cx <= (x0 + size - 1) >> 4; cx++) {
      for (let cz = z0 >> 4; cz <= (z0 + size - 1) >> 4; cz++) {
        if (!level.hasChunk(cx, cz)) { counts.unloaded++; continue }
        counts.chunks++
        let chunk = level.getChunk(cx, cz)
        for (let lx = 0; lx < 16; lx++) {
          for (let lz = 0; lz < 16; lz++) {
            let top = chunk.getHeight(Heightmap.WORLD_SURFACE, lx, lz)
            if (top <= level.getMinBuildHeight()) continue
            for (let y = top + 1; y >= top - 4; y--) {
              let state = chunk.getBlockState(pos.set((cx << 4) + lx, y, (cz << 4) + lz))
              if (state.isAir()) continue
              let id = String(state.getBlock().getId())
              if (id.endsWith('_sign')) counts.signs++
              else if (id == 'supplementaries:sign_post') counts.way_signs++
              else if (id == 'minecraft:lantern' || id == 'minecraft:soul_lantern') counts.lanterns++
              else if (id == 'minecraft:barrel') counts.barrels++
              else if (id == 'minecraft:dirt_path') counts.dirt_path++
            }
          }
        }
      }
    }
    return [`wildpaths decor ${x0} ${z0} +${size}: ${JSON.stringify(counts)}`]
  }

  // Every water block on a column's surface (and the 3 under it): flowing
  // water is a leak in progress; a source with air beside or under it will
  // flow on its next tick. Width: for each surface source, the shorter of its
  // runs of same-level water along x and along z.
  function water(server, x0, z0, size, generate) {
    let level = overworld(server)
    let started = Date.now()
    let pos = new BlockPos.MutableBlockPos()
    let minY = level.getMinBuildHeight()
    let sources = 0, flowing = 0, open = 0, voids = 0, land = 0, columns = 0, examples = []
    let top = {}
    let chunks = 0
    for (let cx = x0 >> 4; cx <= (x0 + size - 1) >> 4; cx++) {
      for (let cz = z0 >> 4; cz <= (z0 + size - 1) >> 4; cz++) {
        if (!generate && !level.hasChunk(cx, cz)) continue
        let chunk = level.getChunk(cx, cz)
        chunks++
        for (let lx = 0; lx < 16; lx++) {
          for (let lz = 0; lz < 16; lz++) {
            let x = (cx << 4) + lx, z = (cz << 4) + lz
            columns++
            let h = chunk.getHeight(Heightmap.WORLD_SURFACE, lx, lz)
            if (h <= minY) continue
            land++
            for (let y = h; y >= h - 3; y--) {
              let fluid = chunk.getFluidState(pos.set(x, y, z))
              if (fluid.isEmpty()) continue
              if (!fluid.isSource()) {
                flowing++
                // Falling water over air (still falling) or down to the world floor leaks into the void.
                let d = y - 1
                while (d > minY && !level.getFluidState(pos.set(x, d, z)).isEmpty()) d--
                let floor = d <= minY || level.getBlockState(pos.set(x, d, z)).isAir()
                if (floor) voids++
                if (examples.length < 5) examples.push(`flowing ${x} ${y} ${z} onto ${level.getBlockState(pos.set(x, d, z)).getBlock().getId()} at y ${d}`)
                continue
              }
              sources++
              if (y == h) top[x + ',' + z] = y
              let faces = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0]]
              for (let f of faces) {
                if (level.getBlockState(pos.set(x + f[0], y + f[1], z + f[2])).isAir()) {
                  open++
                  if (examples.length < 5) examples.push(`open ${x} ${y} ${z}`)
                  break
                }
              }
            }
          }
        }
      }
    }
    let widths = []
    for (let key in top) {
      let p = key.split(','), x = Number(p[0]), z = Number(p[1]), y = top[key]
      let run = (dx, dz) => {
        let n = 1
        for (let s = 1; s < 200 && top[(x + dx * s) + ',' + (z + dz * s)] === y; s++) n++
        for (let s = 1; s < 200 && top[(x - dx * s) + ',' + (z - dz * s)] === y; s++) n++
        return n
      }
      widths.push(Math.min(run(1, 0), run(0, 1)))
    }
    widths.sort((a, b) => a - b)
    let q = (f) => widths.length ? widths[Math.min(widths.length - 1, Math.floor(f * widths.length))] : 0
    let mean = widths.length ? (widths.reduce((a, b) => a + b, 0) / widths.length).toFixed(1) : '0'
    return [
      `wildpaths water ${x0} ${z0} +${size}: ${chunks} chunks, land ${land}/${columns} columns, surface water ${Object.keys(top).length} columns ` +
        `(${(100 * Object.keys(top).length / Math.max(1, land)).toFixed(2)}% of land), sources ${sources}, flowing ${flowing} (${voids} into the void), open faces ${open}; ` +
        `width across mean ${mean}, p50 ${q(0.5)}, p90 ${q(0.9)}, max ${q(1)}; ${Date.now() - started} ms`,
      `wildpaths water examples: ${examples.join('; ') || 'none'}`,
      { open: open, flowing: flowing, voids: voids, sources: sources }
    ]
  }

  // Land biome patches on a grid of noise samples (no chunks): 4-connected
  // runs of one biome. Their mean area tracks biome size.
  function biomes(server, x0, z0, size, step) {
    let level = overworld(server)
    let source = level.getChunkSource()
    let n = Math.floor(size / step)
    let grid = []
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        let x = x0 + i * step, z = z0 + j * step
        let h = source.getGenerator().getBaseHeight(x, z, Heightmap.WORLD_SURFACE_WG, level, source.randomState())
        grid.push(h <= level.getMinBuildHeight() ? null : String(biomeAt(level, x, h - 1, z).unwrapKey().get().location()))
      }
    }
    let seen = new Array(grid.length).fill(false)
    let areas = [], land = 0
    for (let k = 0; k < grid.length; k++) {
      if (grid[k] === null || seen[k]) continue
      let stack = [k], cells = 0
      seen[k] = true
      while (stack.length) {
        let c = stack.pop(); cells++
        let i = Math.floor(c / n), j = c % n
        for (let d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          let a = i + d[0], b = j + d[1]
          if (a < 0 || b < 0 || a >= n || b >= n) continue
          let m = a * n + b
          if (!seen[m] && grid[m] === grid[k]) { seen[m] = true; stack.push(m) }
        }
      }
      land += cells
      areas.push(cells * step * step)
    }
    areas.sort((a, b) => a - b)
    let mean = areas.length ? Math.round(land * step * step / areas.length) : 0
    let big = areas.filter(a => a >= 4 * step * step)
    let bigMean = big.length ? Math.round(big.reduce((a, b) => a + b, 0) / big.length) : 0
    return [`wildpaths biomes ${x0} ${z0} +${size} step ${step}: ${areas.length} patches on ${land} land samples, ` +
      `mean ${mean} m2 (${Math.round(Math.sqrt(mean))} across), median ${areas.length ? areas[Math.floor(areas.length / 2)] : 0} m2, ` +
      `patches of 4+ samples ${big.length} with mean ${bigMean} m2 (${Math.round(Math.sqrt(bigMean))} across)`]
  }

  function selftest(server) {
    let level = overworld(server)
    let access = level.registryAccess()
    let lines = []
    let check = (ok, what) => lines.push(`TEST ${ok ? 'PASS' : 'FAIL'} wildpaths ${what}`)

    // Every loaded network id, read through the region groups and the anchored
    // list (the id map from networksById escapes Rhino's try/catch).
    let all = {}
    let byRegion = PathRegs.networksByRegionSize(access)
    let sizes = new ArrayList(byRegion.keySet())
    for (let g = 0; g < sizes.size(); g++) {
      let nets = new ArrayList(byRegion.get(sizes.get(g)))
      for (let i = 0; i < nets.size(); i++) all[String(PathRegs.networkId(access, nets.get(i)).orElse(rl('unknown:network')))] = true
    }
    let anchoredAll = new ArrayList(PathRegs.anchoredNetworks(access))
    for (let i = 0; i < anchoredAll.size(); i++) all[String(anchoredAll.get(i).id())] = true
    let missing = NETWORKS.filter(id => !all[id])
    check(missing.length == 0, `our ${NETWORKS.length} path networks load${missing.length ? ' (missing ' + missing.join(', ') + ')' : ''}`)
    let off = []
    Object.keys(all).forEach(id => {
      let chance = Number(PathsConfig.chance(rl(id)))
      if (id.startsWith('moogs_paths:') && chance != 0) off.push(id)
      if (id.startsWith('starcrumbs:') && chance != 100) off.push(id)
    })
    check(off.length == 0, `chances: ours at 100, the built-in networks at 0${off.length ? ' (wrong: ' + off.join(', ') + ')' : ''}`)

    let manager = server.getStructureManager()
    let absent = TEMPLATES.filter(id => !manager.get(rl(id)).isPresent())
    check(absent.length == 0, `${TEMPLATES.length} decoration templates load${absent.length ? ' (missing ' + absent.join(', ') + ')' : ''}`)

    // A Wilds point: the nearest road from there exists and lies in the Wilds.
    let started = Date.now()
    let found = Locator.locate(level, rl('starcrumbs:wilds_road'), new BlockPos(1800, 0, 1800), null)
    let ms = Date.now() - started
    if (found.isPresent()) {
      let p = found.get()
      let biome = biomeAt(level, p.landing().getX(), Math.max(64, p.landing().getY()), p.landing().getZ())
      check(p.distance() < 2000 && inTag(level, biome, WILDS), `a wild road lies ${p.distance()} blocks from 1800 1800 in a Wilds biome (${ms} ms)`)
    } else check(false, `no wild road found near 1800 1800 (${ms} ms)`)

    // Water stays put on generated Wilds land: squares in the four directions
    // until one holds river water (the smoke world's seed is random).
    let spots = [[1792, -224], [-1984, -224], [-224, 1792], [-224, -1984]]
    let w = null, at = null
    for (let i = 0; i < spots.length && !(w && w.sources > 0); i++) {
      at = spots[i]
      w = water(server, at[0], at[1], 192, true)[2]
    }
    check(w.sources > 0 && w.open == 0 && w.voids == 0, `water in ${at[0]} ${at[1]} +192 holds: ${w.sources} sources, ${w.open} with an open face, ${w.voids} of ${w.flowing} flowing into the void`)
    return lines
  }

  function reply(server, run) {
    let lines
    try { lines = run() } catch (err) { lines = [`TEST FAIL wildpaths threw ${err}`] }
    lines.filter(l => typeof l == 'string').forEach(line => { console.info(line); server.runCommandSilent(`say ${line}`) })
    return 1
  }

  ServerEvents.commandRegistry(event => {
    let C = event.commands, A = event.arguments
    let int = (name) => C.argument(name, A.INTEGER.create(event))
    let I = (ctx, name) => A.INTEGER.getResult(ctx, name)
    let square = (fn) => int('x0').then(int('z0').then(int('size').executes(ctx =>
      reply(ctx.source.server, () => fn(ctx.source.server, I(ctx, 'x0'), I(ctx, 'z0'), I(ctx, 'size'))))))
    event.register(C.literal('wildpaths').requires(s => s.hasPermission(2))
      .then(C.literal('selftest').executes(ctx => reply(ctx.source.server, () => selftest(ctx.source.server))))
      .then(C.literal('census').then(square(census)))
      .then(C.literal('decor').then(square(decor)))
      .then(C.literal('water').then(square((s, x, z, n) => water(s, x, z, n, true))))
      .then(C.literal('biomes').then(int('x0').then(int('z0').then(int('size').then(int('step').executes(ctx =>
        reply(ctx.source.server, () => biomes(ctx.source.server, I(ctx, 'x0'), I(ctx, 'z0'), I(ctx, 'size'), I(ctx, 'step'))))))))))
  })
})()
