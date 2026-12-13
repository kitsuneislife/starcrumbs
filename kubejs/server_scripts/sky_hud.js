// P12 moon plaque (docs/knowledge/polish-p12.md, D-234 to D-237).
// A wooden plaque hangs under the Stardew HUD (top right) and names tonight's
// moon: its icon, the phase's event or "???" until the player unlocks it, a
// status line, and an 8-pip strip of the moon calendar with tonight raised.
// The sky itself shows the same moon (kubejs/assets/minecraft/.../moon_phases.png).
// Drawn with the KubeJS Painter from the server, so it knows act stages; a
// player's plaque is repainted only when what it shows changes.
// Text: tools/strings.d/p12.jsonc. Art: tools/art/sky_art.py.
;(() => {
  const CHECK_TICKS = 20
  const NIGHT_FROM = 13000, NIGHT_TO = 23000
  // Stardew HUD at scale 1 is 96x76 GUI px with a 5 px margin (polish-p12.md).
  const LEFT = '$screenW - 101'
  const TOP = 79
  const INK = '#5b2a0c'
  const QUIET_PIP = '#6a7390'
  const LOCKED_PIP = '#8a7a6a'

  // Phase → event: which stage unlocks its name (null = always) and its colors.
  const EVENTS = {
    0: { stage: null, pip: '#7bd13a', ink: '#2f6a1c' },          // Slime Moon, announced to all
    1: { stage: null, pip: '#cfd8f0', ink: '#3a4a7a', clear: true }, // Star Shower needs a clear sky
    2: { stage: 'act2_iron_tide', pip: '#c8662a', ink: '#8a3a10' },
    4: { stage: 'nether', pip: '#a84ae0', ink: '#5a1a8a' },        // Arcane Convergence
    7: { stage: 'blaze', pip: '#ff8a2a', ink: '#a8400a' }          // Comet Night
  }
  const IDS = ['sky_plaque', 'sky_moon', 'sky_name', 'sky_status'].concat([0, 1, 2, 3, 4, 5, 6, 7].map(i => `sky_pip${i}`))
  const shown = {}   // player uuid → key of what the plaque shows
  let ticks = 0

  function text(key, color) {
    return JSON.stringify({ translate: key, color: color })
  }

  function unlocked(player, phase) {
    const ev = EVENTS[phase]
    return ev != null && (ev.stage == null || player.stages.has(ev.stage))
  }

  // What the plaque should show, as a small object plus a key that changes
  // only when the picture does.
  function view(player) {
    if (String(player.level.dimension) != 'minecraft:overworld') return { key: 'hidden' }
    const level = player.level
    const dayTime = level.getDayTime()
    const tod = dayTime % 24000
    // From dawn on, "tonight" is the next night.
    const phase = Math.floor((dayTime + 1000) / 24000) % 8
    const night = tod >= NIGHT_FROM && tod < NIGHT_TO
    const ev = EVENTS[phase]
    const open = unlocked(player, phase)
    let status = 'quiet'
    if (ev != null && !open) status = 'mystery'
    else if (ev != null && night && ev.clear && level.isRaining()) status = 'clouded'
    else if (ev != null) status = night ? 'now' : 'tonight'
    const pips = [0, 1, 2, 3, 4, 5, 6, 7].map(p => EVENTS[p] == null ? QUIET_PIP : unlocked(player, p) ? EVENTS[p].pip : LOCKED_PIP)
    return { key: `${phase}|${status}|${pips.join('')}`, phase: phase, status: status, open: open, pips: pips }
  }

  function paint(player, v) {
    if (v.key == 'hidden') {
      const gone = {}
      IDS.forEach(id => { gone[id] = { remove: true } })
      player.paint(gone)
      return
    }
    const ev = EVENTS[v.phase]
    const name = ev != null && !v.open ? 'modpack.sky.locked' : `modpack.sky.moon.${v.phase}`
    const statusInk = v.status == 'now' && ev != null ? ev.ink : '#8a5a2a'
    const objects = {
      sky_plaque: { type: 'rectangle', x: LEFT, y: TOP, w: 96, h: 38, texture: 'modpack:textures/gui/sky/plaque.png', draw: 'ingame' },
      sky_moon: { type: 'rectangle', x: `${LEFT} + 7`, y: TOP + 11, z: 1, w: 16, h: 16, texture: `modpack:textures/gui/sky/moon_${v.phase}.png`, draw: 'ingame' },
      sky_name: { type: 'text', x: `${LEFT} + 32`, y: TOP + 11, z: 1, scale: 0.75, text: text(name, ev != null && v.open ? ev.ink : INK), draw: 'ingame' },
      sky_status: { type: 'text', x: `${LEFT} + 32`, y: TOP + 19, z: 1, scale: 0.75, text: text(`modpack.sky.status.${v.status}`, statusInk), draw: 'ingame' }
    }
    for (let p = 0; p < 8; p++) {
      const now = p == v.phase
      objects[`sky_pip${p}`] = { type: 'rectangle', x: `${LEFT} + ${31 + p * 7}`, y: TOP + (now ? 29 : 30), z: 1, w: 6, h: now ? 4 : 2, color: v.pips[p], draw: 'ingame' }
    }
    player.paint(objects)
  }

  function refresh(player, force) {
    const v = view(player)
    const id = String(player.getUUID())
    if (!force && shown[id] == v.key) return
    shown[id] = v.key
    try {
      paint(player, v)
    } catch (err) {
      console.error(`sky_hud: paint failed for ${player.getName().getString()}: ${err}`)
    }
  }

  PlayerEvents.loggedIn(event => refresh(event.player, true))
  PlayerEvents.loggedOut(event => { delete shown[String(event.player.getUUID())] })

  ServerEvents.tick(event => {
    if (++ticks < CHECK_TICKS) return
    ticks = 0
    event.server.getPlayerList().getPlayers().forEach(p => refresh(p, false))
  })
})()
