// Seasons & Kitchen glue (P9-L5): Farmer's Delight, Aquaculture 2 and
// Slice & Dice fitted to the acts. Design: docs/knowledge/hub-seasons-kitchen.md.

// D-046: the Tinkers dagger is the kitchen knife. Farmer's Delight cutting
// recipes accept #forge:tools/knives, its loot modifiers (straw, ham,
// leather scraps) check #farmersdelight:tools/knives, and the Slice & Dice
// slicer accepts the latter. The Aquaculture wooden and stone fillet knives
// stay as the cheap first knife (they are already in #forge:tools/knives).
ServerEvents.tags('item', event => {
  event.add('forge:tools/knives', 'tconstruct:dagger')
  event.add('farmersdelight:tools/knives', 'tconstruct:dagger')
  event.add('farmersdelight:tools/knives', ['aquaculture:wooden_fillet_knife', 'aquaculture:stone_fillet_knife'])
  // Removed knives must not keep counting as knives anywhere.
  let gone = ['farmersdelight:flint_knife', 'farmersdelight:iron_knife', 'farmersdelight:golden_knife',
    'farmersdelight:diamond_knife', 'farmersdelight:netherite_knife',
    'aquaculture:iron_fillet_knife', 'aquaculture:gold_fillet_knife', 'aquaculture:diamond_fillet_knife',
    'aquaculture:neptunium_fillet_knife']
  event.remove('forge:tools/knives', gone)
  event.remove('farmersdelight:tools/knives', gone)
  // P11-L17 (D-167): the Tinkers kama is a sickle. It gathers straw from a
  // whole patch of grass at once (FD straw loot modifiers match
  // #farmersdelight:straw_harvesters, which holds this tag), but it is
  // not a cutting-board knife, so it stays out of #forge:tools/knives.
  event.add('farmersdelight:tools/knives', 'tconstruct:kama')
})

// P11-L17 (D-166): fish bones are bones to the part builder, so the pond pays
// into light Tinkers handles before the first night. Only the Tinkers tag:
// #forge:bones also feeds Iron's frozen bone and FD bone broth.
ServerEvents.tags('item', event => {
  event.add('tconstruct:bones', 'aquaculture:fish_bones')
})

ServerEvents.recipes(event => {
  // D-046: metal knives would compete with Tinkers tools; the flint knife
  // with the Aquaculture fillet knives that already cover the first knife.
  ;['flint_knife', 'iron_knife', 'golden_knife', 'diamond_knife', 'netherite_knife_smithing',
    'iron_nugget_from_smelting_knife', 'iron_nugget_from_blasting_knife',
    'gold_nugget_from_smelting_knife', 'gold_nugget_from_blasting_knife']
    .forEach(id => event.remove({ id: `farmersdelight:${id}` }))
  // Aquaculture: metal fillet knives (Tinkers), neptunium (beats Tinkers;
  // also switched off in config/aquaculture-common.toml), and junk that
  // would turn fishing into a metal or slime sieve (D-048): the tin can
  // into iron, the goldfish into gold, the jellyfish into slime.
  ;['iron_fillet_knife', 'gold_fillet_knife', 'diamond_fillet_knife', 'neptunium_fillet_knife',
    'tin_can_to_iron_nugget', 'tin_can_to_iron_nugget_from_blasting', 'gold_nugget_from_gold_fish',
    'jellyfish_to_slimeball']
    .forEach(id => event.remove({ id: `aquaculture:${id}` }))
  event.remove({ output: /^aquaculture:neptunium_/ })
  event.remove({ id: 'aquaculture:neptunes_bounty' })
  // P11-L17 (D-165): sugar beet. Act 1 sugar came only from witches and
  // lockboxes (sugar cane is an Act 3 gift), yet the Harvest Supper needs
  // four. Autumn beetroot cut on the board with a knife or the Tinkers dagger
  // gives sugar; the Act 2 slicer runs the same recipe.
  event.custom({
    type: 'farmersdelight:cutting',
    ingredients: [{ item: 'minecraft:beetroot' }],
    tool: { tag: 'forge:tools/knives' },
    result: [{ item: 'minecraft:sugar' }]
  }).id('starcrumbs:seasons/sugar_from_beetroot')
  // Slice & Dice ships its own copy of create:crafting/appliances/slime_ball
  // (dough + lime dye, slime is act 3); act2_smeltery.js already removes
  // that id, which covers both.
})
