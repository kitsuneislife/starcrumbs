// The Wilds (P13-L27, docs/knowledge/hub-wilds.md): relics and guides.
// Relics come only from wild chests (kubejs/data/modpack/loot_tables/wilds)
// and are sold at the Market for emeralds under a cooldown (D-276); they do
// nothing else, so exploring pays sideways and never ahead. The guides lead to
// a wild structure when used (kubejs/server_scripts/wilds_guides.js).
// Art: tools/art/wilds_art.py. Names and lore: tools/strings.d/l27.jsonc.
StartupEvents.registry('item', event => {
  let lore = (item, key) => {
    try {
      item.tooltip(Text.translate(`modpack.wilds.${key}.lore`).gray())
      item.tooltip(Text.translate(`modpack.wilds.${key}.use`).darkGray())
    } catch (err) {
      console.error(`wilds_items: tooltip for ${key} failed: ${err}`)
    }
    return item
  }
  lore(event.create('modpack:relic_wind_feather').maxStackSize(16).rarity('uncommon'), 'relic_wind_feather')
  lore(event.create('modpack:relic_starglass').maxStackSize(16).rarity('uncommon'), 'relic_starglass')
  lore(event.create('modpack:relic_clockwork_heart').maxStackSize(16).rarity('rare'), 'relic_clockwork_heart')
  lore(event.create('modpack:relic_moon_idol').maxStackSize(16).rarity('rare'), 'relic_moon_idol')
  lore(event.create('modpack:relic_drift_crown').maxStackSize(1).rarity('epic').glow(true), 'relic_drift_crown')
  lore(event.create('modpack:wayfinder_village').maxStackSize(16).rarity('uncommon'), 'wayfinder_village')
  lore(event.create('modpack:wayfinder_dungeon').maxStackSize(16).rarity('uncommon'), 'wayfinder_dungeon')
  lore(event.create('modpack:wild_chart').maxStackSize(16).rarity('uncommon'), 'wild_chart')
})
