// Act 6 purpose lines (P11 lote L22, pattern D-106) for the End items that are
// not Draconic (those live in act6_draconic.js). A gold "Act 6:" line says how
// an item is reached, a dark aqua "Used for:" line why it is kept, and JEI
// pages explain the hidden mechanics. Text in tools/strings.d/l22.jsonc.
;(function () {
  // item -> key of its gold "Act 6:" line
  const LOCKED = {
    'cataclysm:void_core': 'void_core',
    'cataclysm:gauntlet_of_guard': 'gauntlet',
    'tconstruct:dragon_scale': 'dragon_scale',
    'minecraft:dragon_head': 'dragon_head',
    'minecraft:shulker_shell': 'shulker_shell',
    'cataclysm:witherite_ingot': 'witherite',
    'ae2:certus_quartz_crystal': 'certus',
    'apotheosis:infused_breath': 'infused_breath'
  }
  // item -> key of its dark aqua "Used for:" line
  const USED_FOR = {
    'cataclysm:void_core': 'void_core.use',
    'cataclysm:gauntlet_of_guard': 'gauntlet.use',
    'tconstruct:dragon_scale': 'dragon_scale.use',
    'minecraft:dragon_head': 'dragon_head.use',
    'minecraft:shulker_shell': 'shulker_shell.use',
    'cataclysm:witherite_ingot': 'witherite.use',
    'cataclysm:ignitium_ingot': 'ignitium.use',
    'minecraft:dragon_breath': 'dragon_breath.use',
    'apotheosis:infused_breath': 'infused_breath.use',
    'tconstruct:ender_slime_crystal': 'ender_slime_crystal.use'
  }
  // JEI page key -> items it is shown on.
  const INFO = {
    bed_bombing: ['tconstruct:dragon_scale'],
    shulker_split: ['minecraft:shulker_shell'],
    void_core: ['cataclysm:void_core']
  }
  // The two finale pearls: a gray line with the Fellowship rule.
  const FINALE_GATES = ['modpack:last_gate', 'modpack:ascension']

  ItemEvents.tooltip(event => {
    Object.keys(LOCKED).forEach(item => event.add(item, Text.translate(`modpack.purpose.act6.${LOCKED[item]}`).gold()))
    Object.keys(USED_FOR).forEach(item => event.add(item, Text.translate(`modpack.purpose.act6.${USED_FOR[item]}`).darkAqua()))
    event.addAdvanced('gateways:gate_pearl', (item, advanced, text) => {
      let tag = item.nbt
      if (tag == null || FINALE_GATES.indexOf(String(tag.getString('gateway'))) < 0) return
      text.add(Text.translate('modpack.purpose.act6.fellowship').gray())
    })
  })

  JEIEvents.information(event => {
    Object.keys(INFO).forEach(key => event.addItem(INFO[key], [Text.translate(`modpack.jei.act6.${key}`)]))
  })
})()
