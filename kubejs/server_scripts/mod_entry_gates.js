// Entry gates for the mods of Acts 3-6 (P4-T0). Each mod enters at its act
// through one item that act unlocks; nothing here designs act content.
// Contract for the act agents: docs/knowledge/mods-acts3-6.md.
// One block per mod: an act agent edits only its own block.
// Acts: 3 Slime & Brass (slime), 4 Nether (quartz, blaze), 5 Blaze
// (manyullyn, from blazing blood), 6 End (end stone, shulker shell).

ServerEvents.recipes(event => {
  // ---------------------------------------------------------------- Botania
  // Act 3. A void world has no mystical flowers, so Floral Fertilizer (bone
  // meal on grass grows them) is the way in, and it needs a slime ball.
  event.remove({ id: 'botania:fertilizer_dye' })
  event.shapeless('botania:fertilizer', ['minecraft:bone_meal', 'minecraft:slime_ball', '#forge:dyes', '#forge:dyes'])
    .id('starcrumbs:gates/botania/fertilizer')
  // Act 5. Terrasteel is Botania's late metal: its plate takes manyullyn
  // (which also drops the lapis a void world cannot give).
  event.remove({ id: 'botania:terra_plate' })
  event.shaped('botania:terra_plate', ['LLL', '0M1', '283'], {
    L: 'tconstruct:manyullyn_ingot',
    0: 'botania:rune_water', 1: 'botania:rune_fire', 2: 'botania:rune_earth', 3: 'botania:rune_air',
    8: 'botania:rune_mana',
    M: '#botania:manasteel_blocks'
  }).id('starcrumbs:gates/botania/terra_plate')

  // ---------------------------------------------------- Dimensional Dungeons
  // Act 3. Keys are quest rewards, so the blank key recipe goes. The keyhole
  // takes a slime ball instead of an eye of ender (blaze powder is Act 4).
  event.remove({ id: 'dimdungeons:recipe_item_blank_key' })
  event.remove({ id: 'dimdungeons:recipe_block_portal_keyhole' })
  event.shapeless('dimdungeons:block_portal_keyhole', ['dimdungeons:block_gilded_portal', 'minecraft:slime_ball', '#forge:chests/trapped'])
    .id('starcrumbs:gates/dimdungeons/portal_keyhole')

  // ---------------------------------------------------- Gateways to Eternity
  // Act 4 for the basic gates (they all need an eye of ender or blaze rods).
  // Act 5 for the endless and fortress gates: they take manyullyn.
  // The slime gate needed only redstone, mushrooms and an ender pearl (all
  // act 2-3): magma cream from the Nether takes the pearl's place (P5).
  event.remove({ id: 'gateways:basic/slime' })
  event.custom({
    type: 'gateways:gate_recipe',
    group: 'gateways',
    pattern: ['RRR', 'MAB', 'WWW'],
    key: {
      R: { tag: 'forge:dusts/redstone' },
      M: { item: 'minecraft:red_mushroom' },
      A: { item: 'minecraft:magma_cream' },
      B: { item: 'minecraft:brown_mushroom' },
      W: { type: 'forge:partial_nbt', item: 'minecraft:potion', nbt: { Potion: 'minecraft:water' } }
    },
    result: { item: 'gateways:gate_pearl' },
    gateway: 'gateways:basic/slime'
  }).id('starcrumbs:gates/gateways/basic_slime')
  event.remove({ id: 'gateways:endless/blaze' })
  event.custom({
    type: 'gateways:gate_recipe',
    group: 'gateways',
    pattern: ['NNN', '#A#', 'BBB'],
    key: {
      '#': { item: 'minecraft:blaze_rod' },
      A: { type: 'forge:partial_nbt', item: 'gateways:gate_pearl', nbt: { gateway: 'gateways:basic/blaze' } },
      B: { item: 'minecraft:magma_cream' },
      N: { item: 'tconstruct:manyullyn_ingot' }
    },
    result: { item: 'gateways:gate_pearl' },
    gateway: 'gateways:endless/blaze'
  }).id('starcrumbs:gates/gateways/endless_blaze')
  event.remove({ id: 'gateways:hellish_fortress' })
  event.custom({
    type: 'gateways:gate_recipe',
    group: 'gateways',
    pattern: ['DED', 'GAG', 'BBB'],
    key: {
      D: { item: 'tconstruct:manyullyn_ingot' },
      E: { item: 'minecraft:wither_skeleton_skull' },
      G: { tag: 'forge:storage_blocks/gold' },
      A: { item: 'minecraft:ender_eye' },
      B: { item: 'minecraft:blaze_rod' }
    },
    result: { item: 'gateways:gate_pearl' },
    gateway: 'gateways:hellish_fortress'
  }).id('starcrumbs:gates/gateways/hellish_fortress')

  // ------------------------------------- Iron's Spells 'n Spellbooks (+ Construct's Casting)
  // Act 4. Arcane essence is the base of every spell item; its ore and its
  // necromancer drop do not exist here (the necromancer's overworld spawn is
  // removed in kubejs/data/starcrumbs/forge/biome_modifier). Construct's Casting
  // materials melt from it, so they follow.
  event.shapeless(Item.of('irons_spellbooks:arcane_essence', 2), ['minecraft:blaze_powder', 'minecraft:quartz', 'minecraft:glowstone_dust'])
    .id('starcrumbs:gates/irons_spellbooks/arcane_essence')

  // ------------------------------------------------------------- Apotheosis
  // Act 4. Gem dust only comes from gems (no mob drops, see
  // config/apotheosis/adventure.cfg), and its two gem tables take Nether items.
  // The salvaging table takes a Tinkers pick head and small axe head of any
  // material instead of vanilla iron tools (P11-L23, D-226).
  event.remove({ id: 'apotheosis:salvaging_table' })
  event.shaped('apotheosis:salvaging_table', ['CCC', 'PSA', 'GLG'], {
    C: '#forge:ingots/copper',
    P: 'tconstruct:pick_head',
    S: 'minecraft:smithing_table',
    A: 'tconstruct:small_axe_head',
    G: 'apotheosis:gem_dust',
    L: 'minecraft:blaze_rod'
  }).id('starcrumbs:gates/apotheosis/salvaging_table')
  event.remove({ id: 'apotheosis:gem_cutting_table' })
  event.shaped('apotheosis:gem_cutting_table', ['TST', 'PGP', 'P P'], {
    T: 'minecraft:nether_bricks',
    S: 'minecraft:shears',
    P: '#minecraft:planks',
    G: 'apotheosis:gem_dust'
  }).id('starcrumbs:gates/apotheosis/gem_cutting_table')
  // Sockets in act 4 (P5): the sigil of socketing takes a ghast tear in
  // place of dragon's breath (act 6). Its gem-fused slate needs deepslate,
  // which a heated basin presses from cobblestone (act4_nether.js).
  event.remove({ id: 'apotheosis:sigil_of_socketing' })
  event.shaped(Item.of('apotheosis:sigil_of_socketing', 3), ['GTG', 'SSS', 'GAG'], {
    T: 'minecraft:ghast_tear',
    G: 'apotheosis:gem_dust',
    S: 'apotheosis:gem_fused_slate',
    A: 'minecraft:amethyst_shard'
  }).id('starcrumbs:gates/apotheosis/sigil_of_socketing')

  // --------------------------------------------------- Mystical Agriculture
  // Act 4. Prosperity shards come from an ore a void world lacks: they are
  // made from Nether quartz, and the altar, the watering can and the first
  // inferium seeds need them (mobs drop no inferium, see the MA config).
  event.shapeless('mysticalagriculture:prosperity_shard', ['minecraft:quartz', 'minecraft:glowstone_dust', 'minecraft:gold_nugget'])
    .id('starcrumbs:gates/mysticalagriculture/prosperity_shard')
  event.shapeless('mysticalagriculture:inferium_seeds', ['mysticalagriculture:prosperity_seed_base', 'minecraft:bone_meal', 'minecraft:bone_meal'])
    .id('starcrumbs:gates/mysticalagriculture/inferium_seeds')
  event.remove({ id: 'mysticalagriculture:infusion_altar' })
  event.shaped('mysticalagriculture:infusion_altar', ['GCG', ' S ', 'SSS'], {
    G: '#forge:ingots/gold',
    C: 'mysticalagriculture:prosperity_shard',
    S: 'minecraft:stone'
  }).id('starcrumbs:gates/mysticalagriculture/infusion_altar')
  event.remove({ id: 'mysticalagriculture:watering_can' })
  event.shaped('mysticalagriculture:watering_can', [' BI', 'IWI', ' I '], {
    B: 'mysticalagriculture:prosperity_shard',
    I: '#forge:ingots/iron',
    W: 'minecraft:bowl'
  }).id('starcrumbs:gates/mysticalagriculture/watering_can')
  // Act 4 trim (P5): crops multiply the smeltery, they do not replace it.
  // Only the four elements and the smeltery metals keep seed recipes, and
  // metal and quartz essence melt into half an ingot (or half a quartz)
  // instead of crafting into ingots (8 essence made 6 ingots).
  let keptCrops = ['air', 'earth', 'water', 'fire', 'iron', 'copper', 'gold', 'nether_quartz']
  event.remove({ id: new RegExp('^mysticalagriculture:seed/infusion/(?!(' + keptCrops.join('|') + ')$)') })
  let essenceMelting = {
    iron: { result: { tag: 'forge:molten_iron', amount: 45 }, temperature: 800 },
    copper: { result: { tag: 'forge:molten_copper', amount: 45 }, temperature: 500 },
    gold: { result: { tag: 'forge:molten_gold', amount: 45 }, temperature: 700 },
    nether_quartz: { result: { fluid: 'tconstruct:molten_quartz', amount: 50 }, temperature: 637 }
  }
  Object.keys(essenceMelting).forEach(crop => {
    event.custom({
      type: 'tconstruct:melting',
      ingredient: { item: `mysticalagriculture:${crop}_essence` },
      result: essenceMelting[crop].result,
      temperature: essenceMelting[crop].temperature,
      time: 40
    }).id(`starcrumbs:gates/mysticalagriculture/melting/${crop}_essence`)
  })
  ;['iron_ingot', 'copper_ingot', 'gold_ingot', 'quartz'].forEach(item => {
    event.remove({ id: `mysticalagriculture:essence/minecraft/${item}` })
  })

  // ---------------------------------------------------- Applied Energistics 2
  // Act 6. No meteorites in a void world: certus quartz, sky stone and the
  // four presses are made from End items, and the inscriber takes end stone.
  event.remove({ id: 'ae2:network/blocks/inscribers' })
  event.shaped('ae2:inscriber', ['aba', 'c a', 'aba'], {
    a: '#forge:ingots/iron',
    b: 'minecraft:sticky_piston',
    c: 'minecraft:end_stone'
  }).id('starcrumbs:gates/ae2/inscriber')
  event.shapeless('ae2:certus_quartz_crystal', ['minecraft:quartz', 'minecraft:end_stone'])
    .id('starcrumbs:gates/ae2/certus_quartz_crystal')
  event.shapeless('ae2:sky_stone_block', ['minecraft:obsidian', 'minecraft:end_stone'])
    .id('starcrumbs:gates/ae2/sky_stone_block')
  let presses = {
    silicon_press: 'ae2:silicon',
    calculation_processor_press: 'ae2:certus_quartz_crystal',
    engineering_processor_press: 'minecraft:diamond',
    logic_processor_press: 'minecraft:gold_ingot'
  }
  Object.keys(presses).forEach(press => {
    event.shapeless(`ae2:${press}`, ['minecraft:iron_block', 'minecraft:shulker_shell', presses[press]])
      .id(`starcrumbs:gates/ae2/${press}`)
  })

  // ---------------------------------------------------- L_Ender's Cataclysm
  // Bosses live in Nether and End structures; overworld spawns are off in
  // config/cataclysm-common.toml. Act 4 (P5): Nether boss loot stays a
  // trophy or a Tinkers input, never gear that replaces Tinkers. Ignitium
  // (Ignis) goes into the Wakening Ember (act4_nether.js); its armor,
  // weapons and shield go. The Netherite Monstrosity no longer drops its
  // hammer (kubejs/data/cataclysm/loot_tables/entities/netherite_monstrosity.json).
  ;[
    'cataclysm:blazing_grips', 'cataclysm:bulwark_of_the_flame', 'cataclysm:the_incinerator',
    'cataclysm:ignitium_upgrade_smithing_template', 'cataclysm:smithing/monstrous_helm',
    'cataclysm:weapon_infusion/the_immolator', 'cataclysm:weapon_infusion/ignitium_elytra_chestplate'
  ].forEach(id => event.remove({ id: id }))
  ;['helmet', 'chestplate', 'leggings', 'boots'].forEach(piece => {
    event.remove({ id: `cataclysm:smithing/ignitium_${piece}` })
  })

  // ------------------------------------------- Lootr, Tinkers' Integrations,
  // Tinkers With Enchants: no recipe gate.
})
