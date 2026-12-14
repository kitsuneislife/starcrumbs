// Act 2 purpose layer (D-106; P10-L12, aligned and extended in P11-L18,
// docs/knowledge/act2-smeltery.md#review-p11-l18). Every item whose recipe
// act 2 changed, and every act 2 mechanic no recipe shows, says why:
//   - a dark aqua "Used for: ..." line on intermediates;
//   - a gray line for how a reworked item is made now;
//   - a JEI information page for the hidden mechanics (mob metal, storm gold,
//     the Iron Tide).
// Text keys live in tools/strings.d/l18.jsonc: starcrumbs.purpose.act2.<key> for
// tooltip lines, starcrumbs.jei.act2.<key> for JEI pages. Several items may share
// one key. Recipes: kubejs/server_scripts/act2_automation.js and act2_links.js.
;(function () {
  let REINFORCEMENTS = ['tconstruct:iron_reinforcement', 'tconstruct:gold_reinforcement',
    'tconstruct:obsidian_reinforcement', 'tconstruct:seared_reinforcement']
  // Item -> key of its "Used for: ..." line.
  let USED_FOR = {
    'tconstruct:emerald_reinforcement': 'emerald_reinforcement',
    'tconstruct:pattern': 'pattern',
    'create:spout': 'spout',
    'tconstruct:pick_head': 'bit',
    'tconstruct:small_blade': 'bit',
    'tconstruct:hammer_head': 'bit',
    'createaddition:copper_spool': 'electromagnet',
    'createaddition:iron_rod': 'electromagnet',
    'minecraft:andesite': 'andesite',
    'minecraft:rotten_flesh': 'rotten_flesh',
    'minecraft:lightning_rod': 'lightning_rod',
    'minecraft:creeper_head': 'creeper_head',
    'tcintegrations:bronze_ingot': 'bronze',
    'create:goggles': 'goggles'
  }
  REINFORCEMENTS.forEach(item => { USED_FOR[item] = 'reinforcement' })
  // Item -> key of its gray "how it is made now" line.
  let HOW = {
    'tconstruct:emerald_reinforcement': 'emerald_reinforcement.how',
    'create:spout': 'spout.how',
    'create:mechanical_drill': 'machine_bits',
    'create:mechanical_saw': 'machine_bits',
    'create:mechanical_press': 'machine_bits',
    'createaddition:copper_spool': 'electromagnet.how',
    'createaddition:iron_rod': 'electromagnet.how',
    'minecraft:compass': 'compass',
    'minecraft:andesite': 'andesite.how'
  }
  REINFORCEMENTS.forEach(item => { HOW[item] = 'reinforcement.how' })
  // JEI page key -> items it is shown on.
  let INFO = {
    mob_metal: ['minecraft:iron_ingot', 'minecraft:copper_ingot', 'minecraft:gold_ingot', 'minecraft:emerald',
      'tconstruct:smeltery_controller'],
    storm_gold: ['minecraft:lightning_rod', 'minecraft:gold_ingot', 'minecraft:pig_spawn_egg'],
    iron_tide: ['tconstruct:smeltery_controller', 'minecraft:zombie_head'],
    // P13 L26 (Wilds structures): what Wilds villagers trade, tools/strings.d/l26.jsonc.
    villages: ['minecraft:emerald', 'minecraft:villager_spawn_egg']
  }

  ItemEvents.tooltip(event => {
    Object.keys(USED_FOR).forEach(item => event.add(item, Text.translate(`starcrumbs.purpose.act2.${USED_FOR[item]}`).darkAqua()))
    Object.keys(HOW).forEach(item => event.add(item, Text.translate(`starcrumbs.purpose.act2.${HOW[item]}`).gray()))
  })

  JEIEvents.information(event => {
    Object.keys(INFO).forEach(key => event.addItem(INFO[key], [Text.translate(`starcrumbs.jei.act2.${key}`)]))
  })
})()
