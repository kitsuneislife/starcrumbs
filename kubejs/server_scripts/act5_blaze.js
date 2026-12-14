// Act 5 "Blaze" (P6): the forge finally burns hot enough. Design and numbers:
// docs/knowledge/act5-blaze.md. Blazing blood itself comes from the blazing
// heart (Act 4 script, stage "blaze"); this script builds on it.

// ------------------------------------------------------------ The End stage
// The Act V gate quest grants the "end" stage to whoever claims it. The stage
// belongs to the island: once one member has it, every member gets it, now or
// at their next login (kubejs/startup_scripts/act5_end_seal.js reads it).
let ACT5_END_STAGE = 'end'
let ACT5_SYNC_TICKS = 100
let Act5Skyblock = Java.loadClass('de.melanx.skyblockbuilder.data.SkyblockSavedData')
let act5Ticks = 0

function act5SyncEndStage(server, player) {
  let island = Act5Skyblock.get(server.overworld()).getTeamFromPlayer(player.getUuid())
  if (island == null || island.isSpawn()) return
  let data = server.persistentData
  if (!data.contains('act5EndIslands')) data.put('act5EndIslands', {})
  let opened = data.getCompound('act5EndIslands')
  let id = island.getId().toString()
  if (player.stages.has(ACT5_END_STAGE)) {
    if (!opened.contains(id)) opened.putBoolean(id, true)
  } else if (opened.contains(id)) {
    player.stages.add(ACT5_END_STAGE)
    global.littleStar.say(player, 'starcrumbs.end.opened')
  }
}

function act5SyncAll(server) {
  server.getPlayerList().getPlayers().forEach(player => {
    try {
      act5SyncEndStage(server, player)
    } catch (err) {
      console.error(`act5_blaze: end stage sync failed for ${player.getName().getString()}: ${err}`)
    }
  })
}

PlayerEvents.loggedIn(event => act5SyncAll(event.server))

ServerEvents.tick(event => {
  if (++act5Ticks < ACT5_SYNC_TICKS) return
  act5Ticks = 0
  act5SyncAll(event.server)
})

// ------------------------------------------------------------------ Recipes
ServerEvents.recipes(event => {
  // The Twelve-Eyed Gate: a void world has no stronghold, so the team forges
  // the twelve frames itself, in one fusion craft since P10 (act5_draconic.js,
  // D-149); the eyes stay sealed until the Act V gate.

  // Blood Calls Blood: superheated mixing turns lava into blazing blood, but
  // only with blood already in the basin. The first blood is still a heart;
  // after that the team automates what Act IV did by hand.
  event.custom({
    type: 'create:mixing',
    heatRequirement: 'superheated',
    ingredients: [
      { item: 'minecraft:blaze_rod' },
      { fluidTag: 'tconstruct:blazing_blood', amount: 50 },
      { fluid: 'minecraft:lava', amount: 100 }
    ],
    results: [{ fluid: 'tconstruct:blazing_blood', amount: 250 }]
  }).id('starcrumbs:act5/blood_calls_blood')

  // Ichor without Nether islands: earth slime steeped in blazing blood.
  // Opens cinderslime (gold + ichor + scorched stone).
  event.custom({
    type: 'create:mixing',
    heatRequirement: 'heated',
    ingredients: [
      { tag: 'forge:slimeball/earth' },
      { fluidTag: 'tconstruct:blazing_blood', amount: 50 }
    ],
    results: [{ fluid: 'tconstruct:ichor', amount: 250 }]
  }).id('starcrumbs:act5/ichor_from_blood')

  // P11-L23 (D-228): bloodshroom without Nether islands, so blazewood (a
  // Tinkers wood cast from bloodshroom planks and blazing blood) can be made.
  // Ichor steeps earth slime seeds and saplings into their blood variants,
  // as sky slime seeds come from mana in Act III (D-016).
  event.custom({
    type: 'create:filling',
    ingredients: [{ item: 'tconstruct:earth_slime_grass_seeds' }, { fluidTag: 'tconstruct:ichor', amount: 250 }],
    results: [{ item: 'tconstruct:blood_slime_grass_seeds' }]
  }).id('starcrumbs:act5/blood_seeds_from_ichor')
  event.custom({
    type: 'create:filling',
    ingredients: [{ item: 'tconstruct:earth_slime_sapling' }, { fluidTag: 'tconstruct:ichor', amount: 250 }],
    results: [{ item: 'tconstruct:blood_slime_sapling' }]
  }).id('starcrumbs:act5/bloodshroom_from_ichor')

  // Knightslime before the End: sky slime and molten ender stand in for ender
  // slime (an Act VI resource), at a hotter forge than the stock alloy.
  event.custom({
    type: 'tconstruct:alloy',
    inputs: [
      { tag: 'forge:molten_cobalt', amount: 90 },
      { tag: 'tconstruct:sky_slime', amount: 250 },
      { tag: 'forge:ender', amount: 250 },
      { tag: 'tconstruct:molten_obsidian', amount: 250 }
    ],
    result: { fluid: 'tconstruct:molten_knightslime', amount: 180 },
    temperature: 1150
  }).id('starcrumbs:act5/knightslime_from_sky')

  // Gate pearls for the two Act V gateways (kubejs/data/starcrumbs/gateways).
  event.custom({
    type: 'gateways:gate_recipe',
    pattern: ['MCM', 'CBC', 'MCM'],
    key: {
      M: { item: 'minecraft:magma_block' },
      C: { item: 'minecraft:magma_cream' },
      B: { item: 'tconstruct:blazing_blood_bucket' }
    },
    result: { item: 'gateways:gate_pearl' },
    gateway: 'starcrumbs:magma_tide'
  }).id('starcrumbs:act5/gate_magma_tide')

  event.custom({
    type: 'gateways:gate_recipe',
    pattern: ['HMH', 'GBG', 'HMH'],
    key: {
      H: { item: 'tconstruct:hepatizon_ingot' },
      M: { item: 'minecraft:magma_block' },
      G: { tag: 'forge:storage_blocks/gold' },
      B: { item: 'tconstruct:blazing_blood_bucket' }
    },
    result: { item: 'gateways:gate_pearl' },
    gateway: 'starcrumbs:ancient_forge'
  }).id('starcrumbs:act5/gate_ancient_forge')

  // P11-L21 (D-204): Botania's terrasteel and elementium gear leaves the pack;
  // Tinkers carries their effects as modifiers (list and reasons in
  // startup_scripts/act5_botania_gear.js). The terra pick's tipping recipe is
  // special, so it goes by id as well.
  act5BotaniaGear().forEach(output => event.remove({ output: output }))
  event.remove({ id: 'botania:dynamic/terra_pick_tipping' })
})

