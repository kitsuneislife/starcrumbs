// P13-L24-T6: map preview sampler for the Archipelago terrain.
// /worldmap noise <name> <x0> <z0> <size> <step>
//   Asks the chunk generator for the surface height and the biome of each
//   sample point without generating chunks (fast: thousands of samples per
//   second), so it previews terrain far from any player.
// /worldmap blocks <name> <x0> <z0> <size> <step>
//   Generates the chunks and reads the real top block (water, trees, flowers);
//   slow, keep it to small areas.
// Both write local/worldmap-<name>.json ({x0, z0, size, step, mode, biomes:
// [ids], rows: [[height, biome index, block index], ...]}); the PNG is drawn by
// tools/world/render-map.ps1 (docs/knowledge/world-terrain.md).
// The /worldmap stats <x0> <z0> <size> <step> form prints island cover and the
// biome mix to the console, for tuning without a render.
// /worldmap structures <name> <x0> <z0> <size> <step> (W1, D-480) is the noise
// sample plus every structure start in the area, for density checks: for each
// overworld structure set it asks the placement which chunks are candidates
// (one per spacing cell, no chunk loaded), then loads only those chunks to the
// STRUCTURE_STARTS step (no terrain, no features) and reads the starts. A
// candidate with no start is classed as void (no land at the chunk corner),
// biome (land, but no structure of the set takes that biome) or terrain (the
// biome fits, the structure's own height or terrain check refused it). Cost:
// one chunk per candidate on the server thread; see wilds-structures.md.
(() => {
  const Heightmap = Java.loadClass('net.minecraft.world.level.levelgen.Heightmap$Types')
  const BlockPos = Java.loadClass('net.minecraft.core.BlockPos')
  const TagKey = Java.loadClass('net.minecraft.tags.TagKey')
  const Registries = Java.loadClass('net.minecraft.core.registries.Registries')
  const ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  const ArrayList = Java.loadClass('java.util.ArrayList')

  function biomeId(level, x, y, z) {
    let holder = level.getUncachedNoiseBiome(x >> 2, y >> 2, z >> 2)
    return String(holder.unwrapKey().get().location())
  }

  // One sample: [surface y (min build height when void), biome, top block].
  function sample(level, mode, x, z) {
    if (mode == 'structures') mode = 'noise'
    let source = level.getChunkSource()
    if (mode == 'blocks') {
      let chunk = level.getChunk(x >> 4, z >> 4)
      let y = chunk.getHeight(Heightmap.WORLD_SURFACE, x & 15, z & 15)
      let block = y > level.getMinBuildHeight() ? String(level.getBlockState(new BlockPos(x, y, z)).getBlock().getId()) : 'minecraft:air'
      return [y, biomeId(level, x, Math.max(y, 64), z), block]
    }
    let y = source.getGenerator().getBaseHeight(x, z, Heightmap.WORLD_SURFACE_WG, level, source.randomState())
    let void_ = y <= level.getMinBuildHeight()
    return [y, biomeId(level, x, void_ ? 64 : y - 1, z), void_ ? 'minecraft:air' : 'minecraft:stone']
  }

  // Structure starts and failed candidates in a square (see the header).
  // Returns {starts: [[id, set, x, y, z]], misses: [[set, reason, x, z]],
  // sets: {set: {candidates, starts, void, biome, terrain}}, stats, ms}.
  function structures(level, x0, z0, size) {
    const ChunkStatus = Java.loadClass('net.minecraft.world.level.chunk.ChunkStatus')
    let started = Date.now()
    let source = level.getChunkSource()
    let state = source.getGeneratorState()
    let generator = source.getGenerator()
    let structReg = level.registryAccess().registryOrThrow(Registries.STRUCTURE)
    let setReg = level.registryAccess().registryOrThrow(Registries.STRUCTURE_SET)
    let minY = level.getMinBuildHeight()
    let c0x = x0 >> 4, c0z = z0 >> 4, c1x = (x0 + size - 1) >> 4, c1z = (z0 + size - 1) >> 4
    let inArea = (cx, cz) => cx >= c0x && cx <= c1x && cz >= c0z && cz <= c1z
    // 1. Candidate chunks per set, from the placement alone.
    let candidates = {}, sets = {}, setStructures = {}
    // Copy JDK immutable lists into an ArrayList: Rhino cannot reflect on them.
    let holders = new ArrayList(state.possibleStructureSets())
    for (let i = 0; i < holders.size(); i++) {
      let holder = holders.get(i)
      let setId = String(setReg.getKey(holder.value()))
      let placement = holder.value().placement()
      let found = []
      if (typeof placement.spacing === 'function' && typeof placement.getPotentialStructureChunk === 'function') {
        // Random spread: one potential chunk per spacing cell.
        let sp = placement.spacing()
        let floorDiv = (a, b) => Math.floor(a / b)
        for (let gx = floorDiv(c0x, sp); gx <= floorDiv(c1x, sp); gx++) {
          for (let gz = floorDiv(c0z, sp); gz <= floorDiv(c1z, sp); gz++) {
            let pc = placement.getPotentialStructureChunk(level.getSeed(), gx * sp, gz * sp)
            if (inArea(pc.x, pc.z) && placement.isStructureChunk(state, pc.x, pc.z)) found.push([pc.x, pc.z])
          }
        }
      } else {
        for (let cx = c0x; cx <= c1x; cx++) for (let cz = c0z; cz <= c1z; cz++) {
          if (placement.isStructureChunk(state, cx, cz)) found.push([cx, cz])
        }
      }
      if (!found.length) continue
      sets[setId] = { candidates: found.length, starts: 0, void: 0, biome: 0, terrain: 0 }
      let entries = new ArrayList(holder.value().structures()), list = []
      for (let k = 0; k < entries.size(); k++) list.push(entries.get(k).structure().value())
      setStructures[setId] = list
      found.forEach(c => (candidates[`${c[0]},${c[1]}`] = candidates[`${c[0]},${c[1]}`] || []).push(setId))
    }
    // 2. Load each candidate chunk to STRUCTURE_STARTS and read its starts.
    let starts = [], misses = []
    Object.keys(candidates).forEach(key => {
      let cx = parseInt(key.split(',')[0]), cz = parseInt(key.split(',')[1])
      let chunk = level.getChunk(cx, cz, ChunkStatus.STRUCTURE_STARTS, true)
      let entries = new ArrayList(chunk.getAllStarts().entrySet())
      let hit = {}
      for (let i = 0; i < entries.size(); i++) {
        let start = entries.get(i).getValue()
        if (!start.isValid()) continue
        let structure = entries.get(i).getKey()
        let id = String(structReg.getKey(structure))
        let setId = candidates[key].find(s => setStructures[s].some(st => st.equals(structure))) || 'other'
        hit[setId] = true
        if (sets[setId]) sets[setId].starts++
        let box = start.getBoundingBox()
        let c = box.getCenter()
        starts.push([id, setId, c.getX(), box.minY(), c.getZ()])
      }
      candidates[key].forEach(setId => {
        if (hit[setId]) return
        let bx = cx << 4, bz = cz << 4
        let y = generator.getBaseHeight(bx, bz, Heightmap.WORLD_SURFACE_WG, level, source.randomState())
        let reason = 'void'
        if (y > minY) {
          let biome = level.getUncachedNoiseBiome(bx >> 2, (y - 1) >> 2, bz >> 2)
          reason = setStructures[setId].some(st => st.biomes().contains(biome)) ? 'terrain' : 'biome'
        }
        sets[setId][reason]++
        misses.push([setId, reason, bx + 8, bz + 8])
      })
    })
    // 3. Density: starts per km², distinct structures, mean distance from
    // each start to its nearest neighbour (any structure).
    let km2 = size * size / 1e6
    let nn = 0
    starts.forEach((a, i) => {
      let best = Infinity
      starts.forEach((b, j) => { if (i != j) best = Math.min(best, Math.hypot(a[2] - b[2], a[4] - b[4])) })
      nn += best
    })
    let distinct = {}
    starts.forEach(s => (distinct[s[0]] = (distinct[s[0]] || 0) + 1))
    let stats = {
      km2: km2, starts: starts.length, per_km2: Math.round(100 * starts.length / km2) / 100,
      distinct: Object.keys(distinct).length, nearest_mean: starts.length > 1 ? Math.round(nn / starts.length) : null,
      candidates: Object.keys(candidates).length, by_structure: distinct
    }
    return { starts: starts, misses: misses, sets: sets, stats: stats, ms: Date.now() - started }
  }

  function run(server, mode, name, x0, z0, size, step) {
    let level = server.getLevel('minecraft:overworld')
    let biomes = [], blocks = [], bIndex = {}, kIndex = {}, rows = []
    let land = 0, total = 0, counts = {}
    let started = Date.now()
    for (let dz = 0; dz < size; dz += step) {
      let row = []
      for (let dx = 0; dx < size; dx += step) {
        let s = sample(level, mode, x0 + dx, z0 + dz)
        if (!(s[1] in bIndex)) { bIndex[s[1]] = biomes.length; biomes.push(s[1]) }
        if (!(s[2] in kIndex)) { kIndex[s[2]] = blocks.length; blocks.push(s[2]) }
        row.push([s[0], bIndex[s[1]], kIndex[s[2]]])
        total++
        if (s[2] != 'minecraft:air') { land++; counts[s[1]] = (counts[s[1]] || 0) + 1 }
      }
      rows.push(row)
    }
    let summary = `worldmap ${mode} ${name}: ${total} samples, ${Math.round(100 * land / total)}% land, ${Date.now() - started} ms`
    let mix = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 12)
      .map(k => `${k.replace('minecraft:', '')} ${Math.round(100 * counts[k] / Math.max(1, land))}%`).join(', ')
    let out = { x0: x0, z0: z0, size: size, step: step, mode: mode, biomes: biomes, blocks: blocks, rows: rows }
    let lines = [summary, `worldmap land biomes: ${mix}`]
    if (mode == 'structures') {
      let st = structures(level, x0, z0, size)
      out.structures = st.starts; out.misses = st.misses; out.sets = st.sets; out.stats = st.stats
      let s = st.stats
      lines.push(`worldmap structures ${name}: ${s.starts} starts in ${s.km2} km2 (${s.per_km2}/km2), ${s.distinct} distinct, nearest neighbour ${s.nearest_mean} blocks, ${s.candidates} candidate chunks, ${st.ms} ms`)
      Object.keys(st.sets).sort().forEach(id => {
        let t = st.sets[id]
        lines.push(`worldmap set ${id}: ${t.starts} of ${t.candidates} candidates (void ${t.void}, biome ${t.biome}, terrain ${t.terrain})`)
      })
    }
    if (name) JsonIO.write(`local/worldmap-${name}.json`, out)
    return lines
  }


  // /worldmap selftest: seed-independent checks of the terrain contract
  // (tools/tests/p13-l24.txt). The Commons disc is void, its sky is in
  // #starcrumbs:open_sky, the Wilds have land in #starcrumbs:wilds biomes, and the
  // ground of a wild island holds no ore.
  function selftest(server) {
    let level = server.getLevel('minecraft:overworld')
    let source = level.getChunkSource()
    let minY = level.getMinBuildHeight()
    function height(x, z) {
      return source.getGenerator().getBaseHeight(x, z, Heightmap.WORLD_SURFACE_WG, level, source.randomState())
    }
    // Points of a square grid (integers only: Rhino turned trigonometry on
    // ring points into NaN here) between two distances from 0,0.
    function grid(step, rMin, rMax) {
      let points = []
      for (let x = -rMax; x <= rMax; x += step) {
        for (let z = -rMax; z <= rMax; z += step) {
          let d = x * x + z * z
          if (d >= rMin * rMin && d < rMax * rMax) points.push([x, z])
        }
      }
      return points
    }
    let out = []
    let check = (ok, what) => out.push(`TEST ${ok ? 'PASS' : 'FAIL'} ${what}`)
    // 1. The Commons: no land where a player builds (the hub is a template,
    // not terrain, so the generator itself must say void). The only land
    // inside 1000 blocks is the stepping stones (D-361): one per corner of the
    // island grid, past 480 blocks, so none within 480 blocks of the hub,
    // 144 of any island slot middle (slot x 256 + 6; home radius 128) or 64
    // of an axis (the lighthouses at the Commons edge).
    let slotMid = v => { let m = ((v - 6) % 256 + 256) % 256; return Math.min(m, 256 - m) }
    let keepOut = p => p[0] * p[0] + p[1] * p[1] < 480 * 480
      || slotMid(p[0]) * slotMid(p[0]) + slotMid(p[1]) * slotMid(p[1]) < 144 * 144
      || Math.min(Math.abs(p[0]), Math.abs(p[1])) < 64
    let land = 0, kept = 0
    grid(32, 40, 990).forEach(p => { if (keepOut(p)) { kept++; if (height(p[0], p[1]) > minY) land++ } })
    check(kept > 0 && land == 0, `the Commons is void at the hub, every home and the axes (${land} land samples of ${kept})`)
    // Holder.is(TagKey) is ambiguous for Rhino, so membership goes through
    // the registry's named holder set.
    let biomes = level.registryAccess().registryOrThrow(Registries.BIOME)
    let inTag = name => {
      let set = biomes.getTag(TagKey.create(Registries.BIOME, new ResourceLocation('starcrumbs', name)))
      return holder => set.isPresent() && set.get().contains(holder)
    }
    let isSky = inTag('open_sky'), isWild = inTag('wilds')
    let skyMiss = 0
    // A stone counts as land a few blocks past its rim (`depth` >= -6), so the
    // sky check skips points within 48 blocks of a grid corner (128 - slotMid).
    let skyPoints = grid(200, 100, 990).filter(p => Math.hypot(128 - slotMid(p[0]), 128 - slotMid(p[1])) >= 48)
    skyPoints.forEach(p => { if (!isSky(level.getUncachedNoiseBiome(p[0] >> 2, 16, p[1] >> 2))) skyMiss++ })
    check(skyMiss == 0, `the Commons sky is #starcrumbs:open_sky (${skyMiss} of ${skyPoints.length} points away from the stones are not)`)
    // Every grid corner from 480 to 1000 blocks holds a stepping stone in a
    // #starcrumbs:wilds biome (searched within 8 blocks: the stone centre wanders
    // up to 6 blocks off the corner).
    // Every land column of a stone, its rim included, is wild too: a biome is
    // read at the corner of its 4x4 cell, which can lie past the rim (D-414),
    // so the sweep steps by 3 to land off the cell corners.
    let corners = 0, stones = 0, stoneWild = 0, rimLand = 0, rimSky = 0
    for (let cx = -1146; cx <= 1146; cx += 256) {
      for (let cz = -1146; cz <= 1146; cz += 256) {
        let d = cx * cx + cz * cz
        if (d < 480 * 480 || d >= 1000 * 1000) continue
        corners++
        let hit = null
        for (let dx = -8; dx <= 8 && !hit; dx += 4) {
          for (let dz = -8; dz <= 8 && !hit; dz += 4) {
            let y = height(cx + dx, cz + dz)
            if (y > minY) hit = [cx + dx, y, cz + dz]
          }
        }
        if (!hit) continue
        stones++
        for (let dx = -30; dx <= 30; dx += 3) {
          for (let dz = -30; dz <= 30; dz += 3) {
            let y = height(cx + dx, cz + dz)
            if (y <= minY) continue
            rimLand++
            if (!isWild(level.getUncachedNoiseBiome((cx + dx) >> 2, (y - 1) >> 2, (cz + dz) >> 2))) rimSky++
          }
        }
        let stoneBiome = level.getUncachedNoiseBiome(hit[0] >> 2, (hit[1] - 1) >> 2, hit[2] >> 2)
        if (isWild(stoneBiome)) stoneWild++
        else console.info(`world_map: stepping stone at ${hit.join(' ')} sits in ${stoneBiome.unwrapKey().get().location()}`)
      }
    }
    check(corners > 0 && stones == corners, `a stepping stone at every grid corner from 480 to 1000 blocks (${stones}/${corners})`)
    check(stones > 0 && stoneWild == stones, `every stepping stone is in #starcrumbs:wilds (${stoneWild}/${stones})`)
    check(rimLand > 0 && rimSky == 0, `every land column of the stepping stones is in #starcrumbs:wilds (${rimSky} of ${rimLand} are not)`)
    // 2. The Wilds: find land on rings beyond the Commons edge.
    let found = null, samples = 0, landSamples = 0, wild = 0
    grid(100, 1300, 3000).forEach(p => {
      let y = height(p[0], p[1])
      samples++
      if (y <= minY) return
      landSamples++
      if (isWild(level.getUncachedNoiseBiome(p[0] >> 2, (y - 1) >> 2, p[1] >> 2))) wild++
      if (!found) found = [p[0], y, p[1]]
    })
    check(landSamples > samples * 0.15, `the Wilds have land (${landSamples}/${samples} samples beyond 1300 blocks)`)
    check(landSamples > 0 && wild == landSamples, `every wild land sample is in #starcrumbs:wilds (${wild}/${landSamples})`)
    // 3. No ore in the chunk of the first island found (generated for real).
    if (found) {
      let ores = 0, solid = 0
      let chunk = level.getChunk(found[0] >> 4, found[2] >> 4)
      let bx = found[0] & ~15, bz = found[2] & ~15
      let oreSet = level.registryAccess().registryOrThrow(Registries.BLOCK).getTag(TagKey.create(Registries.BLOCK, new ResourceLocation('forge', 'ores')))
      for (let dx = 0; dx < 16; dx++) for (let dz = 0; dz < 16; dz++) {
        for (let y = found[1] - 64; y <= found[1]; y++) {
          let state = chunk.getBlockState(new BlockPos(bx + dx, y, bz + dz))
          if (state.isAir()) continue
          solid++
          if (oreSet.isPresent() && oreSet.get().contains(state.getBlockHolder())) ores++
        }
      }
      check(solid > 0 && ores == 0, `no ore in the island chunk at ${found[0]} ${found[2]} (${ores} ore of ${solid} blocks)`)
    } else check(false, 'no ore check: no island found')
    return out
  }

  ServerEvents.commandRegistry(event => {
    let Commands = event.commands
    let Arguments = event.arguments
    let area = (mode, named) => Commands.argument('x0', Arguments.INTEGER.create(event))
      .then(Commands.argument('z0', Arguments.INTEGER.create(event))
        .then(Commands.argument('size', Arguments.INTEGER.create(event))
          .then(Commands.argument('step', Arguments.INTEGER.create(event)).executes(ctx => {
            let server = ctx.source.getServer()
            let lines
            try {
              lines = run(server, mode, named ? Arguments.STRING.getResult(ctx, 'name') : null,
                Arguments.INTEGER.getResult(ctx, 'x0'), Arguments.INTEGER.getResult(ctx, 'z0'),
                Arguments.INTEGER.getResult(ctx, 'size'), Math.max(1, Arguments.INTEGER.getResult(ctx, 'step')))
            } catch (err) { lines = [`worldmap failed: ${err}`] }
            lines.forEach(line => console.info(line))
            lines.forEach(line => server.runCommandSilent(`say ${line}`))
            return 1
          }))))
    event.register(Commands.literal('worldmap')
      .then(Commands.literal('noise').requires(s => s.hasPermission(2))
        .then(Commands.argument('name', Arguments.STRING.create(event)).then(area('noise', true))))
      .then(Commands.literal('blocks').requires(s => s.hasPermission(2))
        .then(Commands.argument('name', Arguments.STRING.create(event)).then(area('blocks', true))))
      .then(Commands.literal('structures').requires(s => s.hasPermission(2))
        .then(Commands.argument('name', Arguments.STRING.create(event)).then(area('structures', true))))
      .then(Commands.literal('stats').requires(s => s.hasPermission(2)).then(area('noise', false)))
      .then(Commands.literal('selftest').requires(s => s.hasPermission(2)).executes(ctx => {
        let server = ctx.source.getServer()
        let lines
        try { lines = selftest(server) } catch (err) { lines = [`TEST FAIL worldmap selftest threw ${err}`] }
        lines.forEach(line => server.runCommandSilent(`say ${line}`))
        return 1
      })))
  })
})()
