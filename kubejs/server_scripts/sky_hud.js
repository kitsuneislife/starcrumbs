// P12 HUD (docs/knowledge/polish-p12.md, D-234 to D-239), in the spirit of the
// clean Harvest Valley HUD.
// Top left: a round sky window (its sky tinted by the time of day and the
// weather, the sun, the weather or tonight's moon centred in it), then the
// season and its day, the weekday and the time, and on an event night one coloured
// line naming it ("Something stirs tonight..." until the act unlocks it).
// Top right: the Market coin and the emeralds carried; it steps down below the
// vanilla potion icons when they show.
// The sky shows the same moon (kubejs/assets/minecraft/.../moon_phases.png).
// Drawn with the KubeJS Painter from the server, so it knows act stages; only
// objects whose content changed are sent again.
// Text: tools/strings.d/p12.jsonc. Art: tools/art/sky_art.py.
;(() => {
  const CHECK_TICKS = 20
  const NIGHT_FROM = 13000, NIGHT_TO = 23000
  const X = 4, Y = 4, WIN = 40, TEXT_X = X + WIN + 4
  const EMERALD = Item.of('minecraft:emerald').getItem()
  const SeasonHelper = Java.loadClass('sereneseasons.api.season.SeasonHelper')
  const SEASON_INK = ['#9be36a', '#ffd75a', '#ff9a4a', '#bfe6ff']
  const CLOCK_INK = '#f4ead8'
  const CASH_INK = '#ffe9a0'
  const MYSTERY_INK = '#b8a8c8'
  // Sky window tint by time of day: [from tick, clear sky, rainy sky].
  const SKY = [
    [0, '#e8a0b8', '#9a8a90'],      // sunrise
    [1000, '#7ab8f0', '#8a9ab0'],   // day
    [11000, '#d88aa8', '#9a8a90'],  // sunset
    [12500, '#8a5a9a', '#4a4660'],  // dusk
    [13500, '#2a3566', '#232a40'],  // night
    [22500, '#6a5a9a', '#4a4660'],  // before dawn
    [23500, '#e8a0b8', '#9a8a90']   // dawn
  ]

  // Phase → event: which stage unlocks its name (null = always) and its ink.
  const EVENTS = {
    0: { stage: null, ink: '#8fe04a' },                  // Slime Moon, announced to all
    1: { stage: null, ink: '#ffe58a', clear: true },     // Star Shower needs a clear sky
    2: { stage: 'act2_iron_tide', ink: '#ff9a5a' },
    4: { stage: 'nether', ink: '#d08aff' },              // Arcane Convergence
    7: { stage: 'blaze', ink: '#ffb050' }                // Comet Night
  }
  const IDS = ['hud_sky', 'hud_icon', 'hud_frame', 'hud_date', 'hud_clock', 'hud_event', 'hud_coin', 'hud_cash']
  const sent = {}   // player uuid → { object id → JSON last sent }

  function text(component, x, y, right) {
    const obj = { type: 'text', x: x, y: y, z: 1, shadow: true, text: JSON.stringify(component), draw: 'ingame' }
    if (right) obj.alignX = 'right'
    return obj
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

  function skyTint(tod, raining, thundering) {
    let row = SKY[0]
    SKY.forEach(r => { if (tod >= r[0]) row = r })
    if (thundering && row[0] == 1000) return '#5a6478'
    return raining ? row[2] : row[1]
  }

  // Vanilla draws beneficial effect icons at y 1 and harmful ones at y 27,
  // 24 px tall, from the right edge; the coin moves under whichever rows show.
  function coinTop(player) {
    let good = false, bad = false
    player.getActiveEffects().forEach(e => {
      if (!e.showIcon()) return
      if (e.getEffect().isBeneficial()) good = true
      else bad = true
    })
    return bad ? 55 : good ? 29 : Y
  }

  // Every object the HUD should show now; null means "not shown".
  function objects(player) {
    const all = {}
    IDS.forEach(id => { all[id] = null })
    const top = coinTop(player)
    all.hud_coin = { type: 'rectangle', x: -4, y: top, w: 12, h: 12, alignX: 'right', texture: 'modpack:textures/gui/coin.png', draw: 'ingame' }
    all.hud_cash = text({ text: String(player.inventory.countItem(EMERALD)), color: CASH_INK }, -19, top + 2, true)

    const level = player.level
    if (String(level.dimension) != 'minecraft:overworld') return all
    const dayTime = level.getDayTime()
    const tod = dayTime % 24000
    const day = Math.floor(dayTime / 24000)
    const night = tod >= NIGHT_FROM && tod < NIGHT_TO
    // From dawn on, "tonight" is the coming night.
    const phase = Math.floor((dayTime + 1000) / 24000) % 8
    const raining = level.isRaining()
    const thundering = level.isThundering()
    const state = SeasonHelper.getSeasonState(level)
    const season = state.getSeason().ordinal()

    all.hud_sky = { type: 'rectangle', x: X, y: Y, w: WIN, h: WIN, color: skyTint(tod, raining, thundering), texture: 'modpack:textures/gui/sky/window_sky.png', draw: 'ingame' }
    // Islands are all plains (D-007): Serene Seasons turns winter rain to snow.
    const weather = !night && (thundering ? 'storm' : raining ? (season == 3 ? 'snow' : 'rain') : null)
    const icon = night ? `moon_${phase}` : weather || 'sun'
    // Centred: the 12x12 icon at 2x inside the 20x20 window at 2x.
    all.hud_icon = { type: 'rectangle', x: X + 8, y: Y + 8, z: 1, w: 24, h: 24, texture: `modpack:textures/gui/sky/${icon}.png`, draw: 'ingame' }
    all.hud_frame = { type: 'rectangle', x: X, y: Y, z: 2, w: WIN, h: WIN, texture: `modpack:textures/gui/sky/window_${night ? 'night' : 'day'}.png`, draw: 'ingame' }

    const seasonDays = Math.max(1, Math.floor(state.getSeasonDuration() / state.getDayDuration()))
    const seasonDay = state.getDay() % seasonDays + 1
    all.hud_date = text({ translate: `modpack.hud.season.${season}`, with: [String(seasonDay)], color: SEASON_INK[season] }, TEXT_X, Y + 6)

    // Day starts at 06:00 (tick 0); minutes step by ten, as on a Stardew clock.
    const hours = (Math.floor(tod / 1000) + 6) % 24
    const minutes = Math.floor((tod % 1000) * 6 / 1000) * 10
    const clock = `${hours < 10 ? '0' : ''}${hours}:${minutes < 10 ? '0' : ''}${minutes}`
    all.hud_clock = text({ translate: `modpack.hud.weekday.${day % 7}`, with: [clock], color: CLOCK_INK }, TEXT_X, Y + 17)

    const line = eventLine(player, phase, night, raining)
    if (line != null) all.hud_event = text(line, TEXT_X, Y + 28)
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
