// Act 6 Draconic tier (P10 lote L16). Design: docs/knowledge/act6-end.md,
// section "Expansion (P10, L16)"; decisions D-155 to D-164.
//   Recipes: awakened draconium is fused from draconium blocks around the
//     dragon's heart and End materials; the wyvern and awakened cores take End
//     parts instead of nether stars (no wither in the sky); the chaotic
//     injector takes a dragon heart instead of the one dragon egg. Tinkers
//     gets the awakened material (data in kubejs/data/modpack/tinkering) and
//     the Chaotic modifier.
//   The Long Burn (co-op event): a team that keeps its draconic reactor
//     running hot, shield up, with two islanders beside it, for ten minutes
//     straight is announced to the server; it can be done again and again.
//   Meltdown containment: a reactor past saving is shut down by the island
//     guard 30 seconds in, well before Draconic Evolution's own blast (60 s at
//     the earliest). The core and its fuel are lost; the island is not. Its
//     smaller explosions are cleared by kubejs/startup_scripts/act6_island_guard.js,
//     which reads the tracked reactors from global.act6Reactors.
// Shared helpers come from global.act6Core (act6_end.js loads after this file,
// so it is read when needed). Rhino rejects `const` declared again on a second
// loop pass, so locals use `let`.
;(() => {
  const CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag')
  const BlockPos = Java.loadClass('net.minecraft.core.BlockPos')

  const REACTOR = 'draconicevolution:reactor_core'
  const GUARDIAN = 'draconicevolution:draconic_guardian'
  const AWAKENED_MATERIAL = 'modpack:awakened_draconium'
  const CHAOTIC_MODIFIER = 'modpack:chaotic'
  const POLL_TICKS = 20
  // The Long Burn: ten minutes running at or above HOT degrees with the shield
  // at or above SHIELD_MIN of its maximum, two islanders within NEAR blocks.
  const BURN_TICKS = 12000
  const HOT = 5000
  const SHIELD_MIN = 0.10
  const SHIELD_WARN = 0.20
  const NEAR = 48
  // Meltdown: the guard steps in after this many ticks past hope.
  const CONTAIN_TICKS = 600
  const BLAST_RADIUS = 24
  const WARN_EVERY = 200

  let core = () => global.act6Core

  // ---- Fusion recipes ----

  function fusion(event, id, catalyst, ingredients, result, tier, energy) {
    event.custom({
      type: 'draconicevolution:fusion_crafting',
      catalyst: catalyst,
      ingredients: ingredients,
      result: result,
      tier: tier,
      total_energy: energy
    }).id(id)
  }

  ServerEvents.recipes(event => {
    // Draconium blocks + the dragon's heart + End parts, on wyvern injectors.
    event.remove({ id: 'draconicevolution:awakened_draconium_block' })
    fusion(event, 'modpack:draconic/awakened_draconium_block',
      { type: 'draconicevolution:ingredient_stack', count: 4, items: [{ tag: 'forge:storage_blocks/draconium' }] },
      [
        { item: 'draconicevolution:dragon_heart' },
        { item: 'minecraft:shulker_shell' }, { item: 'minecraft:shulker_shell' },
        { item: 'tconstruct:ender_slime_crystal' }, { item: 'tconstruct:ender_slime_crystal' },
        { item: 'draconicevolution:draconium_core' }, { item: 'draconicevolution:draconium_core' }
      ],
      { item: 'draconicevolution:awakened_draconium_block', count: 4 }, 'WYVERN', 24000000)

    // The wyvern core: a shulker shell where the nether star was.
    event.remove({ id: 'draconicevolution:components/wyvern_core' })
    event.shaped('draconicevolution:wyvern_core', ['ABA', 'BCB', 'ABA'], {
      A: '#forge:ingots/draconium',
      B: 'draconicevolution:draconium_core',
      C: 'minecraft:shulker_shell'
    }).id('modpack:draconic/wyvern_core')

    // The awakened ("draconic") core: an end crystal as catalyst.
    event.remove({ id: 'draconicevolution:components/awakened_core' })
    fusion(event, 'modpack:draconic/awakened_core',
      { item: 'minecraft:end_crystal' },
      [
        { item: 'draconicevolution:wyvern_core' }, { item: 'draconicevolution:wyvern_core' },
        { item: 'draconicevolution:wyvern_core' }, { item: 'draconicevolution:wyvern_core' },
        { tag: 'forge:ingots/draconium_awakened' }, { tag: 'forge:ingots/draconium_awakened' },
        { tag: 'forge:ingots/draconium_awakened' }, { tag: 'forge:ingots/draconium_awakened' }
      ],
      { item: 'draconicevolution:awakened_core' }, 'WYVERN', 1000000)

    // The chaotic injector: a dragon heart, because the egg is one per world.
    event.remove({ id: 'draconicevolution:machines/chaotic_crafting_injector' })
    fusion(event, 'modpack:draconic/chaotic_crafting_injector',
      { item: 'draconicevolution:awakened_crafting_injector' },
      [
        { tag: 'forge:gems/diamond' }, { item: 'draconicevolution:large_chaos_frag' },
        { tag: 'forge:gems/diamond' }, { item: 'draconicevolution:large_chaos_frag' },
        { item: 'draconicevolution:dragon_heart' },
        { tag: 'forge:gems/diamond' }, { item: 'draconicevolution:large_chaos_frag' },
        { tag: 'forge:gems/diamond' }, { item: 'draconicevolution:large_chaos_frag' }
      ],
      { item: 'draconicevolution:chaotic_crafting_injector' }, 'DRACONIC', 8000000)

    // Tinkers: awakened draconium melts only over blazing blood (1500 degrees).
    let molten = 'forge:molten_awakened_draconium'
    let melt = (id, tag, amount, time) => event.custom({
      type: 'tconstruct:melting', ingredient: { tag: tag },
      result: { amount: amount, tag: molten }, temperature: 1500, time: time
    }).id(`modpack:draconic/melting/${id}`)
    melt('ingot', 'forge:ingots/draconium_awakened', 90, 80)
    melt('nugget', 'forge:nuggets/draconium_awakened', 10, 27)
    melt('block', 'forge:storage_blocks/draconium_awakened', 810, 240)
    let cast = (id, castTag, consumed, amount, cooling, result) => {
      let recipe = {
        type: 'tconstruct:casting_table', cast: { tag: castTag },
        cooling_time: cooling, fluid: { amount: amount, tag: molten }, result: { tag: result }
      }
      if (consumed) recipe.cast_consumed = true
      event.custom(recipe).id(`modpack:draconic/casting/${id}`)
    }
    cast('ingot_gold_cast', 'tconstruct:casts/multi_use/ingot', false, 90, 80, 'forge:ingots/draconium_awakened')
    cast('ingot_sand_cast', 'tconstruct:casts/single_use/ingot', true, 90, 80, 'forge:ingots/draconium_awakened')
    cast('nugget_gold_cast', 'tconstruct:casts/multi_use/nugget', false, 10, 27, 'forge:nuggets/draconium_awakened')
    cast('nugget_sand_cast', 'tconstruct:casts/single_use/nugget', true, 10, 27, 'forge:nuggets/draconium_awakened')
    event.custom({
      type: 'tconstruct:casting_basin', cooling_time: 240,
      fluid: { amount: 810, tag: molten }, result: { tag: 'forge:storage_blocks/draconium_awakened' }
    }).id('modpack:draconic/casting/block')
    event.custom({
      type: 'tconstruct:material', ingredient: { tag: 'forge:ingots/draconium_awakened' },
      material: AWAKENED_MATERIAL, needed: 1, value: 1
    }).id('modpack:draconic/material/ingot')
    event.custom({
      type: 'tconstruct:material', ingredient: { tag: 'forge:nuggets/draconium_awakened' },
      material: AWAKENED_MATERIAL, needed: 9, value: 1
    }).id('modpack:draconic/material/nugget')
    event.custom({
      type: 'tconstruct:material_fluid', fluid: { amount: 90, tag: molten },
      output: AWAKENED_MATERIAL, temperature: 1500
    }).id('modpack:draconic/material/casting')
    event.custom({
      type: 'tconstruct:material_melting', input: AWAKENED_MATERIAL,
      result: { amount: 90, tag: molten }, temperature: 1500
    }).id('modpack:draconic/material/melting')

    // The Chaotic modifier: one ability slot, a chaos shard at its heart.
    event.custom({
      type: 'tconstruct:modifier',
      allow_crystal: true,
      check_trait_level: true,
      inputs: [
        { item: 'draconicevolution:chaos_shard' },
        { tag: 'forge:ingots/draconium_awakened' },
        { tag: 'forge:ingots/draconium_awakened' },
        { item: 'draconicevolution:chaotic_core' },
        { item: 'minecraft:dragon_breath' }
      ],
      level: 1,
      result: CHAOTIC_MODIFIER,
      slots: { abilities: 1 },
      tools: [{ tag: 'tconstruct:modifiable/melee' }, { tag: 'tconstruct:modifiable/harvest' }]
    }).id('modpack:draconic/modifier/chaotic')
    event.custom({
      type: 'tconstruct:modifier_salvage',
      modifier: CHAOTIC_MODIFIER,
      slots: { abilities: 1 },
      tools: [{ tag: 'tconstruct:modifiable/melee' }, { tag: 'tconstruct:modifiable/harvest' }]
    }).id('modpack:draconic/modifier/chaotic_salvage')
  })

  ServerEvents.tags('fluid', event => {
    event.add('forge:molten_awakened_draconium', ['modpack:molten_awakened_draconium', 'modpack:flowing_molten_awakened_draconium'])
    event.add('tconstruct:tooltips/metal', 'modpack:molten_awakened_draconium')
  })

  // ---- Reactor registry ----

  function reactorData(server) {
    return core().child(core().act6Data(server), 'reactors')
  }

  function keyOf(dim, x, y, z) {
    return `${dim}|${x}|${y}|${z}`
  }

  // Runtime counters (not saved): ticks of the current burn, ticks past hope,
  // and the last warning tick per reactor.
  let burnTicks = {}
  let lostTicks = {}
  let lastWarn = {}

  function publish(server) {
    let list = []
    let data = reactorData(server)
    data.getAllKeys().forEach(k => {
      let r = data.getCompound(k)
      list.push({ dim: String(r.getString('dim')), x: r.getInt('x'), y: r.getInt('y'), z: r.getInt('z') })
    })
    global.act6Reactors = list
  }

  function track(server, dim, x, y, z, teamId) {
    let key = keyOf(dim, x, y, z)
    let data = reactorData(server)
    if (data.contains(key)) {
      if (teamId != null && data.getCompound(key).getString('team') == '') data.getCompound(key).putString('team', String(teamId))
      return false
    }
    let r = new CompoundTag()
    r.putString('dim', String(dim))
    r.putInt('x', x)
    r.putInt('y', y)
    r.putInt('z', z)
    r.putString('team', teamId == null ? '' : String(teamId))
    data.put(key, r)
    publish(server)
    return true
  }

  function untrack(server, key) {
    reactorData(server).remove(key)
    delete burnTicks[key]
    delete lostTicks[key]
    delete lastWarn[key]
    publish(server)
  }

  function teamIdOf(player) {
    let team = core().teamOf(player)
    return team == null ? String(player.getUUID()) : String(team.getId())
  }

  function placedBy(event) {
    let entity = event.entity
    return entity != null && entity.isPlayer() ? entity : null
  }

  BlockEvents.placed(REACTOR, event => {
    let player = placedBy(event)
    let block = event.block
    track(event.server, String(event.level.dimension), block.x, block.y, block.z, player == null ? null : teamIdOf(player))
  })

  BlockEvents.rightClicked(REACTOR, event => {
    let block = event.block
    track(event.server, String(event.level.dimension), block.x, block.y, block.z, teamIdOf(event.player))
  })

  ServerEvents.loaded(event => publish(event.server))

  // ---- The Long Burn and the meltdown ----

  function stateOf(be) {
    return String(be.reactorState.get().name())
  }

  function playersNear(level, x, y, z, radius) {
    let out = []
    level.players.forEach(p => {
      if (p.distanceToSqr(x + 0.5, y + 0.5, z + 0.5) <= radius * radius) out.push(p)
    })
    return out
  }

  function onlineTeam(server, teamId) {
    let out = []
    server.players.forEach(p => { if (teamIdOf(p) == teamId) out.push(p) })
    return out
  }

  function teamLabel(server, teamId, fallback) {
    let found = null
    server.players.forEach(p => { if (found == null && teamIdOf(p) == teamId) found = p })
    if (found == null) return fallback
    let team = core().teamOf(found)
    return team == null ? found.getName().getString() : core().teamName(team)
  }

  function actionbar(server, players, component) {
    players.forEach(p => server.runCommandSilent(`title ${p.getName().getString()} actionbar ${JSON.stringify(component)}`))
  }

  function tell(server, players, component) {
    players.forEach(p => server.runCommandSilent(`tellraw ${p.getName().getString()} ${JSON.stringify(component)}`))
  }

  function broadcast(server, component) {
    server.runCommandSilent(`tellraw @a ${JSON.stringify(component)}`)
  }

  function finishBurn(server, level, key, r, near) {
    let teamId = String(r.getString('team'))
    let burns = core().child(core().act6Data(server), 'reactor_burns')
    let count = (burns.contains(teamId) ? burns.getInt(teamId) : 0) + 1
    burns.putInt(teamId, count)
    near.forEach(p => {
      core().giveStage(p, 'reactor_stable')
      p.give(Item.of('draconicevolution:medium_chaos_frag', 2))
      core().fireworks(server, p, 3)
    })
    if (near.length > 0) core().recordFor(near[0], 'reactor')
    broadcast(server, {
      translate: 'modpack.reactor.burn.done',
      with: [teamLabel(server, teamId, near.length > 0 ? near[0].getName().getString() : '?'), String(count)],
      color: 'gold'
    })
  }

  function contain(server, level, key, r) {
    let dim = String(r.getString('dim'))
    let x = r.getInt('x'), y = r.getInt('y'), z = r.getInt('z')
    let near = playersNear(level, x, y, z, BLAST_RADIUS)
    // Removing the core ends Draconic Evolution's explosion before it fires.
    level.removeBlock(new BlockPos(x, y, z), false)
    let at = `execute in ${dim} positioned ${x} ${y} ${z} run`
    server.runCommandSilent(`${at} particle minecraft:explosion_emitter ~0.5 ~0.5 ~0.5 2 2 2 0 6 force`)
    server.runCommandSilent(`${at} playsound minecraft:entity.generic.explode block @a ~ ~ ~ 6 0.5`)
    server.runCommandSilent(`${at} execute as @a[distance=..${BLAST_RADIUS}] run damage @s 16 minecraft:explosion`)
    server.runCommandSilent(`${at} effect give @a[distance=..${BLAST_RADIUS}] minecraft:wither 10 1`)
    near.forEach(p => core().giveStage(p, 'reactor_meltdown'))
    let teamId = String(r.getString('team'))
    broadcast(server, {
      translate: 'modpack.reactor.contained',
      with: [teamLabel(server, teamId, `${x} ${y} ${z}`)],
      color: 'red'
    })
    untrack(server, key)
  }

  function pollReactor(server, key, r) {
    let dim = String(r.getString('dim'))
    let level = server.getLevel(dim)
    if (level == null) return
    let x = r.getInt('x'), y = r.getInt('y'), z = r.getInt('z')
    let pos = new BlockPos(x, y, z)
    if (!level.isLoaded(pos)) return
    let block = level.getBlock(x, y, z)
    if (String(block.id) != REACTOR) { untrack(server, key); return }
    let be = block.entity
    if (be == null) return
    let state = stateOf(be)
    let now = server.tickCount
    let near = playersNear(level, x, y, z, NEAR)

    if (state == 'BEYOND_HOPE') {
      let lost = (lostTicks[key] || 0) + POLL_TICKS
      lostTicks[key] = lost
      delete burnTicks[key]
      if (lost == POLL_TICKS) {
        tell(server, near.length > 0 ? near : onlineTeam(server, String(r.getString('team'))),
          { translate: 'modpack.reactor.meltdown', with: [String(CONTAIN_TICKS / 20)], color: 'red', bold: true })
      }
      actionbar(server, near, { translate: 'modpack.reactor.meltdown.bar', with: [String(Math.max(0, Math.ceil((CONTAIN_TICKS - lost) / 20)))], color: 'red' })
      if (lost >= CONTAIN_TICKS) contain(server, level, key, r)
      return
    }
    delete lostTicks[key]

    if (state != 'RUNNING') {
      if (burnTicks[key] > 0) tell(server, near, { translate: 'modpack.reactor.burn.broken', color: 'yellow' })
      delete burnTicks[key]
      return
    }

    if (r.getInt('lit') == 0 && near.length > 0) {
      r.putInt('lit', 1)
      near.forEach(p => core().giveStage(p, 'reactor_lit'))
      broadcast(server, { translate: 'modpack.reactor.lit', with: [teamLabel(server, String(r.getString('team')), near[0].getName().getString())], color: 'light_purple' })
    }

    let temp = be.temperature.get()
    let maxShield = be.maxShieldCharge.get()
    let shield = maxShield > 0 ? be.shieldCharge.get() / maxShield : 0
    let warnDue = !(lastWarn[key] > now - WARN_EVERY)
    if (shield < SHIELD_WARN && warnDue) {
      lastWarn[key] = now
      actionbar(server, near, { translate: 'modpack.reactor.warn.shield', with: [String(Math.floor(shield * 100))], color: 'red' })
    }

    let teamId = String(r.getString('team'))
    let online = onlineTeam(server, teamId)
    let needed = Math.min(2, Math.max(1, online.length))
    let present = near.filter(p => teamIdOf(p) == teamId).length
    if (temp < HOT || shield < SHIELD_MIN) {
      if (burnTicks[key] > 0) tell(server, near, { translate: 'modpack.reactor.burn.broken', color: 'yellow' })
      delete burnTicks[key]
      return
    }
    if (present < needed) {
      if (warnDue) {
        lastWarn[key] = now
        actionbar(server, near, { translate: 'modpack.reactor.burn.alone', color: 'yellow' })
      }
      return
    }
    let burn = (burnTicks[key] || 0) + POLL_TICKS
    if (burn == POLL_TICKS) tell(server, near, { translate: 'modpack.reactor.burn.start', with: [String(BURN_TICKS / 1200)], color: 'light_purple' })
    if (burn >= BURN_TICKS) {
      delete burnTicks[key]
      finishBurn(server, level, key, r, near.filter(p => teamIdOf(p) == teamId))
      return
    }
    burnTicks[key] = burn
    if (burn % 1200 == 0) actionbar(server, near, { translate: 'modpack.reactor.burn.progress', with: [String(burn / 1200), String(BURN_TICKS / 1200)], color: 'light_purple' })
  }

  ServerEvents.tick(event => {
    let server = event.server
    if (server.tickCount % POLL_TICKS != 0) return
    let data = reactorData(server)
    let keys = []
    data.getAllKeys().forEach(k => keys.push(String(k)))
    keys.forEach(k => {
      try {
        if (data.contains(k)) pollReactor(server, k, data.getCompound(k))
      } catch (err) {
        console.error(`act6_draconic: reactor ${k} poll failed: ${err}`)
      }
    })
  })

  // A minimal boom (a stabilizer broken while warm) throws lava; near a
  // tracked reactor the lava never lands.
  EntityEvents.spawned('minecraft:falling_block', event => {
    try {
      let entity = event.entity
      if (entity.getBlockState().getFluidState().isEmpty()) return
      let dim = String(event.level.dimension)
      let near = (global.act6Reactors || []).some(r => r.dim == dim &&
        Math.abs(r.x - entity.getX()) < 4 && Math.abs(r.y - entity.getY()) < 4 && Math.abs(r.z - entity.getZ()) < 4)
      if (near) event.cancel()
    } catch (err) {
      console.error(`act6_draconic: falling lava check failed: ${err}`)
    }
  })

  // ---- Chaos, awakening and the Chaotic modifier ----

  EntityEvents.death(GUARDIAN, event => {
    let level = event.level
    let entity = event.entity
    let near = playersNear(level, Math.floor(entity.getX()), Math.floor(entity.getY()), Math.floor(entity.getZ()), 160)
    near.forEach(p => {
      core().giveStage(p, 'chaos_slayer')
      core().recordFor(p, 'chaos')
    })
    broadcast(event.server, {
      translate: 'modpack.chaos.slain',
      with: [near.length > 0 ? near.map(p => p.getName().getString()).join(', ') : '?'],
      color: 'dark_purple'
    })
  })

  function toolMaterials(stack) {
    let tag = stack.nbt
    if (tag == null || !tag.contains('tic_materials')) return []
    let list = tag.getList('tic_materials', 8)
    let out = []
    for (let i = 0; i < list.size(); i++) out.push(String(list.getString(i)))
    return out
  }

  function toolModifiers(stack) {
    let tag = stack.nbt
    if (tag == null || !tag.contains('tic_modifiers')) return []
    let list = tag.getList('tic_modifiers', 10)
    let out = []
    for (let i = 0; i < list.size(); i++) out.push(String(list.getCompound(i).getString('name')))
    return out
  }

  PlayerEvents.inventoryChanged(event => {
    try {
      let player = event.player
      let stack = event.item
      let id = String(stack.id)
      if (id == 'draconicevolution:awakened_draconium_ingot' || id == 'draconicevolution:awakened_draconium_block') {
        if (core().giveStage(player, 'draconic_awakened')) core().recordFor(player, 'awakened')
        return
      }
      if (!id.startsWith('tconstruct:')) return
      if (toolMaterials(stack).indexOf(AWAKENED_MATERIAL) >= 0) core().giveStage(player, 'draconic_tool')
      if (toolModifiers(stack).indexOf(CHAOTIC_MODIFIER) >= 0) core().giveStage(player, 'draconic_chaotic')
    } catch (err) {
      console.error(`act6_draconic: inventory check failed: ${err}`)
    }
  })

  // ---- Commands and self-test ----

  function selftest(server) {
    let results = []
    let check = (name, test) => {
      let ok = false
      try { ok = test() } catch (err) { name = `${name} (threw ${err})` }
      results.push(`TEST ${ok ? 'PASS' : 'FAIL'} draconic ${name}`)
    }
    let ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
    let recipes = server.getRecipeManager()
    let has = id => recipes.byKey(new ResourceLocation(id)).isPresent()
    check('awakening fusion is loaded', () => has('modpack:draconic/awakened_draconium_block'))
    check('default awakening is gone', () => !has('draconicevolution:awakened_draconium_block'))
    check('awakened core fusion is loaded', () => has('modpack:draconic/awakened_core'))
    check('wyvern core takes no nether star', () => has('modpack:draconic/wyvern_core') && !has('draconicevolution:components/wyvern_core'))
    check('chaotic injector takes a heart', () => has('modpack:draconic/chaotic_crafting_injector') && !has('draconicevolution:machines/chaotic_crafting_injector'))
    check('chaotic modifier recipe is loaded', () => has('modpack:draconic/modifier/chaotic'))
    check('awakened melting is loaded', () => has('modpack:draconic/melting/ingot'))
    check('molten awakened draconium is tagged', () => {
      let TagKey = Java.loadClass('net.minecraft.tags.TagKey')
      let Registries = Java.loadClass('net.minecraft.core.registries.Registries')
      return Fluid.of('modpack:molten_awakened_draconium').getFluid().is(TagKey.create(Registries.FLUID, new ResourceLocation('forge', 'molten_awakened_draconium')))
    })
    try {
      let MaterialRegistry = Java.loadClass('slimeknights.tconstruct.library.materials.MaterialRegistry')
      let MaterialId = Java.loadClass('slimeknights.tconstruct.library.materials.definition.MaterialId')
      check('awakened material is registered', () => String(MaterialRegistry.getInstance().getMaterial(new MaterialId('modpack', 'awakened_draconium')).getIdentifier()) == AWAKENED_MATERIAL)
    } catch (err) {
      check(`awakened material lookup (${err})`, () => false)
    }
    try {
      let ModifierManager = Java.loadClass('slimeknights.tconstruct.library.modifiers.ModifierManager')
      let ModifierId = Java.loadClass('slimeknights.tconstruct.library.modifiers.ModifierId')
      check('chaotic modifier is registered', () => String(ModifierManager.getValue(new ModifierId('modpack', 'chaotic')).getId()) == CHAOTIC_MODIFIER)
    } catch (err) {
      check(`chaotic modifier lookup (${err})`, () => false)
    }
    check('guard sees the reactor list', () => Array.isArray(global.act6Reactors) || global.act6Reactors != null)
    return results
  }

  ServerEvents.commandRegistry(event => {
    let Commands = event.commands
    let Arguments = event.arguments
    let admin = source => source.hasPermission(2)
    let posArg = () => Commands.argument('pos', Arguments.BLOCK_POS.create(event))
    event.register(Commands.literal('act6')
      .then(Commands.literal('draconic').requires(admin)
        .then(Commands.literal('selftest').executes(ctx => {
          let server = ctx.source.getServer()
          let lines
          try { lines = selftest(server) } catch (err) { lines = [`TEST FAIL draconic selftest threw ${err}`] }
          lines.forEach(line => server.runCommandSilent(`say ${line}`))
          return 1
        }))
        // Tracks a reactor core placed without a player (tests, structures).
        .then(Commands.literal('watch').then(posArg().executes(ctx => {
          let pos = Arguments.BLOCK_POS.getResult(ctx, 'pos')
          let player = ctx.source.getPlayer()
          track(ctx.source.getServer(), String(ctx.source.getLevel().dimension), pos.getX(), pos.getY(), pos.getZ(), player == null ? null : teamIdOf(player))
          return 1
        })))
        // Forces a tracked reactor past hope, to drill the containment.
        .then(Commands.literal('drill').then(posArg().executes(ctx => {
          let pos = Arguments.BLOCK_POS.getResult(ctx, 'pos')
          let be = ctx.source.getLevel().getBlockEntity(pos)
          let ReactorState = Java.loadClass('com.brandon3055.draconicevolution.blocks.reactor.tileentity.TileReactorCore$ReactorState')
          if (be == null || be.reactorState == null) return 0
          be.temperature.set(9000.0)
          be.reactorState.set(ReactorState.BEYOND_HOPE)
          return 1
        })))
        .then(Commands.literal('status').executes(ctx => {
          let server = ctx.source.getServer()
          let data = reactorData(server)
          data.getAllKeys().forEach(k => {
            let key = String(k)
            server.runCommandSilent(`say reactor ${key} burn ${burnTicks[key] || 0} lost ${lostTicks[key] || 0}`)
          })
          return 1
        }))))
  })
})()
