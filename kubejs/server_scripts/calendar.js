// The moon calendar's start (D-307). Every night event follows the vanilla moon
// phase, day % 8 (0 Slime Moon, 1 Star Shower, 2 Iron Tide, 4 Arcane
// Convergence, 7 Comet Night; 3, 5 and 6 are quiet), and the sky, the HUD and
// the act scripts all read that one number, so they always agree. Vanilla
// starts every world on day 0, a full moon, which made night one a Slime Moon.
// A new world is moved forward to START_PHASE once, on its first load, so its
// calendar opens on a thin crescent: two quiet nights for the tour, then the
// Comet (a mystery until Act 5), the Slime Moon and the Star Shower.
// Table: docs/knowledge/progression-chains.md#moon-calendar-one-event-per-phase.
// server.persistentData.calendarStart holds the day the world's calendar opened
// on (0 for worlds made before D-307); global.calendar.day gives days since then.
;(() => {
  let DAY = 24000
  let START_PHASE = 5
  let FRESH_TICKS = 1200   // a world younger than this, in game ticks, is new
  let KEY = 'calendarStart'

  function start(server) {
    let data = server.persistentData
    return data.contains(KEY) ? data.getInt(KEY) : 0
  }

  ServerEvents.loaded(event => {
    let server = event.server
    if (server.persistentData.contains(KEY)) return
    let level = server.overworld()
    let fresh = level.getLevelData().getGameTime() < FRESH_TICKS
    let open = 0
    if (fresh) {
      open = START_PHASE
      server.runCommandSilent(`time add ${START_PHASE * DAY}`)
    }
    server.persistentData.putInt(KEY, open)
    console.info(`calendar: ${fresh ? `new world, opened on day ${open}` : 'older world, kept day 0'}`)
  })

  global.calendar = {
    DAY: DAY,
    START_PHASE: START_PHASE,
    // Days since the world's calendar opened: 0 on the first day.
    day: (server, dayTime) => Math.floor(dayTime / DAY) - start(server)
  }
})()
