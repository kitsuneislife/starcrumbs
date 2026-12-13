// priority: 85
// Littlestar walks the whole journey with the team (docs/knowledge/little-star.md,
// section 8). She speaks only at the key moments, one short line each: when an
// act gate quest completes (acts 1..6), the Key of Six Acts, the Fellowship,
// the walk home before the Last Gate, the victory and the Ascension summit
// (tier IV). Side chapters and smaller steps speak through their own quests.
// Called from act6_end.js rollCredits: her goodbye and each member's stickers
// (global.littleStar.journey.credits).
//
// Every beat is said once per island: server.persistentData.littleStar.journey
// [island][beat] = 1. Recipients are the island members online when it fires.
// Quest ids come from the generated quest_ids.js (priority 100).
;(() => {
  const K = 'modpack.littlestar.journey.'
  // quest: 'chapter/quest' (as in tools/quests); line: one lang key.
  const BEATS = [
    { id: 'act1', quest: 'act1_spark/smeltery', line: 'act1' },
    { id: 'act2', quest: 'act2_smeltery/foundry', line: 'act2' },
    { id: 'act3', quest: 'act3_slime_brass/seal', line: 'act3' },
    { id: 'act4', quest: 'act4_nether/wakes', line: 'act4' },
    { id: 'act5', quest: 'act5_blaze/gate', line: 'act5' },
    { id: 'act6', quest: 'act6_end/island_runs', line: 'act6' },
    { id: 'key', quest: 'act6_end/last_gate', line: 'key' },
    { id: 'fellowship', quest: 'finale/fellowship', line: 'fellowship' },
    { id: 'homeward', quest: 'finale/homeward', line: 'homeward' },
    { id: 'victory', quest: 'finale/last_gate', line: 'victory' },
    { id: 'tier4', quest: 'ascension/tier4', line: 'tier4' }
  ]

  const BY_QUEST = {}
  const ids = global.littleStarQuestIds || {}
  BEATS.forEach(b => {
    const hex = ids[b.quest]
    if (!hex) console.warn(`little_star: journey beat ${b.id} has no quest id for ${b.quest}`)
    else BY_QUEST[String(hex).toUpperCase()] = b
  })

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

  function fire(server, island, beat) {
    membersOnline(server, island).forEach(p => global.littleStar.say(p, K + beat.line, [], { moment: true }))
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
    const bye = ['credits.bye.1', 'credits.bye.2']
    bye.forEach((key, i) => later(GOODBYE_FROM + GOODBYE_STEP * i, target => {
      const last = i == bye.length - 1
      global.littleStar.say(target, K + key, [], last ? { mood: 'sleepy', hold: 100, moment: true } : { moment: true })
    }))
    if (island == null) return
    // Each member with the stickers they earned themselves (rewards.js), offline ones too.
    const counts = global.littleStar.rewards ? global.littleStar.rewards.memberCounts(server, island) : []
    const base = GOODBYE_FROM + GOODBYE_STEP * bye.length
    counts.forEach((m, i) => later(base + COUNT_STEP * i, target => {
      global.littleStar.say(target, `${K}credits.count`, [String(m.name), String(m.n)], { moment: true })
    }))
  }

  global.littleStar = global.littleStar || {}
  global.littleStar.journey = { credits: credits, beats: BEATS }
})()
