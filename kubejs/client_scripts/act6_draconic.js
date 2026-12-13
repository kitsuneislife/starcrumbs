// Act 6 Draconic tier (P10 lote L16): every Draconic item of Act 6 says how it
// is unlocked and what it is for. Text: tools/strings.d/l16.jsonc.
ItemEvents.tooltip(event => {
  let tip = (items, key) => event.add(items, Text.translate(`modpack.tip.l16.${key}`).darkPurple())
  tip('draconicevolution:dragon_heart', 'dragon_heart')
  tip(['draconicevolution:awakened_draconium_ingot', 'draconicevolution:awakened_draconium_block',
    'draconicevolution:awakened_draconium_nugget', 'draconicevolution:awakened_draconium_dust'], 'awakened')
  tip('draconicevolution:wyvern_core', 'wyvern_core')
  tip('draconicevolution:awakened_core', 'awakened_core')
  tip('draconicevolution:chaotic_core', 'chaotic_core')
  tip(['draconicevolution:chaos_shard', 'draconicevolution:large_chaos_frag', 'draconicevolution:medium_chaos_frag',
    'draconicevolution:small_chaos_frag'], 'chaos')
  tip(['draconicevolution:wyvern_crafting_injector', 'draconicevolution:awakened_crafting_injector'], 'injector')
  tip('draconicevolution:chaotic_crafting_injector', 'chaotic_injector')
  tip(['draconicevolution:reactor_core', 'draconicevolution:reactor_stabilizer', 'draconicevolution:reactor_injector'], 'reactor')
  tip(['draconicevolution:reactor_prt_stab_frame', 'draconicevolution:reactor_prt_in_rotor', 'draconicevolution:reactor_prt_out_rotor',
    'draconicevolution:reactor_prt_rotor_full', 'draconicevolution:reactor_prt_focus_ring'], 'reactor_part')
  tip('modpack:molten_awakened_draconium_bucket', 'molten')
})
