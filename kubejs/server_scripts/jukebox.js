// priority: 70
// The Magic Jukebox (D-470 to D-476, docs/knowledge/jukebox.md).
//
// Right-click the Magic Jukebox with any record (the Starlit Records of
// tools/jukebox/discs.jsonc or a vanilla disc) to play it; right-click again to
// take it out. The record plays through the vanilla jukebox level events
// (1010 starts the client's streamed record at the block, with the
// "Now playing" line; 1011 stops it), so the client attenuates and stops it
// like a real jukebox. On top of that:
//   - a text display floats the song above the box: its name, then the synced
//     lyric line, read from local/starcrumbs/lyrics/<id>.json in the game
//     folder (built by tools/jukebox/music.ps1 from kitsuneislife's own .lrc files;
//     never in the repo). Without that file it shows the name all song long.
//   - Littlestar dances: a little star of particles hops round the box while
//     it plays, with notes, for players within 48 blocks.
//   - her lines: the "First Song" sticker the first time the island plays a
//     record, her own line for each Starlit Record the first time the island
//     hears it, the "Dance Party" sticker when two players listen together, and
//     "A Full Record Box" once the island has heard every Starlit Record.
// Discs reach players through global.jukebox.gift (Wish Night dawn gifts in
// wish_night.js, the festival stickers below, and the Market's record stall,
// which runs /jukebox gift <player>); the first gift of an island also brings
// the Magic Jukebox.
//
// State: server.persistentData.jukebox {boxes: {"dim|x|y|z": {dim, x, y, z,
// disc, desc, start, len, playing}}, islands: {<island>: {box, given: {id},
// heard: {id}}}}. Commands (op): /jukebox selftest | gift <player>.
;(() => {
  let ItemClass = Java.loadClass('net.minecraft.world.item.Item')
  let BlockPos = Java.loadClass('net.minecraft.core.BlockPos')
  let Registries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
  let ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  let AABBClass = Java.loadClass('net.minecraft.world.phys.AABB')
  let CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag')
  let TagParser = Java.loadClass('net.minecraft.nbt.TagParser')

  let JUKEBOX = 'starcrumbs:magic_jukebox'
  let DISC_TAG = 'minecraft:music_discs'
  let LYRICS_DIR = 'local/starcrumbs/lyrics'
  let TAG = 'starcrumbs_lyrics'
  let DISPLAY_STYLE = '{billboard:"center",shadow:1b,line_width:200,background:1073741824}'
  // Displays from an older script load (a /reload or a restart) carry another
  // epoch tag and are swept; a live box summons a fresh one on its next line.
  let EPOCH = `mjb_e${Math.floor(Math.random() * 1000000000)}`
  let TICK_EVERY = 4          // lyrics and the dance
  let REFRESH_EVERY = 40      // re-send the text even if unchanged (re-summons a swept display)
  let PARTY_EVERY = 40
  let SWEEP_EVERY = 200
  let WATCH_RANGE = 48        // particles only while someone can see them
  let PARTY_RANGE = 10
  let EVENT_PLAY = 1010, EVENT_STOP = 1011
  let GOLD = '#FFD966', CREAM = '#FFF6E0'
  let FESTIVALS = ['festival_spring', 'festival_summer', 'festival_autumn', 'festival_winter']

  let shown = {}      // box key -> text JSON last sent
  let lyricCache = {} // disc short id -> lines array, or false when there is no file
  let ticks = 0

  function discs() { return global.jukeboxDiscs || [] }
  function discById(short) { return discs().filter(d => d.id == short)[0] || null }
  function shortId(itemId) {
    let m = /^starcrumbs:disc_(.+)$/.exec(String(itemId))
    return m ? m[1] : null
  }
  function album() { return global.littleStar && global.littleStar.album }
  function say(player, key, args, opts) {
    if (global.littleStar && global.littleStar.say) global.littleStar.say(player, key, args || [], opts || {})
  }
  function award(player, key) {
    let a = album()
    if (a && a.known(key)) a.award(player, key)
  }

  // ---- state ---------------------------------------------------------------

  function root(server) {
    let data = server.persistentData
    if (!data.contains('jukebox')) data.put('jukebox', {})
    let jb = data.getCompound('jukebox')
    if (!jb.contains('boxes')) jb.put('boxes', {})
    if (!jb.contains('islands')) jb.put('islands', {})
    return jb
  }
  function boxes(server) { return root(server).getCompound('boxes') }

  // The island's album key, or the player's own key on the hub (no island yet).
  function islandKey(player) {
    let a = album()
    let island = a ? a.islandOf(player) : null
    return island != null ? island : `p_${player.getUuid()}`
  }
  function islandData(server, island) {
    let all = root(server).getCompound('islands')
    if (!all.contains(island)) all.put(island, {})
    let d = all.getCompound(island)
    if (!d.contains('given')) d.put('given', {})
    if (!d.contains('heard')) d.put('heard', {})
    return d
  }

  function now(server) { return Number(server.overworld().getLevelData().getGameTime()) }
  function boxKey(dim, x, y, z) { return `${dim}|${x}|${y}|${z}` }
  function sessionTag(b) {
    return `mjb_${String(b.getString('dim')).replace(/[^a-z0-9]/g, '_')}_${b.getInt('x')}_${b.getInt('y')}_${b.getInt('z')}`
  }
  function levelOf(server, dim) {
    let found = null
    server.getAllLevels().forEach(l => { if (String(l.dimension) == dim) found = l })
    return found
  }
  function keysOf(compound) {
    let out = []
    compound.getAllKeys().forEach(k => out.push(String(k)))
    return out
  }

  // ---- lyrics --------------------------------------------------------------

  // local/starcrumbs/lyrics/<id>.json: {"lines": [[ms, "text"], ...]} sorted by
  // ms, written by music.ps1 from an .lrc file. Read once per script load.
  function lyricsOf(short, dir) {
    if (short == null) return null
    if (lyricCache[short] !== undefined) return lyricCache[short] || null
    let lines = false
    let text = null
    try { text = JsonIO.readString(`${dir || LYRICS_DIR}/${short}.json`) } catch (err) { text = null }   // no file: no lyrics
    if (text != null) {
      try {
        let parsed = JSON.parse(String(text))
        lines = (parsed.lines || []).filter(l => l.length >= 2).map(l => [Number(l[0]), String(l[1])])
        if (lines.length == 0) lines = false
      } catch (err) {
        console.warn(`jukebox: lyrics for ${short} unreadable: ${err}`)
      }
    }
    lyricCache[short] = lines
    return lines || null
  }

  // Index of the line showing at ms, or -1 before the first.
  function lineAt(lines, ms) {
    let found = -1
    for (let i = 0; i < lines.length; i++) {
      if (lines[i][0] <= ms) found = i
      else break
    }
    return found
  }

  function textFor(b, ms) {
    let lines = lyricsOf(shortId(b.getString('disc')))
    let i = lines ? lineAt(lines, ms) : -1
    if (i < 0) return JSON.stringify([{ text: '♪ ', color: GOLD }, { translate: String(b.getString('desc')), color: CREAM }])
    let line = lines[i][1].trim()
    if (line == '') return JSON.stringify({ text: '♪ ♪', color: GOLD })
    return JSON.stringify([{ text: '♪ ', color: GOLD }, { text: line, color: CREAM }])
  }

  // The display is built as a tag and its text put as a plain string tag:
  // summon or data-merge SNBT made 1.20.1 log "Display entity Not a string"
  // (as act5_forge_board.js found). It is found again by its session tag in
  // the box's column.
  function findDisplay(level, b, tag) {
    let x = b.getInt('x'), y = b.getInt('y'), z = b.getInt('z')
    let found = null
    level.getEntitiesWithin(new AABBClass(x, y + 1, z, x + 1, y + 3.5, z + 1)).forEach(e => {
      if (found == null && String(e.type) == 'minecraft:text_display' && e.getTags().contains(tag)) found = e
    })
    return found
  }

  function setText(server, key, b, json, force) {
    if (!force && shown[key] === json) return
    let level = levelOf(server, String(b.getString('dim')))
    if (level == null) return
    let tag = sessionTag(b)
    let e = findDisplay(level, b, tag)
    if (e != null) {
      let nbt = new CompoundTag()
      nbt.putString('text', json)
      e.mergeNbt(nbt)
    } else {
      let nbt = TagParser.parseTag(DISPLAY_STYLE)
      nbt.putString('text', json)
      e = level.createEntity('minecraft:text_display')
      e.setPos(b.getInt('x') + 0.5, b.getInt('y') + 2.0, b.getInt('z') + 0.5)
      e.mergeNbt(nbt)
      e.addTag(TAG); e.addTag(EPOCH); e.addTag(tag)
      e.spawn()
    }
    shown[key] = json
  }

  // ---- playing -------------------------------------------------------------

  function start(level, x, y, z, itemId, who) {
    let server = level.server
    let stack = Item.of(itemId)
    let item = stack.item
    let dim = String(level.dimension)
    let key = boxKey(dim, x, y, z)
    let all = boxes(server)
    all.put(key, {})
    let b = all.getCompound(key)
    b.putString('dim', dim)
    b.putInt('x', x); b.putInt('y', y); b.putInt('z', z)
    b.putString('disc', String(itemId))
    b.putString('desc', `${item.getDescriptionId()}.desc`)
    b.putLong('start', now(server))
    b.putInt('len', item.getLengthInTicks())
    b.putBoolean('playing', true)
    level.levelEvent(EVENT_PLAY, new BlockPos(x, y, z), ItemClass.getId(item))
    delete shown[key]
    setText(server, key, b, textFor(b, 0), true)
    server.runCommandSilent(`execute in ${dim} run playsound minecraft:block.amethyst_block.chime record @a ${x + 0.5} ${y + 1} ${z + 0.5} 0.6 1.4`)
    if (who != null) heardBy(who, String(itemId))
    return b
  }

  // Littlestar and the album, for the player who put the record in.
  function heardBy(player, itemId) {
    let server = player.server
    award(player, 'first_song')
    let short = shortId(itemId)
    if (short == null || discById(short) == null) return
    let d = islandData(server, islandKey(player))
    let heard = d.getCompound('heard')
    if (heard.contains(short)) return
    heard.putBoolean(short, true)
    say(player, `starcrumbs.littlestar.disc.${short}`)
    if (discs().every(x => heard.contains(x.id))) award(player, 'record_box')
  }

  function dropDisc(server, b, onTop) {
    let x = b.getInt('x') + 0.5, y = b.getInt('y') + (onTop ? 1.1 : 0.5), z = b.getInt('z') + 0.5
    server.runCommandSilent(`execute in ${b.getString('dim')} run summon minecraft:item ${x} ${y} ${z} {Item:{id:"${b.getString('disc')}",Count:1b},PickupDelay:10,Motion:[0.0d,0.2d,0.0d]}`)
  }

  // Takes the record out (eject) or forgets a box whose block is gone (the
  // record drops where it stood); either way the music and the text stop.
  function stop(server, key, onTop) {
    let all = boxes(server)
    if (!all.contains(key)) return
    let b = all.getCompound(key)
    let level = levelOf(server, String(b.getString('dim')))
    if (level != null) level.levelEvent(EVENT_STOP, new BlockPos(b.getInt('x'), b.getInt('y'), b.getInt('z')), 0)
    dropDisc(server, b, onTop)
    server.runCommandSilent(`kill @e[type=minecraft:text_display,tag=${sessionTag(b)}]`)
    all.remove(key)
    delete shown[key]
  }

  // The song ran out: the record stays in, as in a vanilla jukebox.
  function finish(server, key, b) {
    b.putBoolean('playing', false)
    server.runCommandSilent(`kill @e[type=minecraft:text_display,tag=${sessionTag(b)}]`)
    delete shown[key]
  }

  function dance(server, level, b, elapsed) {
    let x = b.getInt('x') + 0.5, y = b.getInt('y'), z = b.getInt('z') + 0.5
    if (level.getNearestPlayer(x, y + 0.5, z, WATCH_RANGE, false) == null) return
    let step = elapsed / TICK_EVERY
    let angle = step * 0.45
    let hop = Math.abs(Math.sin(step * 0.9)) * 0.35
    let cx = (x + Math.cos(angle) * 0.85).toFixed(2), cy = (y + 1.3 + hop).toFixed(2), cz = (z + Math.sin(angle) * 0.85).toFixed(2)
    let dim = b.getString('dim')
    server.runCommandSilent(`execute in ${dim} run particle minecraft:end_rod ${cx} ${cy} ${cz} 0 0 0 0 1 normal`)
    server.runCommandSilent(`execute in ${dim} run particle minecraft:wax_on ${cx} ${cy} ${cz} 0.05 0.05 0.05 0 1 normal`)
    if (step % 4 == 0) {
      let colour = ((step / 4) % 24) / 24
      server.runCommandSilent(`execute in ${dim} run particle minecraft:note ${x} ${y + 1.15} ${z} ${colour.toFixed(3)} 0 0 1 0 normal`)
    }
  }

  function party(level, b) {
    let x = b.getInt('x') + 0.5, y = b.getInt('y') + 0.5, z = b.getInt('z') + 0.5
    let near = []
    level.getPlayers().forEach(p => { if (p.distanceToSqr(x, y, z) <= PARTY_RANGE * PARTY_RANGE) near.push(p) })
    if (near.length >= 2) near.forEach(p => award(p, 'dance_party'))
  }

  function tickBoxes(server, force, partyCheck) {
    let all = boxes(server)
    let t = now(server)
    keysOf(all).forEach(key => {
      try {
        let b = all.getCompound(key)
        let level = levelOf(server, String(b.getString('dim')))
        if (level == null) return
        let pos = new BlockPos(b.getInt('x'), b.getInt('y'), b.getInt('z'))
        if (!level.isLoaded(pos)) return
        if (String(level.getBlock(pos).id) != JUKEBOX) { stop(server, key, false); return }
        if (!b.getBoolean('playing')) return
        let elapsed = t - Number(b.getLong('start'))
        if (elapsed > b.getInt('len') + 20) { finish(server, key, b); return }
        setText(server, key, b, textFor(b, elapsed * 50), force)
        dance(server, level, b, elapsed)
        if (partyCheck) party(level, b)
      } catch (err) {
        console.error(`jukebox: box ${key} failed: ${err}`)
      }
    })
  }

  // ---- gifts ---------------------------------------------------------------

  // Which disc to give: the first disc with a new jukebox, else one the island
  // has not been given yet, else (only when allowDup) any, else none.
  function pickGift(given, all, withBox, allowDup) {
    let first = all.filter(d => d.first)[0]
    if (withBox && first && given.indexOf(first.id) < 0) return first.id
    let missing = all.filter(d => given.indexOf(d.id) < 0)
    if (missing.length) return missing[Math.floor(Math.random() * missing.length)].id
    if (allowDup && all.length) return all[Math.floor(Math.random() * all.length)].id
    return null
  }

  // reason: 'wish' | 'festival' | 'market'. Returns {jukebox, disc} given.
  function gift(player, reason) {
    let server = player.server
    let d = islandData(server, islandKey(player))
    let givenTag = d.getCompound('given')
    let withBox = !d.getBoolean('box')
    if (withBox) {
      d.putBoolean('box', true)
      player.give(Item.of(JUKEBOX))
    }
    let disc = pickGift(keysOf(givenTag), discs(), withBox, reason == 'market')
    if (disc != null) {
      givenTag.putBoolean(disc, true)
      player.give(Item.of(`starcrumbs:disc_${disc}`))
    }
    if (withBox) say(player, 'starcrumbs.littlestar.jukebox.arrived', [], { hold: 60, jingle: true })
    else if (disc != null && reason != 'wish') say(player, `starcrumbs.jukebox.gift.${reason}`)
    console.info(`jukebox: ${reason} gift to ${player.getName().getString()}: ${withBox ? 'jukebox, ' : ''}${disc || 'no disc'}`)
    return { jukebox: withBox, disc: disc }
  }

  // ---- events --------------------------------------------------------------

  ServerEvents.tags('item', event => {
    discs().forEach(d => event.add(DISC_TAG, `starcrumbs:disc_${d.id}`))
  })
  ServerEvents.tags('block', event => {
    event.add('minecraft:mineable/axe', JUKEBOX)
  })

  // A restart silences every record (the clients forgot them); the discs stay in.
  ServerEvents.loaded(event => {
    let all = boxes(event.server)
    keysOf(all).forEach(key => all.getCompound(key).putBoolean('playing', false))
  })

  // Returns true when the click is handled (the event is then cancelled
  // outside the try: KubeJS's cancel() exits the handler by throwing).
  function onClick(event) {
    if (String(event.hand) != 'MAIN_HAND') return false
    let player = event.player
    let block = event.block
    let level = block.level
    let server = event.server
    let key = boxKey(String(level.dimension), block.x, block.y, block.z)
    if (boxes(server).contains(key)) {
      stop(server, key, true)
      return true
    }
    let stack = player.mainHandItem
    if (stack.empty || !stack.hasTag(DISC_TAG)) return false
    start(level, block.x, block.y, block.z, String(stack.id), player)
    if (!player.isCreative()) stack.shrink(1)
    return true
  }

  BlockEvents.rightClicked(JUKEBOX, event => {
    let handled = false
    try { handled = onClick(event) } catch (err) { console.error(`jukebox: click failed: ${err}`) }
    if (handled) event.cancel()
  })

  BlockEvents.broken(JUKEBOX, event => {
    try {
      let block = event.block
      let key = boxKey(String(block.level.dimension), block.x, block.y, block.z)
      stop(event.server, key, false)
    } catch (err) {
      console.error(`jukebox: break failed: ${err}`)
    }
  })

  ServerEvents.tick(event => {
    ticks++
    if (ticks % TICK_EVERY != 0) return
    let server = event.server
    tickBoxes(server, ticks % REFRESH_EVERY == 0, ticks % PARTY_EVERY == 0)
    if (ticks % SWEEP_EVERY == 0) server.runCommandSilent(`kill @e[type=minecraft:text_display,tag=${TAG},tag=!${EPOCH}]`)
  })

  // A festival sticker brings a record from the festival band (Seasons hub).
  if (album() && album().onAward) {
    album().onAward((player, key) => {
      if (FESTIVALS.indexOf(key) >= 0) gift(player, 'festival')
    })
  }

  // ---- selftest ------------------------------------------------------------

  function selftest(server) {
    let results = []
    let check = (name, test) => {
      let ok = false
      try { ok = !!test() } catch (err) { results.push(`TEST FAIL jukebox ${name} (threw ${err})`); return }
      results.push(`TEST ${ok ? 'PASS' : 'FAIL'} jukebox ${name}`)
    }
    let all = discs()
    check('nine or more discs are loaded, one comes first', () => all.length >= 9 && all.filter(d => d.first).length == 1)
    all.forEach(d => {
      let id = `starcrumbs:disc_${d.id}`
      check(`${d.id} is a record of the right length`, () => !Item.of(id).isEmpty() && Item.of(id).item.getLengthInTicks() == d.seconds * 20)
      check(`${d.id} has its sound event`, () => Registries.SOUND_EVENT.containsKey(new ResourceLocation('starcrumbs', `music.${d.id}`)))
      check(`${d.id} is tagged a music disc`, () => Item.of(id).hasTag(DISC_TAG))
    })
    check('the Magic Jukebox block is registered', () => Registries.BLOCK.containsKey(new ResourceLocation('starcrumbs', 'magic_jukebox')) && !Item.of(JUKEBOX).isEmpty())

    // Lyrics: write a synthetic file, read it back, pick lines by time.
    check('lyrics are read from the game folder', () => {
      JsonIO.write(`local/_jukebox_selftest.json`, { lines: [[0, 'one'], [1000, 'two'], [2500, '']] })
      delete lyricCache._jukebox_selftest
      let lines = lyricsOf('_jukebox_selftest', 'local')
      return lines != null && lines.length == 3 && lines[1][1] == 'two'
    })
    check('a missing lyrics file means no lyrics', () => lyricsOf('_no_such_song') == null)
    check('the line at a time is picked', () => {
      let lines = [[500, 'a'], [1000, 'b'], [3000, 'c']]
      return lineAt(lines, 0) == -1 && lineAt(lines, 500) == 0 && lineAt(lines, 2999) == 1 && lineAt(lines, 9000) == 2
    })

    // Gifts: the first disc with the jukebox, then only new ones, duplicates only at the Market.
    let fake = [{ id: 'a', first: true }, { id: 'b' }, { id: 'c' }]
    check('a new jukebox brings the first disc', () => pickGift([], fake, true, false) == 'a')
    check('a gift is a disc not given yet', () => pickGift(['a', 'b'], fake, false, false) == 'c')
    check('a full box gives nothing but at the Market', () => pickGift(['a', 'b', 'c'], fake, false, false) == null && pickGift(['a', 'b', 'c'], fake, false, true) != null)

    // A live box at 8 200 8 (tools/tests/q2-jukebox.txt forceloads it).
    let level = server.overworld()
    let x = 8, y = 200, z = 8
    let key = boxKey('minecraft:overworld', x, y, z)
    let disc = `starcrumbs:disc_${all[0].id}`
    let hasDisplay = b => server.runCommandSilent(`execute if entity @e[type=minecraft:text_display,tag=${sessionTag(b)}]`) > 0
    let hasDrop = () => server.runCommandSilent(`execute if entity @e[type=minecraft:item,x=${x},y=${y},z=${z},distance=..3,nbt={Item:{id:"${disc}"}}]`) > 0
    server.runCommandSilent(`setblock ${x} ${y} ${z} ${JUKEBOX}`)
    let b = start(level, x, y, z, disc, null)
    check('a record starts and is kept', () => boxes(server).contains(key) && b.getBoolean('playing') && b.getInt('len') == all[0].seconds * 20)
    check('the song name floats above the box', () => hasDisplay(b))
    check('the display holds the song name as text', () => { let e = findDisplay(level, b, sessionTag(b)); return e != null && String(e.getNbt().getString('text')).indexOf('.desc') > 0 })
    tickBoxes(server, true, false)
    check('the box keeps playing on its tick', () => boxes(server).contains(key) && boxes(server).getCompound(key).getBoolean('playing'))
    stop(server, key, true)
    check('taking the record out stops it and drops the disc', () => !boxes(server).contains(key) && !hasDisplay(b) && hasDrop())
    server.runCommandSilent(`kill @e[type=minecraft:item,x=${x},y=${y},z=${z},distance=..3]`)
    b = start(level, x, y, z, disc, null)
    server.runCommandSilent(`setblock ${x} ${y} ${z} minecraft:air`)
    tickBoxes(server, false, false)
    check('a box whose block is gone stops and drops its disc', () => !boxes(server).contains(key) && !hasDisplay(b) && hasDrop())
    server.runCommandSilent(`kill @e[type=minecraft:item,x=${x},y=${y},z=${z},distance=..3]`)
    return results
  }

  ServerEvents.commandRegistry(event => {
    let Commands = event.commands
    let Arguments = event.arguments
    event.register(Commands.literal('jukebox').requires(source => source.hasPermission(2))
      .then(Commands.literal('selftest').executes(ctx => {
        let server = ctx.source.getServer()
        let lines
        try { lines = selftest(server) } catch (err) { lines = [`TEST FAIL jukebox selftest threw ${err}`] }
        lines.forEach(line => server.runCommandSilent(`say ${line}`))
        return 1
      }))
      .then(Commands.literal('gift').then(Commands.argument('player', Arguments.PLAYER.create(event)).executes(ctx => {
        let r = gift(Arguments.PLAYER.getResult(ctx, 'player'), 'market')
        return r.disc != null || r.jukebox ? 1 : 0
      }))))
  })

  global.jukebox = { gift: gift, pickGift: pickGift }
})()
