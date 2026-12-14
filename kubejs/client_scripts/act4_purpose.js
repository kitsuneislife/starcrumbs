// Act 4 purpose lines, JEI pages and JEI trims (P10 L14, D-138; reworked to
// the D-106 pattern in P11 L20, D-197). Text lives in tools/strings.d/l20.jsonc:
// a gold "Act 4: ..." line says how a gated item unlocks, a dark aqua
// "Used for: ..." line why an intermediate exists, and a JEI page explains a
// mechanic no recipe shows.
;(() => {
  let LOCKED = {
    'irons_spellbooks:mithril_ingot': 'mithril',
    'irons_spellbooks:upgrade_orb': 'upgrade_orb',
    'mysticalagriculture:imperium_essence': 'imperium',
    'mysticalagriculture:supremium_essence': 'supremium',
    'tconstruct:cobalt_ingot': 'cobalt',
    'minecraft:budding_amethyst': 'budding_amethyst'
  }
  let USED_FOR = {
    'irons_spellbooks:mithril_ingot': 'mithril_use',
    'mysticalagriculture:imperium_essence': 'imperium_use',
    'botania:mana_powder': 'mana_powder',
    'irons_spellbooks:arcane_ingot': 'arcane_ingot',
    'irons_spellbooks:arcane_salvage': 'arcane_salvage',
    'irons_spellbooks:mithril_scrap': 'mithril_scrap',
    'irons_spellbooks:cinder_essence': 'cinder_essence',
    'apotheosis:rare_material': 'rare_material',
    'apotheosis:epic_material': 'epic_material',
    'mysticalagriculture:prosperity_shard': 'prosperity_shard',
    'mysticalagriculture:soulstone': 'soulstone',
    'cataclysm:ignitium_ingot': 'ignitium_use' // P11 L23 (D-224), tools/strings.d/l23.jsonc
  }
  // Mechanics no JEI recipe shows: a stage-gated drop, a block ritual, a
  // night event.
  let INFO = {
    blazing_heart: 'starcrumbs:blazing_heart',
    wakening_ember: 'starcrumbs:wakening_ember',
    convergence: ['irons_spellbooks:arcane_essence', 'irons_spellbooks:arcane_salvage']
  }

  ItemEvents.tooltip(event => {
    Object.keys(LOCKED).forEach(item => event.add(item, Text.translate(`starcrumbs.purpose.act4.${LOCKED[item]}`).gold()))
    Object.keys(USED_FOR).forEach(item => event.add(item, Text.translate(`starcrumbs.purpose.act4.${USED_FOR[item]}`).darkAqua()))
  })

  JEIEvents.information(event => {
    Object.keys(INFO).forEach(key => event.addItem(INFO[key], [Text.translate(`starcrumbs.jei.act4.${key}`)]))
  })

  // Items whose recipes kubejs/server_scripts/act4_magic_tech.js removes.
  JEIEvents.hideItems(event => {
    event.hide([
      /^mysticalagriculture:(inferium|prudentium|tertium|imperium|supremium|awakened_supremium)_(sword|pickaxe|shovel|axe|hoe|bow|crossbow|sickle|scythe|shears|fishing_rod|helmet|chestplate|leggings|boots)$/,
      /^mysticalagriculture:.*_augment$/,
      'mysticalagriculture:diamond_sickle', 'mysticalagriculture:diamond_scythe',
      'irons_spellbooks:amethyst_rapier', 'irons_spellbooks:boreal_blade', 'irons_spellbooks:spellbreaker',
      'irons_spellbooks:twilight_gale', 'irons_spellbooks:frosted_helve', 'irons_spellbooks:autoloader_crossbow',
      'irons_spellbooks:legionnaire_flamberge', 'irons_spellbooks:hellrazor',
      'irons_spellbooks:magehunter', 'irons_spellbooks:keeper_flamberge'
    ])
  })
})()
