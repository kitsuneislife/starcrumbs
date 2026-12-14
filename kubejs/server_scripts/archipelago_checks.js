// priority: 0
// P13-L29: the Archipelago integration checks (docs/knowledge/integration-review.md,
// "P13 integration (L29)"). Op-only console tools that measure the merged
// world on real terrain; `/archipelago selftest` is the seed-independent part
// that tools/tests/p13-l29.txt runs.
//   /archipelago selftest            structure placement contract (TEST lines)
//   /archipelago structures          every structure the overworld can place,
//                                    with its namespace and biome overlap
//   /archipelago time "<tag>" <x> <z> <radius>
//                                    ms to find the nearest structure of a tag
//                                    within <radius> placement cells (what
//                                    /locate and the Wilds guides pay)
//   /archipelago gen <x0> <z> <x1>   ms to generate a line of new chunks
//   /archipelago mspt                tick times of the last 100 ticks
//   /archipelago census <x0> <z0> <size>
//                                    structure starts in a square, and how
//                                    many sit on the world floor under the void
//   /archipelago inspect "<id>" <x> <z> <radius>
//                                    find the nearest structure, generate it
//                                    and count what stands on it: void under
//                                    its pieces, fixture metal, mod blocks
// Searches run on the server thread: keep <radius> small (a radius of 100
// from 0,0 held the thread for over a minute, D-295).
(() => {
  const BlockPos = Java.loadClass('net.minecraft.core.BlockPos')
  const HolderSet = Java.loadClass('net.minecraft.core.HolderSet')
  const TagKey = Java.loadClass('net.minecraft.tags.TagKey')
  const Registries = Java.loadClass('net.minecraft.core.registries.Registries')
  const ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  const ArrayList = Java.loadClass('java.util.ArrayList')
  const ResourceKey = Java.loadClass('net.minecraft.resources.ResourceKey')
  const HALF = Java.loadClass('net.minecraft.world.level.block.state.properties.BlockStateProperties').DOUBLE_BLOCK_HALF

  // Structure namespaces the Wilds may hold (D-264, D-265, D-294). Anything
  // else the overworld can place is a leak: Iron's Spells, Mowzie's, Friends
  // and Foes, Apotheosis and Corail Tombstone (D-331) are turned off in the
  // overworld by empty biome tags; Supplementaries keeps its way signs, held
  // to #starcrumbs:wilds.
  const WILD_NAMESPACES = ['minecraft', 'integrated_villages', 'idas', 'quark', 'supplementaries']
  const COMMONS_RADIUS = 1000

  // Tinkers melting values in mB (90 mB = one ingot), from the recipe dump
  // (tconstruct:smeltery/melting/metal/*). Doors count once (lower half).
  const IRON_MB = {
    // Lanterns (80) and chains (110) no longer melt (D-301).
    'minecraft:iron_bars': 30, 'minecraft:rail': 30, 'minecraft:detector_rail': 90,
    'minecraft:activator_rail': 90, 'minecraft:piston': 90, 'minecraft:sticky_piston': 90,
    'minecraft:tripwire_hook': 40, 'minecraft:iron_door': 180, 'minecraft:smithing_table': 180,
    'minecraft:heavy_weighted_pressure_plate': 180, 'minecraft:iron_trapdoor': 360,
    'minecraft:hopper': 450, 'minecraft:blast_furnace': 450, 'minecraft:anvil': 2790,
    'minecraft:chipped_anvil': 2790, 'minecraft:damaged_anvil': 2790
  }
  const GOLD_MB = { 'minecraft:bell': 360, 'minecraft:powered_rail': 90, 'minecraft:light_weighted_pressure_plate': 180 }

  const rl = (s) => new ResourceLocation(s)
  const idOf = (holder) => String(holder.unwrapKey().get().location())
  const overworld = (server) => server.getLevel('minecraft:overworld')
  const dist = (pos, x, z) => Math.sqrt((pos.x - x) * (pos.x - x) + (pos.z - z) * (pos.z - z))

  function biomeTag(level, name) {
    let reg = level.registryAccess().registryOrThrow(Registries.BIOME)
    let set = reg.getTag(TagKey.create(Registries.BIOME, rl(name)))
    return holder => set.isPresent() && set.get().contains(holder)
  }

  function eachHolder(set, fn) {
    let it = set.iterator()
    while (it.hasNext()) fn(it.next())
  }

  // Every structure in a structure set the overworld generator knows, with
  // whether its biomes meet the Wilds, the open sky or any biome the overworld
  // can produce at all.
  function placeable(level) {
    let source = level.getChunkSource()
    let possible = source.getGenerator().getBiomeSource().possibleBiomes()
    let isWild = biomeTag(level, 'starcrumbs:wilds'), isSky = biomeTag(level, 'starcrumbs:open_sky')
    let structures = level.registryAccess().registryOrThrow(Registries.STRUCTURE)
    let disabledTag = structures.getTag(TagKey.create(Registries.STRUCTURE, rl('integrated_api:disabled_structures')))
    let out = []
    // Copies: Rhino cannot call into the JDK's immutable list classes.
    let sets = new ArrayList(source.getGeneratorState().possibleStructureSets())
    for (let i = 0; i < sets.size(); i++) {
      let set = sets.get(i)
      let entries = new ArrayList(set.value().structures())
      // Integrated API sets may keep out of a radius around 0,0 (L26: 1200
      // blocks); such a set can never start inside the Commons and its sky.
      let placement = set.value().placement(), far = false
      if (typeof placement.minDistanceFromWorldOrigin === "function") {
        let min = placement.minDistanceFromWorldOrigin()
        far = min.isPresent() && Number(min.get()) >= COMMONS_RADIUS
      }
      for (let j = 0; j < entries.size(); j++) {
        let holder = entries.get(j).structure()
        let wild = 0, sky = 0, live = 0
        eachHolder(holder.value().biomes(), b => {
          if (!possible.contains(b)) return
          live++
          if (isWild(b)) wild++
          if (isSky(b)) sky++
        })
        let id = idOf(holder)
        out.push({
          id: id, ns: id.split(':')[0], set: idOf(set), wild: wild, sky: far ? 0 : sky, far: far, live: live,
          disabled: disabledTag.isPresent() && disabledTag.get().contains(holder)
        })
      }
    }
    return out
  }

  // How many biomes of a tag carry a Waystones placed feature (after Forge
  // biome modifiers, which getGenerationSettings already reflects).
  function waystoneBiomes(level, tag) {
    let reg = level.registryAccess().registryOrThrow(Registries.BIOME)
    let set = reg.getTag(TagKey.create(Registries.BIOME, rl(tag)))
    let out = { all: 0, with: 0 }
    if (!set.isPresent()) return out
    eachHolder(set.get(), b => {
      out.all++
      let steps = new ArrayList(b.value().getGenerationSettings().features()), found = false
      for (let i = 0; i < steps.size() && !found; i++) {
        eachHolder(steps.get(i), f => {
          let key = f.unwrapKey()
          if (key.isPresent() && String(key.get().location().getNamespace()) == 'waystones') found = true
        })
      }
      if (found) out.with++
    })
    return out
  }

  function selftest(server) {
    let level = overworld(server)
    let lines = []
    let check = (ok, what) => lines.push(`TEST ${ok ? 'PASS' : 'FAIL'} archipelago ${what}`)
    let all = placeable(level)
    let live = all.filter(s => s.live > 0 && !s.disabled)
    let sky = live.filter(s => s.sky > 0).map(s => s.id)
    check(sky.length == 0, `no overworld structure can start in the open sky (${sky.join(', ') || 'none'})`)
    let foreign = live.filter(s => WILD_NAMESPACES.indexOf(s.ns) < 0).map(s => s.id)
    check(foreign.length == 0, `every overworld structure belongs to the Wilds mods (${foreign.join(', ') || 'none'})`)
    let tame = live.filter(s => s.wild == 0).map(s => s.id)
    check(tame.length == 0, `every overworld structure has a Wilds biome (${tame.join(', ') || 'none'})`)
    check(live.length >= 50, `the Wilds keep their structures (${live.length} can generate)`)
    // The album deeds of archipelago_deeds.js need their structures to exist.
    let deeds = ['integrated_villages:airship_village', 'idas:tinkers_workshop', 'idas:bazaar'].filter(id => !live.some(s => s.id == id))
    check(deeds.length == 0, `the airship, the workshop and the bazaar can generate (${deeds.join(', ') || 'all three'})`)
    // Wild waystones (L25's biome modifier): none in the open sky, so none in
    // the Commons, and some in the Wilds.
    let skyWs = waystoneBiomes(level, 'starcrumbs:open_sky'), wildWs = waystoneBiomes(level, 'starcrumbs:wilds')
    check(skyWs.with == 0 && wildWs.with > 0,
      `wild waystones generate only in the Wilds (open sky ${skyWs.with}/${skyWs.all} biomes, Wilds ${wildWs.with}/${wildWs.all})`)
    // The hub waystone (waystones.js, D-296).
    let hub = global.hubWaystone(server)
    check(hub != null, 'the hub template holds a waystone')
    let ws = hub == null ? null : hub.waystone
    check(ws != null && ws.isGlobal() && String(ws.getName()) == 'The Commons' && ws.wasGenerated(),
      `the hub waystone is the Global "The Commons" and cannot be broken (${ws == null ? 'not registered' : ws.getName() + ', global ' + ws.isGlobal()})`)
    return lines
  }

  function structures(server) {
    let all = placeable(overworld(server))
    let lines = all.filter(s => s.live > 0).map(s =>
      `archipelago structure ${s.id} set=${s.set} biomes=${s.live} wild=${s.wild} sky=${s.sky}${s.far ? " far" : ""}${s.disabled ? ' DISABLED' : ''}`)
    let byNs = {}
    all.filter(s => s.live > 0 && !s.disabled).forEach(s => { byNs[s.ns] = (byNs[s.ns] || 0) + 1 })
    lines.push(`archipelago structures: ${all.length} in sets, placeable by namespace ${JSON.stringify(byNs)}`)
    return lines
  }

  function timeLocate(server, tag, x, z, radius) {
    let level = overworld(server)
    let key = TagKey.create(Registries.STRUCTURE, rl(tag))
    let started = Date.now()
    let found = level.findNearestMapStructure(key, new BlockPos(x, 64, z), radius, false)
    let ms = Date.now() - started
    let where = found ? `${found.x} ${found.z} (${Math.round(dist(found, x, z))} blocks)` : 'nothing'
    return [`archipelago locate #${tag} from ${x} ${z} within ${radius} cells: ${where} in ${ms} ms`]
  }

  // Generates chunks one by one along z, from x0 to x1, on the server thread:
  // the cost a player pays when flying into new land faster than the workers.
  function gen(server, x0, z, x1) {
    let level = overworld(server)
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
    return [`archipelago gen x ${x0}..${x1} z ${z}: ${times.length} chunks, ${total} ms, mean ${Math.round(total / times.length)} ms, p50 ${p(0.5)} ms, p95 ${p(0.95)} ms, max ${times[times.length - 1]} ms`]
  }

  // Structure starts in a square of chunks (generated only to the
  // structure_starts step, no terrain): how many of each structure, and how
  // many start below FLOOR_Y, that is on the empty world floor under the void
  // instead of on an island (D-295).
  const FLOOR_Y = 40
  function census(server, x0, z0, size) {
    let level = overworld(server)
    let ChunkStatus = Java.loadClass('net.minecraft.world.level.chunk.ChunkStatus')
    let reg = level.registryAccess().registryOrThrow(Registries.STRUCTURE)
    let started = Date.now()
    let by = {}, chunks = 0, total = 0, low = 0
    for (let cx = x0 >> 4; cx <= (x0 + size) >> 4; cx++) {
      for (let cz = z0 >> 4; cz <= (z0 + size) >> 4; cz++) {
        chunks++
        let starts = new ArrayList(level.getChunk(cx, cz, ChunkStatus.STRUCTURE_STARTS, true).getAllStarts().entrySet())
        for (let i = 0; i < starts.size(); i++) {
          let start = starts.get(i).getValue()
          if (!start.isValid()) continue
          let id = String(reg.getKey(starts.get(i).getKey()))
          let s = by[id] || (by[id] = { n: 0, low: 0 })
          s.n++; total++
          if (start.getBoundingBox().minY() < FLOOR_Y) { s.low++; low++ }
        }
      }
    }
    let lines = Object.keys(by).sort((a, b) => by[b].n - by[a].n).map(id => `archipelago census ${id}: ${by[id].n} (${by[id].low} below y ${FLOOR_Y})`)
    lines.push(`archipelago census ${x0} ${z0} +${size}: ${chunks} chunks, ${total} starts, ${low} below y ${FLOOR_Y}, ${Date.now() - started} ms`)
    return lines
  }

  function mspt(server) {
    let ticks = server.tickTimes
    let ms = []
    for (let i = 0; i < ticks.length; i++) ms.push(ticks[i] / 1e6)
    ms.sort((a, b) => a - b)
    let mean = ms.reduce((a, b) => a + b, 0) / ms.length
    let f = (v) => v.toFixed(1)
    return [`archipelago mspt over ${ms.length} ticks: mean ${f(mean)}, p95 ${f(ms[Math.floor(0.95 * ms.length)])}, max ${f(ms[ms.length - 1])}`]
  }

  function inspect(server, id, x, z, radius) {
    let level = overworld(server)
    let reg = level.registryAccess().registryOrThrow(Registries.STRUCTURE)
    let key = reg.getHolder(ResourceKey.create(Registries.STRUCTURE, rl(id)))
    if (!key.isPresent()) return [`archipelago inspect ${id}: no such structure`]
    let holder = key.get()
    let list = new ArrayList()
    list.add(holder)
    let started = Date.now()
    let found = level.getChunkSource().getGenerator().findNearestMapStructure(level, HolderSet.direct(list), new BlockPos(x, 64, z), radius, false)
    let locateMs = Date.now() - started
    if (!found) return [`archipelago inspect ${id}: none within ${radius} cells of ${x} ${z} (${locateMs} ms)`]
    let at = found.getFirst()
    let chunk = level.getChunk(at.x >> 4, at.z >> 4)
    let start = chunk.getStartForStructure(holder.value())
    if (!start || !start.isValid()) return [`archipelago inspect ${id}: no start in chunk ${at.x >> 4} ${at.z >> 4}`]
    let box = start.getBoundingBox()
    for (let cx = box.minX() >> 4; cx <= box.maxX() >> 4; cx++)
      for (let cz = box.minZ() >> 4; cz <= box.maxZ() >> 4; cz++) level.getChunk(cx, cz)
    let pieces = new ArrayList(start.getPieces())
    let minY = level.getMinBuildHeight()
    let counts = {}, iron = 0, gold = 0, columns = 0, voidColumns = 0, hangingPieces = 0, quark = 0, supp = 0, waystones = 0
    for (let i = 0; i < pieces.size(); i++) {
      let pb = pieces.get(i).getBoundingBox()
      let pc = 0, pv = 0
      for (let px = pb.minX(); px <= pb.maxX(); px++) {
        for (let pz = pb.minZ(); pz <= pb.maxZ(); pz++) {
          for (let py = pb.minY(); py <= pb.maxY(); py++) {
            let state = level.getBlockState(new BlockPos(px, py, pz))
            if (state.isAir()) continue
            let b = String(state.getBlock().getId())
            if (b in IRON_MB || b in GOLD_MB) {
              if (b == 'minecraft:iron_door' && String(state.getValue(HALF)) != 'lower') continue
              counts[b] = (counts[b] || 0) + 1
              iron += IRON_MB[b] || 0
              gold += GOLD_MB[b] || 0
            }
            if (b.startsWith('quark:')) quark++
            if (b.startsWith('supplementaries:')) supp++
            if (b.startsWith('waystones:')) waystones++
          }
          // A column of the footprint hangs over the void when nothing solid
          // stands anywhere under the piece.
          if ((px + pz) % 3 != 0) continue
          pc++
          let solid = false
          for (let py = pb.minY() - 1; py >= minY; py--) {
            if (!level.getBlockState(new BlockPos(px, py, pz)).isAir()) { solid = true; break }
          }
          if (!solid) pv++
        }
      }
      columns += pc
      voidColumns += pv
      if (pc > 0 && pv * 2 > pc) hangingPieces++
    }
    let fixtures = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).map(k => `${k.replace('minecraft:', '')} ${counts[k]}`).join(', ')
    return [
      `archipelago inspect ${id} at ${at.x} ${at.z} (${Math.round(dist(at, x, z))} blocks, located in ${locateMs} ms): ${pieces.size()} pieces, box ${box.minX()},${box.minY()},${box.minZ()} to ${box.maxX()},${box.maxY()},${box.maxZ()} (${box.getXSpan()}x${box.getYSpan()}x${box.getZSpan()})`,
      `archipelago inspect ${id} void: ${voidColumns}/${columns} sampled footprint columns over the void, ${hangingPieces}/${pieces.size()} pieces mostly over the void`,
      `archipelago inspect ${id} metal: ${(iron / 90).toFixed(1)} iron ingots, ${(gold / 90).toFixed(1)} gold ingots melted [${fixtures || 'no fixtures'}]`,
      `archipelago inspect ${id} blocks: quark ${quark}, supplementaries ${supp}, waystones ${waystones}`
    ]
  }

  function reply(server, run) {
    let lines
    try { lines = run() } catch (err) { lines = [`TEST FAIL archipelago threw ${err}`] }
    lines.forEach(line => console.info(line))
    lines.forEach(line => server.runCommandSilent(`say ${line}`))
    return 1
  }

  ServerEvents.commandRegistry(event => {
    let C = event.commands, A = event.arguments
    let int = (name) => C.argument(name, A.INTEGER.create(event))
    let I = (ctx, name) => A.INTEGER.getResult(ctx, name)
    event.register(C.literal('archipelago').requires(s => s.hasPermission(2))
      .then(C.literal('selftest').executes(ctx => reply(ctx.source.server, () => selftest(ctx.source.server))))
      .then(C.literal('structures').executes(ctx => reply(ctx.source.server, () => structures(ctx.source.server))))
      .then(C.literal('mspt').executes(ctx => reply(ctx.source.server, () => mspt(ctx.source.server))))
      .then(C.literal('census').then(int('x0').then(int('z0').then(int('size').executes(ctx =>
        reply(ctx.source.server, () => census(ctx.source.server, I(ctx, 'x0'), I(ctx, 'z0'), I(ctx, 'size'))))))))
      .then(C.literal('time').then(C.argument('tag', A.STRING.create(event)).then(int('x').then(int('z').then(int('radius').executes(ctx =>
        reply(ctx.source.server, () => timeLocate(ctx.source.server, A.STRING.getResult(ctx, 'tag'), I(ctx, 'x'), I(ctx, 'z'), I(ctx, 'radius')))))))))
      .then(C.literal('gen').then(int('x0').then(int('z').then(int('x1').executes(ctx =>
        reply(ctx.source.server, () => gen(ctx.source.server, I(ctx, 'x0'), I(ctx, 'z'), I(ctx, 'x1'))))))))
      .then(C.literal('inspect').then(C.argument('id', A.STRING.create(event)).then(int('x').then(int('z').then(int('radius').executes(ctx =>
        reply(ctx.source.server, () => inspect(ctx.source.server, A.STRING.getResult(ctx, 'id'), I(ctx, 'x'), I(ctx, 'z'), I(ctx, 'radius'))))))))))
  })
})()
