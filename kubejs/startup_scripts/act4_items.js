// Act 4 "Nether" items (P5). Design: docs/knowledge/act4-nether.md.
// Names come from kubejs/assets/starcrumbs/lang (tools/strings.jsonc).
StartupEvents.registry('item', event => {
  // Dropped by blazes killed by a player of a woken island (stage "blaze");
  // melts into blazing blood. The only blazing blood source: it opens Act 5.
  event.create('starcrumbs:blazing_heart')
    .texture('minecraft:item/fire_charge')
    .rarity('uncommon')
    .tooltip(Text.translate('item.starcrumbs.blazing_heart.tooltip').gold())

  // The Act 4 gate: used on a Nether blaze spawner, it wakes the Nether for
  // the whole island (kubejs/server_scripts/act4_nether.js).
  event.create('starcrumbs:wakening_ember')
    .texture('minecraft:item/blaze_powder')
    .maxStackSize(1)
    .rarity('epic')
    .glow(true)
    .tooltip(Text.translate('item.starcrumbs.wakening_ember.tooltip').gold())
})
