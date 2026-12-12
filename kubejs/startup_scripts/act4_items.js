// Act 4 "Nether" items (P5). Design: docs/knowledge/act4-nether.md.
// Names come from kubejs/assets/modpack/lang (tools/strings.jsonc).
StartupEvents.registry('item', event => {
  // Dropped by blazes killed by a player of a woken island (stage "blaze");
  // melts into blazing blood. The only blazing blood source: it opens Act 5.
  event.create('modpack:blazing_heart')
    .texture('minecraft:item/fire_charge')
    .rarity('uncommon')
    .tooltip(Text.translate('item.modpack.blazing_heart.tooltip').gold())

  // The Act 4 gate: used on a Nether blaze spawner, it wakes the Nether for
  // the whole island (kubejs/server_scripts/act4_nether.js).
  event.create('modpack:wakening_ember')
    .texture('minecraft:item/blaze_powder')
    .maxStackSize(1)
    .rarity('epic')
    .glow(true)
    .tooltip(Text.translate('item.modpack.wakening_ember.tooltip').gold())
})
