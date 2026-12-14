// priority: 0
// Q2: Nullscape End terrain (D-490, docs/knowledge/end-terrain.md).
// Op-only console tools that read the End biome source and structure placement
// without a player, plus the seed-independent checks tools/tests/q2-end.txt runs.
//   /endbiomes selftest               TEST lines: the Nullscape biome source is
//                                     live, the main island stays, every Act 6
//                                     structure and feature reaches the new biomes
//   /endbiomes census <size> <step>   biome shares of the outer End (|x| or |z|
//                                     past 1024) at y 40, 64 and 96
//   /endbiomes structures             nearest Act 6 structures from four points
//   /endbiomes gen <x0> <z> <x1>      ms to generate a line of End chunks
(() => {
  const QuartPos = Java.loadClass('net.minecraft.core.QuartPos')
  const BlockPos = Java.loadClass('net.minecraft.core.BlockPos')
  const HolderSet = Java.loadClass('net.minecraft.core.HolderSet')
  const Registries = Java.loadClass('net.minecraft.core.registries.Registries')
  const ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  const ResourceKey = Java.loadClass('net.minecraft.resources.ResourceKey')
  const TagKey = Java.loadClass('net.minecraft.tags.TagKey')
  const ArrayList = Java.loadClass('java.util.ArrayList')
  const List = Java.loadClass('java.util.List')

  const NULLSCAPE = ['nullscape:void_barrens', 'nullscape:shadowlands', 'nullscape:crystal_peaks']
  // Nullscape drops end_midlands and end_barrens on purpose (its issue #5).
  const OUTER = ['minecraft:end_highlands', 'minecraft:small_end_islands'].concat(NULLSCAPE)
  // Placed features Act 6 needs in every outer End biome (act6-end.md): the
  // Draconic chaos islands (D-157) and End draconium, the Tinkers ender geode,
  // all added by Forge biome modifiers on #minecraft:is_end.
  const FEATURES = {
    'chaos island': 'draconicevolution:chaos_island',
    'End draconium ore': 'draconicevolution:end_draconium_ore',
    'ender geode': 'tconstruct:ender_geode'
  }
  // Structure biome tags that must reach the Nullscape biomes: the End city tag
  // comes from Nullscape, the MES tag from #minecraft:is_end, the citadel and
  // ender slime island tags from kubejs/data (D-491).
  const TAGS = {
    'minecraft:has_structure/end_city': NULLSCAPE,
    'mes:has_structure/end_biomes': NULLSCAPE,
    'cataclysm:has_structure/ruined_citadel_biomes': ['nullscape:void_barrens', 'nullscape:shadowlands'],
    'tconstruct:islands/enderslime': NULLSCAPE
  }
  // What the Act 6 quests send players to find (end_city, citadel, slime
  // islands) and one MES build, searched like /locate (100 chunks).
  const STRUCTURES = ['minecraft:end_city', 'cataclysm:ruined_citadel', 'tconstruct:end_slime_island', 'mes:enderwatch_tower']
  const POINTS = [[2000, 0], [0, -3000], [-4000, 4000], [6000, -2000]]
  const HEIGHTS = [40, 64, 96]

  const rl = (s) => new ResourceLocation(s)
  const end = (server) => server.getLevel('minecraft:the_end')
  const idOf = (holder) => String(holder.unwrapKey().get().location())
  const short = (id) => id.replace('minecraft:', '').replace('nullscape:', 'ns:')

  function census(server, size, step) {
    let source = end(server).getChunkSource()
    let biomes = source.getGenerator().getBiomeSource()
    let sampler = source.randomState().sampler()
    let counts = {}, total = 0, half = Math.floor(size / 2)
    for (let x = -half; x <= half; x += step) {
      for (let z = -half; z <= half; z += step) {
        if (Math.abs(x) < 1024 && Math.abs(z) < 1024) continue
        HEIGHTS.forEach(y => {
          let id = idOf(biomes.getNoiseBiome(QuartPos.fromBlock(x), QuartPos.fromBlock(y), QuartPos.fromBlock(z), sampler))
          counts[id] = (counts[id] || 0) + 1
          total++
        })
      }
    }
    return { counts: counts, total: total }
  }

  function share(c, id) { return (c.counts[id] || 0) / c.total }
  function pct(x) { return `${(100 * x).toFixed(1)}%` }

  function sourceLine(server) {
    let gen = end(server).getChunkSource().getGenerator()
    let ids = []
    let it = gen.getBiomeSource().possibleBiomes().iterator()
    while (it.hasNext()) ids.push(short(idOf(it.next())))
    ids.sort()
    return `endbiomes source ${gen.getBiomeSource().getClass().getSimpleName()}: ${ids.join(', ')}`
  }

  function censusLines(server, size, step) {
    let c = census(server, size, step)
    let ids = Object.keys(c.counts).sort((a, b) => c.counts[b] - c.counts[a])
    let ns = NULLSCAPE.reduce((s, id) => s + share(c, id), 0)
    // Rhino cannot nest template literals: the list is joined first.
    let list = ids.map(id => short(id) + ' ' + pct(share(c, id))).join(', ')
    return [sourceLine(server),
      `endbiomes census ${size} step ${step}: ${c.total} outer samples, Nullscape ${pct(ns)}`,
      `endbiomes census ${list}`]
  }

  function featuresOf(level, id) {
    let biome = level.registryAccess().registryOrThrow(Registries.BIOME).get(rl(id))
    let out = {}
    if (!biome) return out
    let steps = new ArrayList(biome.getGenerationSettings().features())
    for (let i = 0; i < steps.size(); i++) {
      let it = steps.get(i).iterator()
      while (it.hasNext()) {
        let key = it.next().unwrapKey()
        if (key.isPresent()) out[String(key.get().location())] = true
      }
    }
    return out
  }

  function inTag(level, tag, id) {
    let reg = level.registryAccess().registryOrThrow(Registries.BIOME)
    let set = reg.getTag(TagKey.create(Registries.BIOME, rl(tag)))
    let holder = reg.getHolder(ResourceKey.create(Registries.BIOME, rl(id)))
    return set.isPresent() && holder.isPresent() && set.get().contains(holder.get())
  }

  // Blocks from (x, z) to the nearest start of a structure, or -1 if none
  // within 100 chunks; the same search as /locate structure.
  function nearest(level, id, x, z) {
    let reg = level.registryAccess().registryOrThrow(Registries.STRUCTURE)
    let holder = reg.getHolder(ResourceKey.create(Registries.STRUCTURE, rl(id)))
    if (!holder.isPresent()) return -2
    let found = level.getChunkSource().getGenerator()
      .findNearestMapStructure(level, HolderSet.direct(List.of(holder.get())), new BlockPos(x, 64, z), 100, false)
    if (!found) return -1
    let pos = found.getFirst()
    return Math.round(Math.sqrt(Math.pow(pos.getX() - x, 2) + Math.pow(pos.getZ() - z, 2)))
  }

  function structureLines(server) {
    let level = end(server)
    return STRUCTURES.map(id => {
      let d = POINTS.map(p => nearest(level, id, p[0], p[1]))
      let ok = d.filter(v => v >= 0)
      let mean = ok.length ? Math.round(ok.reduce((s, v) => s + v, 0) / ok.length) : -1
      return `endbiomes structures ${id}: ${d.join(' ')} blocks, mean ${mean}`
    })
  }

  function selftest(server) {
    let level = end(server)
    let lines = []
    let check = (ok, what) => lines.push(`TEST ${ok ? 'PASS' : 'FAIL'} endbiomes ${what}`)
    let ids = []
    let it = level.getChunkSource().getGenerator().getBiomeSource().possibleBiomes().iterator()
    while (it.hasNext()) ids.push(idOf(it.next()))
    let absent = NULLSCAPE.filter(id => ids.indexOf(id) < 0)
    check(absent.length == 0, `the End biome source holds the Nullscape biomes (${absent.join(', ') || 'all three'})`)
    let c = census(server, 8192, 128)
    // Shares swing with the seed (shadowlands 6.5% on one seed, under 1% on
    // another), so only absence fails; /locate biome in q2-end.txt checks reach.
    let missing = OUTER.filter(id => share(c, id) <= 0)
    check(missing.length == 0, `every outer End biome appears in an 8192 square (${missing.join(', ') || 'all present'}; ${OUTER.map(id => id.split(':')[1] + ' ' + (100 * share(c, id)).toFixed(1) + '%').join(', ')})`)
    let sampler = level.getChunkSource().randomState().sampler()
    let center = idOf(level.getChunkSource().getGenerator().getBiomeSource().getNoiseBiome(0, 16, 0, sampler))
    check(center == 'minecraft:the_end', `the main island keeps the vanilla the_end biome (${center})`)
    check(level.getDragonFight() != null, 'the dragon fight is set up in the End')
    // Bed bombing tears dragon scales off (act6-end.md); Nullscape replaces the
    // End dimension type, so beds must still not work (explode) there.
    let type = level.dimensionType()
    check(!type.bedWorks(), `beds still explode in the End (height ${type.height()})`)
    Object.keys(FEATURES).forEach(name => {
      let lacking = OUTER.filter(id => !featuresOf(level, id)[FEATURES[name]])
      check(lacking.length == 0, `${name} is placed in every outer End biome (${lacking.join(', ') || 'all'})`)
    })
    Object.keys(TAGS).forEach(tag => {
      let lacking = TAGS[tag].filter(id => !inTag(level, tag, id))
      check(lacking.length == 0, `${tag} reaches ${TAGS[tag].length} Nullscape biomes (${lacking.join(', ') || 'all'})`)
    })
    STRUCTURES.forEach(id => {
      let d = POINTS.map(p => nearest(level, id, p[0], p[1]))
      let lost = d.filter(v => v < 0).length
      check(lost == 0, `${id} is found within 100 chunks of four outer End points (${d.join(' ')} blocks)`)
    })
    return lines
  }

  // The cost a player pays flying into new End ground on the server thread.
  function gen(server, x0, z, x1) {
    let level = end(server)
    let times = []
    let started = Date.now()
    let step = x1 >= x0 ? 16 : -16
    for (let x = x0; step > 0 ? x <= x1 : x >= x1; x += step) {
      let t = Date.now()
      level.getChunk(x >> 4, z >> 4)
      times.push(Date.now() - t)
    }
    let total = Date.now() - started
    times.sort((a, b) => a - b)
    let p = (q) => times[Math.min(times.length - 1, Math.floor(q * times.length))]
    return [`endbiomes gen x ${x0}..${x1} z ${z}: ${times.length} chunks, ${total} ms, mean ${Math.round(total / times.length)} ms, p50 ${p(0.5)} ms, p95 ${p(0.95)} ms, max ${times[times.length - 1]} ms`]
  }

  function reply(server, run) {
    let lines
    try { lines = run() } catch (err) { lines = [`TEST FAIL endbiomes threw ${err}`] }
    lines.forEach(line => console.info(line))
    lines.forEach(line => server.runCommandSilent(`say ${line}`))
    return 1
  }

  ServerEvents.commandRegistry(event => {
    let C = event.commands, A = event.arguments
    let int = (name) => C.argument(name, A.INTEGER.create(event))
    let I = (ctx, name) => A.INTEGER.getResult(ctx, name)
    event.register(C.literal('endbiomes').requires(s => s.hasPermission(2))
      .then(C.literal('selftest').executes(ctx => reply(ctx.source.server, () => selftest(ctx.source.server))))
      .then(C.literal('structures').executes(ctx => reply(ctx.source.server, () => structureLines(ctx.source.server))))
      .then(C.literal('census').then(int('size').then(int('step').executes(ctx =>
        reply(ctx.source.server, () => censusLines(ctx.source.server, I(ctx, 'size'), I(ctx, 'step')))))))
      .then(C.literal('gen').then(int('x0').then(int('z').then(int('x1').executes(ctx =>
        reply(ctx.source.server, () => gen(ctx.source.server, I(ctx, 'x0'), I(ctx, 'z'), I(ctx, 'x1')))))))))
  })
})()
