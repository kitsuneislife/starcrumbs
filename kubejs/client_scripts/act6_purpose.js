// Act 6 purpose lines (P11 lote L22, pattern D-106). A gold "Act 6:" line says
// how an item is reached, a dark aqua "Used for:" line why it is kept, and JEI
// pages explain the hidden mechanics. Text in tools/strings.d/l22.jsonc; the
// Draconic tier (P10 L16) in tools/strings.d/l16.jsonc, merged here from
// act6_draconic.js in P11 L23 (D-224: one purpose script per act).
;(function () {
  // item -> key of its gold "Act 6:" line
  let LOCKED = {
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
  let USED_FOR = {
    'cataclysm:void_core': 'void_core.use',
    'cataclysm:gauntlet_of_guard': 'gauntlet.use',
    'tconstruct:dragon_scale': 'dragon_scale.use',
    'minecraft:dragon_head': 'dragon_head.use',
    'minecraft:shulker_shell': 'shulker_shell.use',
    'cataclysm:witherite_ingot': 'witherite.use',
    'minecraft:dragon_breath': 'dragon_breath.use',
    'apotheosis:infused_breath': 'infused_breath.use',
    'tconstruct:ender_slime_crystal': 'ender_slime_crystal.use'
  }
  // JEI page key -> items it is shown on.
  let INFO = {
    bed_bombing: ['tconstruct:dragon_scale'],
    shulker_split: ['minecraft:shulker_shell'],
    void_core: ['cataclysm:void_core']
  }
  // Draconic tier (P10 L16): [items, key, has .use, has .how]. The key's line
  // is gold, "<key>.use" dark aqua and "<key>.how" gray.
  let DRACONIC = [
    ['draconicevolution:dragon_heart', 'dragon_heart', true, false],
    [['draconicevolution:awakened_draconium_ingot', 'draconicevolution:awakened_draconium_block',
      'draconicevolution:awakened_draconium_nugget', 'draconicevolution:awakened_draconium_dust'], 'awakened', true, false],
    ['draconicevolution:wyvern_core', 'wyvern_core', true, false],
    ['draconicevolution:awakened_core', 'awakened_core', true, false],
    ['draconicevolution:chaotic_core', 'chaotic_core', true, false],
    [['draconicevolution:chaos_shard', 'draconicevolution:large_chaos_frag', 'draconicevolution:medium_chaos_frag',
      'draconicevolution:small_chaos_frag'], 'chaos', true, true],
    [['draconicevolution:wyvern_crafting_injector', 'draconicevolution:awakened_crafting_injector'], 'injector', true, false],
    ['draconicevolution:chaotic_crafting_injector', 'chaotic_injector', true, false],
    [['draconicevolution:reactor_core', 'draconicevolution:reactor_stabilizer', 'draconicevolution:reactor_injector'], 'reactor', false, true],
    ['starcrumbs:molten_awakened_draconium_bucket', 'molten', true, false]
  ]
  let REACTOR_PARTS = ['draconicevolution:reactor_prt_stab_frame', 'draconicevolution:reactor_prt_in_rotor',
    'draconicevolution:reactor_prt_out_rotor', 'draconicevolution:reactor_prt_rotor_full', 'draconicevolution:reactor_prt_focus_ring']
  // The two finale pearls: a gray line with the Fellowship rule.
  let FINALE_GATES = ['starcrumbs:last_gate', 'starcrumbs:ascension']

  ItemEvents.tooltip(event => {
    Object.keys(LOCKED).forEach(item => event.add(item, Text.translate(`starcrumbs.purpose.act6.${LOCKED[item]}`).gold()))
    Object.keys(USED_FOR).forEach(item => event.add(item, Text.translate(`starcrumbs.purpose.act6.${USED_FOR[item]}`).darkAqua()))
    DRACONIC.forEach(t => {
      let lines = [Text.translate(`starcrumbs.purpose.act6.${t[1]}`).gold()]
      if (t[2]) lines.push(Text.translate(`starcrumbs.purpose.act6.${t[1]}.use`).darkAqua())
      if (t[3]) lines.push(Text.translate(`starcrumbs.purpose.act6.${t[1]}.how`).gray())
      event.add(t[0], lines)
    })
    event.add(REACTOR_PARTS, Text.translate('starcrumbs.purpose.act6.reactor_part').darkAqua())
    event.addAdvanced('gateways:gate_pearl', (item, advanced, text) => {
      let tag = item.nbt
      if (tag == null || FINALE_GATES.indexOf(String(tag.getString('gateway'))) < 0) return
      text.add(Text.translate('starcrumbs.purpose.act6.fellowship').gray())
    })
  })

  JEIEvents.information(event => {
    Object.keys(INFO).forEach(key => event.addItem(INFO[key], [Text.translate(`starcrumbs.jei.act6.${key}`)]))
  })
})()
