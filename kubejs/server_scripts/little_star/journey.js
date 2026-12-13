// priority: 85
// Littlestar walks the whole journey with the team (docs/knowledge/little-star.md,
// section 8, lote F: LS-24..27). She says one warm beat when:
//   - an act gate quest completes (act 1..6: a look back, then a hint of the
//     next act's theme, two lines each), plus the Key of Six Acts, the
//     Fellowship, the walk home before the Last Gate, the victory, the
//     epilogue and "After the End";
//   - a side chapter is first entered (its first quest) and when it reaches its
//     capstone: bestiary, seasons and kitchen, market, co-op, dungeons, workshop;
//   - each of the four Ascension tiers is reached.
// And, called from act6_end.js rollCredits, her goodbye and the team's sticker
// counts (global.littleStar.journey.credits).
//
// Every beat is said once per island: server.persistentData.littleStar.journey
// [island][beat] = 1. Recipients are the island members online when it fires;
// a member who was away does not get the beat later. Quest ids come from the
// generated quest_ids.js (priority 100), so renaming a quest key in
// tools/quests only needs the key renamed here too.
//
// Pacing: act and finale beats are said at once; the small chapter lines wait
// until the island has had two quiet minutes since her last journey line.
// Not covered: Ascension tiers beyond IV have no quest or stage to react to.
;(() => {
  const QUIET_MS = 120000
  const EPILOGUE_DELAY_TICKS = 200

  const K = 'modpack.littlestar.journey.'
  // quest: 'chapter/quest' (as in tools/quests); lines: lang keys said in order.
  // major: said at once; others queue behind the island's quiet period.
  const BEATS = [
    // The six act gates: the act ends, the next begins.
    { id: 'act1', quest: 'act1_spark/smeltery', major: true, lines: ['act1.1', 'act1.2'] },
    { id: 'act2', quest: 'act2_smeltery/foundry', major: true, lines: ['act2.1', 'act2.2'] },
    { id: 'act3', quest: 'act3_slime_brass/seal', major: true, lines: ['act3.1', 'act3.2'] },
    { id: 'act4', quest: 'act4_nether/wakes', major: true, lines: ['act4.1', 'act4.2'] },
    { id: 'act5', quest: 'act5_blaze/gate', major: true, lines: ['act5.1', 'act5.2'] },
    { id: 'act6', quest: 'act6_end/island_runs', major: true, lines: ['act6.1', 'act6.2'] },
    // The finale, in order.
    { id: 'key', quest: 'act6_end/last_gate', major: true, lines: ['key'] },
    { id: 'fellowship', quest: 'finale/fellowship', major: true, lines: ['fellowship'] },
    { id: 'homeward', quest: 'finale/homeward', major: true, lines: ['homeward.1', 'homeward.2'] },
    { id: 'victory', quest: 'finale/last_gate', major: true, lines: ['victory.1', 'victory.2'] },
    { id: 'epilogue', quest: 'finale/epilogue', major: true, delay: EPILOGUE_DELAY_TICKS, lines: ['epilogue'] },
    { id: 'after', quest: 'finale/after', lines: ['after'] },
    // Side chapters: the first quest introduces the system once, the capstone closes it.
    { id: 'bestiary_in', quest: 'bestiary/intro', lines: ['bestiary.in'] },
    { id: 'bestiary_cap', quest: 'bestiary/trophy_wall', lines: ['bestiary.cap'] },
    { id: 'seasons_in', quest: 'seasons_kitchen/almanac', lines: ['seasons.in'] },
    { id: 'seasons_cap', quest: 'seasons_kitchen/slicer', lines: ['seasons.cap'] },
    { id: 'market_in', quest: 'market/stall', lines: ['market.in'] },
    { id: 'market_cap', quest: 'market/c_fluix', lines: ['market.cap'] },
    { id: 'coop_in', quest: 'coop/together', lines: ['coop.in'] },
    { id: 'coop_cap', quest: 'coop/end_pair', lines: ['coop.cap'] },
    { id: 'dungeons_in', quest: 'dungeons/intro', lines: ['dungeons.in'] },
    { id: 'dungeons_cap', quest: 'dungeons/guardian', lines: ['dungeons.cap'] },
    { id: 'workshop_in', quest: 'workshop/workshop_open', lines: ['workshop.in'] },
    { id: 'workshop_cap', quest: 'workshop/l16_reactor_grid', lines: ['workshop.cap'] },
    // Ascension tiers I..IV (the quests follow the stages ascended_1..4).
    { id: 'tier1', quest: 'ascension/tier1', lines: ['tier1'] },
    { id: 'tier2', quest: 'ascension/tier2', lines: ['tier2'] },
    { id: 'tier3', quest: 'ascension/tier3', lines: ['tier3'] },
    { id: 'tier4', quest: 'ascension/tier4', lines: ['tier4'] }
  ]

  const BY_QUEST = {}
  const ids = global.littleStarQuestIds || {}
  BEATS.forEach(b => {
    const hex = ids[b.quest]
    if (!hex) console.warn(`little_star: journey beat ${b.id} has no quest id for ${b.quest}`)
    else BY_QUEST[String(hex).toUpperCase()] = b
  })

  const nextFree = {}   // island -> epoch ms before which small lines wait

  function album() {
    return global.littleStar.album
  }

  function book(server, island) {
    const data = server.persistentData
    if (!data.contains('littleStar')) data.put('littleStar', {})
    const ls = data.getCompound('littleStar')
    if (!ls.contains('journey')) ls.put('journey', {})
    const journey = ls.getCompound('journey')
    if (!journey.contains(island)) journey.put(island, {})
    return journey.getCompound(island)
  }

  function membersOnline(server, island) {
    const out = []
    server.players.forEach(p => { if (album().islandOf(p) == island) out.push(p) })
    return out
  }

  function sayAll(server, island, keys, opts) {
    const members = membersOnline(server, island)
    keys.forEach(key => members.forEach(p => global.littleStar.say(p, K + key, [], opts)))
  }

  function fire(server, island, beat) {
    const now = Date.now()
    const free = nextFree[island] || 0
    const at = beat.major ? now + (beat.delay || 0) * 50 : Math.max(now, free)
    nextFree[island] = Math.max(free, at + QUIET_MS)
    const ticks = Math.round((at - now) / 50)
    const deliver = () => {
      try {
        sayAll(server, island, beat.lines, {})
      } catch (err) {
        console.error(`little_star: journey beat ${beat.id} failed: ${err}`)
      }
    }
    if (ticks <= 0) deliver()
    else server.scheduleInTicks(ticks, deliver)
  }

  FTBQuestsEvents.completed(event => {
    try {
      const code = String(event.object.codeString).replace(/[^0-9a-fA-F]/g, '').toUpperCase()
      const beat = BY_QUEST[code]
      if (!beat) return
      let first = null
      event.onlineMembers.forEach(p => { if (first == null) first = p })
      if (first == null) return
      const server = first.server
      // A player without an island (the hub) is their own audience of one.
      const island = album().islandOf(first) || `solo_${String(first.getUUID())}`
      const b = book(server, island)
      if (b.contains(beat.id)) return
      b.putInt(beat.id, 1)
      fire(server, island, beat)
    } catch (err) {
      console.error(`little_star: journey completion failed: ${err}`)
    }
  })

  // Called by act6_end.js rollCredits once the thanks are on screen, for the
  // player whose credits roll: her goodbye (the last line sleepy), then one
  // line per island member online with the island's gold stars.
  const GOODBYE_FROM = 100
  const GOODBYE_STEP = 140
  const COUNT_STEP = 100

  function credits(server, player) {
    const name = String(player.getName().getString())
    const island = album().islandOf(player)
    const later = (ticks, fn) => server.scheduleInTicks(ticks, () => {
      try {
        const target = server.getPlayerList().getPlayerByName(name)
        if (target != null) fn(target)
      } catch (err) {
        console.error(`little_star: credits line failed: ${err}`)
      }
    })
    const bye = ['credits.bye.1', 'credits.bye.2', 'credits.bye.3']
    bye.forEach((key, i) => later(GOODBYE_FROM + GOODBYE_STEP * i, target => {
      const last = i == bye.length - 1
      global.littleStar.say(target, K + key, [], last ? { mood: 'sleepy', hold: 100 } : {})
    }))
    if (island == null) return
    // Each member with the stickers they earned themselves (rewards.js), offline ones too.
    const counts = global.littleStar.rewards ? global.littleStar.rewards.memberCounts(server, island) : []
    const base = GOODBYE_FROM + GOODBYE_STEP * bye.length
    counts.forEach((m, i) => later(base + COUNT_STEP * i, target => {
      global.littleStar.say(target, `${K}credits.count`, [String(m.name), String(m.n)], {})
    }))
  }

  global.littleStar = global.littleStar || {}
  global.littleStar.journey = { credits: credits, beats: BEATS }
})()
