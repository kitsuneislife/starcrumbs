// Act 6 post-game (P9 lote L10). Design: docs/knowledge/hub-endgame.md.
//   The Monument: winning the Last Gate raises a purpur pillar crowned with a
//     dragon head where the gate was opened, with a sign naming the team and day.
//   The Ascension: an endless Gateways trial (data/starcrumbs/gateways/ascension.json)
//     that calls back Ignis, the Netherite Monstrosity and the Harbinger. Every
//     fifth wave cleared runs `/act6 ascend <summoner>`; the team's best run is
//     its ascension, shown by `/act6 ascensions` and granted as stages.
//   Fair fights: the Harbinger and the Ascension bosses scale their health to
//     the number of players around them (solo 60 %, duo 80 %, then +15 % each
//     player past three), so a pair is not crushed and a crowd is not bored.
//   Chronicle sharing: `/act6 chronicle [player]` prints a team's chronicle.
// Shared helpers come from global.act6Core (kubejs/server_scripts/act6_end.js,
// which loads first); this file exposes its own to it as global.act6Postgame.
// Rhino rejects `const` declared again on a second loop pass, so locals use `let`.
;(() => {
  let CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag')
  let ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  let Attributes = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes')

  let ASCENSION_GATE = 'starcrumbs:ascension'
  let WAVES_PER_TIER = 5
  let MAX_STAGE_TIER = 4
  let BOSS_TAGS = ['starcrumbs_last_gate', 'starcrumbs_ascension']
  let BOSS_TYPES = ['cataclysm:the_harbinger', 'cataclysm:ignis', 'cataclysm:netherite_monstrosity']
  let SCALED_TAG = 'starcrumbs_scaled'
  // Any boss a creature trial brings (creatures_bosses.js) carries this tag
  // and scales whatever its type (D-346).
  let GATE_BOSS_TAG = 'starcrumbs_gate_boss'
  let PARTY_RADIUS = 48

  let core = () => global.act6Core

  // ---- Pure helpers (also exercised by /act6 selftest) ----

  // Health factor for a boss fought by n players.
  function partyFactor(n) {
    if (n <= 1) return 0.6
    if (n == 2) return 0.8
    if (n == 3) return 1.0
    return 1.0 + 0.15 * (n - 3)
  }

  // Waves cleared in one run -> ascension tier of that run.
  function tierOf(waves) {
    return Math.floor(waves / WAVES_PER_TIER)
  }

  // Signs and SNBT strings: keep a team name printable inside quotes.
  function safeName(name) {
    return String(name).replace(/["'\\]/g, '').substring(0, 15)
  }

  // ---- World data: act6.gates.<team> = last gate position, act6.ascension.<team> ----

  function teamData(server, section, teamId) {
    let c = core()
    return c.child(c.child(c.act6Data(server), section), String(teamId))
  }

  function ascensionOf(server, teamId) {
    let data = teamData(server, 'ascension', teamId)
    return { run: data.getInt('run'), best: data.getInt('best'), total: data.getInt('total') }
  }

  // Called by act6_end.js when a gate pearl is allowed: remember where, and
  // start a new Ascension run.
  function onGateOpened(server, teamId, gateId, x, y, z) {
    let pos = teamData(server, 'gates', teamId)
    pos.putInt('x', x); pos.putInt('y', y); pos.putInt('z', z)
    if (gateId == ASCENSION_GATE) teamData(server, 'ascension', teamId).putInt('run', 0)
  }

  // One more tier cleared in the current run. Returns the new state.
  function addTier(server, teamId) {
    let data = teamData(server, 'ascension', teamId)
    let run = data.getInt('run') + 1
    data.putInt('run', run)
    data.putInt('total', data.getInt('total') + 1)
    if (run > data.getInt('best')) data.putInt('best', run)
    return ascensionOf(server, teamId)
  }

  // Teams ranked by best ascension: [{ name, best, total }].
  function leaderboard(server) {
    let c = core()
    let all = c.child(c.act6Data(server), 'ascension')
    let rows = []
    all.getAllKeys().forEach(id => {
      let data = all.getCompound(id)
      if (data.getInt('best') <= 0) return
      rows.push({ name: String(data.getString('name')), best: data.getInt('best'), total: data.getInt('total') })
    })
    rows.sort((a, b) => b.best - a.best || b.total - a.total)
    return rows
  }

  function giveAscensionStages(player, best) {
    for (let tier = 1; tier <= Math.min(best, MAX_STAGE_TIER); tier++) core().giveStage(player, `ascended_${tier}`)
  }

  // ---- The Monument ----

  function isAir(level, x, y, z) {
    return String(level.getBlock(x, y, z).id) == 'minecraft:air'
  }

  // A column of five free blocks (pillar, head and room for the sign) near x, z.
  function monumentSpot(level, x, y, z) {
    for (let r = 0; r <= 3; r++) {
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) != r) continue
          for (let dy = 0; dy <= 3; dy++) {
            let ok = true
            for (let h = 0; h < 4 && ok; h++) ok = isAir(level, x + dx, y + dy + h, z + dz)
            if (ok && !isAir(level, x + dx, y + dy - 1, z + dz)) return { x: x + dx, y: y + dy, z: z + dz }
          }
        }
      }
    }
    return null
  }

  // Raises the monument; returns where, or null when no spot was free.
  function placeMonument(server, level, x, y, z, team, day) {
    let spot = monumentSpot(level, x, y, z)
    if (spot == null) return null
    let dim = String(level.dimension)
    let run = cmd => server.runCommandSilent(`execute in ${dim} run ${cmd}`)
    for (let h = 0; h < 3; h++) run(`setblock ${spot.x} ${spot.y + h} ${spot.z} minecraft:purpur_pillar`)
    run(`setblock ${spot.x} ${spot.y + 3} ${spot.z} minecraft:dragon_head[rotation=8]`)
    if (isAir(level, spot.x, spot.y, spot.z + 1)) {
      let line = component => `'${JSON.stringify(component)}'`
      let lines = [
        line({ text: `✦ ${safeName(team)} ✦`, color: 'dark_purple' }),
        line({ translate: 'starcrumbs.monument.sign.won' }),
        line({ translate: 'starcrumbs.monument.sign.day', with: [String(day)] }),
        line({ text: '' })
      ]
      run(`setblock ${spot.x} ${spot.y} ${spot.z + 1} minecraft:oak_wall_sign[facing=south]{front_text:{messages:[${lines.join(',')}],has_glowing_text:1b,color:"black"}}`)
    }
    return spot
  }

  // After a Last Gate victory: the monument where the team opened the gate.
  function raiseMonument(server, summoner, team) {
    global.littleStar.album.award(summoner, 'monument')
    let c = core()
    let level = summoner.level
    let x = Math.floor(summoner.getX()), y = Math.floor(summoner.getY()), z = Math.floor(summoner.getZ())
    if (team != null) {
      let pos = teamData(server, 'gates', team.getId())
      if (pos.contains('x')) { x = pos.getInt('x'); y = pos.getInt('y') + 1; z = pos.getInt('z') }
    }
    let name = team == null ? summoner.getName().getString() : c.teamName(team)
    let spot = placeMonument(server, level, x, y, z, name, c.dayOf(server))
    if (spot == null) summoner.tell(Text.translate('starcrumbs.monument.blocked').gold())
    else global.littleStar.say(summoner, 'starcrumbs.monument.raised')
    return spot
  }

  // ---- The Ascension ----

  function ascend(server, summoner) {
    let c = core()
    let team = c.teamOf(summoner)
    let teamId = team == null ? String(summoner.getUuid()) : String(team.getId())
    let name = team == null ? summoner.getName().getString() : c.teamName(team)
    teamData(server, 'ascension', teamId).putString('name', name)
    let state = addTier(server, teamId)
    if (team != null && state.total == 1) c.recordMilestone(server, team.getId(), 'ascension', summoner.getName().getString())
    let members = team == null ? [summoner] : team.getOnlineMembers()
    members.forEach(member => {
      giveAscensionStages(member, state.best)
      c.title(server, member, { translate: 'starcrumbs.ascension.title', with: [String(state.run)], color: 'light_purple', bold: true },
        { translate: 'starcrumbs.ascension.subtitle', with: [String(state.run * WAVES_PER_TIER)], color: 'yellow' })
    })
    if (state.run == state.best) server.players.forEach(p => global.littleStar.say(p, 'starcrumbs.ascension.broadcast', [name, String(state.run)]))
    return state
  }

  // ---- Chronicle sharing and the leaderboard ----

  function tellLines(source, lines) {
    lines.forEach(line => source.sendSystemMessage(line))
  }

  function chronicleLines(server, player) {
    let c = core()
    let team = c.teamOf(player)
    if (team == null) return [Text.translate('starcrumbs.chronicle.no_team').gray()]
    let out = [Text.translate('starcrumbs.chronicle.header', c.teamName(team)).gold().bold()]
    c.chronicleOf(server, team.getId()).forEach(line => out.push(Text.of('✦ ').gold().append(Text.translate(`starcrumbs.chronicle.${line.key}`, String(line.day), line.who).white())))
    let state = ascensionOf(server, team.getId())
    if (state.best > 0) out.push(Text.translate('starcrumbs.ascension.line', String(state.best), String(state.total)).lightPurple())
    return out
  }

  function leaderboardLines(server) {
    let rows = leaderboard(server)
    if (rows.length == 0) return [Text.translate('starcrumbs.ascension.board.empty').gray()]
    let out = [Text.translate('starcrumbs.ascension.board.header').lightPurple().bold()]
    rows.slice(0, 10).forEach((row, i) => out.push(Text.translate('starcrumbs.ascension.board.row', String(i + 1), row.name, String(row.best), String(row.total))))
    return out
  }

  // ---- Fair fights: boss health follows the party size ----

  function hasBossTag(entity) {
    let tags = entity.getTags()
    return BOSS_TAGS.some(t => tags.contains(t))
  }

  function partySize(entity) {
    let n = 0
    entity.level.players.forEach(p => { if (!p.isSpectator() && p.distanceTo(entity) <= PARTY_RADIUS) n++ })
    return Math.max(1, n)
  }

  function scaleBoss(entity) {
    if (entity.getTags().contains(SCALED_TAG)) return false
    let attr = entity.getAttribute(Attributes.MAX_HEALTH)
    attr.setBaseValue(Math.max(1, Math.round(attr.getBaseValue() * partyFactor(partySize(entity)))))
    entity.setHealth(entity.getMaxHealth())
    entity.addTag(SCALED_TAG)
    return true
  }

  EntityEvents.spawned(event => {
    try {
      let entity = event.entity
      let gateBoss = entity.getTags().contains(GATE_BOSS_TAG)
      if (!gateBoss && (BOSS_TYPES.indexOf(String(entity.getEncodeId())) < 0 || !hasBossTag(entity))) return
      scaleBoss(entity)
    } catch (err) {
      console.error(`act6_postgame: boss scaling failed: ${err}`)
    }
  })

  PlayerEvents.loggedIn(event => {
    try {
      let team = core().teamOf(event.player)
      if (team == null) return
      giveAscensionStages(event.player, ascensionOf(event.server, team.getId()).best)
    } catch (err) {
      console.error(`act6_postgame: ascension login sync failed: ${err}`)
    }
  })

  // ---- Recipes ----

  ServerEvents.recipes(event => {
    // The Ascension key: the Harbinger's metal and the trophies of the bosses
    // it calls back, so a strong run pays for the next one.
    event.custom({
      type: 'gateways:gate_recipe',
      pattern: [' B ', 'VWV', ' I '],
      key: {
        B: { item: 'minecraft:dragon_breath' },
        V: { item: 'cataclysm:void_core' },
        W: { item: 'cataclysm:witherite_ingot' },
        I: { item: 'cataclysm:ignitium_ingot' }
      },
      result: { item: 'gateways:gate_pearl' },
      gateway: ASCENSION_GATE
    }).id('starcrumbs:ascension')
  })

  // ---- Self test ----

  function selftest(server) {
    let results = []
    let check = (name, test) => {
      let ok = false
      try { ok = test() } catch (err) { name = `${name} (threw ${err})` }
      results.push(`TEST ${ok ? 'PASS' : 'FAIL'} act6 ${name}`)
    }
    check('party factor softens solo and duo fights', () => partyFactor(1) == 0.6 && partyFactor(2) == 0.8 && partyFactor(3) == 1.0)
    check('party factor grows past three players', () => Math.abs(partyFactor(5) - 1.3) < 1e-9)
    check('five waves make one ascension tier', () => tierOf(4) == 0 && tierOf(5) == 1 && tierOf(14) == 2)
    check('team names are safe on signs', () => safeName(`A"b'c\\d`) == 'Abcd')

    let fake = 'selftest-ascension'
    let all = core().child(core().act6Data(server), 'ascension')
    all.remove(fake)
    onGateOpened(server, fake, ASCENSION_GATE, 0, 0, 0)
    addTier(server, fake); addTier(server, fake)
    onGateOpened(server, fake, ASCENSION_GATE, 0, 0, 0)
    let state = addTier(server, fake)
    check('ascension keeps the best run and counts every tier', () => state.run == 1 && state.best == 2 && state.total == 3)
    teamData(server, 'ascension', fake).putString('name', 'Selftest')
    check('leaderboard lists a team with a best run', () => leaderboard(server).some(r => r.name == 'Selftest' && r.best == 2))
    all.remove(fake)
    core().child(core().act6Data(server), 'gates').remove(fake)

    let level = server.overworld()
    let x = 40, y = 201, z = 40
    server.runCommandSilent(`fill ${x - 4} ${y - 1} ${z - 4} ${x + 4} ${y + 6} ${z + 4} minecraft:air`)
    server.runCommandSilent(`setblock ${x} ${y - 1} ${z} minecraft:stone`)
    let spot = placeMonument(server, level, x, y, z, 'Selftest', 7)
    check('monument rises on the gate spot', () => spot != null && spot.x == x && spot.y == y && spot.z == z)
    check('monument has a pillar and a dragon head', () => String(level.getBlock(x, y + 2, z).id) == 'minecraft:purpur_pillar' &&
      String(level.getBlock(x, y + 3, z).id) == 'minecraft:dragon_head')
    check('monument has a sign', () => String(level.getBlock(x, y, z + 1).id) == 'minecraft:oak_wall_sign')
    server.runCommandSilent(`fill ${x - 4} ${y - 1} ${z - 4} ${x + 4} ${y + 6} ${z + 4} minecraft:air`)

    check('ascension recipe is loaded', () => server.getRecipeManager().byKey(new ResourceLocation('starcrumbs', 'ascension')).isPresent())
    try {
      let GatewayRegistry = Java.loadClass('dev.shadowsoffire.gateways.gate.GatewayRegistry')
      check('ascension gateway is loaded', () => GatewayRegistry.INSTANCE.getValue(new ResourceLocation('starcrumbs', 'ascension')) != null)
    } catch (err) {
      check(`ascension gateway lookup (${err})`, () => false)
    }
    return results
  }

  global.act6Postgame = {
    ASCENSION_GATE: ASCENSION_GATE,
    onGateOpened: onGateOpened,
    raiseMonument: raiseMonument,
    ascend: ascend,
    chronicleLines: chronicleLines,
    leaderboardLines: leaderboardLines,
    tellLines: tellLines,
    selftest: selftest
  }
})()
