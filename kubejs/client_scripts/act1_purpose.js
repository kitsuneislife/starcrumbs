// Act 1 purpose layer (P10-L11, D-106): every item a new player meets says
// why it exists. Pattern, shared with the other acts at the P10 merge
// (docs/knowledge/act1-spark.md#expansion-p10-l11):
//   - a locked item gets one gold line "Act N: how to unlock it";
//   - an intermediate or reworked item gets one dark aqua line "Used for: ...";
//   - a mechanic that no recipe shows (in-world crafting, events, loot) gets a
//     JEI information page.
// Text keys live in tools/strings.d/l11.jsonc: starcrumbs.purpose.act1.<key> for
// tooltip lines, starcrumbs.jei.act1.<key> for JEI pages. Several items may
// share one key. One line per item: if another lote's line lands on the same
// item, the merge keeps one.
;(function () {
  // Item -> key of its "Act N: ..." line.
  let LOCKED = {
    'farmersdelight:cooking_pot': 'locked_iron',
    'farmersdelight:stove': 'locked_iron',
    'farmersdelight:skillet': 'locked_iron',
    'minecraft:bucket': 'locked_bucket',
    'aquaculture:iron_fishing_rod': 'locked_iron',
    'aquaculture:iron_hook': 'locked_iron',
    'aquaculture:gold_fishing_rod': 'locked_gold',
    'aquaculture:gold_hook': 'locked_gold',
    'sliceanddice:slicer': 'locked_slicer',
    'sliceanddice:sprinkler': 'locked_slicer',
    'create:white_sail': 'locked_sail',
    'create:rope_pulley': 'locked_rope_pulley',
    'create:hose_pulley': 'locked_hose_pulley',
    'sereneseasons:calendar': 'locked_calendar',
    'sereneseasons:season_sensor': 'locked_season_sensor',
    // P11-L17: sugar cane looks like a plain plant but arrives in Act 3.
    'minecraft:sugar_cane': 'locked_sugar_cane'
  }
  // Item -> key of its "Used for: ..." line.
  let USED_FOR = {
    'minecraft:lava_bucket': 'lava_bucket',
    // P11-L17: the first-hour materials whose use is not obvious.
    'minecraft:gravel': 'gravel',
    'minecraft:flint': 'flint',
    'minecraft:smooth_stone': 'smooth_stone',
    'minecraft:beetroot': 'beetroot',
    'minecraft:pointed_dripstone': 'dripstone',
    'minecraft:dripstone_block': 'dripstone',
    'minecraft:cauldron': 'cauldron',
    'minecraft:stonecutter': 'stonecutter',
    'minecraft:mud': 'mud',
    'minecraft:clay_ball': 'clay_ball',
    'tconstruct:grout': 'grout',
    'tconstruct:seared_brick': 'seared_brick',
    'minecraft:experience_bottle': 'experience_bottle',
    'starcrumbs:fallen_star': 'fallen_star',
    'tconstruct:dagger': 'dagger',
    // P11-L17 (D-167): the kama gathers straw in an area.
    'tconstruct:kama': 'kama',
    'aquaculture:wooden_fillet_knife': 'fillet_knife',
    'aquaculture:stone_fillet_knife': 'fillet_knife',
    'farmersdelight:cutting_board': 'cutting_board',
    'farmersdelight:straw': 'straw',
    'farmersdelight:canvas': 'canvas',
    'farmersdelight:rope': 'rope',
    'farmersdelight:tree_bark': 'tree_bark',
    'farmersdelight:organic_compost': 'organic_compost',
    'farmersdelight:rich_soil': 'rich_soil',
    'aquaculture:fish_bones': 'fish_bones',
    'aquaculture:algae': 'algae',
    'aquaculture:driftwood': 'driftwood',
    'aquaculture:worm': 'worm',
    'aquaculture:worm_farm': 'worm_farm',
    'aquaculture:box': 'fishing_box',
    'aquaculture:lockbox': 'fishing_box',
    'aquaculture:treasure_chest': 'fishing_box',
    'aquaculture:message_in_a_bottle': 'message_in_a_bottle',
    'solcarrot:food_book': 'food_book',
    // P13 L26 (Wilds structures): flax, text in tools/strings.d/l26.jsonc.
    'supplementaries:flax': 'flax',
    'supplementaries:flax_seeds': 'flax_seeds'
  }
  // JEI page key -> items it is shown on.
  let INFO = {
    cobblestone: ['minecraft:cobblestone'],
    mud: ['minecraft:mud'],
    clay: ['minecraft:clay_ball', 'minecraft:clay'],
    lava_farm: ['minecraft:pointed_dripstone', 'minecraft:lava_bucket'],
    straw: ['farmersdelight:straw'],
    seeds: ['minecraft:carrot', 'minecraft:potato', 'minecraft:beetroot_seeds', 'farmersdelight:cabbage_seeds',
      'farmersdelight:tomato_seeds', 'farmersdelight:onion', 'farmersdelight:rice'],
    rich_soil: ['farmersdelight:organic_compost', 'farmersdelight:rich_soil'],
    fishing_box: ['aquaculture:box', 'aquaculture:lockbox', 'aquaculture:treasure_chest'],
    fallen_star: ['starcrumbs:fallen_star']
  }

  ItemEvents.tooltip(event => {
    Object.keys(LOCKED).forEach(item => event.add(item, Text.translate(`starcrumbs.purpose.act1.${LOCKED[item]}`).gold()))
    Object.keys(USED_FOR).forEach(item => event.add(item, Text.translate(`starcrumbs.purpose.act1.${USED_FOR[item]}`).darkAqua()))
  })

  JEIEvents.information(event => {
    Object.keys(INFO).forEach(key => event.addItem(INFO[key], [Text.translate(`starcrumbs.jei.act1.${key}`)]))
  })
})()
