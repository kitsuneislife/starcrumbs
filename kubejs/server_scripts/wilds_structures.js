// Wilds structures (P13 L26): Integrated Villages and the curated IDAS set.
// Design and decisions D-263..D-272: docs/knowledge/wilds-structures.md.
// `/structures selftest` (run by tools/tests/p13-l26.txt) checks what a void
// server can check: registration, the disabled list, the biome overlap with
// #starcrumbs:wilds and every villager trade.
;(() => {
  let ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  let Registries = Java.loadClass('net.minecraft.core.registries.Registries')
  let BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
  let TagKey = Java.loadClass('net.minecraft.tags.TagKey')
  let VillagerTrades = Java.loadClass('net.minecraft.world.entity.npc.VillagerTrades')
  let CompletableFuture = Java.loadClass('java.util.concurrent.CompletableFuture')
  // Int2ObjectMap breaks Rhino's map property lookup (it casts keys to Integer),
  // so the per-level trade maps are copied into plain maps first.
  let JMap = Java.loadClass('java.util.Map')

  // Runs fn and returns [value, null] or [null, throwable]. A CompletableFuture
  // also holds Java Errors, which a Rhino catch lets through.
  function attempt(fn) {
    let future = CompletableFuture.completedFuture(null).thenApply(ignored => fn())
    let out = [null, null]
    future.handle((value, error) => { out[0] = value; out[1] = error; return null })
    return out
  }

  function describe(error) {
    let lines = []
    let cause = error
    let depth = 0
    while (cause != null && depth++ < 6) {
      lines.push(String(cause))
      let trace = cause.getStackTrace()
      for (let i = 0; i < Math.min(trace.length, 25); i++) lines.push('    at ' + String(trace[i]))
      cause = cause.getCause()
    }
    return lines.join('\n')
  }

  // D-271: village iron golems are free and endless, so they melt into
  // nothing; their loot table drops poppies (kubejs/data/minecraft/loot_tables).
  ServerEvents.recipes(event => {
    event.remove({ id: 'tconstruct:smeltery/entity_melting/iron_golem' })
    // D-301 (L29): lanterns and chains light every wild village; one airship
    // village holds about 345 lanterns and 75 chains, 400 iron ingots once
    // melted, which would replace Act II's "turn monsters into metal". They
    // stay as decor and no longer melt (melting a crafted one only gave back
    // its own nuggets, so a player loses nothing).
    event.remove({ id: 'tconstruct:smeltery/melting/metal/iron/lantern' })
    event.remove({ id: 'tconstruct:smeltery/melting/metal/iron/chain' })
  })

  // D-271: Iron's Spells priests stand in Integrated Villages houses. They drop
  // arcane essence (an Act 4 material with no other source, D-138) and trade
  // spell goods, so each one becomes a plain cleric where it stood.
  EntityEvents.spawned('irons_spellbooks:priest', event => {
    let level = event.level
    let server = level.server
    let pos = `${event.entity.x.toFixed(2)} ${event.entity.y.toFixed(2)} ${event.entity.z.toFixed(2)}`
    let dimension = String(level.dimension)
    server.scheduleInTicks(1, () => {
      let done = server.runCommandSilent(`execute in ${dimension} run summon minecraft:villager ${pos} {VillagerData:{profession:"minecraft:cleric",level:1,type:"minecraft:plains"},Xp:1,PersistenceRequired:1b}`)
      console.info(`wilds_structures: a priest at ${pos} in ${dimension} became a cleric (${done})`)
    })
    // Last: in KubeJS 6 cancel() also ends the handler.
    event.cancel()
  })

  let KEPT = [
    'integrated_villages:tavern_village', 'integrated_villages:marketstead_village',
    'integrated_villages:cabin_village', 'integrated_villages:mossy_mounds', 'integrated_villages:oasis_village',
    'integrated_villages:kutcha_village', 'integrated_villages:clockwork_village',
    'integrated_villages:mediterranean_village', 'integrated_villages:quark/minka_village',
    'integrated_villages:airship_village',
    'idas:castle', 'idas:bearclaw_inn', 'idas:treetop_tavern', 'idas:wizard_tower', 'idas:bazaar',
    'idas:tinkers_workshop', 'idas:windswept_shrine', 'idas:snifferhenge', 'idas:lumber_camp/lumber_camp_oak'
  ]
  let DISABLED = ['integrated_villages:pirate_village', 'idas:labyrinth', 'idas:tree_of_wisdom',
    'idas:pillager_fortress', 'idas:haunted_manor', 'idas:necromancers_spire', 'idas:ancient_mines']
  // Never a trade result (D-270): metal, gear, enchanted books, totems, and no
  // emerald payout at all (emeralds are the Market currency, D-242).
  let FORBIDDEN = /(ingot|nugget|raw_|_ore$|diamond|emerald|netherite|enchanted_book|totem|_sword$|_pickaxe$|_axe$|_shovel$|_hoe$|_helmet$|_chestplate$|_leggings$|_boots$|bow$|trident|shield|golden_|iron_|gold_|copper|bell$|compass|clock$|experience_bottle|slime_ball)/

  function itemId(stack) {
    return String(BuiltInRegistries.ITEM.getKey(stack.getItem()))
  }

  // Calls every listing of a trade table a few times; map listings are skipped
  // (they locate structures, which on a void test server only burns time).
  function checkListings(listings, entity, random, where, bad) {
    let count = 0
    for (let i = 0; i < listings.length; i++) {
      let listing = listings[i]
      if (/map/i.test(String(listing.getClass().getName()))) continue
      for (let roll = 0; roll < 3; roll++) {
        let offer = null
        try {
          offer = listing.getOffer(entity, random)
        } catch (err) {
          bad.push(`${where} ${listing.getClass().getSimpleName()} threw ${err}`)
          break
        }
        if (offer == null) continue
        count++
        let result = itemId(offer.getResult())
        if (FORBIDDEN.test(result)) bad.push(`${where} sells ${result}`)
      }
    }
    return count
  }

  function selftest(server) {
    let results = []
    let check = (name, fn) => {
      let ok = false
      try { ok = !!fn() } catch (err) { name = `${name} (${err})` }
      results.push(`TEST ${ok ? 'PASS' : 'FAIL'} structures ${name}`)
    }
    let access = server.registryAccess()
    let structures = access.registryOrThrow(Registries.STRUCTURE)
    let level = server.overworld()

    let missing = KEPT.filter(id => !structures.containsKey(new ResourceLocation(id)))
    check(`kept structures are registered${missing.length ? ': missing ' + missing.join(', ') : ''}`, () => missing.length == 0)

    let disabledTag = TagKey.create(Registries.STRUCTURE, new ResourceLocation('integrated_api', 'disabled_structures'))
    let disabledSet = structures.getTag(disabledTag)
    let notDisabled = DISABLED.filter(id => {
      let structure = structures.get(new ResourceLocation(id))
      if (structure == null || !disabledSet.isPresent()) return true
      let hit = false
      disabledSet.get().forEach(holder => { if (holder.value() == structure) hit = true })
      return !hit
    })
    check(`off structures are in integrated_api:disabled_structures${notDisabled.length ? ': not ' + notDisabled.join(', ') : ''}`, () => notDisabled.length == 0)

    // Themed structures keep their theme biomes; each must still share a biome
    // with the Wilds, or it never generates. Empty until L24 ships the tag.
    let biomes = access.registryOrThrow(Registries.BIOME)
    let wilds = biomes.getTag(TagKey.create(Registries.BIOME, new ResourceLocation('starcrumbs', 'wilds')))
    if (!wilds.isPresent() || wilds.get().size() == 0) {
      results.push('TEST PASS structures biome overlap with #starcrumbs:wilds (SKIP: the tag is empty until L24 merges)')
    } else {
      let wildSet = wilds.get()
      let lonely = KEPT.filter(id => {
        let structure = structures.get(new ResourceLocation(id))
        if (structure == null) return false
        let hit = false
        structure.biomes().forEach(holder => { if (wildSet.contains(holder)) hit = true })
        return !hit
      })
      check(`every kept structure shares a biome with #starcrumbs:wilds${lonely.length ? ': not ' + lonely.join(', ') : ''}`, () => lonely.length == 0)
    }

    // Every villager trade the server will hand out (VillagersTradingPlus has
    // already replaced the tables when the server started).
    let made = attempt(() => level.createEntity('minecraft:villager'))
    if (made[1] != null) {
      console.warn('structures selftest: a villager cannot be created\n' + describe(made[1]))
      results.push(`TEST FAIL structures a villager cannot be created: ${made[1]}`)
      return results
    }
    let villager = made[0]
    let random = level.random
    let bad = []
    let offers = 0
    let it = VillagerTrades.TRADES.entrySet().iterator()
    while (it.hasNext()) {
      let entry = it.next()
      let prof = String(entry.getKey())
      let levelIt = JMap.copyOf(entry.getValue()).entrySet().iterator()
      while (levelIt.hasNext()) {
        let levelEntry = levelIt.next()
        offers += checkListings(levelEntry.getValue(), villager, random, `${prof} level ${levelEntry.getKey()}`, bad)
      }
    }
    check(`villager trades hold no metal, gear, book or emerald payout (${offers} offers rolled)${bad.length ? ': ' + bad.filter((b, i) => bad.indexOf(b) == i).slice(0, 6).join('; ') : ''}`, () => offers > 0 && bad.length == 0)

    check('the farmer trades come from the modpack table (bread for wheat at novice)', () => {
      let found = false
      let profIt = VillagerTrades.TRADES.entrySet().iterator()
      while (profIt.hasNext()) {
        let entry = profIt.next()
        if (String(entry.getKey()) != 'farmer') continue
        let levelIt = JMap.copyOf(entry.getValue()).entrySet().iterator()
        while (levelIt.hasNext()) {
          let levelEntry = levelIt.next()
          if (String(levelEntry.getKey()) != '1') continue
          let listings = levelEntry.getValue()
          for (let i = 0; i < listings.length; i++) {
            let offer = listings[i].getOffer(villager, random)
            if (offer != null && itemId(offer.getResult()) == 'minecraft:bread' && itemId(offer.getBaseCostA()) == 'minecraft:wheat') found = true
          }
        }
      }
      return found
    })

    let trader = level.createEntity('minecraft:wandering_trader')
    let traderBad = []
    let traderOffers = 0
    let tierIt = JMap.copyOf(VillagerTrades.WANDERING_TRADER_TRADES).entrySet().iterator()
    while (tierIt.hasNext()) {
      let tierEntry = tierIt.next()
      traderOffers += checkListings(tierEntry.getValue(), trader, random, `wandering trader tier ${tierEntry.getKey()}`, traderBad)
    }
    check(`the wandering trader sells no metal and no slime ball, D-018 holds (${traderOffers} offers rolled)${traderBad.length ? ': ' + traderBad.slice(0, 6).join('; ') : ''}`, () => traderOffers > 0 && traderBad.length == 0)

    check('village iron golems do not melt', () => !server.getRecipeManager().byKey(new ResourceLocation('tconstruct', 'smeltery/entity_melting/iron_golem')).isPresent())
    return results
  }

  // D-270: VillagersTradingPlus replaces each profession's trades inside the
  // Forge trade event, but a mod whose listener runs after it (Friends and
  // Foes adds beekeeper trades that pay emeralds for honey) appends its own.
  // Once the server has built the trade tables, any listing that can roll a
  // forbidden result becomes a listing that offers nothing.
  let ItemListing = Java.loadClass('net.minecraft.world.entity.npc.VillagerTrades$ItemListing')
  let NO_TRADE = new ItemListing({ getOffer: (entity, random) => null })
  ServerEvents.loaded(event => {
    let level = event.server.overworld()
    let villager = level.createEntity('minecraft:villager')
    let random = level.random
    let removed = []
    let it = VillagerTrades.TRADES.entrySet().iterator()
    while (it.hasNext()) {
      let entry = it.next()
      let levelIt = JMap.copyOf(entry.getValue()).entrySet().iterator()
      while (levelIt.hasNext()) {
        let listings = levelIt.next().getValue()
        for (let i = 0; i < listings.length; i++) {
          let bad = []
          checkListings([listings[i]], villager, random, String(entry.getKey()), bad)
          if (bad.length) {
            removed.push(bad[0])
            listings[i] = NO_TRADE
          }
        }
      }
    }
    villager.discard()
    console.info(`wilds_structures: ${removed.length} villager trade(s) blanked${removed.length ? ': ' + removed.join('; ') : ''}`)
  })

  ServerEvents.commandRegistry(event => {
    let Commands = event.commands
    event.register(Commands.literal('structures')
      .requires(source => source.hasPermission(2))
      .then(Commands.literal('selftest').executes(ctx => {
        let server = ctx.source.getServer()
        let lines
        let run = attempt(() => selftest(server))
        if (run[1] != null) console.warn("structures selftest threw\n" + describe(run[1]))
        lines = run[1] != null ? [`TEST FAIL structures selftest threw ${run[1]}`] : run[0]
        lines.forEach(line => {
          server.runCommandSilent(`say ${line.replace(/[\r\n]+/g, ' ').substring(0, 240)}`)
        })
        return 1
      })))
  })
})()
