// Lote Q2 W2 (D-481, docs/knowledge/wilds-flight.md): the wing frame. Poured
// over with liquid slime in a casting basin it becomes Tinkers' slimelytra
// (tconstruct:slime_wings) in Act 3, without the End elytra. The frame itself
// is crafted from feathers, leather and a brass sheet
// (kubejs/server_scripts/wilds_flight.js). Names: tools/strings.d/q2-flight.jsonc.
StartupEvents.registry('item', event => {
  event.create('starcrumbs:wing_frame')
    .texture('minecraft:item/broken_elytra')
    .maxStackSize(1)
    .rarity('uncommon')
    .tooltip(Text.translate('item.starcrumbs.wing_frame.tooltip').gray())
})
