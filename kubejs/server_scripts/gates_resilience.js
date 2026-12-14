// The gate safety net (Q3, D-430 to D-433). Design: docs/knowledge/hub-bestiary.md#the-gate-safety-net.
// Gateways to Eternity 4.2.6 fails a gate when a wave's clock runs out, a wave
// mob cannot spawn, is discarded or leaves the dimension, or wanders past the
// leash and cannot be put back; the pearl is spent either way. Here:
//   - A failed trial gives its pearl back once (a "second chance" pearl); a
//     second-chance pearl that fails again is spent. A gate that fails before
//     any wave was cleared paid nothing out, so its pearl comes back as it was.
//     Endless gates end by failing, so they never refund.
//   - Littlestar says what happened, in her quiet voice.
//   - A gate that leaves the world without failing (completed, or killed by a
//     command) takes along any wave mob it no longer tracks, so no boss is
//     orphaned on an island.
// The Forge hooks are in kubejs/startup_scripts/gates_events.js.
// `/gates selftest` and `/gates selftest_check` (tools/tests/q3-gateways.txt).
;(() => {
  let ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  let CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag')
  let ArrayList = Java.loadClass('java.util.ArrayList')
  let UUID = Java.loadClass('java.util.UUID')
  let AABB = Java.loadClass('net.minecraft.world.phys.AABB')
  let EquipmentSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot')
  let LivingEntity = Java.loadClass('net.minecraft.world.entity.LivingEntity')
  let ItemEntity = Java.loadClass('net.minecraft.world.entity.item.ItemEntity')
  let FakePlayer = Java.loadClass('net.minecraftforge.common.util.FakePlayer')
  let GatewayRegistry = Java.loadClass('dev.shadowsoffire.gateways.gate.GatewayRegistry')
  let EndlessGateway = Java.loadClass('dev.shadowsoffire.gateways.gate.endless.EndlessGateway')
  let GatewayEntity = Java.loadClass('dev.shadowsoffire.gateways.entity.GatewayEntity')

  let PEARL = 'gateways:gate_pearl'
  let SECOND = 'starcrumbs_second_chance'   // on a refunded pearl
  let MARK = 'starcrumbs_pearl'             // on the gate entity: 'fresh', 'second' or absent
  let OWNER = 'gateways.owner'           // Gateways' own key on its wave mobs
  // A refund nobody can take is dropped at the gate once the failure's
  // lightning and explosion are over (both destroy items).
  let DROP_DELAY = 100

  // ---- Pure helpers (also exercised by /gates selftest) ----

  // What a failed gate does with its pearl.
  //   endless: the run is over, nothing to give back.
  //   none:    the gate was not opened with a pearl (a command, creative mode).
  //   same:    no wave was cleared, so nothing was paid out: the same pearl back.
  //   second:  a fresh pearl comes back as a second-chance pearl.
  //   spent:   a second-chance pearl fails again and is gone.
  function refundPlan(endless, mark, wavesCleared) {
    if (endless) return 'endless'
    if (mark != 'fresh' && mark != 'second') return 'none'
    if (wavesCleared <= 0) return 'same'
    return mark == 'fresh' ? 'second' : 'spent'
  }

  function pearlFor(gateId, second) {
    let nbt = `{gateway:"${gateId}"`
    if (second) nbt += `,${SECOND}:1b,display:{Lore:['{"translate":"starcrumbs.gates.second_chance.lore","color":"aqua","italic":false}']}`
    return Item.of(PEARL, nbt + '}')
  }

  // { gate, state } for a gate pearl, or null for anything else.
  function pearlState(stack) {
    if (stack == null || stack.isEmpty() || String(stack.id) != PEARL) return null
    let tag = stack.nbt
    if (tag == null) return null
    return { gate: String(tag.getString('gateway')), state: tag.getBoolean(SECOND) ? 'second' : 'fresh' }
  }

  function gateIdOf(gate) {
    return String(GatewayRegistry.INSTANCE.getKey(gate.getGateway()))
  }

  function isRealPlayer(player) {
    return player != null && !(player instanceof FakePlayer)
  }

  function say(player, key, args) {
    try {
      global.littleStar.say(player, key, args || [])
    } catch (err) {
      console.error(`gates_resilience: say ${key} failed: ${err}`)
    }
  }

  // ---- Hooks (called from kubejs/startup_scripts/gates_events.js) ----

  // Remember which pearl opened the gate: the summoner still holds it.
  function onOpened(gate) {
    let player = gate.summonerOrClosest()
    if (player == null || player.isCreative()) return
    let id = gateIdOf(gate)
    let hands = [player.getMainHandItem(), player.getOffhandItem()]
    for (let i = 0; i < hands.length; i++) {
      let pearl = pearlState(hands[i])
      if (pearl != null && pearl.gate == id) {
        gate.getPersistentData().putString(MARK, pearl.state)
        return
      }
    }
  }

  function dropLater(level, x, y, z, stack) {
    level.getServer().scheduleInTicks(DROP_DELAY, () => {
      // The lightning may have left fire where the gate stood.
      let block = level.getBlock(Math.floor(x), Math.floor(y), Math.floor(z))
      if (String(block.id) == 'minecraft:fire') block.set('minecraft:air')
      let item = new ItemEntity(level, x, y + 0.5, z, stack)
      item.setUnlimitedLifetime()
      level.addFreshEntity(item)
    })
  }

  // Runs before Gateways removes the wave mobs and the gate.
  function onFailed(gate) {
    let level = gate.level
    let mark = String(gate.getPersistentData().getString(MARK))
    let waves = gate.getWave()
    let plan = refundPlan(gate.getGateway() instanceof EndlessGateway, mark, waves)
    let player = gate.summonerOrClosest()
    let real = isRealPlayer(player)
    if (plan == 'endless') {
      if (real) say(player, 'starcrumbs.gates.endless_over', [String(waves)])
      return
    }
    if (plan == 'none') return
    if (plan == 'spent') {
      if (real) say(player, 'starcrumbs.gates.spent')
      return
    }
    let stack = pearlFor(gateIdOf(gate), plan == 'second' || mark == 'second')
    if (real) {
      player.give(stack)
      say(player, plan == 'same' ? 'starcrumbs.gates.refund_free' : 'starcrumbs.gates.refund')
    } else {
      dropLater(level, gate.getX(), gate.getY(), gate.getZ(), stack)
    }
  }

  // Discards the living wave mobs of the gate `owner` inside `box`.
  function sweepOrphans(level, box, owner) {
    let n = 0
    level.getEntitiesOfClass(LivingEntity, box).forEach(e => {
      let data = e.getPersistentData()
      if (!e.isAlive() || !data.hasUUID(OWNER) || !data.getUUID(OWNER).equals(owner)) return
      GatewayEntity.spawnLightningOn(e, true)
      e.discard()
      n++
    })
    return n
  }

  // A gate left the world. A failed gate already handled its mobs; a gate
  // completed or killed leaves only mobs it lost track of (a wave mob whose
  // chunk was not loaded when the gate came back from disk is dropped from
  // its list, see GatewayEntity#tick). Next tick, so the level is not changed
  // while it is removing the gate.
  function onLeft(gate, reason) {
    if (reason == null || !reason.shouldDestroy() || gate.getFailureReason() != null) return
    let level = gate.level
    let owner = gate.getUuid()
    let box = gate.getBoundingBox().inflate(gate.getGateway().rules().leashRange() + 16)
    level.getServer().scheduleInTicks(1, () => {
      let n = sweepOrphans(level, box, owner)
      if (n > 0) console.info(`gates_resilience: removed ${n} orphaned wave mob(s) of a closed gate`)
    })
  }

  global.gatesResilience = { onOpened: onOpened, onFailed: onFailed, onLeft: onLeft }

  // ---- Self test ----

  // Timer floors (D-430). Every jar default is below WAVE_FLOOR, so a jar gate
  // that lost its override in kubejs/data/gateways fails here too.
  let WAVE_FLOOR = 1100
  let SETUP_FLOOR = 160
  let BOSS_FLOOR = 7200
  let ENDLESS_BOSS_FLOOR = 9000
  let BOSS_TRIALS = ['wrought_chamber', 'frozen_throne', 'sun_grove', 'bone_court', 'cursed_sands',
    'storm_spire', 'frosted_prison', 'abyssal_rift', 'last_gate']
  // Gates the pack ships: 12 of ours and the 7 Gateways defaults (all have recipes).
  let SHIPPED_GATES = 19

  // Live test spots, in a row on the platform of tools/tests/q3-gateways.txt.
  let TEST_Z = 8
  let TEST_Y = 201
  let TEST_X = { fresh0: 224, fresh1: 232, second1: 240, nopearl1: 248, killed: 256 }
  let TEST_GATE = 'starcrumbs:magma_tide'
  let TEST_SUMMONER = UUID.fromString('5a7c3e10-0000-4000-8000-00000000ca7e')

  function timerChecks(check) {
    let keys = GatewayRegistry.INSTANCE.getKeys()
    check(`the pack ships ${SHIPPED_GATES} gateways`, () => keys.size() >= SHIPPED_GATES)
    keys.forEach(key => {
      let gate = GatewayRegistry.INSTANCE.getValue(key)
      if (gate instanceof EndlessGateway) {
        check(`${key} base wave has at least ${WAVE_FLOOR} ticks and ${SETUP_FLOOR} setup`, () =>
          gate.baseWave().maxWaveTime() >= WAVE_FLOOR && gate.baseWave().setupTime() >= SETUP_FLOOR)
        return
      }
      let ok = true
      gate.waves().forEach(w => { if (w.maxWaveTime() < WAVE_FLOOR || w.setupTime() < SETUP_FLOOR) ok = false })
      check(`${key} every wave has at least ${WAVE_FLOOR} ticks and ${SETUP_FLOOR} setup`, () => ok)
    })
    BOSS_TRIALS.forEach(id => check(`${id} boss wave has at least ${BOSS_FLOOR} ticks`, () => {
      let waves = GatewayRegistry.INSTANCE.getValue(new ResourceLocation('starcrumbs', id)).waves()
      return waves.get(waves.size() - 1).maxWaveTime() >= BOSS_FLOOR
    }))
    check(`ascension boss waves add at least ${ENDLESS_BOSS_FLOOR} ticks`, () => {
      let boosts = []
      GatewayRegistry.INSTANCE.getValue(new ResourceLocation('starcrumbs', 'ascension')).modifiers().forEach(m => {
        if (m.waveTime() > 0) boosts.push(m.waveTime())
      })
      return boosts.length == 3 && boosts.every(t => t >= ENDLESS_BOSS_FLOOR)
    })
  }

  // Opens a test gate as a fake summoner holding `hand`, with `wavesCleared`
  // waves already behind it (read back from save data, like a reloaded gate).
  function openTestGate(level, fake, x, hand, wavesCleared) {
    fake.setItemSlot(EquipmentSlot.MAINHAND, hand)
    let gate = GatewayRegistry.INSTANCE.getValue(new ResourceLocation(TEST_GATE)).createEntity(level, fake)
    gate.setPos(x + 0.5, TEST_Y, TEST_Z + 0.5)
    if (wavesCleared > 0) {
      let tag = gate.saveWithoutId(new CompoundTag())
      tag.putInt('wave', wavesCleared)
      gate.load(tag)
    }
    level.addFreshEntity(gate)
    gate.onGateCreated()
    return gate
  }

  function selftest(server) {
    let results = []
    let check = (name, fn) => {
      let ok = false
      try { ok = !!fn() } catch (err) { name = `${name} (${err})` }
      results.push(`TEST ${ok ? 'PASS' : 'FAIL'} gates ${name}`)
    }

    timerChecks(check)

    check('a fresh pearl that fails comes back as a second chance', () => refundPlan(false, 'fresh', 2) == 'second')
    check('a second-chance pearl that fails is spent', () => refundPlan(false, 'second', 1) == 'spent')
    check('a gate that paid nothing gives the same pearl back', () =>
      refundPlan(false, 'fresh', 0) == 'same' && refundPlan(false, 'second', 0) == 'same')
    check('a gate opened without a pearl refunds nothing', () => refundPlan(false, '', 3) == 'none')
    check('an endless gate never refunds', () => refundPlan(true, 'fresh', 0) == 'endless')
    check('a second-chance pearl is marked and keeps its gate', () => {
      let p = pearlState(pearlFor('starcrumbs:last_gate', true))
      return p.gate == 'starcrumbs:last_gate' && p.state == 'second'
    })
    check('a crafted pearl reads as fresh', () =>
      pearlState(Item.of(PEARL, '{gateway:"starcrumbs:bone_court"}')).state == 'fresh')
    check('a second-chance pearl still opens its gateway', () => {
      let Pearl = Java.loadClass('dev.shadowsoffire.gateways.item.GatePearlItem')
      return Pearl.getGate(pearlFor('starcrumbs:abyssal_rift', true)).isBound()
    })

    try {
      liveTests(server, check)
    } catch (err) {
      results.push(`TEST FAIL gates the live gate tests threw ${err}`)
    }
    return results
  }

  // Live: open magma tide gates as a fake summoner and fail them on the clock,
  // then kill one beside a wave mob it does not track.
  function liveTests(server, check) {
    let level = server.overworld()
    let GameProfile = Java.loadClass('com.mojang.authlib.GameProfile')
    let FakePlayerFactory = Java.loadClass('net.minecraftforge.common.util.FakePlayerFactory')
    let FailureReason = Java.loadClass('dev.shadowsoffire.gateways.entity.GatewayEntity$FailureReason')
    let fake = FakePlayerFactory.get(level, new GameProfile(TEST_SUMMONER, ''))
    let fresh = () => Item.of(PEARL, `{gateway:"${TEST_GATE}"}`)
    let gates = {
      fresh0: openTestGate(level, fake, TEST_X.fresh0, fresh(), 0),
      fresh1: openTestGate(level, fake, TEST_X.fresh1, fresh(), 1),
      second1: openTestGate(level, fake, TEST_X.second1, pearlFor(TEST_GATE, true), 1),
      nopearl1: openTestGate(level, fake, TEST_X.nopearl1, Item.of('minecraft:air'), 1)
    }
    fake.setItemSlot(EquipmentSlot.MAINHAND, Item.of('minecraft:air'))
    let mark = g => String(gates[g].getPersistentData().getString(MARK))
    check('opening a gate remembers a fresh pearl', () => mark('fresh0') == 'fresh' && mark('fresh1') == 'fresh')
    check('opening a gate remembers a second-chance pearl', () => mark('second1') == 'second')
    check('a gate opened with no pearl in hand is not marked', () => mark('nopearl1') == '')
    check('a gate read back from save data keeps its cleared waves', () => gates.fresh1.getWave() == 1)
    Object.keys(gates).forEach(g => gates[g].onFailure(new ArrayList(), FailureReason.TIMER_ELAPSED))
    check('failed test gates are removed', () => Object.keys(gates).every(g => gates[g].isRemoved()))

    // Live: a gate killed by a command takes its untracked wave mob along.
    let killed = openTestGate(level, fake, TEST_X.killed, Item.of('minecraft:air'), 0)
    let zombie = (tag, owner) => {
      let z = level.createEntity('minecraft:zombie')
      z.setPos(TEST_X.killed + 3.5, TEST_Y, TEST_Z + 0.5)
      z.setNoAi(true)
      z.setPersistenceRequired()
      z.addTag(tag)
      z.getPersistentData().putUUID(OWNER, owner)
      z.spawn()
    }
    zombie('gates_selftest_owned', killed.getUuid())
    zombie('gates_selftest_control', UUID.randomUUID())
    killed.kill()
  }

  // After the drop delay: where the refunds landed and what the sweep left.
  function selftestCheck(server) {
    let results = []
    let check = (name, fn) => {
      let ok = false
      try { ok = !!fn() } catch (err) { name = `${name} (${err})` }
      results.push(`TEST ${ok ? 'PASS' : 'FAIL'} gates ${name}`)
    }
    let level = server.overworld()
    let pearlsAt = x => {
      let found = []
      level.getEntitiesOfClass(ItemEntity, new AABB(x - 3, TEST_Y - 2, TEST_Z - 3, x + 4, TEST_Y + 4, TEST_Z + 4)).forEach(e => {
        let p = pearlState(e.getItem())
        if (p != null) found.push(p)
        e.discard()
      })
      return found
    }
    let fresh0 = pearlsAt(TEST_X.fresh0)
    let fresh1 = pearlsAt(TEST_X.fresh1)
    let second1 = pearlsAt(TEST_X.second1)
    let nopearl1 = pearlsAt(TEST_X.nopearl1)
    check('a gate that paid nothing drops the same fresh pearl', () =>
      fresh0.length == 1 && fresh0[0].gate == TEST_GATE && fresh0[0].state == 'fresh')
    check('a fresh pearl that failed drops a second-chance pearl', () =>
      fresh1.length == 1 && fresh1[0].gate == TEST_GATE && fresh1[0].state == 'second')
    check('a second-chance pearl that failed is spent', () => second1.length == 0)
    check('a gate opened without a pearl drops nothing', () => nopearl1.length == 0)
    let tagged = tag => {
      let found = []
      level.getEntitiesOfClass(LivingEntity, new AABB(TEST_X.killed - 8, TEST_Y - 4, TEST_Z - 8, TEST_X.killed + 8, TEST_Y + 6, TEST_Z + 8))
        .forEach(e => { if (e.getTags().contains(tag)) found.push(e) })
      return found
    }
    check('a killed gate takes its wave mob along', () => tagged('gates_selftest_owned').length == 0)
    let control = tagged('gates_selftest_control')
    check('a mob of another gate stays', () => control.length == 1)
    control.forEach(e => e.discard())
    check('no test gate is left', () => level.getEntitiesOfClass(GatewayEntity,
      new AABB(TEST_X.fresh0 - 8, TEST_Y - 4, TEST_Z - 8, TEST_X.killed + 8, TEST_Y + 6, TEST_Z + 8)).isEmpty())
    return results
  }

  ServerEvents.commandRegistry(event => {
    let Commands = event.commands
    let run = (name, fn) => Commands.literal(name).executes(ctx => {
      let server = ctx.source.getServer()
      let lines
      try { lines = fn(server) } catch (err) { lines = [`TEST FAIL gates ${name} threw ${err}`] }
      lines.forEach(line => server.runCommandSilent(`say ${line}`))
      return 1
    })
    event.register(Commands.literal('gates')
      .requires(source => source.hasPermission(2))
      .then(run('selftest', selftest))
      .then(run('selftest_check', selftestCheck)))
  })
})()
