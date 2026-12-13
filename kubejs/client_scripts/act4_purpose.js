// Act 4 purpose lines and JEI trims (P10 lote L14, D-138). Text lives in
// tools/strings.d/l14.jsonc. "Act 4: ..." says how a gated item unlocks;
// "Used for: ..." says why an intermediate exists.
const L14_TOOLTIPS = {
  'irons_spellbooks:mithril_ingot': ['unlock', 'use'],
  'irons_spellbooks:upgrade_orb': ['unlock'],
  'mysticalagriculture:imperium_essence': ['unlock', 'use'],
  'mysticalagriculture:supremium_essence': ['unlock'],
  'botania:mana_powder': ['use'],
  'irons_spellbooks:arcane_ingot': ['use'],
  'irons_spellbooks:arcane_salvage': ['use'],
  'apotheosis:rare_material': ['use'],
  'apotheosis:epic_material': ['use']
}

ItemEvents.tooltip(event => {
  Object.keys(L14_TOOLTIPS).forEach(item => {
    let name = item.split(':')[1]
    event.add(item, L14_TOOLTIPS[item].map(kind => kind == 'unlock'
      ? Text.translate(`modpack.tooltip.act4.${name}.unlock`).gold()
      : Text.translate(`modpack.tooltip.act4.${name}.use`).darkAqua()))
  })
})

// Items whose recipes kubejs/server_scripts/act4_magic_tech.js removes.
JEIEvents.hideItems(event => {
  event.hide([
    /^mysticalagriculture:(inferium|prudentium|tertium|imperium|supremium|awakened_supremium)_(sword|pickaxe|shovel|axe|hoe|bow|crossbow|sickle|scythe|shears|fishing_rod|helmet|chestplate|leggings|boots)$/,
    /^mysticalagriculture:.*_augment$/,
    'irons_spellbooks:amethyst_rapier', 'irons_spellbooks:boreal_blade', 'irons_spellbooks:spellbreaker',
    'irons_spellbooks:twilight_gale', 'irons_spellbooks:frosted_helve', 'irons_spellbooks:autoloader_crossbow',
    'irons_spellbooks:legionnaire_flamberge', 'irons_spellbooks:hellrazor'
  ])
})
