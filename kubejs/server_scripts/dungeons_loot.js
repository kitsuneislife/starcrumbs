// Dungeons hub (P9 lote L8). Design: docs/knowledge/hub-dungeons.md.
//   Artifacts are dungeon curios, never a Tinkers replacement: on every
//     server start the game rules below cap the strongest ones and switch
//     off the infinite food (food belongs to the seasons and the farm).
//   `/dungeons selftest` checks the act 4 dungeon loot tables, that an
//     Apotheosis affix lands on a real Tinkers tool and survives a stat
//     rebuild, and that the game rules took.
// Everything sits in one function scope so names never clash with other
// scripts (KubeJS shares one scope between server scripts).
;(() => {
  const ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  const LootParams = Java.loadClass('net.minecraft.world.level.storage.loot.LootParams')
  const LootContextParamSets = Java.loadClass('net.minecraft.world.level.storage.loot.parameters.LootContextParamSets')
  const LootContextParams = Java.loadClass('net.minecraft.world.level.storage.loot.parameters.LootContextParams')
  const Vec3 = Java.loadClass('net.minecraft.world.phys.Vec3')

  // Artifacts 9.x keeps its balance in game rules ("artifacts.<item>.<rule>").
  const ARTIFACT_RULES = {
    'artifacts.powerGlove.attackDamageBonus': 2,
    'artifacts.feralClaws.attackSpeedBonus': 20,
    'artifacts.crystalHeart.healthBonus': 4,
    'artifacts.vampiricGlove.maxHealingPerHit': 3,
    'artifacts.everlastingBeef.enabled': false,
    'artifacts.eternalSteak.enabled': false,
    'artifacts.rootedBoots.enabled': false
  }

  // Items that belong to acts 5 and 6 (or that skip a gate) and must never
  // come out of an act 4 dungeon chest.
  const FORBIDDEN = [
    'minecraft:shulker_box', 'minecraft:shulker_shell', 'minecraft:dragon_breath', 'minecraft:totem_of_undying',
    'minecraft:elytra', 'minecraft:nether_star', 'minecraft:beacon', 'minecraft:end_crystal',
    'minecraft:end_portal_frame', 'minecraft:ender_eye', 'minecraft:enchanted_golden_apple', 'minecraft:trident',
    'minecraft:netherite_ingot', 'minecraft:netherite_scrap', 'minecraft:ancient_debris', 'minecraft:netherite_sword',
    'dimdungeons:item_portal_key', 'dimdungeons:item_blank_advanced_key', 'dimdungeons:block_key_charger',
    'dimdungeons:item_blank_teleporter_key', 'artifacts:everlasting_beef', 'artifacts:eternal_steak', 'artifacts:rooted_boots'
  ]
  const TABLES = ['chestloot_advanced_easy', 'chestloot_advanced_hard', 'chestloot_crazy']
  const ROLLS = 200

  ServerEvents.loaded(event => {
    Object.keys(ARTIFACT_RULES).forEach(rule => event.server.runCommandSilent(`gamerule ${rule} ${ARTIFACT_RULES[rule]}`))
  })

  // Rolls a loot table `times` times at the world spawn; returns item ids.
  function roll(server, table, times) {
    let level = server.overworld()
    let lootTable = server.getLootData().getLootTable(new ResourceLocation('dimdungeons', `chests/${table}`))
    let ids = []
    for (let i = 0; i < times; i++) {
      let params = new LootParams.Builder(level)
        .withParameter(LootContextParams.ORIGIN, new Vec3(0, 200, 0))
        .create(LootContextParamSets.CHEST)
      lootTable.getRandomItems(params).forEach(stack => ids.push(String(stack.id)))
    }
    return ids
  }

  function selftest(server) {
    let results = []
    let check = (name, test) => {
      let ok = false
      try { ok = test() } catch (err) { name = `${name} (threw ${err})` }
      results.push(`TEST ${ok ? 'PASS' : 'FAIL'} dungeons ${name}`)
    }

    TABLES.forEach(table => {
      let ids = roll(server, table, ROLLS)
      check(`${table} rolls items`, () => ids.length > 0)
      let bad = FORBIDDEN.filter(id => ids.indexOf(id) >= 0)
      check(`${table} holds no act 5+ items${bad.length ? ' (' + bad.join(' ') + ')' : ''}`, () => bad.length == 0)
      check(`${table} rolls an artifact`, () => ids.some(id => id.indexOf('artifacts:') == 0))
    })

    // Apotheosis on Tinkers: a random-material pickaxe gets a rare affix set,
    // and the affixes stay after Tinkers rebuilds the tool's stats.
    let LootController = Java.loadClass('dev.shadowsoffire.apotheosis.adventure.loot.LootController')
    let LootCategory = Java.loadClass('dev.shadowsoffire.apotheosis.adventure.loot.LootCategory')
    let RarityRegistry = Java.loadClass('dev.shadowsoffire.apotheosis.adventure.loot.RarityRegistry')
    let AffixHelper = Java.loadClass('dev.shadowsoffire.apotheosis.adventure.affix.AffixHelper')
    let ToolBuildHandler = Java.loadClass('slimeknights.tconstruct.library.tools.helper.ToolBuildHandler')
    let ToolStack = Java.loadClass('slimeknights.tconstruct.library.tools.nbt.ToolStack')
    let random = server.overworld().getRandom()
    let pick = ToolBuildHandler.buildItemRandomMaterials(Item.of('tconstruct:pickaxe').getItem(), random)
    check('tinkers pickaxe has an apotheosis loot category', () => !LootCategory.forItem(pick).isNone())
    let rare = RarityRegistry.byLegacyId('rare').get()
    let affixed = LootController.createLootItem(pick, rare, random)
    let count = AffixHelper.getAffixes(affixed).size()
    check(`apotheosis puts affixes on a tinkers pickaxe (${count})`, () => count > 0)
    let rebuilt = affixed.copy()
    ToolStack.from(rebuilt).rebuildStats()
    check('affixes survive a tinkers stat rebuild', () => AffixHelper.getAffixes(rebuilt).size() == count)

    // Cataclysm: Spellbooks (act4_magic.js): the template recipe exists, the
    // blades and elytra chestplates are gone.
    let recipes = server.getRecipeManager()
    let has = id => recipes.byKey(new ResourceLocation(id)).isPresent()
    check('ignitium template is made from ignis fragments', () => has('modpack:act4/ignitium_template'))
    check('spellbook blades and elytra have no recipe', () => !has('cataclysm_spellbooks:murasama') &&
      !has('cataclysm_spellbooks:smithing/ignis_wizard_elyta') && !has('cataclysm_spellbooks:smithing/cursium_mage_elyta'))
    check('artifacts power glove is capped', () => server.runCommandSilent('gamerule artifacts.powerGlove.attackDamageBonus') == 2)
    return results
  }

  ServerEvents.commandRegistry(event => {
    let Commands = event.commands
    event.register(Commands.literal('dungeons')
      .requires(source => source.hasPermission(2))
      .then(Commands.literal('selftest').executes(ctx => {
        let server = ctx.source.getServer()
        let lines
        try { lines = selftest(server) } catch (err) { lines = [`TEST FAIL dungeons selftest threw ${err}`] }
        lines.forEach(line => server.runCommandSilent(`say ${line}`))
        return 1
      })))
  })
})()