// The Botania gear removed by D-204, as strings and regular expressions.
function act5BotaniaGear() {
  return String(global.act5BotaniaGearRemoved || '').split('\n').filter(s => s.length)
    .map(s => s.startsWith('^') ? new RegExp(s) : s)
}

// ------------------------------------------------------------- Self-test
// `/act5 review_selftest` (tools/tests/act5.txt): the P11-L21 review changes
// as loaded (Botania gear gone, the cross-mod Draconic parts).
ServerEvents.commandRegistry(event => {
  let Commands = event.commands
  event.register(Commands.literal('act5')
    .then(Commands.literal('review_selftest').requires(source => source.hasPermission(2)).executes(ctx => {
      let server = ctx.source.getServer()
      let results = []
      let check = (name, test) => {
        let ok = false
        try { ok = test() } catch (err) { name = `${name} (threw ${err})` }
        results.push(`TEST ${ok ? 'PASS' : 'FAIL'} act5 ${name}`)
      }
      let recipes = server.getRecipeManager()
      let byId = id => recipes.byKey(new ResourceLocation(id))
      let has = id => byId(id).isPresent()
      // Walk recipe ids and read the stack id (pitfalls.md: getRecipes() and
      // getItem() are unreliable from Rhino).
      let outputs = []
      recipes.getRecipeIds().forEach(rid => {
        try { outputs.push(String(recipes.byKey(rid).get().getResultItem(server.registryAccess()).getId())) } catch (err) { /* special recipes */ }
      })
      let gear = act5BotaniaGear()
      check(`no recipe makes botania terrasteel or elementium gear (${outputs.length} outputs)`, () => outputs.length > 1000 &&
        outputs.every(out => !gear.some(p => typeof p == 'string' ? out == p : p.test(out))))
      check('terrasteel itself still forms on the terra plate', () => has('botania:terra_plate/terrasteel_ingot'))
      check('the tinkers terrestrial and terra modifiers stay', () => has('tcintegrations:tools/modifiers/compat/terrestrial_boots') &&
        has('tcintegrations:tools/modifiers/compat/terra') && has('tcintegrations:tools/modifiers/compat/great_fairy'))
      let holds = (id, item) => {
        let found = false
        byId(id).get().getIngredients().forEach(ing => { if (ing.test(Item.of(item))) found = true })
        return found
      }
      check('the draconium core has a mana diamond at its heart', () => holds('starcrumbs:act5/draconium_core', 'botania:mana_diamond') &&
        !holds('starcrumbs:act5/draconium_core', 'minecraft:diamond'))
      check('the energy pylon taps a crafts and additions large connector', () => !has('draconicevolution:machines/energy_pylon') &&
        holds('starcrumbs:act5/energy_pylon', 'createaddition:large_connector'))
      results.forEach(line => server.runCommandSilent(`say ${line}`))
      return 1
    })))
})
