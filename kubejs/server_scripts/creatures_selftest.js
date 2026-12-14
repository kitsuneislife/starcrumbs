// `/creatures selftest`: checks the creature rules that a headless server
// cannot reach through play (natural spawns need a player nearby). Run by
// tools/tests/act3.txt; every line ends in TEST PASS or TEST FAIL.
;(() => {
  let ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')

  function selftest(server) {
    let results = []
    let check = (name, fn) => {
      let ok = false
      try { ok = !!fn() } catch (err) { name = `${name} (${err})` }
      results.push(`TEST ${ok ? 'PASS' : 'FAIL'} creatures ${name}`)
    }
    let recipe = id => server.getRecipeManager().byKey(new ResourceLocation(id)).isPresent()

    check('a mutant does not spawn naturally in the overworld', () =>
      !creaturesWorldSpawnAllowed('mutantmonsters:mutant_zombie', 'minecraft:overworld', 'NATURAL'))
    check('a mutant does not come with an overworld patrol', () =>
      !creaturesWorldSpawnAllowed('mutantmonsters:mutant_creeper', 'minecraft:overworld', 'PATROL'))
    check('a mutant spawns naturally in the Nether', () =>
      creaturesWorldSpawnAllowed('mutantmonsters:mutant_skeleton', 'minecraft:the_nether', 'NATURAL'))
    check('Chemical X and eggs still make mutants in the overworld', () =>
      creaturesWorldSpawnAllowed('mutantmonsters:mutant_zombie', 'minecraft:overworld', 'CONVERSION') &&
      creaturesWorldSpawnAllowed('mutantmonsters:mutant_zombie', 'minecraft:overworld', 'SPAWN_EGG'))
    check('vanilla mobs keep their spawns', () =>
      creaturesWorldSpawnAllowed('minecraft:zombie', 'minecraft:overworld', 'NATURAL'))
    check('mutant zombies, skeletons and endermen roam the Wilds past 1000 blocks', () =>
      creaturesWorldSpawnAllowed('mutantmonsters:mutant_zombie', 'minecraft:overworld', 'NATURAL', 1500, 200) &&
      creaturesWorldSpawnAllowed('mutantmonsters:mutant_enderman', 'minecraft:overworld', 'NATURAL', -800, -900) &&
      !creaturesWorldSpawnAllowed('mutantmonsters:mutant_skeleton', 'minecraft:overworld', 'NATURAL', 600, 600))
    check('mutant creepers never spawn in the Wilds', () =>
      !creaturesWorldSpawnAllowed('mutantmonsters:mutant_creeper', 'minecraft:overworld', 'NATURAL', 3000, 0) &&
      !creaturesWorldSpawnAllowed('mutantmonsters:mutant_snow_golem', 'minecraft:overworld', 'NATURAL', 3000, 0))
    check('mooblooms bloom only in spring and summer', () =>
      creaturesMoobloomSeason('SPRING') && creaturesMoobloomSeason('SUMMER') &&
      !creaturesMoobloomSeason('AUTUMN') && !creaturesMoobloomSeason('WINTER'))

    CREATURES_MELTING.forEach(m =>
      check(`${m.id} melting recipe is loaded`, () => recipe(`starcrumbs:entity_melting/creatures/${m.id}`)))
    check('wrought chamber pearl recipe is loaded', () => recipe('starcrumbs:act3/gate_wrought_chamber'))
    check('frozen throne pearl recipe is loaded', () => recipe('starcrumbs:act3/gate_frozen_throne'))
    check('mutant skeleton armor recipes are gone', () =>
      ['arms', 'boots', 'chestplate', 'leggings', 'rib_cage'].every(p => !recipe(`mutantmonsters:mutant_skeleton_${p}`)))
    // P14 boss trials (creatures_bosses.js, D-340 to D-346).
    Object.keys(CREATURES_BOSS_GATES).forEach(g =>
      check(`${g} pearl recipe is loaded`, () => recipe(CREATURES_BOSS_GATES[g].id)))
    check('sculptor call recipe is loaded', () => recipe('starcrumbs:act3/sculptor_call'))
    // The Commons sky between homes is void: no room for the Sculptor there.
    check('the sculptor is not called over the void', () =>
      !creaturesSculptorRoom(server.overworld(), 64.5, 100, 64.5))
    check('new boss weapon recipes are gone', () =>
      ['cataclysm:soul_render', 'cataclysm:smithing/cursium_helmet', 'cataclysm:black_steel_sword', 'cataclysm:astrape',
        'cataclysm:laser_gatling', 'cataclysm:weapon_infusion/void_forge', 'mowziesmobs:naga_fang_dagger'].every(id => !recipe(id)))
    check('island guard knows a called sculptor from a wild one', () => {
      let wild = server.overworld().createEntity('mowziesmobs:sculptor')
      let called = server.overworld().createEntity('mowziesmobs:sculptor')
      called.addTag(CREATURES_BOSS_TAG)
      return !global.act6IsGateMonster(wild) && global.act6IsGateMonster(called)
    })
    // Q4 boss stickers (D-440, D-441): each boss has one, and a trial page
    // earns both its boss sticker and "Uninvited Guests".
    let album = global.littleStar && global.littleStar.album
    let questId = key => (global.littleStarQuestIds || {})[key]
    check('every boss has an album sticker', () =>
      ['umvuthi', 'wroughtnaut', 'frostmaw', 'sculptor', 'wildfire', 'ignis', 'monstrosity', 'tyros', 'dead_king',
        'wither', 'remnant', 'scylla', 'gaia', 'dragon', 'ender_guardian', 'chaos_guardian', 'maledictus',
        'leviathan', 'harbinger', 'machines', 'hunter'].every(k => album.known(`boss_${k}`)))
    check('a trial page earns its boss sticker and Uninvited Guests', () => {
      let keys = album.questStickers(questId('bestiary/p14_umvuthi'))
      return keys.indexOf('boss_umvuthi') >= 0 && keys.indexOf('boss_trial') >= 0
    })
    check('the first Ignis kill earns his sticker', () =>
      album.questStickers(questId('act4_nether/ignis')).indexOf('boss_ignis') >= 0)
    try {
      let creaturesGateways = Java.loadClass('dev.shadowsoffire.gateways.gate.GatewayRegistry')
      ;['wrought_chamber', 'frozen_throne'].concat(Object.keys(CREATURES_BOSS_GATES)).forEach(g =>
        check(`${g} gateway is loaded`, () => creaturesGateways.INSTANCE.getValue(new ResourceLocation('starcrumbs', g)) != null))
    } catch (err) {
      check(`gateway lookup (${err})`, () => false)
    }
    return results
  }

  ServerEvents.commandRegistry(event => {
    let Commands = event.commands
    event.register(Commands.literal('creatures')
      .requires(source => source.hasPermission(2))
      .then(Commands.literal('selftest').executes(ctx => {
        let server = ctx.source.getServer()
        let lines
        try { lines = selftest(server) } catch (err) { lines = [`TEST FAIL creatures selftest threw ${err}`] }
        lines.forEach(line => server.runCommandSilent(`say ${line}`))
        return 1
      })))
  })
})()
