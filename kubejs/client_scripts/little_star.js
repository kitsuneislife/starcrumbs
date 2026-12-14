// Littlestar's speech bubble, voice and sticker toast, on the client
// (docs/knowledge/little-star.md).
// The server sends a line (little_star/core.js, channel starcrumbs_star); here it
// is typed out in a bubble under the sky window with her chime voice: one
// syllable every second letter, never the same twice in a row, the note moving
// along a pentatonic scale from word to word (so she hums, never off-key),
// pauses on commas and full stops, a bright syllable on "!", a closing syllable
// at the end. Mood "sleepy" uses a slower, lower, softer bank that ends in a
// yawn. The player's voice setting (/littlestar voice) comes with every line:
// full (the above), simple (one note per word) or off (no syllables). Pressing
// sneak shows the whole line at once (holding it, as when bridging, does not).
// Finished lines are kept in chat with her face. When lines pile up, a finished
// line steps aside sooner, and past MAX_QUEUE waiting lines the oldest go
// straight to chat. A line that is not a key moment (quiet) skips the bubble
// and the voice and goes straight to chat.
// A line that earns a sticker also slides a small card in at the top right,
// under the coin and star counter (server_scripts/sky_hud.js).
// The bubble and the card pause while a screen is open or the HUD is hidden.
// Sounds play in the Voice/Speech category, so that slider is her volume.
// Sounds: kubejs/assets/starcrumbs/sounds.json, rendered by tools/sound/build.sh.
;(() => {
  let SoundEvent = Java.loadClass('net.minecraft.sounds.SoundEvent')
  let SoundSource = Java.loadClass('net.minecraft.sounds.SoundSource')
  let ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  let Minecraft = Java.loadClass('net.minecraft.client.Minecraft')
  let I18n = Java.loadClass('net.minecraft.client.resources.language.I18n')
  let FACE = new ResourceLocation('starcrumbs', 'textures/font/star_face.png')
  let STICKER = new ResourceLocation('starcrumbs', 'textures/gui/album/sticker.png')

  let SYLLABLES = ['ti', 'na', 'lu', 'pi']
  let SCALE = [-5, -3, 0, 2, 4, 7, 9]     // pentatonic, in semitones from G5
  // Per mood: typing speed, pitch factor, volume, and the sound-name prefix.
  let MOODS = {
    happy: { cpt: 1.5, pitch: 1, volume: 0.45, prefix: '' },
    sleepy: { cpt: 0.9, pitch: 0.84, volume: 0.32, prefix: 'sleepy_' }
  }
  let PAUSE_COMMA = 4, PAUSE_STOP = 8
  let HOLD = 70, FADE = 10                 // ticks a finished line stays, then fades
  let BACKLOG_HOLD = 20                    // the stay when more lines wait
  let MAX_QUEUE = 8                        // waiting lines kept for the bubble
  let POP_MS = 200                         // the bubble pops in over this long
  // The sky window and its date text take x 4..160, y 4..44 (sky_hud.js), so the
  // bubble starts below them; its name tab sticks 9 px above it.
  let X = 4, Y = 56, MAX_W = 170, PAD = 5, FACE_W = 22
  let INK = 0x4a2a10, PAPER = 0xfff6e4, EDGE = 0x6b3a0c, NAME_INK = 0xffd23a
  let CHAT_INK = '#ffe9a0'
  // Sticker card: top right, under the coin and star counter (y 4..40).
  let TOAST_W = 134, TOAST_H = 28, TOAST_Y = 44, TOAST_MS = 4000, TOAST_SLIDE_MS = 350

  let sounds = {}
  let queue = []
  let toasts = []
  let cur = null
  let toast = null
  let sneaking = false

  function sound(name) {
    if (!sounds[name]) sounds[name] = SoundEvent.createVariableRangeEvent(new ResourceLocation('starcrumbs', `star.${name}`))
    return sounds[name]
  }

  function play(name, pitch, volume) {
    let p = Client.player
    if (p == null || Client.level == null) return
    Client.level.playLocalSound(p.getX(), p.getY(), p.getZ(), sound(name), SoundSource.VOICE, volume, Math.max(0.5, Math.min(2, pitch)), false)
  }

  let pitchOf = note => Math.pow(2, SCALE[note] / 12) * cur.mood.pitch
  let isWordChar = ch => /[0-9A-Za-zÀ-ɏ]/.test(ch)
  let ease = p => 1 - Math.pow(1 - p, 3)

  // True while a screen is open or the HUD is hidden (F1): nothing runs then.
  function hidden() {
    if (Client.options.hideGui) return true
    try { return Minecraft.getInstance().screen != null } catch (err) { return false }
  }

  function wrap(text, maxW) {
    let font = Client.font
    let lines = []
    let line = ''
    String(text).split(' ').forEach(word => {
      let next = line == '' ? word : `${line} ${word}`
      if (line != '' && font.width(next) > maxW) {
        lines.push(line)
        line = word
      } else line = next
    })
    if (line != '') lines.push(line)
    return lines
  }

  function titleOf(key) {
    let k = `starcrumbs.album.${key}.title`
    if (I18n.exists(k)) return I18n.get(k)
    // No title key yet: show the sticker key as words ("wish_caught" -> "Wish caught").
    let words = String(key).replace(/_/g, ' ')
    return words.charAt(0).toUpperCase() + words.substring(1)
  }

  // An argument written "{lang.key}" is itself translated (quest titles).
  function componentOf(item) {
    let args = item.args.map(a => /^\{[a-z0-9_.]+\}$/.test(a) ? Text.translate(a.substring(1, a.length - 1)) : a)
    return Text.translate(item.key, args)
  }

  // Her line in chat, after her face glyph; plain if the styled copy fails.
  function record(comp) {
    try {
      let line = Text.of('').append(Text.of({ text: '\ue002', font: 'starcrumbs:hud', color: '#ffffff' })).append(Text.of(' '))
      line.append(comp.copy().color(parseInt(CHAT_INK.substring(1), 16)))
      Client.player.tell(line)
    } catch (err) {
      console.error(`little_star: chat record failed: ${err}`)
      Client.player.tell(comp)
    }
  }

  function start(item) {
    let comp = componentOf(item)
    let text = String(comp.getString())
    // Narrow windows or a large GUI scale: keep the bubble on screen.
    let screenW = Minecraft.getInstance().getWindow().getGuiScaledWidth()
    let maxW = Math.max(60, Math.min(MAX_W, screenW - X - PAD * 3 - FACE_W - 12))
    let lines = wrap(text, maxW)
    let width = 0
    lines.forEach(l => { width = Math.max(width, Client.font.width(l)) })
    cur = {
      comp: comp, text: text, lines: lines, width: width, mood: MOODS[item.mood] || MOODS.happy, voice: item.voice,
      shown: 0, budget: 0, letters: 0, prev: ' ', last: '',
      note: 2 + Math.floor(Math.random() * 3),
      wait: item.jingle ? 16 : 0, done: false, hold: item.hold > 0 ? item.hold : HOLD, held: item.hold > 0, fade: 0, t0: 0
    }
    if (item.jingle) play('sticker', 1, 0.7)
    if (item.sticker) toasts.push({ icon: item.icon, title: titleOf(item.sticker), t0: 0 })
  }

  function blip() {
    let pick
    do { pick = SYLLABLES[Math.floor(Math.random() * SYLLABLES.length)] } while (pick == cur.last)
    cur.last = pick
    play(cur.mood.prefix + pick, pitchOf(cur.note) * (0.98 + Math.random() * 0.04), cur.mood.volume)
  }

  function finish() {
    cur.done = true
    if (cur.voice != 'off') {
      let rise = cur.text.trim().endsWith('?') ? 1 : 0
      // The sleepy ending is a yawn that slides down by itself; it keeps its pitch.
      let p = cur.mood.prefix == '' ? pitchOf(Math.min(SCALE.length - 1, cur.note + rise)) : 1
      play(`${cur.mood.prefix}end`, p, cur.mood.volume + 0.1)
    }
    record(cur.comp)
  }

  function step() {
    if (Client.player == null) return
    // Sneak skips on the press only, so sneaking along an edge keeps her typing.
    let wasSneaking = sneaking
    sneaking = Client.player.isShiftKeyDown()
    if (hidden()) return
    if (cur == null) {
      if (queue.length > 0) start(queue.shift())
      return
    }
    if (cur.done) {
      // More lines waiting: a finished line steps aside sooner (a set hold stays).
      if (queue.length > 0 && !cur.held && cur.hold > BACKLOG_HOLD) cur.hold = BACKLOG_HOLD
      if (cur.hold > 0) cur.hold--
      else if (++cur.fade >= FADE) cur = null
      return
    }
    if (sneaking && !wasSneaking && cur.shown > 2) {
      cur.shown = cur.text.length
      finish()
      return
    }
    if (cur.wait > 0) { cur.wait--; return }
    cur.budget += cur.mood.cpt
    while (cur.budget >= 1 && cur.shown < cur.text.length) {
      let ch = cur.text.charAt(cur.shown)
      let next = cur.text.charAt(cur.shown + 1)
      cur.shown++
      cur.budget -= 1
      if (isWordChar(ch)) {
        let wordStart = !isWordChar(cur.prev)
        if (wordStart) {
          // A new word: the hum steps along the scale, mostly upward and back.
          let move = [-1, 0, 1, 1, -1][Math.floor(Math.random() * 5)]
          cur.note = Math.max(0, Math.min(SCALE.length - 1, cur.note + move))
        }
        if (cur.voice == 'full') {
          if (cur.letters++ % 2 == 0) blip()
        } else if (cur.voice == 'simple' && wordStart) blip()
      } else if (ch == ',' || ch == ';' || ch == ':') {
        cur.wait = PAUSE_COMMA
      } else if ((ch == '.' || ch == '!' || ch == '?') && !isWordChar(next)) {
        cur.wait = PAUSE_STOP
        // The emphasis syllable: a bright note on "!", never on a "!!" until its last.
        if (ch == '!' && next != '!' && cur.voice != 'off') play('bang', pitchOf(cur.note), cur.mood.volume + 0.1)
      }
      cur.prev = ch
      if (cur.wait > 0) { cur.budget = 0; break }
    }
    if (cur.shown >= cur.text.length) finish()
  }

  function argb(rgb, alpha) {
    return ((Math.round(alpha * 255) & 0xff) << 24) | rgb
  }

  // GuiGraphics.drawString has String/int, String/float and Component/int
  // overloads that JS numbers cannot pick between; name the float one.
  function drawText(g, str, x, y, color) {
    g['drawString(net.minecraft.client.gui.Font,java.lang.String,float,float,int,boolean)'](Client.font, String(str), x, y, color, false)
  }

  function draw(g) {
    let alpha0 = cur.done && cur.fade > 0 ? 1 - cur.fade / FADE : 1
    if (cur.t0 == 0) cur.t0 = Date.now()
    // Pop in: grows from 80% and slides down 6 px while it fades in.
    let pop = ease(Math.min(1, (Date.now() - cur.t0) / POP_MS))
    let alpha = alpha0 * pop
    if (alpha <= 0.05) return
    let lineH = 10
    let w = PAD + FACE_W + PAD + Math.max(cur.width, 40) + PAD + 1
    let h = Math.max(FACE_W + 2 * PAD - 2, cur.lines.length * lineH + 2 * PAD)
    let x = X, y = Y
    let edge = argb(EDGE, alpha), paper = argb(PAPER, alpha * 0.95)
    let pose = g.pose()
    pose.pushPose()
    let s = 0.8 + 0.2 * pop
    pose.translate(x, y - 6 * (1 - pop), 0)
    pose.scale(s, s, 1)
    pose.translate(-x, -y, 0)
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
    pose.pushPose()
    pose.translate(x + PAD - 1, y + (h - FACE_W) / 2, 0)
    pose.scale(2, 2, 1)
    g.blit(FACE, 0, 0, 0, 0, 11, 11, 11, 11)
    pose.popPose()
    // The typed part of each line.
    let left = Math.floor(cur.shown)
    let tx = x + PAD + FACE_W + PAD
    let ty = y + (h - cur.lines.length * lineH) / 2 + 1
    for (let i = 0; i < cur.lines.length && left > 0; i++) {
      let l = cur.lines[i]
      let part = l.substring(0, Math.min(l.length, left))
      drawText(g, part, tx, ty + i * lineH, argb(INK, alpha))
      left -= l.length + 1
    }
    // Her name on a small tab above the bubble.
    let name = Text.translate('starcrumbs.littlestar.name').getString()
    let nw = Client.font.width(name) + 6
    g.fill(x + w - nw - 6, y - 9, x + w - 6, y + 1, edge)
    drawText(g, name, x + w - nw - 3, y - 7, argb(NAME_INK, alpha))
    pose.popPose()
  }

  // Vanilla potion icons sit at the top right; sky_hud.js moves its counter
  // below them, so the card steps down by the same rows (26 px each).
  function effectRows() {
    try {
      let good = false, bad = false
      Client.player.getActiveEffects().forEach(e => {
        if (e.getEffect().isBeneficial()) good = true
        else bad = true
      })
      return (good ? 1 : 0) + (bad ? 1 : 0)
    } catch (err) { return 0 }
  }

  function drawToast(g, screenW) {
    if (toast == null) {
      if (toasts.length == 0) return
      toast = toasts.shift()
    }
    if (toast.t0 == 0) toast.t0 = Date.now()
    let age = Date.now() - toast.t0
    if (age >= TOAST_MS) { toast = null; return }
    // Slide in from the right edge, hold, slide back out.
    let into = ease(Math.min(1, age / TOAST_SLIDE_MS))
    let out = ease(Math.min(1, Math.max(0, age - (TOAST_MS - TOAST_SLIDE_MS)) / TOAST_SLIDE_MS))
    let slide = (1 - into) + out
    let x = Math.round(screenW - 4 - (TOAST_W + 4) * (1 - slide))
    let y = TOAST_Y + 26 * effectRows()
    let w = TOAST_W, h = TOAST_H
    g.fill(x + 1, y, x + w - 1, y + h, argb(EDGE, 1))
    g.fill(x, y + 1, x + w, y + h - 1, argb(EDGE, 1))
    g.fill(x + 2, y + 1, x + w - 2, y + h - 1, argb(PAPER, 0.97))
    g.fill(x + 1, y + 2, x + w - 1, y + h - 2, argb(PAPER, 0.97))
    // The gold sticker (32 px art at 24 px) with the sticker's item over it.
    let pose = g.pose()
    pose.pushPose()
    pose.translate(x + 4, y + 2, 0)
    pose.scale(0.75, 0.75, 1)
    g.blit(STICKER, 0, 0, 0, 0, 32, 32, 32, 32)
    pose.popPose()
    g.renderItem(Item.of(toast.icon), x + 8, y + 6)
    let tx = x + 32
    drawText(g, Text.translate('starcrumbs.littlestar.toast').getString(), tx, y + 6, argb(EDGE, 1))
    let title = Client.font.plainSubstrByWidth(toast.title, w - 32 - 6)
    drawText(g, title, tx, y + 16, argb(INK, 1))
  }

  NetworkEvents.dataReceived('starcrumbs_star', event => {
    try {
      let d = event.data
      let args = []
      let list = d.getList('args', 8)
      for (let i = 0; i < list.size(); i++) args.push(String(list.getString(i)))
      // Not a key moment: straight to chat, no bubble or voice (core.js isMoment).
      if (d.getBoolean('quiet')) {
        if (Client.player != null) record(componentOf({ key: String(d.getString('key')), args: args }))
        return
      }
      let voice = String(d.getString('voice'))
      queue.push({
        key: String(d.getString('key')), args: args, mood: String(d.getString('mood')), voice: voice == '' ? 'full' : voice,
        jingle: d.getBoolean('jingle'), hold: d.getInt('hold'),
        sticker: String(d.getString('sticker')), icon: String(d.getString('icon'))
      })
      // Too many waiting: the oldest go to chat (and their sticker card) without the bubble.
      while (queue.length > MAX_QUEUE && Client.player != null) {
        let old = queue.shift()
        record(componentOf(old))
        if (old.sticker) toasts.push({ icon: old.icon, title: titleOf(old.sticker), t0: 0 })
      }
    } catch (err) {
      console.error(`little_star: line received badly: ${err}`)
    }
  })

  ClientEvents.tick(event => {
    try { step() } catch (err) {
      console.error(`little_star: ${err}`)
      cur = null
    }
  })

  ClientEvents.paintScreen(event => {
    if (event.inventory || hidden()) return
    if (cur != null) {
      try { draw(event.graphics) } catch (err) {
        console.error(`little_star: draw failed: ${err}`)
        cur = null
      }
    }
    if (toast != null || toasts.length > 0) {
      try { drawToast(event.graphics, event.width) } catch (err) {
        console.error(`little_star: toast failed: ${err}`)
        toast = null
        toasts.length = 0
      }
    }
  })

  ClientEvents.loggedOut(event => {
    queue.length = 0
    toasts.length = 0
    cur = null
    toast = null
  })
})()
