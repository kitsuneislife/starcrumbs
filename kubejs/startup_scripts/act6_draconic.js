// Act 6 Draconic tier (P10 lote L16): molten awakened draconium, the fluid of
// the Tinkers material starcrumbs:awakened_draconium. Recipes, tags and the
// reactor event: kubejs/server_scripts/act6_draconic.js. Names come from
// tools/strings.d/l16.jsonc.
StartupEvents.registry('fluid', event => {
  event.create('starcrumbs:molten_awakened_draconium')
    .thickTexture(0xFF6A2C)
    .bucketColor(0xFF6A2C)
    .temperature(1500)
    .luminosity(12)
})
