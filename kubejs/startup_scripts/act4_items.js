// Act 4 "Nether" items (P5). Design: docs/knowledge/act4-nether.md.
// Names come from kubejs/assets/modpack/lang (tools/strings.jsonc).
StartupEvents.registry('item', event => {
  // Dropped by blazes killed by a player of a woken island (stage "blaze");
  // melts into blazing blood. The only blazing blood source: it opens Act 5.
  event.create('modpack:blazing_heart')
    .texture('minecraft:item/fire_charge')
    .rarity('uncommon')
    .tooltip(Text.translate('item.modpack.blazing_heart.tooltip').gold())
})
