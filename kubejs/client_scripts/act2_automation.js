// Act 2 automation (P10-L12): a "why" line on every item whose recipe the
// lote changed, so JEI and the inventory explain the Create and Tinkers links.
// Purpose pattern of D-106: dark aqua "Used for:", gray for how it is made now.
// Text: tools/strings.d/l12.jsonc. Recipes: kubejs/server_scripts/act2_automation.js.
ItemEvents.tooltip(event => {
  let use = (items, key) => event.add(items, Text.translate(key).darkAqua())
  let how = (items, key) => event.add(items, Text.translate(key).gray())
  let reinforcements = ['tconstruct:iron_reinforcement', 'tconstruct:gold_reinforcement',
    'tconstruct:obsidian_reinforcement', 'tconstruct:seared_reinforcement']
  use(reinforcements, 'modpack.l12.tip.reinforcement')
  how(reinforcements, 'modpack.l12.tip.reinforcement.how')
  use('tconstruct:emerald_reinforcement', 'modpack.l12.tip.emerald_reinforcement')
  how('tconstruct:emerald_reinforcement', 'modpack.l12.tip.emerald_reinforcement.how')
  use('tconstruct:pattern', 'modpack.l12.tip.pattern')
  use('create:spout', 'modpack.l12.tip.spout')
  how('create:spout', 'modpack.l12.tip.spout.how')
  how(['create:mechanical_drill', 'create:mechanical_saw'], 'modpack.l12.tip.drill_saw')
  use(['tconstruct:pick_head', 'tconstruct:small_blade'], 'modpack.l12.tip.bit')
  use(['createaddition:copper_spool', 'createaddition:iron_rod'], 'modpack.l12.tip.electromagnet')
  how(['createaddition:copper_spool', 'createaddition:iron_rod'], 'modpack.l12.tip.electromagnet.how')
  how('minecraft:compass', 'modpack.l12.tip.compass')
  use('minecraft:andesite', 'modpack.l12.tip.andesite')
  how('minecraft:andesite', 'modpack.l12.tip.andesite.how')
})
