// priority: 0
// Q2: Regions Unexplored Nether biomes (D-460, docs/knowledge/nether-biomes.md).
// Op-only console tools that read the Nether biome source without generating
// chunks, plus the seed-independent checks tools/tests/q2-nether.txt runs.
//   /netherbiomes selftest              TEST lines: every Nether biome can
//                                       generate, the Act 4 ores and the
//                                       Cataclysm structures reach the new ones
//   /netherbiomes census <size> <step>  biome shares in a square around 0,0
//                                       (y 24, 48, 72 and 96)
//   /netherbiomes gen <x0> <z> <x1>     ms to generate a line of Nether chunks
(() => {
  const QuartPos = Java.loadClass('net.minecraft.core.QuartPos')
  const Registries = Java.loadClass('net.minecraft.core.registries.Registries')
  const ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  const TagKey = Java.loadClass('net.minecraft.tags.TagKey')
  const ResourceKey = Java.loadClass('net.minecraft.resources.ResourceKey')
  const ArrayList = Java.loadClass('java.util.ArrayList')

  const RU = ['regions_unexplored:blackstone_basin', 'regions_unexplored:glistering_meadow',
    'regions_unexplored:infernal_holt', 'regions_unexplored:mycotoxic_undergrowth',
    'regions_unexplored:redstone_abyss']
  const VANILLA = ['minecraft:nether_wastes', 'minecraft:soul_sand_valley', 'minecraft:crimson_forest',
    'minecraft:warped_forest', 'minecraft:basalt_deltas']
  // Placed features Act 4 needs in every Nether biome (act4-nether.md): Tinkers
  // cobalt and Mystical Agriculture soulstone come by biome modifier on
  // #minecraft:is_nether, quartz is in each biome's own feature list.
  const ORES = { cobalt: 'tconstruct:cobalt_ore_small', soulstone: 'mysticalagriculture:soulstone', quartz: 'minecraft:ore_quartz_nether' }
  // Structure biome tags widened in kubejs/data/cataclysm (D-460), so the
  // Act 4 bosses are not rarer where the new biomes take vanilla ground.
  const TAGS = {
    'cataclysm:has_structure/burning_arena_biomes': ['regions_unexplored:blackstone_basin', 'regions_unexplored:infernal_holt'],
    'cataclysm:has_structure/soul_black_smith_biomes': ['regions_unexplored:glistering_meadow', 'regions_unexplored:mycotoxic_undergrowth', 'regions_unexplored:blackstone_basin']
  }
  const HEIGHTS = [24, 48, 72, 96]

  const rl = (s) => new ResourceLocation(s)
  const nether = (server) => server.getLevel('minecraft:the_nether')
  const idOf = (holder) => String(holder.unwrapKey().get().location())

  function census(server, size, step) {
    let source = nether(server).getChunkSource()
    let biomes = source.getGenerator().getBiomeSource()
    let sampler = source.randomState().sampler()
    let counts = {}, total = 0, half = Math.floor(size / 2)
    for (let x = -half; x <= half; x += step) {
      for (let z = -half; z <= half; z += step) {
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

  function censusLines(server, size, step) {
    let c = census(server, size, step)
    let ids = Object.keys(c.counts).sort((a, b) => c.counts[b] - c.counts[a])
    let ru = RU.reduce((s, id) => s + share(c, id), 0)
    // Rhino cannot nest template literals: the list is joined first.
    let list = ids.map(id => id.replace('minecraft:', '').replace('regions_unexplored:', 'ru:') + ' ' + pct(share(c, id))).join(', ')
    return [`netherbiomes census ${size} step ${step}: ${c.total} samples, Regions Unexplored ${pct(ru)}`,
      `netherbiomes census ${list}`]
  }

  // Placed feature ids a biome carries after Forge biome modifiers ran.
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

  function selftest(server) {
    let level = nether(server)
    let lines = []
    let check = (ok, what) => lines.push(`TEST ${ok ? 'PASS' : 'FAIL'} netherbiomes ${what}`)
    let c = census(server, 4096, 64)
    let missing = RU.concat(VANILLA).filter(id => share(c, id) < 0.01)
    check(missing.length == 0, `all ten Nether biomes hold 1% or more of a 4096 square (${missing.join(', ') || 'none short'})`)
    let vanilla = VANILLA.reduce((s, id) => s + share(c, id), 0)
    check(vanilla >= 0.4 && vanilla <= 0.8, `vanilla biomes keep 40 to 80% of the Nether (${pct(vanilla)})`)
    let wastes = share(c, 'minecraft:nether_wastes')
    check(wastes >= 0.08, `nether wastes keep room for bastions and the burning arena (${pct(wastes)})`)
    Object.keys(ORES).forEach(name => {
      let lacking = RU.filter(id => !featuresOf(level, id)[ORES[name]])
      check(lacking.length == 0, `${name} ore is placed in every Regions Unexplored Nether biome (${lacking.join(', ') || 'all'})`)
    })
    Object.keys(TAGS).forEach(tag => {
      let lacking = TAGS[tag].filter(id => !inTag(level, tag, id))
      check(lacking.length == 0, `${tag} reaches ${TAGS[tag].length} new biomes (${lacking.join(', ') || 'all'})`)
    })
    return lines
  }

  // The cost a player pays flying into new Nether ground on the server thread.
  function gen(server, x0, z, x1) {
    let level = nether(server)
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
    return [`netherbiomes gen x ${x0}..${x1} z ${z}: ${times.length} chunks, ${total} ms, mean ${Math.round(total / times.length)} ms, p50 ${p(0.5)} ms, p95 ${p(0.95)} ms, max ${times[times.length - 1]} ms`]
  }

  function reply(server, run) {
    let lines
    try { lines = run() } catch (err) { lines = [`TEST FAIL netherbiomes threw ${err}`] }
    lines.forEach(line => console.info(line))
    lines.forEach(line => server.runCommandSilent(`say ${line}`))
    return 1
  }

  ServerEvents.commandRegistry(event => {
    let C = event.commands, A = event.arguments
    let int = (name) => C.argument(name, A.INTEGER.create(event))
    let I = (ctx, name) => A.INTEGER.getResult(ctx, name)
    event.register(C.literal('netherbiomes').requires(s => s.hasPermission(2))
      .then(C.literal('selftest').executes(ctx => reply(ctx.source.server, () => selftest(ctx.source.server))))
      .then(C.literal('census').then(int('size').then(int('step').executes(ctx =>
        reply(ctx.source.server, () => censusLines(ctx.source.server, I(ctx, 'size'), I(ctx, 'step')))))))
      .then(C.literal('gen').then(int('x0').then(int('z').then(int('x1').executes(ctx =>
        reply(ctx.source.server, () => gen(ctx.source.server, I(ctx, 'x0'), I(ctx, 'z'), I(ctx, 'x1')))))))))
  })
})()
