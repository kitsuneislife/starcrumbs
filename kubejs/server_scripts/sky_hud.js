// P12 corner HUD (docs/knowledge/polish-p12.md, D-234 to D-238).
// A small text block in the top left, in the spirit of the clean Harvest
// Valley HUD: a 2x icon (sun, rain or storm by day, tonight's moon by night),
// the season and its day, the weekday and the time, the emeralds carried, and,
// on an event night, one coloured line naming it (or "something stirs" until
// the player's act unlocks it). The sky shows the same moon
// (kubejs/assets/minecraft/.../moon_phases.png).
// Drawn with the KubeJS Painter from the server, so it knows act stages; only
// objects whose content changed are sent again.
// Text: tools/strings.d/p12.jsonc. Art: tools/art/sky_art.py.
;(() => {
  const CHECK_TICKS = 20
  const NIGHT_FROM = 13000, NIGHT_TO = 23000
  const X = 4, Y = 4, TEXT_X = X + 36
  const EMERALD = Item.of('minecraft:emerald').getItem()
  const SeasonHelper = Java.loadClass('sereneseasons.api.season.SeasonHelper')
  const SEASON_INK = ['#9be36a', '#ffd75a', '#ff9a4a', '#bfe6ff']
  const CLOCK_INK = '#f4ead8'
  const CASH_INK = '#7ee08a'
  const MYSTERY_INK = '#b8a8c8'

  // Phase → event: which stage unlocks its name (null = always) and its ink.
  const EVENTS = {
    0: { stage: null, ink: '#8fe04a' },                  // Slime Moon, announced to all
    1: { stage: null, ink: '#ffe58a', clear: true },     // Star Shower needs a clear sky
    2: { stage: 'act2_iron_tide', ink: '#ff9a5a' },
    4: { stage: 'nether', ink: '#d08aff' },              // Arcane Convergence
    7: { stage: 'blaze', ink: '#ffb050' }                // Comet Night
  }
  const IDS = ['hud_icon', 'hud_date', 'hud_clock', 'hud_cash_icon', 'hud_cash', 'hud_event']
  const sent = {}   // player uuid → { object id → JSON last sent }

  function text(component, x, y) {
    return { type: 'text', x: x, y: y, z: 1, shadow: true, text: JSON.stringify(component), draw: 'ingame' }
  }

  function eventLine(player, phase, night, raining) {
    const ev = EVENTS[phase]
    if (ev == null) return null
    if (ev.stage != null && !player.stages.has(ev.stage)) {
      return { translate: 'modpack.sky.status.mystery', color: MYSTERY_INK }
    }
    const status = !night ? 'tonight' : ev.clear && raining ? 'clouded' : 'now'
    return { translate: `modpack.sky.status.${status}`, with: [{ translate: `modpack.sky.moon.${phase}` }], color: ev.ink }
  }

  // Every object the HUD should show now; null means "not shown".
  function objects(player) {
    const all = {}
    IDS.forEach(id => { all[id] = null })
    const level = player.level
    if (String(level.dimension) != 'minecraft:overworld') return all
    const dayTime = level.getDayTime()
    const tod = dayTime % 24000
    const day = Math.floor(dayTime / 24000)
    const night = tod >= NIGHT_FROM && tod < NIGHT_TO
    // From dawn on, "tonight" is the coming night.
    const phase = Math.floor((dayTime + 1000) / 24000) % 8
    const raining = level.isRaining()
    const icon = night ? `moon_${phase}` : level.isThundering() ? 'storm' : raining ? 'rain' : 'sun'
    all.hud_icon = { type: 'rectangle', x: X, y: Y, w: 32, h: 32, texture: `modpack:textures/gui/sky/${icon}.png`, draw: 'ingame' }

    const state = SeasonHelper.getSeasonState(level)
    const season = state.getSeason().ordinal()
    const seasonDays = Math.max(1, Math.floor(state.getSeasonDuration() / state.getDayDuration()))
    const seasonDay = state.getDay() % seasonDays + 1
    all.hud_date = text({ translate: `modpack.hud.season.${season}`, with: [String(seasonDay)], color: SEASON_INK[season] }, TEXT_X, Y + 3)

    // Day starts at 06:00 (tick 0); minutes step by ten, as on a Stardew clock.
    const hours = (Math.floor(tod / 1000) + 6) % 24
    const minutes = Math.floor((tod % 1000) * 6 / 1000) * 10
    const clock = `${hours < 10 ? '0' : ''}${hours}:${minutes < 10 ? '0' : ''}${minutes}`
    all.hud_clock = text({ translate: `modpack.hud.weekday.${day % 7}`, with: [clock], color: CLOCK_INK }, TEXT_X, Y + 14)

    all.hud_cash_icon = { type: 'item', x: TEXT_X - 1, y: Y + 24, w: 10, h: 10, item: 'minecraft:emerald', draw: 'ingame' }
    all.hud_cash = text({ text: String(player.inventory.countItem(EMERALD)), color: CASH_INK }, TEXT_X + 11, Y + 25)

    const line = eventLine(player, phase, night, raining)
    if (line != null) all.hud_event = text(line, X, Y + 36)
    return all
  }

  function refresh(player, force) {
    const id = String(player.getUUID())
    // A fresh player gets every object (removes included); later only changes.
    const fresh = force || sent[id] == null
    if (fresh) sent[id] = {}
    const last = sent[id]
    try {
      const changes = {}
      let any = false
      const now = objects(player)
      IDS.forEach(key => {
        const obj = now[key]
        const json = obj == null ? null : JSON.stringify(obj)
        if (!fresh && last[key] === json) return
        changes[key] = obj == null ? { remove: true } : obj
        last[key] = json
        any = true
      })
      if (any) player.paint(changes)
    } catch (err) {
      console.error(`sky_hud: paint failed for ${player.getName().getString()}: ${err}`)
    }
  }

  PlayerEvents.loggedIn(event => refresh(event.player, true))
  PlayerEvents.loggedOut(event => { delete sent[String(event.player.getUUID())] })

  let ticks = 0
  ServerEvents.tick(event => {
    if (++ticks < CHECK_TICKS) return
    ticks = 0
    event.server.getPlayerList().getPlayers().forEach(p => refresh(p, false))
  })
})()
