// The Debris Board (P9-L9, D-089): every win at The Ancient Forge counts for the
// winner's island, and a board on the hub's west plaque ranks the islands (D-323).
// The gateway runs `/act5 forge_win <summoner>` on completion
// (kubejs/data/starcrumbs/gateways/ancient_forge.json); gateways command at
// permission level 2, like the Last Gate's `/act6 victory`.
// `/act5 selftest` checks the board logic and the L9 recipe changes.
// Design: docs/knowledge/act5-blaze.md (Expansion, L9).
;(function () {
  let BoardSkyblock = Java.loadClass('de.melanx.skyblockbuilder.data.SkyblockSavedData')
  let CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag')
  let ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  let TagParser = Java.loadClass('net.minecraft.nbt.TagParser')
  let BOARD_TAG = 'starcrumbs_forge_board'
  let BOARD_ROWS = 8
  // On the hub's west plaque (global.commonsHub.board, D-323): flat on its face,
  // half size, no background, seen only from about 20 blocks (view_range).
  let BOARD_STYLE = '{billboard:"fixed",shadow:1b,line_width:200,background:0,view_range:0.3f,' +
    'transformation:{left_rotation:[0f,0f,0f,1f],right_rotation:[0f,0f,0f,1f],translation:[0f,0f,0f],scale:[0.5f,0.5f,0.5f]}}'

  // Co-op hub, "Forge Party" (coop.l9.jsonc): islanders within 32 blocks
  // of the summoner when the forge falls earn the stage with them.
  let PARTY_STAGE = 'coop_forge_party'
  let PARTY_RANGE_SQ = 32 * 32
  function forgeParty(server, summoner, islandId) {
    let sky = BoardSkyblock.get(server.overworld())
    let party = []
    server.players.forEach(p => {
      if (p.getUuid().equals(summoner.getUuid()) || String(p.level.dimension) != String(summoner.level.dimension)) return
      let team = sky.getTeamFromPlayer(p.getUuid())
      if (team == null || String(team.getId()) != islandId) return
      if (p.blockPosition().distSqr(summoner.blockPosition()) > PARTY_RANGE_SQ) return
      party.push(p)
    })
    if (party.length == 0) return 0
    party.push(summoner)
    party.forEach(p => {
      if (p.stages.has(PARTY_STAGE)) return
      p.stages.add(PARTY_STAGE)
      try {
        Java.loadClass('dev.ftb.mods.ftbquests.quest.task.StageTask').checkStages(p)
      } catch (err) {
        console.warn(`act5: stage task check skipped: ${err}`)
      }
    })
    return party.length
  }

  function boardData(server) {
    let data = server.persistentData
    if (!data.contains('act5ForgeBoard')) data.put('act5ForgeBoard', new CompoundTag())
    return data.getCompound('act5ForgeBoard')
  }

  function islandName(island) {
    try {
      let name = String(island.getName())
      if (name && name != 'null') return name
    } catch (err) { /* older API: fall back to the id */ }
    return String(island.getId()).substring(0, 8)
  }

  // Returns the island's new total, or -1 when the player has no island.
  function addWin(server, player) {
    let island = BoardSkyblock.get(server.overworld()).getTeamFromPlayer(player.getUuid())
    if (island == null || island.isSpawn()) return -1
    global.littleStar.album.award(player, 'forge_board')
    return recordWin(boardData(server), String(island.getId()), islandName(island))
  }

  // Adds one win for an island id on a board compound; returns the new total.
  function recordWin(board, id, name) {
    let entry = board.contains(id) ? board.getCompound(id) : new CompoundTag()
    entry.putString('name', name)
    entry.putInt('wins', entry.getInt('wins') + 1)
    board.put(id, entry)
    return entry.getInt('wins')
  }

  // Ranked [name, wins] pairs, most wins first, ties by name.
  function ranking(server) { return rankBoard(boardData(server)) }
  function rankBoard(board) {
    let rows = []
    board.getAllKeys().forEach(id => {
      let entry = board.getCompound(id)
      rows.push([String(entry.getString('name')), entry.getInt('wins')])
    })
    rows.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    return rows
  }

  // Replaces the board on the hub plaque with the current ranking.
  function refreshBoard(server) {
    let rows = ranking(server)
    let text = [{ translate: 'starcrumbs.act5.board.title', color: 'gold', bold: true }]
    if (rows.length == 0) text.push('\n', { translate: 'starcrumbs.act5.board.empty', color: 'gray' })
    rows.slice(0, BOARD_ROWS).forEach((row, i) => {
      text.push('\n', { text: `${i + 1}. `, color: i == 0 ? 'yellow' : 'white' }, { text: row[0] }, { text: ` · ${row[1]}`, color: 'gold' })
    })
    // Not the world spawn point: it sits off the hub (-8 64 24 measured), which
    // left the board floating in the open sky.
    let spot = global.commonsHub.board
    server.runCommandSilent(`execute in minecraft:overworld run kill @e[type=minecraft:text_display,tag=${BOARD_TAG}]`)
    // Built as a tag, not summon SNBT: the text must reach the entity as a
    // plain string tag holding the JSON component.
    // Yaw goes in as the Rotation tag: Rhino cannot see Entity.setYRot.
    let nbt = TagParser.parseTag(`{Rotation:[${spot.yaw}f,0f],` + BOARD_STYLE.substring(1))
    nbt.putString('text', JSON.stringify(text))
    let display = server.overworld().createEntity('minecraft:text_display')
    display.setPos(spot.x, spot.y, spot.z)
    display.mergeNbt(nbt)
    display.addTag(BOARD_TAG)
    display.spawn()
  }

  // Console checks for tools/tests/act5.txt: the board logic and the L9
  // recipe changes (act5_power.js) as loaded.
  function selftest(server) {
    let results = []
    let check = (name, test) => {
      let ok = false
      try { ok = test() } catch (err) { name = `${name} (threw ${err})` }
      results.push(`TEST ${ok ? 'PASS' : 'FAIL'} act5 ${name}`)
    }
    let board = new CompoundTag()
    recordWin(board, 'a', 'Beta')
    recordWin(board, 'b', 'Alpha')
    recordWin(board, 'a', 'Beta')
    recordWin(board, 'c', 'Gamma')
    let rows = rankBoard(board)
    check('debris board counts wins per island', () => board.getCompound('a').getInt('wins') == 2 && rows.length == 3)
    check('debris board ranks most wins first, ties by name', () => rows[0][0] == 'Beta' && rows[1][0] == 'Alpha' && rows[2][0] == 'Gamma')

    let recipes = server.getRecipeManager()
    let has = id => recipes.byKey(new ResourceLocation(id)).isPresent()
    check('blazing blood superheats a straw burner', () => has('starcrumbs:act5/blazing_blood_burning'))
    check('straws roll from sugar cane', () => has('starcrumbs:act5/straw_from_sugar_cane'))
    check('tinkers alloys do not mix in a basin', () => !has('createaddition:compat/tconstruct/manyullyn') && !has('createaddition:compat/tconstruct/blaze_blood'))
    check('no super enchanting template', () => !has('create_enchantment_industry:pressing/super_enchanting_template'))
    ;['alternator', 'electric_motor', 'tesla_coil'].forEach(machine => {
      check(`${machine} takes manyullyn`, () => {
        if (has(`createaddition:mechanical_crafting/${machine}`)) return false
        let recipe = recipes.byKey(new ResourceLocation(`starcrumbs:act5/${machine}`)).get()
        let found = false
        recipe.getIngredients().forEach(ing => { if (ing.test(Item.of('tconstruct:manyullyn_ingot'))) found = true })
        return found
      })
    })
    check('printer takes manyullyn', () => {
      let recipe = recipes.byKey(new ResourceLocation('create_enchantment_industry:crafting/printer')).get()
      let found = false
      recipe.getIngredients().forEach(ing => { if (ing.test(Item.of('tconstruct:manyullyn_ingot'))) found = true })
      return found
    })
    check('spout takes leather, not kelp', () => {
      let recipe = recipes.byKey(new ResourceLocation('create:crafting/kinetics/spout')).get()
      let leather = false
      let kelp = false
      recipe.getIngredients().forEach(ing => {
        if (ing.test(Item.of('minecraft:leather'))) leather = true
        if (ing.test(Item.of('minecraft:dried_kelp'))) kelp = true
      })
      return leather && !kelp
    })
    return results
  }

  ServerEvents.loaded(event => {
    try { refreshBoard(event.server) } catch (err) { console.error(`act5_forge_board: refresh failed: ${err}`) }
  })

  ServerEvents.commandRegistry(event => {
    let Commands = event.commands
    let Arguments = event.arguments
    event.register(Commands.literal('act5')
      .then(Commands.literal('forge_win').requires(source => source.hasPermission(2)).then(Commands.argument('player', Arguments.PLAYER.create(event)).executes(ctx => {
        let server = ctx.source.getServer()
        let player = Arguments.PLAYER.getResult(ctx, 'player')
        let wins = addWin(server, player)
        if (wins < 0) {
          player.tell(Text.translate('starcrumbs.act5.board.no_island').gray())
          return 0
        }
        let island = BoardSkyblock.get(server.overworld()).getTeamFromPlayer(player.getUuid())
        server.players.forEach(p => global.littleStar.say(p, 'starcrumbs.act5.board.win', [player.getName().getString(), islandName(island), String(wins)]))
        refreshBoard(server)
        forgeParty(server, player, String(island.getId()))
        return wins
      })))
      .then(Commands.literal('selftest').requires(source => source.hasPermission(2)).executes(ctx => {
        let server = ctx.source.getServer()
        let lines
        try { lines = selftest(server) } catch (err) { lines = [`TEST FAIL act5 selftest threw ${err}`] }
        lines.forEach(line => server.runCommandSilent(`say ${line}`))
        return 1
      }))
      .then(Commands.literal('forge_board').requires(source => source.hasPermission(2)).executes(ctx => {
        refreshBoard(ctx.source.getServer())
        return ranking(ctx.source.getServer()).length
      })))
  })
})()
