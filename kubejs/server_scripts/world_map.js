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
(() => {
  const Heightmap = Java.loadClass('net.minecraft.world.level.levelgen.Heightmap$Types')
  const BlockPos = Java.loadClass('net.minecraft.core.BlockPos')
  const TagKey = Java.loadClass('net.minecraft.tags.TagKey')
  const Registries = Java.loadClass('net.minecraft.core.registries.Registries')
  const ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')

  function biomeId(level, x, y, z) {
    let holder = level.getUncachedNoiseBiome(x >> 2, y >> 2, z >> 2)
    return String(holder.unwrapKey().get().location())
  }

  // One sample: [surface y (min build height when void), biome, top block].
  function sample(level, mode, x, z) {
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
    if (name) {
      JsonIO.write(`local/worldmap-${name}.json`, { x0: x0, z0: z0, size: size, step: step, mode: mode, biomes: biomes, blocks: blocks, rows: rows })
    }
    return [summary, `worldmap land biomes: ${mix}`]
  }


  // /worldmap selftest: seed-independent checks of the terrain contract
  // (tools/tests/p13-l24.txt). The Commons disc is void, its sky is in
  // #modpack:open_sky, the Wilds have land in #modpack:wilds biomes, and the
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
      let set = biomes.getTag(TagKey.create(Registries.BIOME, new ResourceLocation('modpack', name)))
      return holder => set.isPresent() && set.get().contains(holder)
    }
    let isSky = inTag('open_sky'), isWild = inTag('wilds')
    let skyMiss = 0
    // A stone counts as land a few blocks past its rim (`depth` >= -6), so the
    // sky check skips points within 48 blocks of a grid corner (128 - slotMid).
    let skyPoints = grid(200, 100, 990).filter(p => Math.hypot(128 - slotMid(p[0]), 128 - slotMid(p[1])) >= 48)
    skyPoints.forEach(p => { if (!isSky(level.getUncachedNoiseBiome(p[0] >> 2, 16, p[1] >> 2))) skyMiss++ })
    check(skyMiss == 0, `the Commons sky is #modpack:open_sky (${skyMiss} of ${skyPoints.length} points away from the stones are not)`)
    // Every grid corner from 480 to 1000 blocks holds a stepping stone in a
    // #modpack:wilds biome (searched within 8 blocks: the stone centre wanders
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
    check(stones > 0 && stoneWild == stones, `every stepping stone is in #modpack:wilds (${stoneWild}/${stones})`)
    check(rimLand > 0 && rimSky == 0, `every land column of the stepping stones is in #modpack:wilds (${rimSky} of ${rimLand} are not)`)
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
    check(landSamples > 0 && wild == landSamples, `every wild land sample is in #modpack:wilds (${wild}/${landSamples})`)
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
