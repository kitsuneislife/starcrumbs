// Act 1 items (P10-L11, docs/knowledge/act1-spark.md#expansion-p10-l11).
// The fallen star is what the Starfall event leaves on an island
// (kubejs/server_scripts/act1_starfall.js): bottled with three glass bottles
// it gives three bottles o' enchanting, which feed the Tinkers Experienced
// modifier (D-107). Name and tooltip text: tools/strings.d/l11.jsonc.
StartupEvents.registry('item', event => {
  event.create('starcrumbs:fallen_star')
    .texture('starcrumbs:item/fallen_star')
    .maxStackSize(16)
    .rarity('uncommon')
    .tooltip(Text.translate('item.starcrumbs.fallen_star.tooltip').gray())
})
