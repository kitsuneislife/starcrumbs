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
// Scoreboard modpack_l11 mirrors it for console tests (tools/tests/act1.txt):
// #night is 1 while the sky can drop a star, #stars counts stars dropped.
// Commands (permission 2): /act1 starfall <x> <y> <z> drops a star there;
// /act1 selftest prints TEST PASS/FAIL lines for the L11 recipes.
;(function () {
  const SFTeams = Java.loadClass('dev.ftb.mods.ftbteams.api.FTBTeamsAPI')
  const SFHeightmap = Java.loadClass('net.minecraft.world.level.levelgen.Heightmap$Types')
  const CHECK_TICKS = 100
  const CHANCE = 0.5
  const NIGHT_FROM = 13000
  const NIGHT_TO = 22000
  const STAR_TAG = 'modpack_fallen_star'
  let ticks = 0

  function data(server) {
    const root = server.persistentData
    if (!root.contains('starfall')) root.put('starfall', {})
    return root.getCompound('starfall')
  }

  function score(server, holder, value) {
    server.runCommandSilent('scoreboard objectives add modpack_l11 dummy')
    server.runCommandSilent(`scoreboard players set ${holder} modpack_l11 ${value}`)
  }

  function isStarNight(level) {
    const time = level.getDayTime() % 24000
    return time >= NIGHT_FROM && time <= NIGHT_TO && !level.isRaining()
  }

  function teamId(player) {
    const team = SFTeams.api().getManager().getTeamForPlayerID(player.getUUID()).orElse(null)
    return team == null ? player.getUUID().toString() : team.getId().toString()
  }

  // Trail, flash, sound and the star itself; x y z are block coordinates.
  function starfallAt(server, x, y, z) {
    const run = cmd => server.runCommandSilent(`execute in minecraft:overworld run ${cmd}`)
    const cx = x + 0.5
    const cz = z + 0.5
    for (let i = 0; i < 10; i++) {
      server.scheduleInTicks(i * 2, () => run(`particle minecraft:end_rod ${cx} ${y + 40 - i * 4} ${cz} 0.15 0.15 0.15 0.01 8 force`))
    }
    server.scheduleInTicks(22, () => {
      run(`particle minecraft:firework ${cx} ${y + 1} ${cz} 0.4 0.4 0.4 0.08 60 force`)
      run(`particle minecraft:flash ${cx} ${y + 1} ${cz} 0 0 0 0 1 force`)
      run(`playsound minecraft:entity.firework_rocket.twinkle_far ambient @a ${cx} ${y + 1} ${cz} 2 1.2`)
      run(`playsound minecraft:block.amethyst_block.chime ambient @a ${cx} ${y + 1} ${cz} 2 0.8`)
      run(`summon minecraft:item ${cx} ${y + 1} ${cz} {Item:{id:"modpack:fallen_star",Count:1b},Glowing:1b,PickupDelay:20,Age:-12000s,Tags:["${STAR_TAG}"]}`)
      const stars = data(server)
      stars.putInt('stars', stars.getInt('stars') + 1)
      score(server, '#stars', stars.getInt('stars'))
    })
  }

  // Where a star falls near a player: the top of the ground a few blocks
  // away, or the player's own feet when that column is void or far off.
  function landingSpot(player) {
    const level = player.level
    const px = Math.floor(player.x)
    const py = Math.floor(player.y)
    const pz = Math.floor(player.z)
    const x = px + Math.floor(Math.random() * 9) - 4
    const z = pz + Math.floor(Math.random() * 9) - 4
    const top = level.getHeight(SFHeightmap.MOTION_BLOCKING, x, z)
    if (top <= level.getMinBuildHeight() + 1 || Math.abs(top - py) > 12) return [px, py, pz]
    return [x, top, z]
  }

  function fallFor(server, uuid, team) {
    const player = server.getPlayerList().getPlayer(uuid)
    if (player == null || String(player.level.dimension) != 'minecraft:overworld') return
    if (!isStarNight(player.level)) return
    server.getPlayerList().getPlayers().forEach(member => {
      if (teamId(member) == team) member.tell(Text.translate('modpack.act1.starfall.chat', player.getName().getString()).gold())
    })
    const spot = landingSpot(player)
    starfallAt(server, spot[0], spot[1], spot[2])
  }

  function tick(server) {
    const level = server.overworld()
    const starNight = isStarNight(level)
    score(server, '#night', starNight ? 1 : 0)
    if (!starNight) return
    const night = Math.floor(level.getDayTime() / 24000) + 1
    const state = data(server)
    if (state.getInt('night') == night) return
    state.putInt('night', night)
    const teams = {}
    server.getPlayerList().getPlayers().forEach(player => {
      if (String(player.level.dimension) != 'minecraft:overworld') return
      const team = teamId(player)
      if (!teams[team]) teams[team] = []
      teams[team].push(player.getUUID())
    })
    Object.keys(teams).forEach(team => {
      if (Math.random() >= CHANCE) return
      const members = teams[team]
      const uuid = members[Math.floor(Math.random() * members.length)]
      const delay = 200 + Math.floor(Math.random() * 2400)
      server.scheduleInTicks(delay, () => {
        try { fallFor(server, uuid, team) } catch (err) { console.error(`act1_starfall: fall failed: ${err}`) }
      })
    })
  }

  ServerEvents.tick(event => {
    if (++ticks < CHECK_TICKS) return
    ticks = 0
    try { tick(event.server) } catch (err) { console.error(`act1_starfall: tick failed: ${err}`) }
  })

  // Console checks for tools/tests/act1.txt: the L11 recipes as loaded.
  function selftest(server) {
    const results = []
    const check = (name, test) => {
      let ok = false
      try { ok = test() } catch (err) { name = `${name} (threw ${err})` }
      results.push(`TEST ${ok ? 'PASS' : 'FAIL'} act1 ${name}`)
    }
    const recipes = server.getRecipeManager()
    const has = id => recipes.byKey(new ResourceLocation(id)).isPresent()
    const uses = (id, item) => {
      let found = false
      recipes.byKey(new ResourceLocation(id)).get().getIngredients().forEach(ing => { if (ing.test(Item.of(item))) found = true })
      return found
    }
    let inTag = (tag, item) => Ingredient.of(`#${tag}`).test(Item.of(item))
    check('white sail takes canvas, not wool', () => uses('create:crafting/kinetics/white_sail', 'farmersdelight:canvas') && !uses('create:crafting/kinetics/white_sail', 'minecraft:white_wool'))
    check('rope pulley takes rope, not wool', () => uses('create:crafting/kinetics/rope_pulley', 'farmersdelight:rope') && !uses('create:crafting/kinetics/rope_pulley', 'minecraft:white_wool'))
    check('hose pulley takes canvas, not kelp', () => uses('create:crafting/kinetics/hose_pulley', 'farmersdelight:canvas') && !uses('create:crafting/kinetics/hose_pulley', 'minecraft:dried_kelp_block'))
    check('fallen star bottles experience', () => has('modpack:act1/experience_from_fallen_star') && uses('modpack:act1/experience_from_fallen_star', 'modpack:fallen_star'))
    check('algae composts', () => has('modpack:act1/organic_compost_from_algae'))
    // Tinkers modifier recipes keep their inputs outside getIngredients(); the
    // audit dump shows three bottles o' enchanting, so presence is checked here.
    check('experienced modifier recipe is loaded', () => has('tconstruct:tools/modifiers/upgrade/experienced'))
    // P11-L17 (D-164): the Act 1 gate quest waits on this Tinkers advancement.
    check('smeltery gate advancement exists', () => server.getAdvancements().getAdvancement(new ResourceLocation('tconstruct:smeltery/structure')) != null)
    // P11-L17 (D-165): beetroot cuts into sugar on the board, with a knife.
    check('beetroot cuts into sugar', () => has('modpack:seasons/sugar_from_beetroot') && uses('modpack:seasons/sugar_from_beetroot', 'minecraft:beetroot'))
    // P11-L17 (D-166, D-167): fish bones are Tinkers bones; the kama gathers
    // straw (FD knife tag) but is no cutting-board knife.
    check('fish bones are tinkers bones', () => inTag('tconstruct:bones', 'aquaculture:fish_bones'))
    check('kama gathers straw but is no board knife', () => inTag('farmersdelight:tools/knives', 'tconstruct:kama') && !inTag('forge:tools/knives', 'tconstruct:kama'))
    return results
  }

  ServerEvents.commandRegistry(event => {
    const Commands = event.commands
    const Arguments = event.arguments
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
        const server = ctx.source.getServer()
        let lines
        try { lines = selftest(server) } catch (err) { lines = [`TEST FAIL act1 selftest threw ${err}`] }
        lines.forEach(line => server.runCommandSilent(`say ${line}`))
        return 1
      })))
  })
})()
