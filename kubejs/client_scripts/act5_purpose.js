// Act 5 purpose layer (P11-L21, D-106 pattern; replaces the P10-L15 Draconic
// tooltips): every Act V item says why it exists.
//   - a locked item gets one gold line "Act 5: how to unlock it";
//   - an intermediate gets one dark aqua line "Used for: ...";
//   - a machine that works in a way no recipe shows gets one gray line, and a
//     mechanic with more to say gets a JEI information page.
// Text keys live in tools/strings.d/l21.jsonc: starcrumbs.purpose.act5.<key> for
// tooltip lines, starcrumbs.jei.act5.<key> for JEI pages.
// JEI also hides what left the pack in Act V: the Draconic items of D-145
// (startup_scripts/act5_draconic.js) and Botania's terrasteel and elementium
// gear of D-204 (startup_scripts/act5_botania_gear.js).
;(function () {
  let pattern = list => String(list || '').split('\n').filter(s => s.length)
    .map(s => s.startsWith('^') ? new RegExp(s) : s)

  JEIEvents.hideItems(event => {
    event.hide(pattern(global.act5DraconicRemoved))
    event.hide(pattern(global.act5BotaniaGearRemoved))
  })

  // Item -> key of its "Act 5: ..." line.
  let LOCKED = {
    'createaddition:alternator': 'locked_manyullyn_machine',
    'createaddition:electric_motor': 'locked_manyullyn_machine',
    'createaddition:tesla_coil': 'locked_manyullyn_machine',
    'create_enchantment_industry:printer': 'locked_manyullyn_machine',
    'botania:terra_plate': 'locked_terra_plate',
    'draconicevolution:nether_draconium_ore': 'locked_draconium_ore',
    'draconicevolution:draconium_dust': 'locked_draconium_dust',
    'minecraft:end_portal_frame': 'locked_end_portal_frame',
    'minecraft:ender_eye': 'locked_ender_eye',
    // P11-L23 (D-228), tools/strings.d/l23.jsonc
    'tconstruct:blood_slime_sapling': 'locked_bloodshroom',
    'tconstruct:blood_slime_grass_seeds': 'locked_bloodshroom'
  }
  // Item -> key of its "Used for: ..." line.
  let USED_FOR = {
    'tconstruct:hepatizon_ingot': 'hepatizon',
    'tconstruct:manyullyn_ingot': 'manyullyn',
    'tconstruct:queens_slime_ingot': 'queens_slime',
    'tconstruct:knightslime_ingot': 'knightslime',
    'tconstruct:cinderslime_ingot': 'cinderslime',
    'tconstruct:necrotic_bone': 'necrotic_bone',
    'tconstruct:blazewood': 'blazewood', // P11-L23 (D-228)
    'tconstruct:blazing_bone': 'blazing_bone',
    'createaddition:straw': 'straw',
    'createaddition:large_connector': 'large_connector',
    'createaddition:modular_accumulator': 'accumulator',
    'minecraft:magma_cream': 'magma_cream',
    'botania:mana_diamond': 'mana_diamond',
    'botania:terrasteel_ingot': 'terrasteel',
    'botania:elementium_ingot': 'elementium',
    'draconicevolution:draconium_ingot': 'draconium_metal',
    'draconicevolution:draconium_nugget': 'draconium_metal',
    'draconicevolution:draconium_block': 'draconium_block',
    'draconicevolution:draconium_core': 'draconium_core',
    'draconicevolution:wyvern_energy_core': 'wyvern_energy_core',
    'draconicevolution:energy_core_stabilizer': 'energy_core_part'
  }
  // Item -> key of its gray how-it-works line.
  let WORKS = {
    'draconicevolution:crafting_core': 'crafting_core',
    'draconicevolution:basic_crafting_injector': 'injector',
    'draconicevolution:energy_core': 'energy_core',
    'draconicevolution:energy_pylon': 'energy_pylon'
  }
  // JEI page key -> items it is shown on.
  let INFO = {
    comet: ['draconicevolution:draconium_dust'],
    end_seal: ['minecraft:end_portal_frame', 'minecraft:ender_eye'],
    debris: ['minecraft:ancient_debris'],
    blood_burner: ['createaddition:straw']
  }

  ItemEvents.tooltip(event => {
    Object.keys(LOCKED).forEach(item => event.add(item, Text.translate(`starcrumbs.purpose.act5.${LOCKED[item]}`).gold()))
    Object.keys(USED_FOR).forEach(item => event.add(item, Text.translate(`starcrumbs.purpose.act5.${USED_FOR[item]}`).darkAqua()))
    Object.keys(WORKS).forEach(item => event.add(item, Text.translate(`starcrumbs.purpose.act5.${WORKS[item]}`).gray()))
  })

  JEIEvents.information(event => {
    Object.keys(INFO).forEach(key => event.addItem(INFO[key], [Text.translate(`starcrumbs.jei.act5.${key}`)]))
  })
})()
