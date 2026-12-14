// priority: 85
// Littlestar as a guide (docs/knowledge/little-star.md section 8, lote G).
// Three things, all spoken through global.littleStar.say, never bossy:
//  1. Ask her: right-click in the air holding a fallen star, or /littlestar ask.
//     She answers with two lines: a nudge toward the next open quest of the
//     current act, then tonight's event if the player knows it, else the album
//     count (at the hub, with no album: tonight's sky).
//  2. Gentle hints: when an island completes no quest of its current act for
//     STALL_DAYS in-game days, she offers one hint of that act (once each), on
//     a calm day, at most one per in-game day, and only to members she has not
//     spoken to for 10 minutes (global.littleStar.quietFor).
//  3. First deaths: on each of the first three deaths, a comfort line and one
//     tip, once each, when the player has respawned. A void fall is no death
//     (Forgiving Void, void_rescue.js): the first one gets the edge tip on landing.
// State: player.persistentData.littleStarGuide {deaths, tips, pendingDeath,
// pendingTip}; server.persistentData.littleStar.guide.islands[island] {act,
// done, since, hintDay, hints<act>}. Admin: /littlestar guide reset (test only).
// Text: tools/strings.d/littlestar_guide.jsonc.
;(() => {
  let ServerQuestFile = Java.loadClass('dev.ftb.mods.ftbquests.quest.ServerQuestFile')
  let FALLEN_STAR = 'starcrumbs:fallen_star'
  let STALL_DAYS = 3          // in-game days without a completed quest of the act
  let CHECK_TICKS = 400       // stall check period
  let ASK_COOLDOWN_MS = 30000  // one answer per half minute; she is not a button
  let TALK_GAP_MS = 600000    // a hint waits for 10 minutes without any line of hers (core.js quietFor)
  let DAY_FROM = 1000, DAY_TO = 10000   // a calm hint falls in this part of the day
  let DEATH_LINES = 3
  let KEY = 'starcrumbs.littlestar.guide'
  // Quest chapters in play order; index 0 has no hints, 1 to 7 are the acts and the finale.
  let CHAIN = ['welcome', 'act1_spark', 'act2_smeltery', 'act3_slime_brass', 'act4_nether', 'act5_blaze', 'act6_end', 'finale']
  let ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI']
  let HINTS = [0, 4, 3, 2, 3, 3, 2, 2]   // hints per CHAIN index (lang keys hint.<index>.<n>)
  // Event nights as the sky HUD knows them (sky_hud.js EVENTS): the stage that
  // unlocks the name (null = always known) and whether rain hides it.
  let SKY = { 0: { stage: null }, 1: { stage: null, clear: true }, 2: { stage: 'act2_iron_tide' }, 3: { stage: null }, 4: { stage: 'nether' }, 7: { stage: 'blaze' } }
  let lastAsk = {}   // player uuid -> ms of the last answer

  function star() {
    return global.littleStar
  }

  // ---- state -------------------------------------------------------------

  function islandsOf(server) {
    let data = server.persistentData
    if (!data.contains('littleStar')) data.put('littleStar', {})
    let ls = data.getCompound('littleStar')
    if (!ls.contains('guide')) ls.put('guide', {})
    let guide = ls.getCompound('guide')
    if (!guide.contains('islands')) guide.put('islands', {})
    return guide.getCompound('islands')
  }

  function islandState(server, island) {
    let all = islandsOf(server)
    if (!all.contains(island)) all.put(island, {})
    return all.getCompound(island)
  }

  function playerState(player) {
    let pd = player.persistentData
    if (!pd.contains('littleStarGuide')) pd.put('littleStarGuide', {})
    return pd.getCompound('littleStarGuide')
  }

  function today(server) {
    return Math.floor(server.overworld().getDayTime() / 24000)
  }

  // ---- FTB Quests --------------------------------------------------------
  // ServerQuestFile.INSTANCE.getOrCreateTeamData(player) gives the team's
  // TeamData; TeamData.isCompleted(quest) and areDependenciesComplete(quest)
  // read its progress; Chapter.getFilename() and getQuests() list a chapter;
  // QuestObjectBase.getRawTitle() is "{lang key}" (getTitle is client only).

  // The first chapter of CHAIN with a required quest still open:
  // { index, done, open } (open: the first quest of it that can be tried now,
  // required ones first, or null). index -1 when everything is done.
  function progressOf(player) {
    let file = ServerQuestFile.INSTANCE
    if (file == null) return null
    let data = file['getOrCreateTeamData(net.minecraft.world.entity.Entity)'](player)
    let chapters = {}
    file.getAllChapters().forEach(ch => { chapters[String(ch.getFilename())] = ch })
    for (let i = 0; i < CHAIN.length; i++) {
      let ch = chapters[CHAIN[i]]
      if (ch == null) continue
      let done = 0
      let required = false
      let openRequired = null
      let openOptional = null
      ch.getQuests().forEach(q => {
        if (data.isCompleted(q)) {
          done++
          return
        }
        let optional = q.isOptional()
        if (!optional) required = true
        if (!q.isVisible(data) || !data.areDependenciesComplete(q)) return
        if (!optional && openRequired == null) openRequired = q
        else if (optional && openOptional == null) openOptional = q
      })
      if (required) return { index: i, done: done, open: openRequired != null ? openRequired : openOptional }
    }
    return { index: -1, done: 0, open: null }
  }

  // ---- ask her -----------------------------------------------------------

  function skyLine(player) {
    let level = player.level
    if (String(level.dimension) != 'minecraft:overworld') return null
    // From dawn on, "tonight" is the coming night (sky_hud.js).
    let phase = Math.floor((level.getDayTime() + 1000) / 24000) % 8
    let ev = SKY[phase]
    if (ev == null) return { key: `${KEY}.sky.quiet`, args: [] }
    if (ev.stage != null && !player.stages.has(ev.stage)) return { key: `${KEY}.sky.mystery`, args: [] }
    if (ev.clear && level.isRaining()) return { key: `${KEY}.sky.clouded`, args: [] }
    return { key: `${KEY}.sky.${phase}`, args: [] }
  }

  function nudgeLine(player) {
    let p = progressOf(player)
    if (p == null) return { key: `${KEY}.nudge.none`, args: [] }
    if (p.index < 0) return { key: `${KEY}.nudge.done`, args: [] }
    // The quest title is a lang key; the client translates "{key}" arguments
    // once it supports that (global.littleStar.keyArgs), else she stays general.
    if (p.open != null && star().keyArgs === true && /^\{[a-z0-9_.]+\}$/.test(String(p.open.getRawTitle()))) return { key: `${KEY}.nudge.try`, args: [String(p.open.getRawTitle())] }
    if (p.index == 0) return { key: `${KEY}.nudge.welcome`, args: [] }
    if (p.index >= ROMAN.length) return { key: `${KEY}.nudge.finale`, args: [] }
    return { key: `${KEY}.nudge.act`, args: [ROMAN[p.index]] }
  }

  function albumLine(player) {
    let album = star().album
    let n = album == null ? -1 : album.count(player)
    if (n < 0) return null
    if (n == 0) return { key: `${KEY}.album.empty`, args: [] }
    return { key: `${KEY}.album`, args: [String(n), String(album.total)] }
  }

  function candidate(fn, player) {
    try {
      return fn(player)
    } catch (err) {
      console.error(`little_star: guide line failed: ${err}`)
      return null
    }
  }

  // Two lines: the nudge toward the next quest first (what players ask her
  // for), then tonight's event if the island knows it, else the album count.
  // A failing source is skipped, so she always has something to say.
  function ask(player) {
    let id = String(player.getUuid())
    let now = Date.now()
    if (lastAsk[id] != null && now - lastAsk[id] < ASK_COOLDOWN_MS) return false
    lastAsk[id] = now
    let lines = []
    let nudge = candidate(nudgeLine, player)
    if (nudge != null) lines.push(nudge)
    let sky = candidate(skyLine, player)
    let event = sky != null && /\.sky\.\d$/.test(sky.key)
    let second = event ? sky : candidate(albumLine, player) || sky
    if (second != null) lines.push(second)
    if (lines.length == 0) lines.push({ key: `${KEY}.nudge.none`, args: [] })
    lines.forEach(l => star().say(player, l.key, l.args))
    return true
  }

  ItemEvents.rightClicked(event => {
    try {
      if (event.item.id != FALLEN_STAR || String(event.hand) != 'MAIN_HAND' || !event.player.isShiftKeyDown()) return
      // Sneak + use, anywhere: a plain click does nothing, so she is never called by
      // accident, and the cooldown absorbs the block and item events of one click.
      ask(event.player)
    } catch (err) {
      console.error(`little_star: guide ask failed: ${err}`)
    }
  })

  // ---- gentle hints after a stall -----------------------------------------

  function isCalm(player) {
    let level = player.level
    if (String(level.dimension) != 'minecraft:overworld' || level.isThundering()) return false
    let tod = level.getDayTime() % 24000
    return tod >= DAY_FROM && tod < DAY_TO
  }

  function stallCheck(server) {
    let album = star() == null ? null : star().album
    if (album == null) return
    let day = today(server)
    let seen = {}
    server.players.forEach(player => {
      try {
        let island = album.islandOf(player)
        if (island == null || seen[island]) return
        seen[island] = true
        let p = progressOf(player)
        if (p == null || p.index < 1) return
        let st = islandState(server, island)
        // Progress moved (a quest done, or a new act): restart the clock.
        if (!st.contains('act') || st.getInt('act') != p.index || st.getInt('done') != p.done) {
          st.putInt('act', p.index)
          st.putInt('done', p.done)
          st.putInt('since', day)
          return
        }
        if (day - Math.max(st.getInt('since'), st.getInt('hintDay')) < STALL_DAYS) return
        let mask = st.getInt(`hints${p.index}`)
        let n = 0
        for (let i = 1; i <= HINTS[p.index]; i++) {
          if ((mask & (1 << i)) == 0) { n = i; break }
        }
        if (n == 0) return
        let listeners = []
        server.players.forEach(m => {
          if (album.islandOf(m) != island || !isCalm(m)) return
          if (star().quietFor(m) < TALK_GAP_MS) return
          listeners.push(m)
        })
        if (listeners.length == 0) return
        st.putInt(`hints${p.index}`, mask | (1 << n))
        st.putInt('hintDay', day)
        listeners.forEach(m => {
          star().say(m, `${KEY}.hint.${p.index}.${n}`)
        })
        console.info(`little_star: island ${island} got hint ${p.index}.${n}`)
      } catch (err) {
        console.error(`little_star: stall check failed for ${player.getName().getString()}: ${err}`)
      }
    })
  }

  let ticks = 0
  ServerEvents.tick(event => {
    if (++ticks < CHECK_TICKS) return
    ticks = 0
    try {
      stallCheck(event.server)
    } catch (err) {
      console.error(`little_star: guide tick failed: ${err}`)
    }
  })

  // ---- first deaths --------------------------------------------------------

  // Tip numbers: 1 the grave keeps the items, 2 beds set the spawn, 3 edge
  // fences. A fall or the void gets the edge tip first.
  function pickTip(told, source) {
    let cause = String(source).replace(/^DamageSource \(|\)$/g, '')
    let order = /^(fall|outOfWorld|out_of_world)$/.test(cause) ? [3, 1, 2] : [1, 2, 3]
    for (let i = 0; i < order.length; i++) if ((told & (1 << order[i])) == 0) return order[i]
    return 0
  }

  EntityEvents.death(event => {
    try {
      let entity = event.entity
      if (String(entity.type) != 'minecraft:player') return
      let st = playerState(entity)
      let deaths = st.getInt('deaths') + 1
      st.putInt('deaths', deaths)
      if (deaths > DEATH_LINES) return
      let tip = pickTip(st.getInt('tips'), event.source)
      st.putInt('tips', st.getInt('tips') | (1 << tip))
      st.putInt('pendingDeath', deaths)
      st.putInt('pendingTip', tip)
    } catch (err) {
      console.error(`little_star: guide death failed: ${err}`)
    }
  })

  // She speaks once the player is back, not on the death screen.
  PlayerEvents.respawned(event => {
    try {
      let player = event.player
      let st = playerState(player)
      let death = st.getInt('pendingDeath')
      if (death == 0) return
      let tip = st.getInt('pendingTip')
      st.putInt('pendingDeath', 0)
      st.putInt('pendingTip', 0)
      let server = player.server
      let uuid = player.getUuid()
      server.scheduleInTicks(60, () => {
        let p = server.getPlayerList().getPlayer(uuid)
        if (p == null) return
        // One short line: the tip when there is one, else a comfort line.
        star().say(p, tip > 0 ? `${KEY}.tip.${tip}` : `${KEY}.death.${death}`)
      })
    } catch (err) {
      console.error(`little_star: guide respawn failed: ${err}`)
    }
  })

  // ---- void falls ----------------------------------------------------------

  // Forgiving Void catches a void fall, so it is no death (void_rescue.js,
  // D-330). The first one still earns the edge tip, said once the player has
  // landed; it counts as that tip told, not as a death.
  let LAND_POLL_TICKS = 10, LAND_POLLS = 60
  global.littleStarVoidFall = player => {
    try {
      let st = playerState(player)
      let told = st.getInt('tips')
      if ((told & (1 << 3)) != 0) return
      st.putInt('tips', told | (1 << 3))
      let server = player.server
      let uuid = player.getUuid()
      let polls = 0
      let wait = () => {
        let p = server.getPlayerList().getPlayer(uuid)
        if (p == null) return
        if (!p.onGround() && ++polls < LAND_POLLS) {
          server.scheduleInTicks(LAND_POLL_TICKS, wait)
          return
        }
        server.scheduleInTicks(40, () => {
          let q = server.getPlayerList().getPlayer(uuid)
          if (q != null) star().say(q, `${KEY}.tip.3`)
        })
      }
      server.scheduleInTicks(LAND_POLL_TICKS, wait)
    } catch (err) {
      console.error(`little_star: guide void fall failed: ${err}`)
    }
  }

  // ---- commands ------------------------------------------------------------

  ServerEvents.commandRegistry(event => {
    let Commands = event.commands
    let op = source => source.hasPermission(2)
    event.register(Commands.literal('littlestar')
      .then(Commands.literal('ask').executes(ctx => ask(ctx.source.getPlayerOrException()) ? 1 : 0))
      // Test only: forgets this player's death count and the island's hints.
      .then(Commands.literal('guide').requires(op)
        .then(Commands.literal('reset').requires(op).executes(ctx => {
          let player = ctx.source.getPlayerOrException()
          player.persistentData.put('littleStarGuide', {})
          delete lastAsk[String(player.getUuid())]
          let album = star().album
          let island = album == null ? null : album.islandOf(player)
          if (island != null) islandsOf(player.server).put(island, {})
          player.tell('Littlestar guide state reset.')
          return 1
        }))))
  })
})()
