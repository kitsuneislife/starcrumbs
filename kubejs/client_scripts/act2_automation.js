// Act 2 automation (P10-L12): a "why" line on every item whose recipe the
// lote changed, so JEI and the inventory explain the Create and Tinkers links.
// Text: tools/strings.d/l12.jsonc. Recipes: kubejs/server_scripts/act2_automation.js.
ItemEvents.tooltip(event => {
  const why = (items, key) => event.add(items, Text.translate(key).gray())
  why(['tconstruct:iron_reinforcement', 'tconstruct:gold_reinforcement', 'tconstruct:obsidian_reinforcement',
    'tconstruct:seared_reinforcement'], 'modpack.l12.tip.reinforcement')
  why('tconstruct:emerald_reinforcement', 'modpack.l12.tip.emerald_reinforcement')
  why('tconstruct:pattern', 'modpack.l12.tip.pattern')
  why('create:spout', 'modpack.l12.tip.spout')
  why(['create:mechanical_drill', 'create:mechanical_saw'], 'modpack.l12.tip.drill_saw')
  why(['tconstruct:pick_head', 'tconstruct:small_blade'], 'modpack.l12.tip.bit')
  why(['createaddition:copper_spool', 'createaddition:iron_rod'], 'modpack.l12.tip.electromagnet')
  why('minecraft:compass', 'modpack.l12.tip.compass')
  why('minecraft:andesite', 'modpack.l12.tip.andesite')
})
