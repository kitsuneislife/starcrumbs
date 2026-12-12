// Act 5 "Blaze" (P6): the forge finally burns hot enough. Design and numbers:
// docs/knowledge/act5-blaze.md. Blazing blood itself comes from the blazing
// heart (Act 4 script, stage "blaze"); this script builds on it.

// ------------------------------------------------------------ The End stage
// The Act V gate quest grants the "end" stage to whoever claims it. The stage
// belongs to the island: once one member has it, every member gets it, now or
// at their next login (kubejs/startup_scripts/act5_end_seal.js reads it).
const ACT5_END_STAGE = 'end'
const ACT5_SYNC_TICKS = 100
const Act5Skyblock = Java.loadClass('de.melanx.skyblockbuilder.data.SkyblockSavedData')
let act5Ticks = 0

function act5SyncEndStage(server, player) {
  const island = Act5Skyblock.get(server.overworld()).getTeamFromPlayer(player.getUUID())
  if (island == null || island.isSpawn()) return
  const data = server.persistentData
  if (!data.contains('act5EndIslands')) data.put('act5EndIslands', {})
  const opened = data.getCompound('act5EndIslands')
  const id = island.getId().toString()
  if (player.stages.has(ACT5_END_STAGE)) {
    if (!opened.contains(id)) opened.putBoolean(id, true)
  } else if (opened.contains(id)) {
    player.stages.add(ACT5_END_STAGE)
    player.tell(Text.translate('modpack.end.opened').gold())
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
  // the twelve frames itself. Hepatizon needs blazing-blood heat (1400 C),
  // which ties the End to this act; the eyes stay sealed until the Act V gate.
  event.shaped('minecraft:end_portal_frame', [' P ', 'OHO', 'OOO'], {
    P: 'minecraft:ender_pearl',
    O: 'minecraft:obsidian',
    H: 'tconstruct:hepatizon_ingot'
  }).id('modpack:act5/end_portal_frame')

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
  }).id('modpack:act5/blood_calls_blood')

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
  }).id('modpack:act5/ichor_from_blood')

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
  }).id('modpack:act5/knightslime_from_sky')

  // Gate pearls for the two Act V gateways (kubejs/data/modpack/gateways).
  event.custom({
    type: 'gateways:gate_recipe',
    pattern: ['MCM', 'CBC', 'MCM'],
    key: {
      M: { item: 'minecraft:magma_block' },
      C: { item: 'minecraft:magma_cream' },
      B: { item: 'tconstruct:blazing_blood_bucket' }
    },
    result: { item: 'gateways:gate_pearl' },
    gateway: 'modpack:magma_tide'
  }).id('modpack:act5/gate_magma_tide')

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
    gateway: 'modpack:ancient_forge'
  }).id('modpack:act5/gate_ancient_forge')
})
