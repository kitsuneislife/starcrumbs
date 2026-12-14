// Creature bosses, gear and fixes (P9 L7). Design: docs/knowledge/hub-bestiary.md.

// ------------------------------------------------------------ Act 3 gates
// Mowzie's bosses do not generate in a void world (config/mowziesmobs-
// common.toml lists no biomes); they come through gateways instead
// (kubejs/data/starcrumbs/gateways), summoned with Act 3 materials (D-067).
ServerEvents.recipes(event => {
  // The Wrought Chamber: the Ferrous Wroughtnaut, an iron knight hurt only
  // from behind, after its axe swing. Brass and iron call it.
  event.custom({
    type: 'gateways:gate_recipe',
    pattern: ['IBI', 'BSB', 'IBI'],
    key: {
      I: { tag: 'forge:storage_blocks/iron' },
      B: { tag: 'forge:ingots/brass' },
      S: { item: 'tconstruct:slimesteel_ingot' }
    },
    result: { item: 'gateways:gate_pearl' },
    gateway: 'starcrumbs:wrought_chamber'
  }).id('starcrumbs:act3/gate_wrought_chamber')

  // The Frozen Throne: strays, then the Frostmaw. Winter calls it: blue ice,
  // snow and the totem an iceologer leaves behind.
  event.custom({
    type: 'gateways:gate_recipe',
    pattern: ['ISI', 'STS', 'ISI'],
    key: {
      I: { item: 'minecraft:blue_ice' },
      S: { item: 'minecraft:snow_block' },
      T: { item: 'friendsandfoes:totem_of_freezing' }
    },
    result: { item: 'gateways:gate_pearl' },
    gateway: 'starcrumbs:frozen_throne'
  }).id('starcrumbs:act3/gate_frozen_throne')

  // ---------------------------------------------------------- Creature gear
  // Mutant skeleton armor is boss-grade gear from an act 4 mob; like the
  // Cataclysm gear (D-027) it must not replace Tinkers armor. The parts stay
  // as trophies and Chemical X ingredients.
  ;['arms', 'boots', 'chestplate', 'leggings', 'rib_cage'].forEach(part =>
    event.remove({ id: `mutantmonsters:mutant_skeleton_${part}` }))
})

// ------------------------------------------------------------ Endersoul hand
// Mutant Monsters 8.0.8 duplicates any block moved by the endersoul hand while
// Create's super glue is in the off hand (Fuzss/mutantmonsters#125, reported
// on exactly our Create 6.0.8). The hand never enters the world: a dropped
// hand becomes four ender pearls (the mutant enderman also melts into ender).
let CREATURES_ENDERSOUL_HAND = 'mutantmonsters:endersoul_hand'

function creaturesReplaceEndersoulHand(itemEntity) {
  let stack = itemEntity.item
  if (!stack || stack.id != CREATURES_ENDERSOUL_HAND) return false
  itemEntity.item = Item.of('minecraft:ender_pearl', 4 * stack.count)
  return true
}

EntityEvents.spawned('minecraft:item', event => {
  creaturesReplaceEndersoulHand(event.entity)
})
