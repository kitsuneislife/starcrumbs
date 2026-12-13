// Act 2 automation (P10-L12, docs/knowledge/act2-smeltery.md#expansion-p10-l12).
// Create feeds Tinkers and Tinkers feeds Create:
//   1. Reinforcements are poured by a Create spout, never cast by hand
//      (molten metal from the smeltery onto a pattern or an obsidian pane).
//      They are the armor-protection path of Tinkers growth (D-116).
//   2. The Magnetic modifier is an electromagnet: a copper spool and an iron
//      rod from the Crafts & Additions rolling mill replace the compass (D-117).
//   3. Create's drill and saw bits are Tinkers parts: an iron pick head and an
//      iron small blade cast in the smeltery (D-118).
//   4. A spout pours 10 mb of molten iron onto andesite for andesite alloy,
//      the same ratio as the casting basin and the mixer (D-119).

// ------------------------------------------------------------------ recipes
ServerEvents.recipes(event => {
  // 1. Reinforcements: spout only. Same metal per piece as the old casting,
  // so their melting recipes (90 mb back) stay balanced.
  let pattern = { item: 'tconstruct:pattern' }
  let pane = { item: 'tconstruct:obsidian_pane' }
  let reinforcements = [
    ['iron', pattern, { fluidTag: 'forge:molten_iron', amount: 90 }],
    ['gold', pattern, { fluidTag: 'forge:molten_gold', amount: 90 }],
    ['obsidian', pattern, { fluidTag: 'tconstruct:molten_obsidian', amount: 1000 }],
    ['emerald', pane, { fluidTag: 'tconstruct:molten_emerald', amount: 25 }],
    ['seared', pattern, { fluidTag: 'tconstruct:seared_stone', amount: 250 }]
  ]
  reinforcements.forEach(r => {
    let metal = r[0]
    event.remove({ id: `tconstruct:tools/modifiers/${metal}_reinforcement` })
    event.custom({
      type: 'create:filling',
      ingredients: [r[1], r[2]],
      results: [{ item: `tconstruct:${metal}_reinforcement` }]
    }).id(`modpack:act2/filling/${metal}_reinforcement`)
  })
  // The seared reinforcement also took scorched stone (act 4 and later).
  event.custom({
    type: 'create:filling',
    ingredients: [pattern, { fluidTag: 'tconstruct:scorched_stone', amount: 250 }],
    results: [{ item: 'tconstruct:seared_reinforcement' }]
  }).id('modpack:act2/filling/seared_reinforcement_from_scorched')

  // 2. Magnetic: an electromagnet instead of a compass, one per level.
  let magnet = [{ item: 'createaddition:copper_spool' }, { tag: 'forge:rods/iron' }]
  event.remove({ id: 'tconstruct:tools/modifiers/upgrade/magnetic' })
  event.custom({
    type: 'tconstruct:modifier',
    inputs: magnet,
    tools: [{ tag: 'tconstruct:modifiable/melee/weapon' }, { tag: 'tconstruct:modifiable/harvest' }],
    slots: { upgrades: 1 },
    level: { max: 5 },
    allow_crystal: true,
    result: 'tconstruct:magnetic'
  }).id('modpack:act2/magnetic_electromagnet')
  event.remove({ id: 'tconstruct:tools/modifiers/upgrade/magnetic_armor' })
  event.custom({
    type: 'tconstruct:modifier',
    inputs: magnet,
    tools: { tag: 'tconstruct:modifiable/armor/worn' },
    slots: { upgrades: 1 },
    level: 1,
    allow_crystal: true,
    result: 'tconstruct:magnetic'
  }).id('modpack:act2/magnetic_electromagnet_armor')

  // 3. Drill and saw bits are cast in the smeltery.
  let ironPart = part => Item.of(part, '{Material:"tconstruct:iron"}').weakNBT()
  event.remove({ id: 'create:crafting/kinetics/mechanical_drill' })
  event.shaped('create:mechanical_drill', [' A ', 'AIA', ' C '], {
    A: 'create:andesite_alloy',
    I: ironPart('tconstruct:pick_head'),
    C: 'create:andesite_casing'
  }).id('modpack:act2/mechanical_drill')
  event.remove({ id: 'create:crafting/kinetics/mechanical_saw' })
  event.shaped('create:mechanical_saw', [' A ', 'AIA', ' C '], {
    A: '#forge:plates/iron',
    I: ironPart('tconstruct:small_blade'),
    C: 'create:andesite_casing'
  }).id('modpack:act2/mechanical_saw')

  // 4. Andesite alloy on a belt: a spout over andesite, fed from the smeltery.
  event.custom({
    type: 'create:filling',
    ingredients: [{ item: 'minecraft:andesite' }, { fluidTag: 'forge:molten_iron', amount: 10 }],
    results: [{ item: 'create:andesite_alloy' }]
  }).id('modpack:act2/filling/andesite_alloy')
})
