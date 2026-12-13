// Act 6 Draconic tier (P10 lote L16): every Draconic item of Act 6 says how it
// is unlocked and what it is for, in the purpose pattern of D-106 (gold "Act 6:",
// dark aqua "Used for:", gray for a mechanic). Text: tools/strings.d/l16.jsonc.
ItemEvents.tooltip(event => {
  let key = k => Text.translate(`modpack.tip.l16.${k}`)
  // [items, key]: the key's line in gold, then "<key>.use" in dark aqua and
  // "<key>.how" in gray where those exist.
  let tips = [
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
    ['modpack:molten_awakened_draconium_bucket', 'molten', true, false]
  ]
  tips.forEach(t => {
    let lines = [key(t[1]).gold()]
    if (t[2]) lines.push(key(`${t[1]}.use`).darkAqua())
    if (t[3]) lines.push(key(`${t[1]}.how`).gray())
    event.add(t[0], lines)
  })
  event.add(['draconicevolution:reactor_prt_stab_frame', 'draconicevolution:reactor_prt_in_rotor', 'draconicevolution:reactor_prt_out_rotor',
    'draconicevolution:reactor_prt_rotor_full', 'draconicevolution:reactor_prt_focus_ring'], key('reactor_part').darkAqua())
})
