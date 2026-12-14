// priority: 0
// Act V: burning-theme dungeons pay act 5 loot (P9-L9-T6, D-093).
//
// Dimensional Dungeons builds theme dungeons as BASIC dungeons, so their
// chests point at dimdungeons:chests/chestloot_basic_easy|hard, the act 3
// tables. The first time anyone opens such a chest or barrel inside a room
// of theme 1 (burning), it is pointed at starcrumbs:chests/act5_burning_easy|hard
// instead. Lootr keeps the table in "LootTable" and honours setLootTable,
// so per-player chests still roll once per player, from the new table.
//
//   `/act5 dungeon_selftest` rolls both tables and checks the swap map.
// Everything sits in one function scope so names never clash with other
// scripts.
;(function () {
  let DungeonData = Java.loadClass('com.catastrophe573.dimdungeons.dimension.DungeonData')
  let DungeonUtils = Java.loadClass('com.catastrophe573.dimdungeons.utils.DungeonUtils')
  let ChunkPos = Java.loadClass('net.minecraft.world.level.ChunkPos')
  let BlockPos = Java.loadClass('net.minecraft.core.BlockPos')
  let ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  let LootParams = Java.loadClass('net.minecraft.world.level.storage.loot.LootParams')
  let LootContextParamSets = Java.loadClass('net.minecraft.world.level.storage.loot.parameters.LootContextParamSets')
  let LootContextParams = Java.loadClass('net.minecraft.world.level.storage.loot.parameters.LootContextParams')
  let Vec3 = Java.loadClass('net.minecraft.world.phys.Vec3')
  let BURNING_THEME = 1
  let SWAP = {
    'dimdungeons:chests/chestloot_basic_easy': 'starcrumbs:chests/act5_burning_easy',
    'dimdungeons:chests/chestloot_basic_hard': 'starcrumbs:chests/act5_burning_hard'
  }
  // Act 6 items (and gate skips) that must never come out of these chests.
  let FORBIDDEN = [
    'minecraft:shulker_box', 'minecraft:shulker_shell', 'minecraft:dragon_breath', 'minecraft:elytra',
    'minecraft:nether_star', 'minecraft:beacon', 'minecraft:end_crystal', 'minecraft:end_portal_frame',
    'minecraft:ender_eye', 'minecraft:netherite_ingot', 'minecraft:netherite_upgrade_smithing_template',
    'dimdungeons:item_blank_teleporter_key'
  ]
  let ROLLS = 200

  // Theme of the dungeon room at a block position, or -1 outside a room.
  function themeAt(level, pos) {
    let room = DungeonData.get(level).getRoomAtPos(new ChunkPos(pos))
    return room == null ? -1 : room.theme
  }

  // The table a chest should roll instead, or null to leave it alone.
  function swapFor(table, theme) {
    return theme == BURNING_THEME && SWAP[table] ? SWAP[table] : null
  }

  BlockEvents.rightClicked(event => {
    let level = event.level
    if (level.isClientSide() || !DungeonUtils.isDimensionDungeon(level)) return
    let be = event.block.entity
    if (be == null || typeof be.setLootTable !== 'function') return
    let tag = be.saveWithoutMetadata()
    let table = String(tag.getString('LootTable'))
    if (!SWAP[table]) return
    let target = swapFor(table, themeAt(level, event.block.pos))
    if (!target) return
    be.setLootTable(new ResourceLocation(target), tag.getLong('LootTableSeed'))
    be.setChanged()
  })

  function roll(server, table, times) {
    let level = server.overworld()
    let lootTable = server.getLootData().getLootTable(new ResourceLocation(table))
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
      try { ok = !!test() } catch (err) { results.push(`TEST FAIL act5 ${name} (threw ${err})`); return }
      results.push(`${ok ? 'TEST PASS' : 'TEST FAIL'} act5 ${name}`)
    }
    Object.keys(SWAP).forEach(from => {
      let table = SWAP[from]
      let ids = roll(server, table, ROLLS)
      let bad = FORBIDDEN.filter(id => ids.indexOf(id) >= 0)
      check(`${table} rolls items`, () => ids.length > 0)
      check(`${table} holds no act 6 items${bad.length ? ' (' + bad.join(' ') + ')' : ''}`, () => bad.length == 0)
      check(`${table} rolls act 5 loot`, () => ids.some(id => id == 'create:blaze_cake' || id == 'tconstruct:blazing_blood_bucket'))
    })
    check('burning rooms swap the basic hard table', () => swapFor('dimdungeons:chests/chestloot_basic_hard', 1) == 'starcrumbs:chests/act5_burning_hard')
    check('other themes keep their tables', () => swapFor('dimdungeons:chests/chestloot_basic_easy', 0) == null && swapFor('dimdungeons:chests/chestloot_advanced_hard', 1) == null)
    check('dungeon room lookup answers', () => typeof themeAt(DungeonUtils.getDungeonWorld(server), new BlockPos(0, 64, 0)) == 'number')
    return results
  }

  ServerEvents.commandRegistry(event => {
    let { commands: Commands } = event
    event.register(Commands.literal('act5')
      .then(Commands.literal('dungeon_selftest').requires(source => source.hasPermission(2)).executes(ctx => {
        let server = ctx.source.getServer()
        let lines
        try { lines = selftest(server) } catch (err) { lines = [`TEST FAIL act5 dungeon selftest threw ${err}`] }
        lines.forEach(line => server.runCommandSilent(`say ${line}`))
        return 1
      })))
  })
})()
