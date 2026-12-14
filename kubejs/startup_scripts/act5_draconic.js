// Act V Draconic Evolution (P10-L15): molten draconium, the fluid of the
// Tinkers material starcrumbs:draconium. Design: docs/knowledge/act5-blaze.md
// (Expansion, P10 L15), decisions D-145 to D-154. The material, melting and
// casting are data and recipes (kubejs/data/starcrumbs/tinkering,
// kubejs/server_scripts/act5_draconic.js); names in tools/strings.d/l15.jsonc.
// Act VI (L16) builds on these exact ids.

// Draconic items that leave the pack (D-145): their recipes go (server
// script) and JEI hides them (client script). One list, read by both.
// Tinkers is the only tool and armor line; Waystones moves players; Create
// Crafts & Additions is the only power source; Artifacts gives the magnet.
// Entries that start with ^ are regular expressions, kept as strings because
// startup, server and client scripts do not share JS objects; the list
// travels as one newline-joined string.
global.act5DraconicRemoved = [
  '^draconicevolution:(wyvern|draconic|chaotic)_(sword|axe|pickaxe|shovel|hoe|bow|staff|chestpiece|capacitor)$',
  '^draconicevolution:item_', 'draconicevolution:module_core',
  '^draconicevolution:.*dislocat',
  'draconicevolution:magnet', 'draconicevolution:advanced_magnet',
  'draconicevolution:generator', 'draconicevolution:grinder', 'draconicevolution:energy_transfuser',
  'draconicevolution:disenchanter', 'draconicevolution:celestial_manipulator',
  'draconicevolution:creative_capacitor', 'draconicevolution:creative_op_capacitor',
  'draconicevolution:stabilized_spawner', 'draconicevolution:mob_soul',
  'draconicevolution:portal', 'draconicevolution:placed_item', 'draconicevolution:structure_block'
].join('\n')

StartupEvents.registry('fluid', event => {
  // No fluid block: like every molten metal it lives in tanks and casts, and a
  // placed pool of it would have no Tinkers behaviour.
  event.create('starcrumbs:molten_draconium')
    .thickTexture(0x6A2C9E)
    .bucketColor(0x6A2C9E)
    .temperature(1300)
    .luminosity(12)
    .density(2000)
    .viscosity(6000)
    .noBlock()
})
