// Act V Draconic Evolution (P10-L15). Design and reasons:
// docs/knowledge/act5-blaze.md (Expansion, P10 L15), decisions D-145 to D-154.
//
// Draconic Evolution enters without its gear: Tinkers stays the only tool and
// armor line. What stays has a job:
// - draconium comes from play (deep Nether veins, Draconic Comets, burning
//   dungeon chests, the Ancient Forge) and only a blood-hot smeltery turns it
//   into metal: the Tinkers material modpack:draconium;
// - the fusion altar is the act's gate machine, its injectors fed with Forge
//   Energy from Create Crafts & Additions; the twelve End portal frames are
//   one fusion craft;
// - the energy core is the island's power bank, grown from a CC&A accumulator.
// Act VI fusion recipes (awakened, chaotic, the reactor) belong to L16 in
// act6_draconic.js; how to add one is in the act doc.
//
// Everything sits in one function scope so names never clash with other
// scripts.
;(function () {
const ACT5_FUSION = 'draconicevolution:fusion_crafting'
const Skyblock = Java.loadClass('de.melanx.skyblockbuilder.data.SkyblockSavedData')

// The items removed by D-145 (startup_scripts/act5_draconic.js).
function act5DraconicRemovedPatterns() {
  return String(global.act5DraconicRemoved || '').split('\n').filter(s => s.length)
    .map(s => s.startsWith('^') ? new RegExp(s) : s)
}

ServerEvents.tags('fluid', event => {
  event.add('forge:molten_draconium', 'modpack:molten_draconium')
  // Shown in ingots and nuggets in Tinkers tanks and JEI, like every metal.
  event.add('tconstruct:tooltips/metal', 'modpack:molten_draconium')
})

ServerEvents.recipes(event => {
  // ------------------------------------------------------------- Removals
  act5DraconicRemovedPatterns().forEach(output => event.remove({ output: output }))
  // No furnace turns draconium into metal: the smeltery does, at blood heat.
  event.remove({ id: 'draconicevolution:components/draconium_ingot_from_dust' })
  event.remove({ id: 'draconicevolution:components/draconium_ingot_from_ore' })

  // ------------------------------------------------ Draconium in the forge
  // 1300 C: only blazing blood (1500 C) melts it, so a team that mines the
  // dust in Act IV keeps it until the forge burns white-hot.
  const T = 1300
  const molten = amount => ({ fluid: 'modpack:molten_draconium', amount: amount })
  const melt = (name, ingredient, amount, time) => event.custom({
    type: 'tconstruct:melting', ingredient: ingredient, result: molten(amount), temperature: T, time: time
  }).id(`modpack:act5/draconium/melting/${name}`)
  melt('dust', { tag: 'forge:dusts/draconium' }, 90, 60)
  melt('ingot', { tag: 'forge:ingots/draconium' }, 90, 72)
  melt('nugget', { tag: 'forge:nuggets/draconium' }, 10, 24)
  melt('block', { tag: 'forge:storage_blocks/draconium' }, 810, 216)
  // A silk-touched ore block melts like any Tinkers ore (doubled by the
  // smeltery's ore rate); fortune on the ore gives 2 to 4 dust instead.
  event.custom({
    type: 'tconstruct:ore_melting', ingredient: { tag: 'forge:ores/draconium' }, rate: 'metal',
    result: molten(180), temperature: T, time: 162
  }).id('modpack:act5/draconium/melting/ore')

  const fluid = amount => ({ tag: 'forge:molten_draconium', amount: amount })
  const cast = (name, castTag, consumed, amount, result, cooling) => {
    const recipe = { type: 'tconstruct:casting_table', cast: { tag: castTag }, fluid: fluid(amount), result: { tag: result }, cooling_time: cooling }
    if (consumed) recipe.cast_consumed = true
    event.custom(recipe).id(`modpack:act5/draconium/casting/${name}`)
  }
  cast('ingot_gold_cast', 'tconstruct:casts/multi_use/ingot', false, 90, 'forge:ingots/draconium', 72)
  cast('ingot_sand_cast', 'tconstruct:casts/single_use/ingot', true, 90, 'forge:ingots/draconium', 72)
  cast('nugget_gold_cast', 'tconstruct:casts/multi_use/nugget', false, 10, 'forge:nuggets/draconium', 24)
  cast('nugget_sand_cast', 'tconstruct:casts/single_use/nugget', true, 10, 'forge:nuggets/draconium', 24)
  event.custom({
    type: 'tconstruct:casting_basin', fluid: fluid(810), result: { tag: 'forge:storage_blocks/draconium' }, cooling_time: 216
  }).id('modpack:act5/draconium/casting/block')

  // The Tinkers material (kubejs/data/modpack/tinkering/materials): cast
  // parts from the fluid, repair with ingots, melt parts back.
  event.custom({ type: 'tconstruct:material_fluid', fluid: fluid(90), output: 'modpack:draconium', temperature: T })
    .id('modpack:act5/draconium/material/casting')
  event.custom({ type: 'tconstruct:material_melting', input: 'modpack:draconium', result: molten(90), temperature: T })
    .id('modpack:act5/draconium/material/melting')
  const material = (name, tag, value, needed) => event.custom({
    type: 'tconstruct:material', ingredient: { tag: tag }, material: 'modpack:draconium', value: value, needed: needed
  }).id(`modpack:act5/draconium/material/${name}`)
  material('ingot', 'forge:ingots/draconium', 1, 1)
  material('nugget', 'forge:nuggets/draconium', 1, 9)
  material('block', 'forge:storage_blocks/draconium', 9, 1)

  // Manyullyn without debris: draconium stands in for the Ancient Forge's
  // debris at a worse rate (180 instead of 360 from the same cobalt pour),
  // paid in blood. Its inputs are no superset of the stock alloy, so a
  // smeltery holding both mixes never splits between them by accident.
  event.custom({
    type: 'tconstruct:alloy',
    inputs: [
      { tag: 'forge:molten_cobalt', amount: 180 },
      { tag: 'forge:molten_draconium', amount: 90 },
      { tag: 'tconstruct:blazing_blood', amount: 100 }
    ],
    result: { fluid: 'tconstruct:molten_manyullyn', amount: 180 },
    temperature: T
  }).id('modpack:act5/draconium/manyullyn_alloy')

  // ------------------------------------------------------ The fusion altar
  // Tier 4 alloys and Create's late parts go into Draconic's own parts, so
  // the altar sits on top of everything this act built.
  // P11-L21 (D-205): the core's heart is a Botania mana diamond, so every
  // Draconic part (altar, injectors, pylon, crystals) carries Tinkers,
  // Draconic and Botania.
  event.remove({ id: 'draconicevolution:components/draconium_core' })
  event.shaped('draconicevolution:draconium_core', ['ABA', 'BCB', 'ABA'], {
    A: '#forge:ingots/draconium', B: 'tconstruct:hepatizon_ingot', C: 'botania:mana_diamond'
  }).id('modpack:act5/draconium_core')
  // P11-L21 (D-206): the energy pylon, the tap of the island's power bank,
  // takes a Crafts & Additions large connector where it took a diamond.
  event.remove({ id: 'draconicevolution:machines/energy_pylon' })
  event.shaped('2x draconicevolution:energy_pylon', ['ABA', 'CDC', 'AEA'], {
    A: '#forge:ingots/draconium', B: 'minecraft:ender_eye', C: '#forge:gems/emerald',
    D: 'draconicevolution:draconium_core', E: 'createaddition:large_connector'
  }).id('modpack:act5/energy_pylon')
  event.remove({ id: 'draconicevolution:machines/crafting_core' })
  event.shaped('draconicevolution:crafting_core', ['ABA', 'BCB', 'ABA'], {
    A: '#forge:storage_blocks/lapis', B: 'create:precision_mechanism', C: 'draconicevolution:draconium_core'
  }).id('modpack:act5/crafting_core')
  // Each injector holds a Crafts & Additions capacitor: it drinks FE from
  // connectors, an accumulator or the energy core's pylon.
  event.remove({ id: 'draconicevolution:machines/basic_crafting_injector' })
  event.shaped('draconicevolution:basic_crafting_injector', ['ABA', 'CDC', 'CCC'], {
    A: '#forge:gems/diamond', B: 'draconicevolution:draconium_core', C: 'create:brass_casing', D: 'createaddition:capacitor'
  }).id('modpack:act5/basic_crafting_injector')

  // The island power bank: an accumulator reforged on the altar (1 M FE).
  // It needs no wyvern core (that stays Act VI).
  event.remove({ id: 'draconicevolution:machines/energy_core' })
  event.custom({
    type: ACT5_FUSION,
    result: { item: 'draconicevolution:energy_core' },
    catalyst: { item: 'createaddition:modular_accumulator' },
    ingredients: [
      { item: 'draconicevolution:wyvern_energy_core' }, { tag: 'forge:ingots/draconium' },
      { tag: 'forge:ingots/draconium' }, { item: 'tconstruct:manyullyn_ingot' },
      { item: 'draconicevolution:wyvern_energy_core' }, { tag: 'forge:ingots/draconium' },
      { tag: 'forge:ingots/draconium' }, { item: 'tconstruct:manyullyn_ingot' }
    ],
    tier: 'DRACONIUM',
    total_energy: 1000000
  }).id('modpack:act5/fusion/energy_core')

  // The Twelve-Eyed Gate: one fusion craft forges the whole ring (8 M FE, a
  // quarter hour of one alternator, or seconds from a charged energy core).
  // Tinkers, Botania and Create each pay a part.
  event.custom({
    type: ACT5_FUSION,
    result: { item: 'minecraft:end_portal_frame', count: 12 },
    catalyst: { type: 'draconicevolution:ingredient_stack', count: 12, items: [{ item: 'minecraft:obsidian' }] },
    ingredients: [
      { item: 'tconstruct:hepatizon_ingot' }, { item: 'tconstruct:hepatizon_ingot' },
      { tag: 'forge:storage_blocks/draconium' }, { item: 'botania:terrasteel_ingot' },
      { item: 'tconstruct:hepatizon_ingot' }, { item: 'tconstruct:hepatizon_ingot' },
      { tag: 'forge:storage_blocks/draconium' }, { item: 'create:precision_mechanism' }
    ],
    tier: 'DRACONIUM',
    total_energy: 8000000
  }).id('modpack:act5/fusion/end_portal_frames')
})

// ------------------------------------------------------- Draconic Comets
// The act's event (D-150). On some nights a comet core falls on a woken
// island (stage "blaze"): a big magma cube wrapped in draconic fire that
// drifts down above a member standing on solid ground. Killing it pays a
// handful of draconium dust; its splitting children are ordinary magma for
// the queen's slime. No block is placed or broken, nothing explodes, so the
// island guard has nothing to stop. At most one comet per island every two
// days; `/act5 comet <player>` calls one at once.
const COMET_TAG = 'act5_comet'
const COMET_STAGE = 'act5_comet_slain'
const COMET_CHECK_TICKS = 1200
const COMET_COOLDOWN = 48000
const COMET_CHANCE = 1 / 6
const COMET_HEALTH = 120

function islandKey(server, player) {
  const island = Skyblock.get(server.overworld()).getTeamFromPlayer(player.getUUID())
  if (island != null && !island.isSpawn()) return `island:${island.getId()}`
  return `player:${player.getUUID()}`
}

function cometLog(server) {
  const data = server.persistentData
  if (!data.contains('act5Comets')) data.put('act5Comets', {})
  return data.getCompound('act5Comets')
}

function islandMembers(server, key) {
  const members = []
  server.players.forEach(p => { if (islandKey(server, p) == key) members.push(p) })
  return members
}

// A comet core above (x, z) of the overworld. The entity is set up through
// commands on a one-shot tag: KubeJS does not expose every entity method.
function spawnComet(server, x, y, z) {
  const level = server.overworld()
  const comet = level.createEntity('minecraft:magma_cube')
  comet.mergeNbt({
    Size: 5,
    Tags: [COMET_TAG, 'act5_comet_new'],
    CustomName: '{"translate":"modpack.act5.comet.name","color":"light_purple"}',
    CustomNameVisible: true,
    PersistenceRequired: true
  })
  comet.setPosition(x, y, z)
  comet.spawn()
  const sel = '@e[type=minecraft:magma_cube,tag=act5_comet_new,limit=1]'
  // A modifier, not the base value: a slime resets its base health from its
  // size whenever its NBT reloads. The health merge comes after it for that
  // reason.
  server.runCommandSilent(`attribute ${sel} minecraft:generic.max_health modifier add 5a1c0e75-0000-4c3a-9d1e-ac7500000001 act5_comet ${COMET_HEALTH - 36} add`)
  server.runCommandSilent(`data merge entity ${sel} {Health:${COMET_HEALTH}f}`)
  server.runCommandSilent(`effect give ${sel} minecraft:slow_falling 40 0 true`)
  server.runCommandSilent(`effect give ${sel} minecraft:glowing 120 0 true`)
  server.runCommandSilent(`tag ${sel} remove act5_comet_new`)
  server.runCommandSilent(`execute in minecraft:overworld run particle minecraft:dragon_breath ${x} ${y} ${z} 1 1 1 0.02 120 force`)
  server.runCommandSilent(`execute in minecraft:overworld run playsound minecraft:entity.ender_dragon.growl hostile @a ${x} ${y} ${z} 3 1.4`)
  return comet
}

// Overworld day time: it only moves forward (sleeping skips ahead), unless an
// operator sets it back, which cometReady treats as ready.
function cometClock(server) {
  return Number(server.overworld().getDayTime())
}

// Drops a comet over a player: above solid ground under their feet, close
// enough to the island that it does not fall into the void.
function cometFor(server, player) {
  const x = Math.floor(player.x) + 0.5, z = Math.floor(player.z) + 0.5
  const comet = spawnComet(server, x, Math.floor(player.y) + 24, z)
  const key = islandKey(server, player)
  cometLog(server).putLong(key, cometClock(server))
  islandMembers(server, key).forEach(p => {
    p.tell(Text.translate('modpack.act5.comet.incoming').lightPurple())
    server.runCommandSilent(`title ${p.username} title {"translate":"modpack.act5.comet.title","color":"light_purple"}`)
    server.runCommandSilent(`title ${p.username} subtitle {"translate":"modpack.act5.comet.subtitle","color":"gray"}`)
  })
  console.info(`act5: draconic comet for ${player.username} (${key})`)
  return comet
}

// Comet Night (P11-L21, D-208): Act V's slot in the moon calendar is phase 7,
// the waxing gibbous moon before the full (day % 8 == 7). That night the cooldown halves and the
// roll is 1 in 2, so nearly every woken island sees a comet.
const COMET_NIGHT_PHASE = 7
const COMET_NIGHT_CHANCE = 1 / 2
function cometNightOn(day) { return day % 8 == COMET_NIGHT_PHASE }
function cometNight(server) { return cometNightOn(Math.floor(cometClock(server) / 24000)) }

function cometReady(server, key) {
  const log = cometLog(server)
  if (!log.contains(key)) return true
  const elapsed = cometClock(server) - Number(log.getLong(key))
  const cooldown = cometNight(server) ? COMET_COOLDOWN / 2 : COMET_COOLDOWN
  return elapsed < 0 || elapsed >= cooldown
}

// One check per minute of night: each island at most once. The first check of
// a Comet Night tells every woken player.
function cometCheck(server) {
  const dayTime = cometClock(server) % 24000
  if (dayTime < 13000 || dayTime > 23000) return
  const night = cometNight(server)
  const day = Math.floor(cometClock(server) / 24000)
  let announce = false
  if (night && cometLog(server).getLong('#comet_night') != day) {
    cometLog(server).putLong('#comet_night', day)
    announce = true
  }
  const seen = {}
  server.players.forEach(p => {
    if (!p.stages.has('blaze') || p.isSpectator()) return
    if (announce) p.tell(Text.translate('modpack.act5.comet.night').lightPurple())
    if (!p.onGround() || String(p.level.dimension) != 'minecraft:overworld') return
    const key = islandKey(server, p)
    if (seen[key]) return
    seen[key] = true
    if (cometReady(server, key) && Math.random() < (night ? COMET_NIGHT_CHANCE : COMET_CHANCE)) cometFor(server, p)
  })
}

let cometTicks = 0
ServerEvents.tick(event => {
  if (++cometTicks < COMET_CHECK_TICKS) return
  cometTicks = 0
  try {
    cometCheck(event.server)
  } catch (err) {
    console.error(`act5_draconic: comet check failed: ${err}`)
  }
})

// The core's splitting children are ordinary magma (P11-L21): a slime copies
// its name and its persistence to the cubes it splits into, which happens
// after this event, so both are cleared here, whoever killed it. Without this
// the children carried the "Comet Core" name and never despawned.
function cometPlainChildren(comet) {
  try {
    comet.setCustomName(null)
    comet.mergeNbt({ PersistenceRequired: false })
  } catch (err) {
    console.warn(`act5_draconic: comet children stay named: ${err}`)
  }
}

EntityEvents.death('minecraft:magma_cube', event => {
  const comet = event.entity
  if (String(comet.getNbt().get('Tags')).indexOf(COMET_TAG) < 0) return
  cometPlainChildren(comet)
  const player = event.source.player
  if (!player) return
  const server = event.server
  comet.block.popItem(Item.of('draconicevolution:draconium_dust', 8 + Math.floor(Math.random() * 5)))
  comet.block.popItem(Item.of('minecraft:magma_cream', 4))
  islandMembers(server, islandKey(server, player)).forEach(p => {
    p.tell(Text.translate('modpack.act5.comet.slain', player.username).lightPurple())
    if (p.stages.has(COMET_STAGE)) return
    p.stages.add(COMET_STAGE)
    // Let FTB Quests see the new stage now (as act2_island_life.js does).
    try {
      Java.loadClass('dev.ftb.mods.ftbquests.quest.task.StageTask').checkStages(p)
    } catch (err) {
      console.warn(`act5_draconic: stage task check skipped: ${err}`)
    }
  })
})

// ------------------------------------------------------------ Self-test
// `/act5 draconic_selftest` (tools/tests/act5.txt): the loaded recipes,
// fluid and material match the design above.
ServerEvents.commandRegistry(event => {
  const Commands = event.commands
  const Arguments = event.arguments
  event.register(Commands.literal('act5')
    .then(Commands.literal('draconic_selftest').requires(source => source.hasPermission(2)).executes(ctx => {
      const server = ctx.source.getServer()
      const results = []
      const check = (name, test) => {
        let ok = false
        try { ok = test() } catch (err) { name = `${name} (threw ${err})` }
        results.push(`TEST ${ok ? 'PASS' : 'FAIL'} act5 ${name}`)
      }
      const recipes = server.getRecipeManager()
      const byId = id => recipes.byKey(new ResourceLocation(id))
      const has = id => byId(id).isPresent()
      const outputs = []
      let scanError = ''
      // Walk recipe ids, not getRecipes(): Rhino sometimes resolves getRecipes()
      // to the collection of recipe types (pitfalls.md, P9-L9), and the scan
      // came back empty on some runs. The stack id, not getItem(): wrapping
      // every Item class makes Rhino reflect client-only signatures.
      recipes.getRecipeIds().forEach(rid => {
        try { outputs.push(String(recipes.byKey(rid).get().getResultItem(server.registryAccess()).getId())) } catch (err) { if (!scanError) scanError = String(err) }
      })
      const removed = act5DraconicRemovedPatterns()
      check('no recipe makes a removed draconic item', () => outputs.every(out =>
        !removed.some(p => typeof p == 'string' ? out == p : p.test(out))))
      // The draconium core proves the output list is real, not empty.
      check(`the output scan sees the draconium core (${outputs.length} outputs${scanError ? ", first error " + scanError : ""})`, () => outputs.indexOf('draconicevolution:draconium_core') >= 0)
      check('draconic gear really is gone', () => outputs.indexOf('draconicevolution:wyvern_pickaxe') < 0 && outputs.indexOf('draconicevolution:dislocator') < 0)
      check('act 6 draconic recipes are in place (L16)', () => has('draconicevolution:machines/reactor_core') && has('modpack:draconic/awakened_core'))
      check('no furnace makes draconium ingots', () => !has('draconicevolution:components/draconium_ingot_from_dust') && !has('draconicevolution:components/draconium_ingot_from_ore'))
      check('draconium melts at blood heat', () => has('modpack:act5/draconium/melting/dust') && has('modpack:act5/draconium/casting/ingot_gold_cast'))
      check('molten draconium is registered', () => Fluid.of('modpack:molten_draconium').getId() == 'modpack:molten_draconium')
      check('tinkers knows the draconium material', () => {
        const MaterialRegistry = Java.loadClass('slimeknights.tconstruct.library.materials.MaterialRegistry')
        const MaterialId = Java.loadClass('slimeknights.tconstruct.library.materials.definition.MaterialId')
        return String(MaterialRegistry.getMaterial(new MaterialId('modpack', 'draconium')).getIdentifier()) == 'modpack:draconium'
      })
      check('draconium casts into tinkers parts', () => has('modpack:act5/draconium/material/casting') && has('modpack:act5/draconium/material/ingot'))
      check('manyullyn pours without debris', () => has('modpack:act5/draconium/manyullyn_alloy'))
      check('end portal frames are one fusion craft', () => !has('modpack:act5/end_portal_frame') &&
        String(byId('modpack:act5/fusion/end_portal_frames').get().getType()) == 'draconicevolution:fusion_crafting')
      check('the energy core is a fusion craft', () => !has('draconicevolution:machines/energy_core') && has('modpack:act5/fusion/energy_core'))
      check('injectors hold a capacitor', () => {
        let found = false
        byId('modpack:act5/basic_crafting_injector').get().getIngredients().forEach(ing => { if (ing.test(Item.of('createaddition:capacitor'))) found = true })
        return found
      })
      // The altar really drinks Forge Energy (Brandon's Core wraps its OP storage).
      check('a fusion injector accepts forge energy', () => {
        const BlockPos = Java.loadClass('net.minecraft.core.BlockPos')
        const Direction = Java.loadClass('net.minecraft.core.Direction')
        const ForgeCapabilities = Java.loadClass('net.minecraftforge.common.capabilities.ForgeCapabilities')
        const level = server.overworld()
        const pos = new BlockPos(50, 200, 50)
        level.setBlockAndUpdate(pos, Block.getBlock('draconicevolution:basic_crafting_injector').defaultBlockState())
        let ok = false
        try {
          const tile = level.getBlockEntity(pos)
          const sides = Direction.values()
          for (let i = 0; tile != null && i < sides.length; i++) {
            if (tile.getCapability(ForgeCapabilities.ENERGY, sides[i]).isPresent()) ok = true
          }
        } finally {
          level.setBlockAndUpdate(pos, Block.getBlock('minecraft:air').defaultBlockState())
        }
        return ok
      })
      // A comet core over the test area (forceloaded by tools/tests/act5.txt).
      check('a draconic comet falls with its full health', () => {
        const comet = spawnComet(server, 48.5, 230, 48.5)
        const sel = '@e[type=minecraft:magma_cube,tag=act5_comet,x=48,y=225,z=48,distance=..10,limit=1]'
        // execute store reads the live entity: size index 5 and 120 health.
        server.runCommandSilent('scoreboard objectives add act5_l15 dummy')
        server.runCommandSilent(`execute store result score #size act5_l15 run data get entity ${sel} Size`)
        server.runCommandSilent(`execute store result score #health act5_l15 run data get entity ${sel} Health`)
        server.runCommandSilent(`execute store result score #max act5_l15 run attribute ${sel} minecraft:generic.max_health get`)
        const is = (name, value) => server.runCommandSilent(`execute if score ${name} act5_l15 matches ${value}`) > 0
        const ok = is('#size', 5) && is('#health', COMET_HEALTH) && is('#max', COMET_HEALTH)
        // Discarded, not killed: no death, so no split and no comet loot.
        comet.discard()
        server.runCommandSilent('scoreboard objectives remove act5_l15')
        return ok
      })
      check('comets wait two days per island', () => {
        const key = 'island:act5-selftest'
        cometLog(server).putLong(key, cometClock(server))
        const waits = !cometReady(server, key)
        cometLog(server).putLong(key, cometClock(server) - COMET_COOLDOWN)
        const ready = cometReady(server, key)
        cometLog(server).remove(key)
        return waits && ready && cometReady(server, key)
      })
      check('comet night is moon phase 7', () => cometNightOn(7) && cometNightOn(15) && !cometNightOn(0) && !cometNightOn(2) && !cometNightOn(4))
      results.forEach(line => server.runCommandSilent(`say ${line}`))
      return 1
    }))
    // A comet core over the test area, for tools/tests/act5.txt (its children).
    .then(Commands.literal('comet_test').requires(source => source.hasPermission(2)).executes(ctx => {
      spawnComet(ctx.source.getServer(), 48.5, 230, 48.5)
      return 1
    }))
    // A comet now, ignoring night and cooldown: for testing and for events.
    .then(Commands.literal('comet').requires(source => source.hasPermission(2))
      .then(Commands.argument('player', Arguments.PLAYER.create(event)).executes(ctx => {
        const player = Arguments.PLAYER.getResult(ctx, 'player')
        cometFor(ctx.source.getServer(), player)
        return 1
      }))))
})
})()
