// priority: 90
// Littlestar's sticker album (docs/knowledge/little-star.md, D-241).
// Stickers, pages and triggers come from tools/album/album.jsonc through the
// generated album_data.js; this file only runs them. One album per island
// (Skyblock Builder team), so friends on one island fill it together.
//
// State: server.persistentData.littleStar
//   album: { <island id>: { <sticker key>: { day, who } } }   the one truth
//   moons: { <island id>: bitmask of moon phases seen at midnight }
// A sticker is shown in the quest book by the stage album_<key>: award() gives
// it to every island member online, and the sweep gives it to members who were
// away, so the FTB Quests stage task completes for everyone.
//
// API for other scripts: global.littleStar.album.award(player, key) (returns
// true when the sticker is new) and .count(player) (-1 without an island).
// Admin: /littlestar award|list|reset|say (the tour reset is in onboarding.js).
;(() => {
  let Skyblock = Java.loadClass('de.melanx.skyblockbuilder.data.SkyblockSavedData')
  let DATA = global.littleStarAlbumData
  let SWEEP_TICKS = 100
  let FALLEN_STAR = 'starcrumbs:fallen_star'
  let HER_NAMES = ['littlestar', 'little star', 'estrelinha']
  // Serene Shrubbery's #serene_shrubbery:hybrid_flowers (2.4.0): colours that
  // only come from cross-pollination, never from worldgen.
  let HYBRID_FLOWERS = ['orange_pansies', 'pink_pansies', 'sunset_foxglove', 'halloween_pansies',
    'halloween_hydrangea', 'halloween_foxglove', 'panola_pink_pansies', 'blue_frost_pansies',
    'sunrise_pansies', 'golden_lupine', 'sky_blue_lupine', 'manhattan_lights_lupine',
    'candy_mountain_foxglove', 'lavender_foxglove', 'pink_hydrangea', 'purple_hydrangea',
    'green_hydrangea'].map(id => `serene_shrubbery:${id}`)
  let BY_KEY = {}
  let BY_STAGE = []
  let BY_QUEST = {}
  DATA.stickers.forEach(s => {
    BY_KEY[s.key] = s
    if (s.trigger.stage) BY_STAGE.push(s)
    // One quest can earn several stickers (a boss page and "Uninvited Guests").
    ;(s.trigger.quests || []).forEach(id => {
      let hex = String(id).toUpperCase()
      ;(BY_QUEST[hex] = BY_QUEST[hex] || []).push(s.key)
    })
  })
  // P13-L27: a "planned" sticker has no hook yet, so it cannot be earned and
  // does not count toward a complete album until it is hooked.
  let TOTAL = DATA.stickers.filter(s => !s.planned).length

  function root(server) {
    let data = server.persistentData
    if (!data.contains('littleStar')) data.put('littleStar', {})
    let ls = data.getCompound('littleStar')
    if (!ls.contains('album')) ls.put('album', {})
    if (!ls.contains('moons')) ls.put('moons', {})
    return ls
  }

  function islandOf(player) {
    let team = Skyblock.get(player.server.overworld()).getTeamFromPlayer(player.getUuid())
    return team == null || team.isSpawn() ? null : String(team.getId())
  }

  function book(server, island) {
    let album = root(server).getCompound('album')
    if (!album.contains(island)) album.put(island, {})
    return album.getCompound(island)
  }

  // Other scripts react to a new sticker with album.onAward(fn): fn(player, key, n, island).
  let listeners = []

  function has(player, key) {
    let island = islandOf(player)
    return island != null && book(player.server, island).contains(key)
  }

  function count(player) {
    let island = islandOf(player)
    return island == null ? -1 : book(player.server, island).size()
  }

  function giveStage(player, key) {
    let stage = `album_${key}`
    if (player.stages.has(stage)) return
    player.stages.add(stage)
  }

  function membersOnline(server, island) {
    let out = []
    server.players.forEach(p => { if (islandOf(p) == island) out.push(p) })
    return out
  }

  function award(player, key) {
    try {
      if (!BY_KEY[key]) {
        console.warn(`little_star: unknown sticker ${key}`)
        return false
      }
      let server = player.server
      let island = islandOf(player)
      if (island == null) return false
      let b = book(server, island)
      if (b.contains(key)) return false
      b.put(key, { day: Math.floor(player.level.getDayTime() / 24000) + 1, who: String(player.getName().getString()) })
      let n = b.size()
      membersOnline(server, island).forEach(p => {
        giveStage(p, key)
        global.littleStar.say(p, `starcrumbs.album.${key}.line`, [], { jingle: true, sticker: key })
        if (n == TOTAL) global.littleStar.say(p, 'starcrumbs.album.line.complete', [], { hold: 100 })
        else if (DATA.milestones.indexOf(n) >= 0) global.littleStar.say(p, 'starcrumbs.album.line.milestone', [String(n)])
      })
      console.info(`little_star: island ${island} earned ${key} (${n}/${TOTAL}) via ${player.getName().getString()}`)
      listeners.forEach(fn => {
        try { fn(player, key, n, island) } catch (err) { console.error(`little_star: album listener failed on ${key}: ${err}`) }
      })
      return true
    } catch (err) {
      console.error(`little_star: award ${key} failed: ${err}`)
      return false
    }
  }

  // Moon phases seen at midnight on the overworld; all eight make "A Whole Moon".
  function noteMoon(player, island) {
    let level = player.level
    if (String(level.dimension) != 'minecraft:overworld') return
    let dayTime = level.getDayTime()
    let tod = dayTime % 24000
    if (tod < 17000 || tod >= 19000) return
    let moons = root(player.server).getCompound('moons')
    let mask = moons.getInt(island) | (1 << (Math.floor(dayTime / 24000) % 8))
    moons.putInt(island, mask)
    if (mask == 255) award(player, 'whole_moon')
  }

  function sweep(server) {
    server.players.forEach(player => {
      try {
        let island = islandOf(player)
        if (island == null) return
        // Members who were away get the island's stickers now.
        book(server, island).getAllKeys().forEach(key => giveStage(player, String(key)))
        BY_STAGE.forEach(s => { if (player.stages.has(s.trigger.stage)) award(player, s.key) })
        noteMoon(player, island)
      } catch (err) {
        console.error(`little_star: sweep failed for ${player.getName().getString()}: ${err}`)
      }
    })
  }

  let ticks = 0
  ServerEvents.tick(event => {
    if (++ticks < SWEEP_TICKS) return
    ticks = 0
    sweep(event.server)
  })

  // Quest triggers: a quest from the album's list completed by the island.
  FTBQuestsEvents.completed(event => {
    try {
      let code = String(event.object.codeString).replace(/[^0-9a-fA-F]/g, '').toUpperCase()
      let keys = BY_QUEST[code]
      if (!keys) return
      event.onlineMembers.forEach(p => keys.forEach(key => award(p, key)))
    } catch (err) {
      console.error(`little_star: album quest trigger failed: ${err}`)
    }
  })

  // A fallen star in the inventory: the first wish; renamed after her: a secret.
  // A hybrid flower in the inventory: the first cross-pollinated garden.
  PlayerEvents.inventoryChanged(event => {
    try {
      let item = event.item
      if (item == null) return
      if (HYBRID_FLOWERS.indexOf(String(item.id)) >= 0) {
        award(event.player, 'cross_pollinated')
        return
      }
      if (String(item.id) != FALLEN_STAR) return
      award(event.player, 'wish_caught')
      if (item.hasCustomHoverName()) {
        let name = String(item.getHoverName().getString()).trim().toLowerCase()
        if (HER_NAMES.indexOf(name) >= 0) award(event.player, 'her_name')
      }
    } catch (err) {
      console.error(`little_star: album inventory trigger failed: ${err}`)
    }
  })

  ServerEvents.commandRegistry(event => {
    let Commands = event.commands
    let Arguments = event.arguments
    let op = source => source.hasPermission(2)
    event.register(Commands.literal('littlestar')
      .then(Commands.literal('list').executes(ctx => {
        let player = ctx.source.getPlayerOrException()
        let island = islandOf(player)
        if (island == null) return 0
        let b = book(player.server, island)
        player.tell(`Album ${b.size()}/${TOTAL}: ${DATA.stickers.map(s => (b.contains(s.key) ? '+' : '-') + s.key).join(' ')}`)
        return 1
      }))
      .then(Commands.literal('award').requires(op)
        .then(Commands.argument('sticker', Arguments.STRING.create(event)).executes(ctx => {
          return award(ctx.source.getPlayerOrException(), Arguments.STRING.getResult(ctx, 'sticker')) ? 1 : 0
        })))
      .then(Commands.literal('say').requires(op)
        .then(Commands.argument('key', Arguments.STRING.create(event)).executes(ctx => {
          global.littleStar.say(ctx.source.getPlayerOrException(), Arguments.STRING.getResult(ctx, 'key'), [], { moment: true })
          return 1
        })))
      // Test only: empties the island's album and the trigger state of its
      // deeds (moons, feasts, pantry), takes the stages back from the members
      // online and resets their album chapter. Stickers whose trigger stage a
      // member still holds come back on the next sweep (5 s), lines included;
      // members offline keep their album_ stages.
      .then(Commands.literal('reset').requires(op).executes(ctx => {
        let player = ctx.source.getPlayerOrException()
        let island = islandOf(player)
        if (island == null) return 0
        let ls = root(player.server)
        ls.getCompound('album').put(island, {})
        ls.getCompound('moons').putInt(island, 0)
        ;['feasts', 'pantry'].forEach(name => { if (ls.contains(name)) ls.getCompound(name).remove(island) })
        membersOnline(player.server, island).forEach(p => {
          DATA.stickers.forEach(s => p.stages.remove(`album_${s.key}`))
          player.server.runCommandSilent(`ftbquests change_progress ${p.getName().getString()} reset ${DATA.chapter}`)
        })
        return 1
      })))
  })

  global.littleStar = global.littleStar || {}
  // questStickers(hex): the sticker keys a quest id earns (for selftests).
  let questStickers = hex => (BY_QUEST[String(hex).toUpperCase()] || []).slice()
  global.littleStar.album = { award: award, count: count, has: has, islandOf: islandOf, total: TOTAL, onAward: fn => listeners.push(fn), questStickers: questStickers, known: key => !!BY_KEY[key] }
})()
