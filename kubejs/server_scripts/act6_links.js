// Act 6 recipe links (P11 lote L22): five Act 6 machines take a part from an
// earlier act's system, so the End tier is built from the whole island and not
// from AE2 or Draconic alone. Every input comes from Act 6 or before; the
// progression audit checks it (docs/knowledge/progression-audit.md).
// Design and reasons: docs/knowledge/act6-end.md (Review, P11 L22), D-215.
//
//   draconium core (Act 5)       -> ME controller
//   capacitor (Create Addition)  -> ME energy acceptor, so the network runs on the island's FE
//   precision mechanism (Act 3)  -> molecular assembler
//   awakened draconium (Act 6)   -> MEGA 256M cell component
//   dragonstone (Botania, Act 5) -> reactor focus ring
//   Botania mana (Act 3)         -> infused breath, so the End shelves of Apotheosis are reachable
;(function () {
  // [removed recipe id, new id, result, pattern, key, the linked part]
  let LINKS = [
    ['ae2:network/blocks/controller', 'starcrumbs:act6/links/controller', 'ae2:controller',
      ['aba', 'bcb', 'ada'],
      { a: 'ae2:smooth_sky_stone_block', b: 'ae2:fluix_crystal', c: 'ae2:engineering_processor', d: 'draconicevolution:draconium_core' }, 'draconicevolution:draconium_core'],
    ['ae2:network/blocks/energy_energy_acceptor', 'starcrumbs:act6/links/energy_acceptor', 'ae2:energy_acceptor',
      ['aba', 'bcb', 'aba'],
      { a: '#forge:ingots/iron', b: 'ae2:quartz_glass', c: 'createaddition:capacitor' }, 'createaddition:capacitor'],
    ['ae2:network/crafting/molecular_assembler', 'starcrumbs:act6/links/molecular_assembler', 'ae2:molecular_assembler',
      ['aba', 'cde', 'aba'],
      { a: '#forge:ingots/iron', b: 'ae2:quartz_glass', c: 'ae2:annihilation_core', d: 'create:precision_mechanism', e: 'ae2:formation_core' }, 'create:precision_mechanism'],
    ['megacells:cells/cell_component_256m', 'starcrumbs:act6/links/cell_component_256m', 'megacells:cell_component_256m',
      ['aba', 'cdc', 'aca'],
      { a: 'draconicevolution:awakened_draconium_ingot', b: 'megacells:accumulation_processor', c: 'megacells:cell_component_64m', d: 'ae2:quartz_vibrant_glass' }, 'draconicevolution:awakened_draconium_ingot'],
    ['draconicevolution:machines/reactor_prt_focus_ring', 'starcrumbs:act6/links/reactor_focus_ring', 'draconicevolution:reactor_prt_focus_ring',
      ['ABA', 'CBC', 'ABA'],
      { A: '#forge:ingots/gold', B: 'botania:dragonstone', C: 'draconicevolution:wyvern_core' }, 'botania:dragonstone']
  ]

  // Infused breath: Apotheosis asks for 40 eterna, and every shelf a void world
  // can build stops at 30 or 37.5 (the 40 shelves need warden tendrils, and no
  // warden lives here), so the End shelves were out of reach. Botania's
  // alchemy catalyst infuses one bottle per 20,000 mana; the table recipe
  // stays for islands that do reach 40.
  let INFUSED_BREATH = 'starcrumbs:act6/links/infused_breath'

  ServerEvents.recipes(event => {
    LINKS.forEach(link => {
      event.remove({ id: link[0] })
      event.shaped(link[2], link[3], link[4]).id(link[1])
    })
    event.custom({
      type: 'botania:mana_infusion',
      catalyst: { type: 'block', block: 'botania:alchemy_catalyst' },
      input: { item: 'minecraft:dragon_breath' },
      mana: 20000,
      output: { item: 'apotheosis:infused_breath' }
    }).id(INFUSED_BREATH)
  })

  global.act6InfusedBreath = INFUSED_BREATH

  // Read by /act6 selftest (act6_end.js): every link loaded, every default gone.
  global.act6Links = LINKS.map(link => ({ removed: link[0], id: link[1], part: link[5] }))
})()
