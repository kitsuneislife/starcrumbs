// Act 3 items (docs/knowledge/act3-slime-brass.md).
// The Nether sigil breaks the seal of nether_seal.js: a rune of summer that a
// Create belt fits with slimesteel and molten brass, used on an obsidian frame
// (kubejs/server_scripts/act3_slime_brass.js).
StartupEvents.registry('item', event => {
  event.create('starcrumbs:nether_sigil')
    .texture('minecraft:item/fire_charge')
    .maxStackSize(1)
    .rarity('epic')
    .glow(true)
    .tooltip(Text.translate('item.starcrumbs.nether_sigil.tooltip').gray())
  // P11 L19: the rune between the steps of the sigil's sequenced assembly.
  event.create('starcrumbs:incomplete_nether_sigil')
    .texture('botania:item/rune_summer')
    .maxStackSize(1)
})
