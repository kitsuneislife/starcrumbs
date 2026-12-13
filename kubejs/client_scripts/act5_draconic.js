// Act V Draconic Evolution (P10-L15), client side: JEI hides the Draconic
// items that left the pack (D-145, list in startup_scripts/act5_draconic.js)
// and tooltips say what each kept Draconic item is for. Strings in
// tools/strings.d/l15.jsonc.
;(function () {
  const removed = () => String(global.act5DraconicRemoved || '').split('\n').filter(s => s.length)
    .map(s => s.startsWith('^') ? new RegExp(s) : s)

  JEIEvents.hideItems(event => {
    event.hide(removed())
  })

  // item id -> tooltip keys (one line each).
  const TIPS = {
    'draconicevolution:nether_draconium_ore': ['modpack.act5.tip.draconium_ore'],
    'draconicevolution:draconium_dust': ['modpack.act5.tip.draconium_dust'],
    'draconicevolution:draconium_ingot': ['modpack.act5.tip.draconium_metal'],
    'draconicevolution:draconium_nugget': ['modpack.act5.tip.draconium_metal'],
    'draconicevolution:draconium_block': ['modpack.act5.tip.draconium_metal', 'modpack.act5.tip.draconium_block'],
    'draconicevolution:draconium_core': ['modpack.act5.tip.draconium_core'],
    'draconicevolution:wyvern_energy_core': ['modpack.act5.tip.wyvern_energy_core'],
    'draconicevolution:crafting_core': ['modpack.act5.tip.crafting_core'],
    'draconicevolution:basic_crafting_injector': ['modpack.act5.tip.injector'],
    'draconicevolution:energy_core': ['modpack.act5.tip.energy_core'],
    'draconicevolution:energy_core_stabilizer': ['modpack.act5.tip.energy_core_part'],
    'draconicevolution:energy_pylon': ['modpack.act5.tip.energy_pylon'],
    'createaddition:modular_accumulator': ['modpack.act5.tip.accumulator'],
    'minecraft:end_portal_frame': ['modpack.act5.tip.end_portal_frame']
  }

  // Purpose pattern (D-106): "Act 5:" lines gold, "Used for:" lines dark aqua,
  // how-a-machine-works lines gray.
  const GOLD = ['draconium_ore', 'draconium_dust', 'end_portal_frame']
  const GRAY = ['crafting_core', 'injector', 'energy_core', 'energy_pylon']
  const colour = key => {
    let name = key.substring('modpack.act5.tip.'.length)
    let text = Text.translate(key)
    return GOLD.indexOf(name) >= 0 ? text.gold() : GRAY.indexOf(name) >= 0 ? text.gray() : text.darkAqua()
  }

  ItemEvents.tooltip(event => {
    Object.keys(TIPS).forEach(id => {
      event.add(id, TIPS[id].map(colour))
    })
  })
})()
