// Act 3 items (docs/knowledge/act3-slime-brass.md).
// The Nether sigil breaks the seal of nether_seal.js: brass cast over a rune of
// summer, used on an obsidian frame (kubejs/server_scripts/act3_slime_brass.js).
StartupEvents.registry('item', event => {
  event.create('modpack:nether_sigil')
    .texture('minecraft:item/fire_charge')
    .maxStackSize(1)
    .rarity('epic')
    .glow(true)
    .tooltip(Text.translate('item.modpack.nether_sigil.tooltip').gray())
})
