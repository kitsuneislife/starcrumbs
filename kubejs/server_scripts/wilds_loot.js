// priority: 0
// The Wilds loot swap (P13-L27-T2, docs/knowledge/hub-wilds.md, D-273..D-275).
//
// Wild islands lie farther than 1000 blocks from 0,0. The first time a player
// opens (or breaks) a chest or barrel out there whose LootTable belongs to a
// wild structure, the table is pointed at starcrumbs:wilds/<tier>_act<N>, where
// N is the act of the opener's team. Lootr keeps "LootTable" per chest and
// rolls once per player, and this event fires before Lootr opens the chest,
// so a swapped table is re-pointed to each new opener's act: a friend in
// Act II and one in Act V each get loot for their own act. Brushed blocks
// (suspicious sand and gravel) roll starcrumbs:wilds/dig, one item.
//
// Tier: the explicit TIER_BY_ID map first (from L26's list, P13-L29),
// then the name patterns, else common (fail closed: an unknown table never
// pays more than common). Tables outside the wild namespaces are left alone.
//
//   `/wilds selftest` rolls every wild table 200 times and fails on any item
//   the audit map expects in a later act; it also checks the classifier.
// Everything sits in one function scope so names never clash with other
// scripts.
;(function () {
  let ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  let LootParams = Java.loadClass('net.minecraft.world.level.storage.loot.LootParams')
  let LootContextParamSets = Java.loadClass('net.minecraft.world.level.storage.loot.parameters.LootContextParamSets')
  let LootContextParams = Java.loadClass('net.minecraft.world.level.storage.loot.parameters.LootContextParams')
  let Vec3 = Java.loadClass('net.minecraft.world.phys.Vec3')
  let BrushableBlockEntity = Java.loadClass('net.minecraft.world.level.block.entity.BrushableBlockEntity')
  let ServerQuestFile = Java.loadClass('dev.ftb.mods.ftbquests.quest.ServerQuestFile')

  let RADIUS = 1000
  let TIERS = ['common', 'rare', 'epic']
  // Namespaces whose chest tables belong to wild structures (the structure
  // mods L26 shipped, D-293). Vanilla tables count only under chests/ (and
  // archaeology/ for brushed blocks).
  let WILD_NAMESPACES = ['integrated_villages', 'idas']
  // Explicit tiers, from L26's 200 template table ids (research note
  // 2026-12-13-p13-l26-structures.md, "Loot contract"); an id here wins over
  // everything below, even outside the namespaces (minecraft:house_1 is a
  // table id one IDAS ruin really carries).
  let TIER_BY_ID = {
    'minecraft:house_1': 'rare',
    'minecraft:chests/village/village_cartographer': 'rare',
    'idas:chests/idasbasic': 'rare',
    'idas:chests/idaslibrary': 'rare',
    'idas:chests/bazaar/bazaar': 'rare',
    'idas:chests/ruined_church/ruined_church': 'rare',
    'idas:chests/ruined_fort/ruined_fort': 'rare',
    'idas:chests/frozen_crypt/frozen_crypt': 'rare',
    'idas:chests/windswept_shrine/windswept_shrine': 'rare',
    'idas:chests/dig_site/dig_site': 'rare',
    'idas:chests/dig_site/dig_site_desert': 'rare',
    'idas:chests/wacky_wares/wacky_wares_store': 'rare',
    'integrated_villages:chests/marketstead_village/marketstead_village_tomb': 'epic',
    'minecraft:chests/simple_dungeon': 'rare',
    'minecraft:chests/desert_pyramid': 'rare',
    'minecraft:chests/jungle_temple': 'rare',
    'minecraft:chests/pillager_outpost': 'rare',
    'minecraft:chests/shipwreck_map': 'rare',
    'minecraft:chests/stronghold_library': 'rare',
    'minecraft:chests/woodland_mansion': 'epic',
    'minecraft:chests/ancient_city': 'epic',
    'minecraft:chests/buried_treasure': 'epic',
    'minecraft:chests/shipwreck_treasure': 'epic',
    'idas:chests/tinkers_citadel/tinkers_citadel_vault': 'epic',
    'idas:chests/labyrinth/labyrinth_treasure': 'epic',
    'idas:chests/castle/castle_throne': 'epic'
  }
  // Name patterns, tested in order on the table path.
  // Tower tops are epic; their Ars Nouveau twins (empty without Ars) roll the
  // same tier. Tool, Create and smithy chests are rare.
  let TIER_PATTERNS = [
    [/(_treasure|_treasure_[a-z]+|_vault|_throne|_hoard|tower_top|tower_top_ars)$/, 'epic'],
    [/(library|cartographer|_tomb|armorer|blacksmith|weaponsmith|toolsmith|_armory|_tools|_create|minescreate)/, 'rare']
  ]
  let TABLE_RE = /^starcrumbs:wilds\/(common|rare|epic)_act[1-6]$/
  // The act gates, in order: each completed one moves a team an act on.
  let GATES = ['act1_spark/smeltery', 'act2_smeltery/foundry', 'act3_slime_brass/seal', 'act4_nether/wakes', 'act5_blaze/gate']
  let ROLLS = 200
  // Items the audit map (tools/audit/progression.jsonc "expect") places in
  // each act from II on; a table for act N must hold none of acts N+1..VI.
  let EXPECT = {
    2: ['minecraft:iron_ingot', 'minecraft:copper_ingot', 'minecraft:gold_ingot', 'minecraft:emerald', 'minecraft:obsidian',
      'create:andesite_alloy', 'create:iron_sheet', 'create:shaft', 'create:cogwheel', 'create:mechanical_press',
      'create:mechanical_mixer', 'minecraft:anvil', 'minecraft:hopper', 'minecraft:piston', 'minecraft:shears',
      'tconstruct:smeltery_controller', 'waystones:waystone', 'waystones:warp_stone', 'farmersdelight:cooking_pot',
      'farmersdelight:skillet', 'starcrumbs:wayfinder_village', 'starcrumbs:wayfinder_dungeon', 'minecraft:compass'],
    3: ['create:brass_ingot', 'create:zinc_ingot', 'create:precision_mechanism', 'create:electron_tube', 'minecraft:slime_ball',
      'tconstruct:sky_slime_ball', 'tconstruct:slimesteel_ingot', 'tconstruct:earth_slime_sapling', 'tconstruct:sky_slime_sapling',
      'botania:mana_pool', 'botania:runic_altar', 'botania:rune_water', 'botania:rune_earth', 'botania:rune_air',
      'dimdungeons:block_portal_keyhole', 'starcrumbs:nether_sigil', 'createaddition:straw'],
    4: ['minecraft:quartz', 'minecraft:blaze_rod', 'minecraft:diamond', 'minecraft:lapis_lazuli', 'minecraft:enchanting_table',
      'minecraft:netherite_ingot', 'minecraft:budding_amethyst', 'tconstruct:cobalt_ingot', 'gateways:gate_pearl',
      'irons_spellbooks:arcane_essence', 'irons_spellbooks:cinder_essence', 'mysticalagriculture:prosperity_shard',
      'create:blaze_burner', 'apotheosis:gem_cutting_table', 'starcrumbs:wakening_ember', 'minecraft:enchanted_book'],
    5: ['tconstruct:manyullyn_ingot', 'tconstruct:knightslime_ingot', 'tconstruct:cinderslime_ingot', 'tconstruct:blazing_bone',
      'tconstruct:blazewood', 'botania:terrasteel_ingot', 'botania:terra_plate', 'minecraft:end_portal_frame',
      'minecraft:netherite_upgrade_smithing_template', 'draconicevolution:draconium_ingot', 'draconicevolution:draconium_core'],
    6: ['minecraft:elytra', 'minecraft:shulker_shell', 'tconstruct:ender_slime_ball', 'tconstruct:dragon_scale',
      'ae2:certus_quartz_crystal', 'ae2:fluix_crystal', 'ae2:controller', 'draconicevolution:wyvern_core',
      'draconicevolution:awakened_draconium_ingot', 'minecraft:dragon_breath', 'minecraft:end_stone']
  }

  let warned = {}

  function isWildPos(level, pos) {
    return String(level.dimension) == 'minecraft:overworld' && Math.hypot(pos.x + 0.5, pos.z + 0.5) > RADIUS
  }

  // 'epic' | 'rare' | 'common' for a wild table, 'dig' for archaeology, or
  // null when the table is not a wild one (left alone).
  function classify(table) {
    let i = table.indexOf(':')
    if (i < 0) return null
    let ns = table.substring(0, i)
    let path = table.substring(i + 1)
    if (TIER_BY_ID[table]) return TIER_BY_ID[table]
    if (ns == 'minecraft' ? !/^(chests|archaeology)\//.test(path) : WILD_NAMESPACES.indexOf(ns) < 0) {
      if (ns != 'starcrumbs' && ns != 'minecraft' && !warned[ns]) {
        warned[ns] = true
        console.info(`wilds_loot: tables of ${ns} are not in WILD_NAMESPACES, left alone (first: ${table})`)
      }
      return null
    }
    // IDAS spells it "archeology".
    if (/archa?eology|suspicious/.test(path)) return 'dig'
    for (let k = 0; k < TIER_PATTERNS.length; k++) if (TIER_PATTERNS[k][0].test(path)) return TIER_PATTERNS[k][1]
    return 'common'
  }

  // The act of the player's team: 1 + the act gates done in order; the stages
  // the gates grant are a floor in case the quest file is not loaded.
  function actOf(player) {
    let act = 1
    try {
      let file = ServerQuestFile.INSTANCE
      let ids = global.littleStarQuestIds || {}
      if (file != null) {
        let data = file['getOrCreateTeamData(net.minecraft.world.entity.Entity)'](player)
        let want = {}
        GATES.forEach((k, i) => { if (ids[k]) want[String(ids[k]).toUpperCase()] = i })
        let done = [false, false, false, false, false]
        file.getAllChapters().forEach(ch => ch.getQuests().forEach(q => {
          let code = String(q.codeString).replace(/[^0-9a-fA-F]/g, '').toUpperCase()
          if (want[code] !== undefined && data.isCompleted(q)) done[want[code]] = true
        }))
        while (act <= 5 && done[act - 1]) act++
      }
    } catch (err) {
      console.warn(`wilds_loot: act lookup failed: ${err}`)
    }
    let stages = player.stages
    if (stages.has('end')) act = Math.max(act, 6)
    else if (stages.has('blaze')) act = Math.max(act, 5)
    else if (stages.has('nether')) act = Math.max(act, 4)
    return act
  }

  // The table a container should roll for this player, or null to keep it.
  function targetFor(table, act, brushable) {
    let m = TABLE_RE.exec(table)
    if (m) return `starcrumbs:wilds/${m[1]}_act${act}` == table ? null : `starcrumbs:wilds/${m[1]}_act${act}`
    if (table == 'starcrumbs:wilds/dig') return null
    let tier = classify(table)
    if (tier == null) return null
    if (brushable || tier == 'dig') return brushable ? 'starcrumbs:wilds/dig' : `starcrumbs:wilds/common_act${act}`
    return `starcrumbs:wilds/${tier}_act${act}`
  }


  function swap(event) {
    let level = event.level
    if (level.isClientSide() || !isWildPos(level, event.block.pos)) return
    let be = event.block.entity
    if (be == null || typeof be.setLootTable !== 'function') return
    let tag = be.saveWithoutMetadata()
    let table = String(tag.getString('LootTable'))
    if (!table) return
    let player = event.player
    if (player == null) return
    let brushable = be instanceof BrushableBlockEntity
    let target = targetFor(table, actOf(player), brushable)
    if (!target) return
    be.setLootTable(new ResourceLocation(target), tag.getLong('LootTableSeed'))
    be.setChanged()
    if (brushable) return
    // The stage feeds the wilds quests and the album sticker wilds_first_chest.
    if (!player.stages.has('wilds_chest')) {
      player.stages.add('wilds_chest')
      player.setStatusMessage(Text.translate('starcrumbs.wilds.chest.first').gold())
    }
  }

  BlockEvents.rightClicked(event => swap(event))
  BlockEvents.broken(event => swap(event))

  // ---- selftest -------------------------------------------------------------

  function roll(server, table, times) {
    let level = server.overworld()
    let lootTable = server.getLootData().getLootTable(new ResourceLocation(table))
    let rolls = []
    for (let i = 0; i < times; i++) {
      let params = new LootParams.Builder(level)
        .withParameter(LootContextParams.ORIGIN, new Vec3(RADIUS * 2, 120, 0))
        .create(LootContextParamSets.CHEST)
      let ids = []
      lootTable.getRandomItems(params).forEach(stack => ids.push(String(stack.id)))
      rolls.push(ids)
    }
    return rolls
  }

  function selftest(server) {
    let results = []
    let check = (name, test) => {
      let ok = false
      try { ok = !!test() } catch (err) { results.push(`TEST FAIL wilds ${name} (threw ${err})`); return }
      results.push(`${ok ? 'TEST PASS' : 'TEST FAIL'} wilds ${name}`)
    }
    let seen = {}
    for (let act = 1; act <= 6; act++) {
      let later = []
      for (let k = act + 1; k <= 6; k++) later = later.concat(EXPECT[k])
      TIERS.forEach(tier => {
        let table = `starcrumbs:wilds/${tier}_act${act}`
        let rolls = roll(server, table, ROLLS)
        let ids = {}
        let empty = 0
        rolls.forEach(r => { if (r.length == 0) empty++; r.forEach(id => { ids[id] = true; seen[id] = true }) })
        let bad = later.filter(id => ids[id])
        check(`${table} rolls loot every time`, () => empty == 0)
        check(`${table} holds nothing from a later act${bad.length ? ' (' + bad.join(' ') + ')' : ''}`, () => bad.length == 0)
      })
    }
    check('relics roll somewhere', () => seen['starcrumbs:relic_wind_feather'] && seen['starcrumbs:relic_moon_idol'] && seen['starcrumbs:relic_drift_crown'])
    check('guides roll somewhere', () => seen['starcrumbs:wild_chart'] && seen['starcrumbs:wayfinder_village'])
    check('dig rolls exactly one item', () => roll(server, 'starcrumbs:wilds/dig', ROLLS).every(r => r.length == 1))
    check('treasure tables are epic', () => classify('integrated_villages:chests/oasis/oasis_treasure') == 'epic' && classify('idas:chests/castle/castle_throne') == 'epic')
    check('libraries are rare', () => classify('integrated_villages:chests/tavern/tavern_library') == 'rare')
    check('unknown wild tables are common', () => classify('idas:chests/some_new_house/some_new_house') == 'common')
    // P13-L29: a sample of L26's real template tables, one per rule.
    let contract = {
      'integrated_villages:chests/marketstead_village/marketstead_village_tomb': 'epic',
      'idas:chests/ancient_statue/ancient_statue_treasure_desert': 'epic',
      'idas:chests/enchantingtower/enchantingtower_top': 'epic',
      'idas:chests/enchantingtower/enchantingtower_top_ars': 'epic',
      'idas:chests/wizardtower/wizardtower_top': 'epic',
      'idas:chests/tinkers_workshop/tinkers_workshop_vault': 'epic',
      'idas:chests/tinkers_workshop/tinkers_workshop_tools': 'rare',
      'integrated_villages:chests/tavern_village/tavern_village_create': 'rare',
      'idas:chests/abandonedhouse/abandonedhouse_create': 'rare',
      'idas:chests/minescreate': 'rare',
      'idas:chests/bazaar/bazaar': 'rare',
      'minecraft:house_1': 'rare',
      'minecraft:chests/village/village_cartographer': 'rare',
      'idas:chests/enchantingtower/enchantingtower_basic_ars': 'common',
      'idas:chests/bazaar/bazaar_food': 'common',
      'minecraft:chests/village/village_plains_house': 'common',
      'idas:archeology/suspicious_gravel_snifferhenge': 'dig',
      'dungeons_arise:chests/heavenly_rider/heavenly_rider_normal': null
    }
    let wrong = Object.keys(contract).filter(id => classify(id) !== contract[id])
    check(`the L26 template tables get their tier${wrong.length ? ' (' + wrong.join(' ') + ')' : ''}`, () => wrong.length == 0)
    check('vanilla chests swap, other mods do not', () => classify('minecraft:chests/village/village_butcher') == 'common' && classify('dimdungeons:chests/chestloot_basic_easy') == null && classify('minecraft:entities/zombie') == null)
    check('a swapped chest follows the opener act', () => targetFor('starcrumbs:wilds/rare_act2', 5, false) == 'starcrumbs:wilds/rare_act5' && targetFor('starcrumbs:wilds/rare_act5', 5, false) == null)
    check('brushed blocks roll the dig table', () => targetFor('idas:archaeology/whatever', 3, true) == 'starcrumbs:wilds/dig')
    check('only far overworld blocks are wild', () => {
      let level = server.overworld()
      return isWildPos(level, { x: 1200, z: 0 }) && !isWildPos(level, { x: 500, z: 500 })
    })
    return results
  }

  ServerEvents.commandRegistry(event => {
    let { commands: Commands } = event
    event.register(Commands.literal('wilds')
      .then(Commands.literal('selftest').requires(source => source.hasPermission(2)).executes(ctx => {
        let server = ctx.source.getServer()
        let lines
        try { lines = selftest(server) } catch (err) { lines = [`TEST FAIL wilds selftest threw ${err}`] }
        lines.forEach(line => server.runCommandSilent(`say ${line}`))
        return 1
      })))
  })
})()
