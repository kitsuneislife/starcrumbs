// Every new monster melts into something useful (P9 L7, D-066).
// Design and the full table: docs/knowledge/hub-bestiary.md. Amounts follow
// Tinkers' own scale: a zombie gives 10 mB iron per 4 damage, a creeper
// 50 mB glass per 2. Bosses that come only from gateways (the wroughtnaut,
// the frostmaw) do not melt; their gate rewards stand in.

let CREATURES_MELTING = [
  // Act 1: lanterns drift over the islands on dark nights; like bats and
  // glow squid they melt into night vision.
  { id: 'lantern', entity: 'mowziesmobs:lantern', result: { tag: 'forge:potion', amount: 50, nbt: { Potion: 'minecraft:night_vision' } }, damage: 2 },
  // Act 2: a copper golem melts like an iron golem, into its metal.
  { id: 'copper_golem', entity: 'friendsandfoes:copper_golem', result: { tag: 'forge:molten_copper', amount: 10 }, damage: 4 },
  // Act 3: the winter iceologer melts into powder snow, the Freezing Pit's fuel.
  { id: 'iceologer', entity: 'friendsandfoes:iceologer', result: { tag: 'forge:powdered_snow', amount: 50 }, damage: 2 },
  // Act 4: the citadel's wildfire melts into cinder essence, like the blaze (D-025).
  { id: 'wildfire', entity: 'friendsandfoes:wildfire', result: { fluid: 'constructs_casting:cinder_essence', amount: 25 }, damage: 2 },
  // Act 4 mutants: denser versions of their vanilla kin.
  { id: 'mutant_zombie', entity: 'mutantmonsters:mutant_zombie', result: { tag: 'forge:molten_iron', amount: 10 }, damage: 2 },
  { id: 'mutant_skeleton', entity: 'mutantmonsters:mutant_skeleton', result: { tag: 'forge:molten_zinc', amount: 10 }, damage: 2 },
  { id: 'mutant_creeper', entity: ['mutantmonsters:mutant_creeper', 'mutantmonsters:creeper_minion'], result: { fluid: 'tconstruct:molten_glass', amount: 50 }, damage: 2 },
  { id: 'mutant_enderman', entity: 'mutantmonsters:mutant_enderman', result: { tag: 'forge:ender', amount: 25 }, damage: 2 },
  { id: 'mutant_snow_golem', entity: 'mutantmonsters:mutant_snow_golem', result: { tag: 'forge:powdered_snow', amount: 100 }, damage: 2 },
  { id: 'spider_pig', entity: 'mutantmonsters:spider_pig', result: { fluid: 'tconstruct:venom', amount: 25 }, damage: 2 },
  // P14 Wilds monsters (D-348 to D-350). Koboletons of the Wilds deserts and
  // the sun-masked umvuthana carry gold; the beach naga is venom; the jungle
  // foliaath is a slime-sapped plant; howlers and wraiths are bound souls; the
  // Nether foxhound burns quartz-hot.
  { id: 'koboleton', entity: 'cataclysm:koboleton', result: { tag: 'forge:molten_gold', amount: 5 }, damage: 2 },
  { id: 'umvuthana', entity: ['mowziesmobs:umvuthana', 'mowziesmobs:umvuthana_raptor', 'mowziesmobs:umvuthana_crane'], result: { tag: 'forge:molten_gold', amount: 10 }, damage: 4 },
  { id: 'naga', entity: 'mowziesmobs:naga', result: { fluid: 'tconstruct:venom', amount: 25 }, damage: 2 },
  { id: 'foliaath', entity: 'mowziesmobs:foliaath', result: { fluid: 'tconstruct:earth_slime', amount: 25 }, damage: 2 },
  { id: 'elokosa', entity: 'mowziesmobs:elokosa_howler', result: { fluid: 'tconstruct:liquid_soul', amount: 25 }, damage: 2 },
  { id: 'wraith', entity: 'quark:wraith', result: { fluid: 'tconstruct:liquid_soul', amount: 50 }, damage: 2 },
  { id: 'foxhound', entity: 'quark:foxhound', result: { fluid: 'tconstruct:molten_quartz', amount: 25 }, damage: 2 }
]

ServerEvents.recipes(event => {
  CREATURES_MELTING.forEach(m => {
    event.custom({
      type: 'tconstruct:entity_melting',
      entity: Array.isArray(m.entity) ? { types: m.entity } : { type: m.entity },
      result: m.result,
      damage: m.damage
    }).id(`modpack:entity_melting/creatures/${m.id}`)
  })
})

ServerEvents.tags('entity_type', event => {
  // Friends & Foes replaces the vanilla illusioner with its own; it melts
  // into emerald like every other illager. The moobloom is a cow.
  event.add('forge:illagers', 'friendsandfoes:illusioner')
  event.add('tconstruct:meltable/farm_animals', 'friendsandfoes:moobloom')
})
