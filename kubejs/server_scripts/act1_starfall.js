// Starfall, the Act 1 event (P10-L11, D-107).
// Design: docs/knowledge/act1-spark.md#expansion-p10-l11.
//
// On a clear night, each quest team with a member in the overworld rolls
// once: half the time a star falls a few minutes later beside one of its
// members. The team hears it in chat, an end-rod trail comes down from the
// sky, and a glowing fallen star lands on the nearest ground (or at the
// player's feet over the void). Nothing is placed, broken or exploded, so
// the island guard has nothing to stop. The star bottles into experience
// (act1_links.js), which feeds the Tinkers Experienced modifier.
//
// State: server.persistentData.starfall {night: last night rolled + 1}.
// Scoreboard starcrumbs_l11 mirrors it for console tests (tools/tests/act1.txt):
// #night is 1 while the sky can drop a star, #stars counts stars dropped.
// Commands (permission 2): /act1 starfall <x> <y> <z> drops a star there;
// /act1 selftest prints TEST PASS/FAIL lines for the L11 recipes.
//
// Star Shower (P11-L17, D-168): on the waning-gibbous moon (phase 1, day % 8
// == 1; phase 0 is the Slime Moon, 2 the Iron Tide, 4 the Arcane
// Convergence) a clear night drops three stars on every team instead of the
// coin flip. Teams hear about it that morning and again at dusk. #shower in
// starcrumbs_l11 is 1 while a shower night is on; state.warned holds the last
// warned day + 1.
;(function () {
  let SFTeams = Java.loadClass('dev.ftb.mods.ftbteams.api.FTBTeamsAPI')
  let SFHeightmap = Java.loadClass('net.minecraft.world.level.levelgen.Heightmap$Types')
  let CHECK_TICKS = 100
  let CHANCE = 0.5
  let NIGHT_FROM = 13000
  let NIGHT_TO = 22000
  let STAR_TAG = 'starcrumbs_fallen_star'
  let SHOWER_PHASE = 1
  let SHOWER_STARS = 3
  let ticks = 0

  function data(server) {
    let root = server.persistentData
    if (!root.contains('starfall')) root.put('starfall', {})
    return root.getCompound('starfall')
  }

  function score(server, holder, value) {
    server.runCommandSilent('scoreboard objectives add starcrumbs_l11 dummy')
    server.runCommandSilent(`scoreboard players set ${holder} starcrumbs_l11 ${value}`)
  }

  function isStarNight(level) {
    let time = level.getDayTime() % 24000
    return time >= NIGHT_FROM && time <= NIGHT_TO && !level.isRaining()
  }

  function isShowerNight(level) {
    return isStarNight(level) && level.getMoonPhase() == SHOWER_PHASE
  }

  function overworldPlayers(server) {
    let found = []
    server.getPlayerList().getPlayers().forEach(p => { if (String(p.level.dimension) == 'minecraft:overworld') found.push(p) })
    return found
  }

  function teamId(player) {
    let team = SFTeams.api().getManager().getTeamForPlayerID(player.getUuid()).orElse(null)
    return team == null ? player.getUuid().toString() : team.getId().toString()
  }

  // Trail, flash, sound and the star itself; x y z are block coordinates.
  function starfallAt(server, x, y, z) {
    let run = cmd => server.runCommandSilent(`execute in minecraft:overworld run ${cmd}`)
    let cx = x + 0.5
    let cz = z + 0.5
    for (let i = 0; i < 10; i++) {
      server.scheduleInTicks(i * 2, () => run(`particle minecraft:end_rod ${cx} ${y + 40 - i * 4} ${cz} 0.15 0.15 0.15 0.01 8 force`))
    }
    server.scheduleInTicks(22, () => {
      run(`particle minecraft:firework ${cx} ${y + 1} ${cz} 0.4 0.4 0.4 0.08 60 force`)
      run(`particle minecraft:flash ${cx} ${y + 1} ${cz} 0 0 0 0 1 force`)
      run(`playsound minecraft:entity.firework_rocket.twinkle_far ambient @a ${cx} ${y + 1} ${cz} 2 1.2`)
      run(`playsound minecraft:block.amethyst_block.chime ambient @a ${cx} ${y + 1} ${cz} 2 0.8`)
      run(`summon minecraft:item ${cx} ${y + 1} ${cz} {Item:{id:"starcrumbs:fallen_star",Count:1b},Glowing:1b,PickupDelay:20,Age:-12000s,Tags:["${STAR_TAG}"]}`)
      let stars = data(server)
      stars.putInt('stars', stars.getInt('stars') + 1)
      score(server, '#stars', stars.getInt('stars'))
    })
  }

  // Where a star falls near a player: the top of the ground a few blocks
  // away, or the player's own feet when that column is void or far off.
  function landingSpot(player) {
    let level = player.level
    let px = Math.floor(player.x)
    let py = Math.floor(player.y)
    let pz = Math.floor(player.z)
    let x = px + Math.floor(Math.random() * 9) - 4
    let z = pz + Math.floor(Math.random() * 9) - 4
    let top = level.getHeight(SFHeightmap.MOTION_BLOCKING, x, z)
    if (top <= level.getMinBuildHeight() + 1 || Math.abs(top - py) > 12) return [px, py, pz]
    return [x, top, z]
  }

  function fallFor(server, uuid, team) {
    let player = server.getPlayerList().getPlayer(uuid)
    if (player == null || String(player.level.dimension) != 'minecraft:overworld') return
    if (!isStarNight(player.level)) return
    server.getPlayerList().getPlayers().forEach(member => {
      if (teamId(member) == team) global.littleStar.say(member, 'starcrumbs.act1.starfall.chat', [player.getName().getString()])
    })
    let spot = landingSpot(player)
    starfallAt(server, spot[0], spot[1], spot[2])
  }

  function tick(server) {
    let level = server.overworld()
    let starNight = isStarNight(level)
    let shower = isShowerNight(level)
    let state = data(server)
    score(server, '#night', starNight ? 1 : 0)
    score(server, '#shower', shower ? 1 : 0)
    let day = Math.floor(level.getDayTime() / 24000)
    // Morning warning on a shower day (P11-L17), once per day.
    if (level.getMoonPhase() == SHOWER_PHASE && level.getDayTime() % 24000 < 12000 && state.getInt('warned') != day + 1) {
      state.putInt('warned', day + 1)
      overworldPlayers(server).forEach(p => global.littleStar.say(p, 'starcrumbs.act1.shower.warn'))
    }
    if (!starNight) return
    let night = day + 1
    if (state.getInt('night') == night) return
    state.putInt('night', night)
    let teams = {}
    overworldPlayers(server).forEach(player => {
      let team = teamId(player)
      if (!teams[team]) teams[team] = []
      teams[team].push(player.getUuid())
      if (shower) global.littleStar.say(player, 'starcrumbs.act1.shower.start')
    })
    Object.keys(teams).forEach(team => {
      if (!shower && Math.random() >= CHANCE) return
      let members = teams[team]
      let count = shower ? SHOWER_STARS : 1
      for (let i = 0; i < count; i++) {
        // A shower spreads its stars over the first half of the night.
        let uuid = members[Math.floor(Math.random() * members.length)]
        let delay = shower ? 200 + i * 1200 + Math.floor(Math.random() * 800) : 200 + Math.floor(Math.random() * 2400)
        server.scheduleInTicks(delay, () => {
          try { fallFor(server, uuid, team) } catch (err) { console.error(`act1_starfall: fall failed: ${err}`) }
        })
      }
    })
  }

  // For the Wilds lighthouses' Star Shower bonus (kubejs/server_scripts/lighthouses.js, D-393).
  global.isStarShowerNight = isShowerNight
  global.starfallAt = starfallAt

  ServerEvents.tick(event => {
    if (++ticks < CHECK_TICKS) return
    ticks = 0
    try { tick(event.server) } catch (err) { console.error(`act1_starfall: tick failed: ${err}`) }
  })

  // Console checks for tools/tests/act1.txt: the L11 recipes as loaded.
  function selftest(server) {
    let results = []
    let check = (name, test) => {
      let ok = false
      try { ok = test() } catch (err) { name = `${name} (threw ${err})` }
      results.push(`TEST ${ok ? 'PASS' : 'FAIL'} act1 ${name}`)
    }
    let recipes = server.getRecipeManager()
    let has = id => recipes.byKey(new ResourceLocation(id)).isPresent()
    let uses = (id, item) => {
      let found = false
      recipes.byKey(new ResourceLocation(id)).get().getIngredients().forEach(ing => { if (ing.test(Item.of(item))) found = true })
      return found
    }
    let inTag = (tag, item) => Ingredient.of(`#${tag}`).test(Item.of(item))
    check('white sail takes canvas, not wool', () => uses('create:crafting/kinetics/white_sail', 'farmersdelight:canvas') && !uses('create:crafting/kinetics/white_sail', 'minecraft:white_wool'))
    check('rope pulley takes rope, not wool', () => uses('create:crafting/kinetics/rope_pulley', 'farmersdelight:rope') && !uses('create:crafting/kinetics/rope_pulley', 'minecraft:white_wool'))
    check('hose pulley takes canvas, not kelp', () => uses('create:crafting/kinetics/hose_pulley', 'farmersdelight:canvas') && !uses('create:crafting/kinetics/hose_pulley', 'minecraft:dried_kelp_block'))
    check('fallen star bottles experience', () => has('starcrumbs:act1/experience_from_fallen_star') && uses('starcrumbs:act1/experience_from_fallen_star', 'starcrumbs:fallen_star'))
    check('algae composts', () => has('starcrumbs:act1/organic_compost_from_algae'))
    // Tinkers modifier recipes keep their inputs outside getIngredients(); the
    // audit dump shows three bottles o' enchanting, so presence is checked here.
    check('experienced modifier recipe is loaded', () => has('tconstruct:tools/modifiers/upgrade/experienced'))
    // P11-L17 (D-164): the Act 1 gate quest waits on this Tinkers advancement.
    check('smeltery gate advancement exists', () => server.getAdvancements().getAdvancement(new ResourceLocation('tconstruct:smeltery/structure')) != null)
    // P11-L17 (D-165): beetroot cuts into sugar on the board, with a knife.
    check('beetroot cuts into sugar', () => has('starcrumbs:seasons/sugar_from_beetroot') && uses('starcrumbs:seasons/sugar_from_beetroot', 'minecraft:beetroot'))
    // P11-L17 (D-166, D-167): fish bones are Tinkers bones; the kama gathers
    // straw (FD knife tag) but is no cutting-board knife.
    check('fish bones are tinkers bones', () => inTag('tconstruct:bones', 'aquaculture:fish_bones'))
    check('kama gathers straw but is no board knife', () => inTag('farmersdelight:tools/knives', 'tconstruct:kama') && !inTag('forge:tools/knives', 'tconstruct:kama'))
    // D-525: no vanilla tool is crafted or smithed.
    check('vanilla tools have no recipe', () => {
      let left = []
      ;['wooden', 'stone', 'iron', 'golden', 'diamond'].forEach(tier =>
        ['pickaxe', 'axe', 'shovel', 'hoe', 'sword'].forEach(kind => {
          if (has(`minecraft:${tier}_${kind}`)) left.push(`${tier}_${kind}`)
        }))
      ;['pickaxe', 'axe', 'shovel', 'hoe', 'sword'].forEach(kind => {
        if (has(`minecraft:netherite_${kind}_smithing`)) left.push(`netherite_${kind}`)
      })
      if (left.length > 0) throw left.join(',')
      return true
    })
    return results
  }

  ServerEvents.commandRegistry(event => {
    let Commands = event.commands
    let Arguments = event.arguments
    event.register(Commands.literal('act1')
      .requires(source => source.hasPermission(2))
      .then(Commands.literal('starfall')
        .then(Commands.argument('x', Arguments.INTEGER.create(event))
          .then(Commands.argument('y', Arguments.INTEGER.create(event))
            .then(Commands.argument('z', Arguments.INTEGER.create(event)).executes(ctx => {
              starfallAt(ctx.source.getServer(), Arguments.INTEGER.getResult(ctx, 'x'),
                Arguments.INTEGER.getResult(ctx, 'y'), Arguments.INTEGER.getResult(ctx, 'z'))
              return 1
            })))))
      .then(Commands.literal('selftest').executes(ctx => {
        let server = ctx.source.getServer()
        let lines
        try { lines = selftest(server) } catch (err) { lines = [`TEST FAIL act1 selftest threw ${err}`] }
        lines.forEach(line => server.runCommandSilent(`say ${line}`))
        return 1
      })))
  })
})()
