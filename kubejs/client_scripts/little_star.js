// Littlestar's speech bubble and voice, on the client (docs/knowledge/little-star.md).
// The server sends a line (little_star/core.js, channel modpack_star); here it
// is typed out in a bubble under the sky window with her chime voice: one
// syllable every second letter, never the same twice in a row, the note moving
// along a pentatonic scale from word to word (so she hums, never off-key),
// pauses on commas and full stops, a closing syllable at the end. Sneak to show
// the whole line at once. Finished lines are kept in chat with her face.
// Sounds play in the Voice/Speech category, so that slider is her volume.
// Sounds: kubejs/assets/modpack/sounds.json, rendered by tools/sound/build.sh.
;(() => {
  const SoundEvent = Java.loadClass('net.minecraft.sounds.SoundEvent')
  const SoundSource = Java.loadClass('net.minecraft.sounds.SoundSource')
  const ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  const Serializer = Java.loadClass('net.minecraft.network.chat.Component$Serializer')
  const FACE = new ResourceLocation('modpack', 'textures/font/star_face.png')

  const SYLLABLES = ['ti', 'na', 'lu', 'pi']
  const SCALE = [-5, -3, 0, 2, 4, 7, 9]     // pentatonic, in semitones from G5
  const CHARS_PER_TICK = 1.5
  const PAUSE_COMMA = 4, PAUSE_STOP = 8
  const HOLD = 70, FADE = 10                 // ticks a finished line stays, then fades
  const VOICE_VOLUME = 0.45
  const X = 4, Y = 50, MAX_W = 170, PAD = 5, FACE_W = 22
  const INK = 0x4a2a10, PAPER = 0xfff6e4, EDGE = 0x6b3a0c, NAME_INK = 0xffd23a
  const CHAT_INK = '#ffe9a0'

  const sounds = {}
  const queue = []
  let cur = null

  function sound(name) {
    if (!sounds[name]) sounds[name] = SoundEvent.createVariableRangeEvent(new ResourceLocation('modpack', `star.${name}`))
    return sounds[name]
  }

  function play(name, pitch, volume) {
    const p = Client.player
    if (p == null || Client.level == null) return
    Client.level.playLocalSound(p.getX(), p.getY(), p.getZ(), sound(name), SoundSource.VOICE, volume, Math.max(0.5, Math.min(2, pitch)), false)
  }

  const pitchOf = note => Math.pow(2, SCALE[note] / 12)
  const isWordChar = ch => /[0-9A-Za-zÀ-ɏ]/.test(ch)

  function wrap(text) {
    const font = Client.font
    const lines = []
    let line = ''
    String(text).split(' ').forEach(word => {
      const next = line == '' ? word : `${line} ${word}`
      if (line != '' && font.width(next) > MAX_W) {
        lines.push(line)
        line = word
      } else line = next
    })
    if (line != '') lines.push(line)
    return lines
  }

  function start(item) {
    const comp = Text.translate(item.key, item.args)
    const text = String(comp.getString())
    const lines = wrap(text)
    let width = 0
    lines.forEach(l => { width = Math.max(width, Client.font.width(l)) })
    cur = {
      comp: comp, text: text, lines: lines, width: width,
      shown: 0, budget: 0, letters: 0, prev: ' ', last: '',
      note: 2 + Math.floor(Math.random() * 3),
      wait: item.jingle ? 16 : 0, done: false, hold: item.hold > 0 ? item.hold : HOLD, fade: 0
    }
    if (item.jingle) play('sticker', 1, 0.7)
  }

  function blip() {
    let pick
    do { pick = SYLLABLES[Math.floor(Math.random() * SYLLABLES.length)] } while (pick == cur.last)
    cur.last = pick
    play(pick, pitchOf(cur.note) * (0.98 + Math.random() * 0.04), VOICE_VOLUME)
  }

  function finish() {
    cur.done = true
    const rise = cur.text.trim().endsWith('?') ? 1 : 0
    play('end', pitchOf(Math.min(SCALE.length - 1, cur.note + rise)), VOICE_VOLUME + 0.1)
    const line = Serializer.fromJson(JSON.stringify(['', { text: '', font: 'modpack:hud', color: '#ffffff' }, { text: ' ' }]))
    line.append(cur.comp.copy().withStyle(s => s.withColor(Java.loadClass('net.minecraft.network.chat.TextColor').parseColor(CHAT_INK))))
    Client.player.tell(line)
  }

  function step() {
    if (cur == null) {
      if (queue.length > 0 && Client.player != null) start(queue.shift())
      return
    }
    if (cur.done) {
      if (cur.hold > 0) cur.hold--
      else if (++cur.fade >= FADE) cur = null
      return
    }
    if (Client.player.isShiftKeyDown() && cur.shown > 2) {
      cur.shown = cur.text.length
      finish()
      return
    }
    if (cur.wait > 0) { cur.wait--; return }
    cur.budget += CHARS_PER_TICK
    while (cur.budget >= 1 && cur.shown < cur.text.length) {
      const ch = cur.text.charAt(cur.shown)
      const next = cur.text.charAt(cur.shown + 1)
      cur.shown++
      cur.budget -= 1
      if (isWordChar(ch)) {
        if (!isWordChar(cur.prev)) {
          // A new word: the hum steps along the scale, mostly upward and back.
          const move = [-1, 0, 1, 1, -1][Math.floor(Math.random() * 5)]
          cur.note = Math.max(0, Math.min(SCALE.length - 1, cur.note + move))
        }
        if (cur.letters++ % 2 == 0) blip()
      } else if (ch == ',' || ch == ';' || ch == ':') {
        cur.wait = PAUSE_COMMA
      } else if ((ch == '.' || ch == '!' || ch == '?') && !isWordChar(next)) {
        cur.wait = PAUSE_STOP
      }
      cur.prev = ch
      if (cur.wait > 0) { cur.budget = 0; break }
    }
    if (cur.shown >= cur.text.length) finish()
  }

  function argb(rgb, alpha) {
    return ((Math.round(alpha * 255) & 0xff) << 24) | rgb
  }

  function draw(event) {
    const g = event.graphics
    const alpha = cur.done && cur.fade > 0 ? 1 - cur.fade / FADE : 1
    if (alpha <= 0.05) return
    const lineH = 10
    const w = PAD + FACE_W + PAD + Math.max(cur.width, 40) + PAD + 1
    const h = Math.max(FACE_W + 2 * PAD - 2, cur.lines.length * lineH + 2 * PAD)
    const x = X, y = Y
    const edge = argb(EDGE, alpha), paper = argb(PAPER, alpha * 0.95)
    // Rounded bubble: border, then paper inside.
    g.fill(x + 1, y, x + w - 1, y + h, edge)
    g.fill(x, y + 1, x + w, y + h - 1, edge)
    g.fill(x + 2, y + 1, x + w - 2, y + h - 1, paper)
    g.fill(x + 1, y + 2, x + w - 1, y + h - 2, paper)
    // Tail pointing up at the sky window.
    g.fill(x + 16, y - 3, x + 18, y, edge)
    g.fill(x + 15, y - 2, x + 20, y, edge)
    g.fill(x + 16, y - 1, x + 19, y + 1, paper)
    // Her face at 2x.
    const pose = g.pose()
    pose.pushPose()
    pose.translate(x + PAD - 1, y + (h - FACE_W) / 2, 0)
    pose.scale(2, 2, 1)
    g.blit(FACE, 0, 0, 0, 0, 11, 11, 11, 11)
    pose.popPose()
    // The typed part of each line.
    let left = Math.floor(cur.shown)
    const tx = x + PAD + FACE_W + PAD
    const ty = y + (h - cur.lines.length * lineH) / 2 + 1
    for (let i = 0; i < cur.lines.length && left > 0; i++) {
      const l = cur.lines[i]
      const part = l.substring(0, Math.min(l.length, left))
      g.drawString(Client.font, part, tx, ty + i * lineH, argb(INK, alpha), false)
      left -= l.length + 1
    }
    // Her name on a small tab above the bubble.
    const name = Text.translate('modpack.littlestar.name').getString()
    const nw = Client.font.width(name) + 6
    g.fill(x + w - nw - 6, y - 9, x + w - 6, y + 1, edge)
    g.drawString(Client.font, name, x + w - nw - 3, y - 7, argb(NAME_INK, alpha), false)
  }

  NetworkEvents.dataReceived('modpack_star', event => {
    const d = event.data
    const args = []
    const list = d.getList('args', 8)
    for (let i = 0; i < list.size(); i++) args.push(String(list.getString(i)))
    queue.push({ key: String(d.getString('key')), args: args, mood: String(d.getString('mood')), jingle: d.getBoolean('jingle'), hold: d.getInt('hold') })
  })

  ClientEvents.tick(event => {
    try { step() } catch (err) {
      console.error(`little_star: ${err}`)
      cur = null
    }
  })

  ClientEvents.paintScreen(event => {
    if (cur == null || event.inventory || Client.options.hideGui) return
    try { draw(event) } catch (err) {
      console.error(`little_star: draw failed: ${err}`)
      cur = null
    }
  })

  ClientEvents.loggedOut(event => {
    queue.length = 0
    cur = null
  })
})()
