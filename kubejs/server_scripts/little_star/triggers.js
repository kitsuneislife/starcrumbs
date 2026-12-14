// priority: 80
// Littlestar's album triggers that need their own watching (docs/knowledge/little-star.md,
// section 2): the Star Shower, a year of feasts, the pantry, the stargazer and
// the rain that ends. Each ends in global.littleStar.album.award(player, key);
// album.js (priority 90, loaded first) owns the state and the stages.
//
// Cost: one tick counter, one pass every 20 ticks that returns early unless
// the overworld is in a window that matters; no per-tick player loops.
//
// State (server.persistentData.littleStar, beside album.js's own keys):
//   feasts: { <island id>: { <season>: almanac serial the festival was held in } }
//   pantry: { <island id>: { <season>: 1 } }
// The Star Shower walk and the stargazer counters live in memory only: a
// restart in the middle of a shower or a stare simply starts that deed over.
;(() => {
  let CHECK_TICKS = 20
  // Same night window and phase as act1_starfall.js (isShowerNight); that file
  // keeps no start or end signal, so the shower is derived from the same rules.
  let SHOWER_PHASE = 1
  let SHOWER_FROM = 13000
  let SHOWER_TO = 22000
  // Joining within this many ticks of dusk still counts as being there at the start.
  let SHOWER_GRACE = 400
  // Quiet moon phases (no event) and midnight, as in album.js noteMoon.
  let QUIET_PHASES = [5, 6]   // phase 3 is Wish Night since D-475 (wish_night.js)
  let MIDNIGHT_FROM = 17000
  let MIDNIGHT_TO = 19000
  // A look straight up is pitch -90; -80 leaves some slack. Samples are one second apart.
  let GAZE_PITCH = -80
  let GAZE_SAMPLES = 11
  let DAY_END = 12000

  let FESTIVAL_SEASONS = ['spring', 'summer', 'autumn', 'winter']
  // Quest ids of the four festival quests; the same table as seasons_almanac.js
  // (SHA-256 of "starcrumbs:quest/seasons_kitchen/<key>", stable while the keys are).
  let FESTIVAL_QUESTS = {
    '7204C6D0D9187A95': 'spring',
    '195F2CD04FC9F2A9': 'summer',
    '3B7F38EA8AE13D6C': 'autumn',
    '49838CFF736D15FB': 'winter'
  }

  // Pantry crops: one season each, a mature block broken in any season counts.
  // Serene Seasons' own *_crops tags overlap (wheat is summer and autumn, saplings
  // are everywhere) and say nothing of Farmer's Delight crops, so this short list
  // follows the Seeds table in docs/knowledge/hub-seasons-kitchen.md. age is the
  // fully grown value of the block's age property; null means the block itself is the fruit.
  let PANTRY_CROPS = {
    'minecraft:potatoes': { season: 'spring', age: 7 },
    'minecraft:carrots': { season: 'spring', age: 7 },
    'farmersdelight:onions': { season: 'spring', age: 7 },
    'farmersdelight:tomatoes': { season: 'summer', age: 3 },
    'farmersdelight:rice_panicles': { season: 'summer', age: 3 },
    'minecraft:melon': { season: 'summer', age: null },
    'minecraft:beetroots': { season: 'autumn', age: 3 },
    'minecraft:pumpkin': { season: 'autumn', age: null },
    'farmersdelight:cabbages': { season: 'winter', age: 7 },
    'minecraft:sweet_berry_bush': { season: 'winter', age: 3 }
  }

  function album() {
    return global.littleStar.album
  }

  function root(server) {
    let data = server.persistentData
    if (!data.contains('littleStar')) data.put('littleStar', {})
    return data.getCompound('littleStar')
  }

  function island(server, name, id) {
    let ls = root(server)
    if (!ls.contains(name)) ls.put(name, {})
    let all = ls.getCompound(name)
    if (!all.contains(id)) all.put(id, {})
    return all.getCompound(id)
  }

  function inOverworld(player) {
    return String(player.level.dimension) == 'minecraft:overworld'
  }

  function seesSky(player) {
    return player.level.canSeeSky(player.blockPosition().above())
  }

  // ---------------------------------------------------------- Star Shower
  // cand: uuid -> true for players who have been under open sky since dusk.
  let showerNight = -1
  let showerOn = false
  let cand = {}

  function checkShower(server, level, tod) {
    let day = Math.floor(level.getDayTime() / 24000)
    let on = level.getMoonPhase() == SHOWER_PHASE && tod >= SHOWER_FROM && tod <= SHOWER_TO && !level.isRaining()
    if (on) {
      if (showerNight != day) {
        showerNight = day
        cand = {}
      }
      let online = {}
      server.players.forEach(p => {
        let key = String(p.getUuid())
        online[key] = true
        let ok = inOverworld(p) && seesSky(p)
        if (tod <= SHOWER_FROM + SHOWER_GRACE) {
          if (ok) cand[key] = true
        } else if (cand[key] && !ok) {
          delete cand[key]
        }
      })
      // Anyone who went offline since the last check is out too.
      Object.keys(cand).forEach(key => { if (!online[key]) delete cand[key] })
      showerOn = true
      return
    }
    if (!showerOn) return
    showerOn = false
    // It ended with the night (past SHOWER_TO, same day), not by rain or by sleeping through it.
    if (level.getMoonPhase() == SHOWER_PHASE && tod > SHOWER_TO && tod < 24000 && showerNight == day) {
      server.players.forEach(p => {
        if (cand[String(p.getUuid())] && inOverworld(p) && seesSky(p)) album().award(p, 'star_shower')
      })
    }
    cand = {}
  }

  // ------------------------------------------------------------ Stargazer
  // gaze: uuid -> consecutive one-second samples looking straight up.
  let gaze = {}

  function checkStargazer(server, level, tod) {
    let phase = Math.floor((level.getDayTime() + 1000) / 24000) % 8
    let inWindow = tod >= MIDNIGHT_FROM && tod < MIDNIGHT_TO && QUIET_PHASES.indexOf(phase) >= 0 && !level.isRaining()
    server.players.forEach(p => {
      let key = String(p.getUuid())
      if (inWindow && inOverworld(p) && p.getXRot() <= GAZE_PITCH && seesSky(p)) {
        gaze[key] = (gaze[key] || 0) + 1
        if (gaze[key] == GAZE_SAMPLES) album().award(p, 'stargazer')
      } else if (gaze[key]) {
        delete gaze[key]
      }
    })
  }

  // ----------------------------------------------------------- After rain
  let wasRaining = false

  function checkRain(server, level, tod) {
    let raining = level.isRaining()
    if (wasRaining && !raining && tod < DAY_END) {
      server.players.forEach(p => {
        if (inOverworld(p) && seesSky(p)) album().award(p, 'after_rain')
      })
    }
    wasRaining = raining
  }

  // ----------------------------------------------------------------- tick
  let ticks = 0
  ServerEvents.tick(event => {
    if (++ticks < CHECK_TICKS) return
    ticks = 0
    try {
      let server = event.server
      let level = server.overworld()
      let tod = level.getDayTime() % 24000
      checkRain(server, level, tod)
      if (server.players.isEmpty()) return
      checkShower(server, level, tod)
      checkStargazer(server, level, tod)
    } catch (err) {
      console.error(`little_star: triggers tick failed: ${err}`)
    }
  })

  // -------------------------------------------------------- Year of feasts
  // seasons_almanac.js keeps only the latest festival serial per team, so the
  // history is kept here. A year is any four seasons in a row, each festival held.
  FTBQuestsEvents.completed(event => {
    try {
      let code = String(event.object.codeString).replace(/[^0-9a-fA-F]/g, '').toUpperCase()
      let season = FESTIVAL_QUESTS[code]
      if (!season) return
      let almanac = event.server.persistentData.getCompound('almanac')
      let serial = almanac.getInt('serial')
      event.onlineMembers.forEach(p => {
        let id = album().islandOf(p)
        if (id == null) return
        let held = island(event.server, 'feasts', id)
        held.putInt(season, serial)
        let min = serial
        let max = serial
        for (let i = 0; i < FESTIVAL_SEASONS.length; i++) {
          let s = FESTIVAL_SEASONS[i]
          if (!held.contains(s)) return
          min = Math.min(min, held.getInt(s))
          max = Math.max(max, held.getInt(s))
        }
        // Four different seasons within four serials in a row.
        if (max - min <= 3) album().award(p, 'year_of_feasts')
      })
    } catch (err) {
      console.error(`little_star: year_of_feasts failed: ${err}`)
    }
  })

  // --------------------------------------------------------------- Pantry
  BlockEvents.broken(event => {
    try {
      let crop = PANTRY_CROPS[String(event.block.id)]
      if (!crop) return
      let player = event.player
      if (player == null) return
      if (crop.age != null) {
        let props = event.block.properties
        let age = props == null ? null : props.get('age')
        if (age == null || Number(String(age)) < crop.age) return
      }
      let id = album().islandOf(player)
      if (id == null) return
      let pantry = island(player.server, 'pantry', id)
      if (pantry.contains(crop.season)) return
      pantry.putBoolean(crop.season, true)
      if (FESTIVAL_SEASONS.every(s => pantry.contains(s))) album().award(player, 'pantry')
    } catch (err) {
      console.error(`little_star: pantry failed: ${err}`)
    }
  })
})()
