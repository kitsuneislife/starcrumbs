// The Slime Moon (P10 L13), the Act 3 event. Design:
// docs/knowledge/act3-slime-brass.md ("Expansion (P10, L13)").
// Every overworld full moon (one night in eight) the chat announces the Slime
// Moon. During that night a King Slime (a big slime with a name) rises from the
// slimy grass near each islander standing on their own island's slime farm,
// with two sky slimes (P11 L19: within the home radius of their own island
// center, 128 blocks since P13 L25, D-256). The king drops earth and sky slime
// crystals (the Tinkers earthslime and skyslime materials, the sky staff) and gives its killer's island the
// stage that the repeatable "Slime Moon" quest reads. Slimes never break blocks, so the
// event is safe for the islands without a griefing guard.
// Console: /act3 slime_moon start | spawn | claim <player>, /act3 selftest,
// /act3 sigil (lights the frame at the position, act3_slime_brass.js).
;(() => {
  let ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  let CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag')

  let KING_TAG = 'modpack_king_slime'
  let STAGE = 'act3_slime_king'
  let SEEN = 'act3SlimeMoonSeen'      // player data: night served (day + 1)
  let TOLD = 'act3SlimeMoonTold'      // server data: night announced (day + 1)
  let INTERVAL = 200                  // ticks between checks (10 s)
  let NIGHT_START = 13000, NIGHT_END = 23000
  let SEARCH_RADIUS = 16, SEARCH_TRIES = 64, KING_SPACING = 48
  let DROPS = [['tconstruct:earth_slime_crystal', 4], ['tconstruct:sky_slime_crystal', 2], ['minecraft:slime_ball', 8]]
  let ticks = 0

  // Full moon: moon phase 0, i.e. day number divisible by 8 (vanilla). Day 0
  // is skipped: a new world's first night stays quiet (sky_hud.js agrees).
  function isSlimeMoon(dayTime) {
    let day = Math.floor(dayTime / 24000)
    return day > 0 && day % 8 == 0
  }
  function isNight(dayTime) {
    let t = dayTime % 24000
    return t >= NIGHT_START && t < NIGHT_END
  }
  function nightKey(dayTime) {
    return Math.floor(dayTime / 24000) + 1
  }

  // A slimy grass block with two free blocks above, near the player, or null.
  function findSpawn(level, player) {
    let px = Math.floor(player.x), py = Math.floor(player.y), pz = Math.floor(player.z)
    for (let i = 0; i < SEARCH_TRIES; i++) {
      let x = px + Math.floor(Math.random() * (2 * SEARCH_RADIUS + 1)) - SEARCH_RADIUS
      let z = pz + Math.floor(Math.random() * (2 * SEARCH_RADIUS + 1)) - SEARCH_RADIUS
      for (let y = py + 3; y >= py - 6; y--) {
        if (!level.getBlock(x, y, z).hasTag('tconstruct:slimy_grass')) continue
        if (level.getBlock(x, y + 1, z).id == 'minecraft:air' && level.getBlock(x, y + 2, z).id == 'minecraft:air') {
          return [x + 0.5, y + 1, z + 0.5]
        }
        break
      }
    }
    return null
  }

  function spawnSlime(level, type, size, pos, king) {
    let slime = level.createEntity(type)
    slime.setPos(pos[0], pos[1], pos[2])
    let nbt = new CompoundTag()
    nbt.putInt('Size', size)
    slime.mergeNbt(nbt)
    if (king) {
      slime.setCustomName(Text.translate('modpack.act3.slime_moon.king').green())
      slime.addTag(KING_TAG)
      slime.setPersistenceRequired()
    }
    slime.spawn()
  }

  function spawnKing(level, pos) {
    spawnSlime(level, 'minecraft:slime', 4, pos, true)
    spawnSlime(level, 'tconstruct:sky_slime', 1, [pos[0] + 1, pos[1], pos[2]], false)
    spawnSlime(level, 'tconstruct:sky_slime', 1, [pos[0] - 1, pos[1], pos[2]], false)
  }

  function kingNearby(level, player) {
    return level.getEntities(player, player.getBoundingBox().inflate(KING_SPACING), e => e.getTags().contains(KING_TAG)).size() > 0
  }

  // One check: announce the night once, then raise one king per islander
  // standing near slimy grass on their own island. `force` runs it now.
  function slimeMoonTick(server, force) {
    let overworld = server.overworld()
    let dayTime = overworld.getDayTime()
    if (!force && !(isSlimeMoon(dayTime) && isNight(dayTime))) return
    let night = nightKey(dayTime)
    let data = server.persistentData
    if (force || data.getLong(TOLD) != night) {
      data.putLong(TOLD, night)
      server.players.forEach(p => global.littleStar.say(p, 'modpack.act3.slime_moon.rise'))
    }
    server.players.forEach(p => {
      if (String(p.level.dimension) != 'minecraft:overworld') return
      if (!force && p.persistentData.getLong(SEEN) == night) return
      if (!a3OnOwnIsland(server, p)) return
      let pos = findSpawn(overworld, p)
      if (pos == null) return
      p.persistentData.putLong(SEEN, night)
      if (kingNearby(overworld, p)) return
      spawnKing(overworld, pos)
      global.littleStar.say(p, 'modpack.act3.slime_moon.near')
    })
  }

  // The king's drop, and the stage for the killer's whole island.
  EntityEvents.death('minecraft:slime', event => {
    try {
      let king = event.entity
      if (!king.getTags().contains(KING_TAG)) return
      // Vanilla gives the split slimes their parent's name; the crown stays here.
      king.setCustomName(null)
      DROPS.forEach(d => king.block.popItem(Item.of(d[0], d[1])))
      let player = event.source.player
      if (!player) return
      let server = king.getServer()
      let island = a3IslandId(server, player)
      server.players.forEach(p => {
        if (p.getUuid().equals(player.getUuid()) || (island != null && a3IslandId(server, p) == island)) p.stages.add(STAGE)
      })
      // The stage is taken back when the quest is claimed; award the sticker now.
      global.littleStar.album.award(player, 'slime_moon')
      server.players.forEach(p => global.littleStar.say(p, 'modpack.act3.slime_moon.fallen', [player.getName().getString()]))
    } catch (err) {
      console.error(`act3_slime_moon: king death failed: ${err}`)
    }
  })

  // The repeatable quest's reward runs "/act3 slime_moon claim <player>": the
  // stage leaves the claimer's island so the quest waits for the next king.
  function claim(server, player) {
    let island = a3IslandId(server, player)
    server.players.forEach(p => {
      if (p.getUuid().equals(player.getUuid()) || (island != null && a3IslandId(server, p) == island)) p.stages.remove(STAGE)
    })
  }

  function selftest(server) {
    let results = []
    let check = (name, fn) => {
      let ok = false
      try { ok = !!fn() } catch (err) { name = `${name} (${err})` }
      results.push(`TEST ${ok ? 'PASS' : 'FAIL'} act3 ${name}`)
    }
    let recipe = id => server.getRecipeManager().byKey(new ResourceLocation(id)).isPresent()
    check('the Slime Moon is the full moon (day 8 and 16), never the first night', () => !isSlimeMoon(13000) && isSlimeMoon(8 * 24000 + 14000) && isSlimeMoon(16 * 24000 + 14000))
    check('no Slime Moon on the other seven nights', () => [1, 2, 3, 4, 5, 6, 7].every(d => !isSlimeMoon(d * 24000 + 14000)))
    check('the Slime Moon waits for the night', () => !isNight(6000) && isNight(13000) && !isNight(23500))
    check('track uses the living-rock recipe', () => recipe('modpack:sequenced_assembly/track') && !recipe('create:sequenced_assembly/track'))
    check('precision mechanism uses the manasteel recipe', () =>
      recipe('modpack:sequenced_assembly/precision_mechanism') && !recipe('create:sequenced_assembly/precision_mechanism'))
    check('runic altar needs an electron tube', () =>
      recipe('modpack:crafting/runic_altar') && recipe('modpack:crafting/runic_altar_alt') &&
      !recipe('botania:runic_altar') && !recipe('botania:runic_altar_alt'))
    // P11 L19: the act gate and the slime flux in Create's mixer.
    check('the Nether sigil is a sequenced assembly, not a cast', () =>
      recipe('modpack:sequenced_assembly/nether_sigil') && !recipe('modpack:casting/nether_sigil'))
    check('mixer brass takes slime flux', () =>
      recipe('modpack:mixing/brass_with_slime_flux') && !recipe('create:mixing/brass_ingot'))
    check('the Slime Moon checks the own-island helper', () => typeof a3OnOwnIsland == 'function')
    check('the sigil lighting flag is clear', () => !server.persistentData.getBoolean(A3_SIGIL_LIGHTING))
    check('sleepers are living-rock slabs', () =>
      Ingredient.of('#create:sleepers').test(Item.of('botania:livingrock_slab')) &&
      !Ingredient.of('#create:sleepers').test(Item.of('minecraft:stone_slab')))
    return results
  }

  ServerEvents.commandRegistry(event => {
    let Commands = event.commands
    let Arguments = event.arguments
    event.register(Commands.literal('act3')
      .then(Commands.literal('selftest').requires(source => source.hasPermission(2)).executes(ctx => {
        let server = ctx.source.getServer()
        let lines
        try { lines = selftest(server) } catch (err) { lines = [`TEST FAIL act3 selftest threw ${err}`] }
        lines.forEach(line => server.runCommandSilent(`say ${line}`))
        return 1
      }))
      // P11 L19: lights the obsidian frame at the command's position as the
      // Nether sigil does (use with "execute positioned"), with no player and
      // no island to unseal; the console test of the act gate.
      .then(Commands.literal('sigil').requires(source => source.hasPermission(2)).executes(ctx => {
        let source = ctx.source
        let v = source.getPosition()
        let level = source.getLevel()
        let fire = level.getBlock(Math.floor(v.x()), Math.floor(v.y()), Math.floor(v.z()))
        return a3LightFrame(source.getServer(), level, fire) ? 1 : 0
      }))
      .then(Commands.literal('slime_moon').requires(source => source.hasPermission(2))
        .then(Commands.literal('start').executes(ctx => {
          slimeMoonTick(ctx.source.getServer(), true)
          return 1
        }))
        // Raises a king at the command's position (use with "execute positioned").
        .then(Commands.literal('spawn').executes(ctx => {
          let v = ctx.source.getPosition()
          spawnKing(ctx.source.getLevel(), [v.x(), v.y(), v.z()])
          return 1
        }))
        .then(Commands.literal('claim')
          .then(Commands.argument('player', Arguments.PLAYER.create(event)).executes(ctx => {
            claim(ctx.source.getServer(), Arguments.PLAYER.getResult(ctx, 'player'))
            return 1
          })))))
  })

  ServerEvents.tick(event => {
    if (++ticks < INTERVAL) return
    ticks = 0
    try {
      slimeMoonTick(event.server, false)
    } catch (err) {
      console.error(`act3_slime_moon: check failed: ${err}`)
    }
  })
})()
