// Creature items (docs/knowledge/hub-bestiary.md).
// The Sculptor's call (D-342): the Sculptor sets a climbing test instead of a
// fight, so a gateway wave (which ends only on a kill) cannot hold him. The
// call brings him to the island; kubejs/server_scripts/creatures_bosses.js.
StartupEvents.registry('item', event => {
  event.create('starcrumbs:sculptor_call')
    .texture('minecraft:item/goat_horn')
    .maxStackSize(16)
    .rarity('rare')
    .tooltip(Text.translate('item.starcrumbs.sculptor_call.tooltip').gray())
})
