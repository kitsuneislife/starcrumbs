// Act 6 "End" and the finale (P7). Design: docs/knowledge/act6-end.md.
//   Crowning a Legend: the first time a player holds a Tinkers tool with
//     Unbreakable, or wears a full Tinkers armor set with Wings on the chest
//     and Dragonborn or Shulking on every piece, the game marks the moment
//     (stage, lightning, title, a line of lore on the item).
//   The Fellowship: the Last Gate opens only when every online member of the
//     team is crowned and standing by the summoner, in the overworld.
//   The Chronicle: the first day each team reached each milestone is kept with
//     the world; the finale rolls it as credits and hands out a written book.
//   The Last Gate (kubejs/data/starcrumbs/gateways/last_gate.json): one wave per
//     act, then the Harbinger. Its completion runs `/act6 victory <summoner>`.
// Everything sits in one function scope so names never clash with other
// scripts (KubeJS shares one scope between server scripts).
// Rhino rejects `const` declared again on a second loop pass, so locals use `let`.
;(() => {
  let FTBTeamsAPI = Java.loadClass('dev.ftb.mods.ftbteams.api.FTBTeamsAPI')
  let TeamProperties = Java.loadClass('dev.ftb.mods.ftbteams.api.property.TeamProperties')
  let EquipmentSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot')
  let ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  let CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag')
  let ListTag = Java.loadClass('net.minecraft.nbt.ListTag')
  let StringTag = Java.loadClass('net.minecraft.nbt.StringTag')

  let LAST_GATE = 'starcrumbs:last_gate'
  // The post-game trial (act6_postgame.js); both pearls need the Fellowship.
  let ASCENSION_GATE = 'starcrumbs:ascension'
  let CHECK_INTERVAL_TICKS = 100
  let FELLOWSHIP_RADIUS = 24
  let ARMOR_TAG = 'tconstruct:modifiable/armor'
  let MYTHIC = ['apotheosis:mythic', 'apotheosis:ancient']

  // Milestones of the chronicle, in story order. `adv` is the advancement that
  // records it, `stage` the act gate stage polled with the legend check (P11
  // L22: the Act IV and Act V gates); the others are recorded by this script.
  let MILESTONES = [
    { key: 'arrival' },
    { key: 'first_tool', adv: 'tconstruct:tools/tinker_tool' },
    { key: 'smeltery', adv: 'tconstruct:smeltery/structure' },
    { key: 'create', adv: 'create:andesite_alloy' },
    { key: 'brass', adv: 'create:brass' },
    { key: 'nether', adv: 'minecraft:story/enter_the_nether' },
    { key: 'foundry', adv: 'tconstruct:foundry/structure' },
    { key: 'ember', stage: 'blaze' },
    { key: 'portal', stage: 'end' },
    { key: 'end', adv: 'minecraft:story/enter_the_end' },
    { key: 'dragon', adv: 'minecraft:end/kill_dragon' },
    { key: 'network', adv: 'ae2:main/controller' },
    { key: 'guardian', adv: 'cataclysm:kill_ender_guardian' },
    // The Draconic tier (act6_draconic.js, P10 L16).
    { key: 'awakened' },
    { key: 'chaos' },
    { key: 'reactor' },
    { key: 'legend' },
    { key: 'victory' },
    { key: 'ascension' }
  ]

  // ---- Pure helpers (also exercised by /act6 selftest) ----

  // Names of the modifiers on a Tinkers tool or armor piece, or [] for anything else.
  function ticModifiers(stack) {
    if (stack == null || stack.isEmpty()) return []
    let tag = stack.nbt
    if (tag == null || !tag.contains('tic_modifiers')) return []
    let list = tag.getList('tic_modifiers', 10)
    let names = []
    for (let i = 0; i < list.size(); i++) names.push(String(list.getCompound(i).getString('name')))
    return names
  }

  function isLegendaryTool(stack) {
    return ticModifiers(stack).indexOf('tconstruct:unbreakable') >= 0 && !stack.hasTag(ARMOR_TAG)
  }

  // [helmet, chestplate, leggings, boots]
  function isLegendaryArmor(pieces) {
    for (let i = 0; i < pieces.length; i++) {
      let mods = ticModifiers(pieces[i])
      if (mods.length == 0) return false
      if (mods.indexOf('tconstruct:dragonborn') < 0 && mods.indexOf('tconstruct:shulking') < 0) return false
      if (i == 1 && mods.indexOf('tconstruct:wings') < 0) return false
      // The Act 3 slimelytra (D-481) carries Wings as a trait but no armor:
      // the legend needs the End elytra on an armored chestplate.
      if (i == 1 && String(pieces[i].id) == 'tconstruct:slime_wings') return false
    }
    return pieces.length == 4
  }

  // Apotheosis affixes, only on Tinkers gear (the polish layer of Act 6).
  function affixData(stack) {
    if (stack == null || stack.isEmpty()) return null
    let tag = stack.nbt
    if (tag == null || !tag.contains('tic_modifiers') || !tag.contains('affix_data')) return null
    return tag.getCompound('affix_data')
  }

  function isMythic(stack) {
    let data = affixData(stack)
    return data != null && MYTHIC.indexOf(String(data.getString('rarity'))) >= 0
  }

  function isSocketed(stack) {
    let data = affixData(stack)
    if (data == null || !data.contains('gems')) return false
    let gems = data.getList('gems', 10)
    for (let i = 0; i < gems.size(); i++) {
      let id = String(gems.getCompound(i).getString('id'))
      if (id != '' && id != 'minecraft:air') return true
    }
    return false
  }

  function dayOf(server) {
    return Math.floor(server.overworld().getDayTime() / 24000) + 1
  }

  // ---- World data ----

  function act6Data(server) {
    let data = server.persistentData
    if (!data.contains('act6')) data.put('act6', new CompoundTag())
    return data.getCompound('act6')
  }

  function child(parent, key) {
    if (!parent.contains(key)) parent.put(key, new CompoundTag())
    return parent.getCompound(key)
  }

  function teamOf(player) {
    return FTBTeamsAPI.api().getManager().getTeamForPlayerID(player.getUuid()).orElse(null)
  }

  function teamName(team) {
    return team == null ? '' : String(team.getProperty(TeamProperties.DISPLAY_NAME))
  }

  // Keeps the first day and the first player for a team's milestone.
  function recordMilestone(server, teamId, key, who) {
    let chronicle = child(child(act6Data(server), 'chronicle'), String(teamId))
    if (chronicle.contains(key)) return false
    let entry = new CompoundTag()
    entry.putInt('day', dayOf(server))
    entry.putString('who', String(who))
    chronicle.put(key, entry)
    return true
  }

  function recordFor(player, key) {
    let team = teamOf(player)
    if (team == null) return false
    return recordMilestone(player.getServer(), team.getId(), key, player.getName().getString())
  }

  // Records the gate milestones a player's stages show. A gate passed before
  // this check existed is skipped once a later milestone is in the chronicle,
  // so an old world never writes a late day out of story order.
  function recordStageMilestones(server, player) {
    let team = teamOf(player)
    if (team == null) return
    let chronicle = child(child(act6Data(server), 'chronicle'), String(team.getId()))
    MILESTONES.forEach((m, i) => {
      if (m.stage == null || chronicle.contains(m.key) || !player.stages.has(m.stage)) return
      let later = MILESTONES.slice(i + 1).some(n => chronicle.contains(n.key))
      if (!later) recordFor(player, m.key)
    })
  }

  function isCrowned(server, uuid) {
    return child(act6Data(server), 'legends').contains(String(uuid))
  }

  // Lines of the chronicle for a team: [{key, day, who}] in story order.
  function chronicleOf(server, teamId) {
    let chronicle = child(child(act6Data(server), 'chronicle'), String(teamId))
    let lines = []
    MILESTONES.forEach(m => {
      if (!chronicle.contains(m.key)) return
      let entry = chronicle.getCompound(m.key)
      lines.push({ key: m.key, day: entry.getInt('day'), who: String(entry.getString('who')) })
    })
    return lines
  }

  // ---- Effects ----

  function json(component) {
    return JSON.stringify(component)
  }

  function milestoneText(line) {
    return { translate: `starcrumbs.chronicle.${line.key}`, with: [String(line.day), line.who] }
  }

  function tellraw(server, player, component) {
    server.runCommandSilent(`tellraw ${player.getName().getString()} ${json(component)}`)
  }

  function title(server, player, main, sub) {
    let name = player.getName().getString()
    server.runCommandSilent(`title ${name} times 10 70 20`)
    if (sub != null) server.runCommandSilent(`title ${name} subtitle ${json(sub)}`)
    server.runCommandSilent(`title ${name} title ${json(main)}`)
  }

  function fireworks(server, player, count) {
    let colors = ['11743532', '15435844', '14602026', '4312372', '6719955', '8073150']
    for (let i = 0; i < count; i++) {
      let dx = (i % 3) - 1
      let dz = Math.floor(i / 3) % 3 - 1
      let color = colors[i % colors.length]
      server.runCommandSilent(`execute at ${player.getName().getString()} run summon minecraft:firework_rocket ~${dx * 3} ~1 ~${dz * 3} ` +
        `{LifeTime:${20 + i * 4},FireworksItem:{id:"minecraft:firework_rocket",Count:1b,tag:{Fireworks:{Explosions:[{Type:${i % 5},Flicker:1b,Trail:1b,Colors:[I;${color}]}]}}}}`)
    }
  }

  function strikeVisual(player) {
    let bolt = player.level.createEntity('minecraft:lightning_bolt')
    bolt.setVisualOnly(true)
    bolt.setPosition(player.getX(), player.getY(), player.getZ())
    bolt.spawn()
  }

  // Marks the item that crowned a player, so the moment stays on the gear.
  function engrave(stack, who, day) {
    let display = stack.getOrCreateTagElement('display')
    let lore = display.contains('Lore') ? display.getList('Lore', 8) : new ListTag()
    lore.add(StringTag.valueOf(json({ translate: 'starcrumbs.legend.lore', with: [who, String(day)], color: 'gold', italic: true })))
    display.put('Lore', lore)
  }

  function giveStage(player, stage) {
    if (player.stages.has(stage)) return false
    player.stages.add(stage)
    // FTB Quests also polls stage tasks; this completes them at once.
    try {
      Java.loadClass('dev.ftb.mods.ftbquests.quest.task.StageTask').checkStages(player)
    } catch (err) {
      console.warn(`act6: stage task check skipped: ${err}`)
    }
    return true
  }

  // ---- Crowning a Legend ----

  function armorPieces(player) {
    return [EquipmentSlot.HEAD, EquipmentSlot.CHEST, EquipmentSlot.LEGS, EquipmentSlot.FEET].map(slot => player.getItemBySlot(slot))
  }

  function inventoryStacks(player) {
    let inv = player.getInventory()
    let stacks = []
    for (let i = 0; i < inv.getContainerSize(); i++) {
      let stack = inv.getItem(i)
      if (!stack.isEmpty()) stacks.push(stack)
    }
    return stacks
  }

  function crown(server, player, part, stack) {
    let day = dayOf(server)
    engrave(stack, player.getName().getString(), day)
    strikeVisual(player)
    title(server, player,
      { translate: `starcrumbs.legend.${part}.title`, color: 'gold', bold: true },
      { translate: `starcrumbs.legend.${part}.subtitle`, color: 'yellow' })
    server.runCommandSilent(`execute at ${player.getName().getString()} run playsound minecraft:ui.toast.challenge_complete player @a[distance=..32] ~ ~ ~ 1 1`)
    server.runCommandSilent(`execute at ${player.getName().getString()} run particle minecraft:totem_of_undying ~ ~1 ~ 0.6 1 0.6 0.4 120`)
    server.players.forEach(p => global.littleStar.say(p, `starcrumbs.legend.${part}.broadcast`, [player.getName().getString()]))
  }

  function checkPlayer(server, player) {
    let changed = false
    let stacks = inventoryStacks(player)

    if (!player.stages.has('legend_tool')) {
      let tool = stacks.find(s => isLegendaryTool(s))
      if (tool != null) { giveStage(player, 'legend_tool'); crown(server, player, 'tool', tool); changed = true }
    }
    if (!player.stages.has('legend_armor')) {
      let pieces = armorPieces(player)
      if (isLegendaryArmor(pieces)) { giveStage(player, 'legend_armor'); crown(server, player, 'armor', pieces[1]); changed = true }
    }
    if (player.stages.has('legend_tool') && player.stages.has('legend_armor') && giveStage(player, 'legend')) {
      child(act6Data(server), 'legends').putInt(String(player.getUuid()), dayOf(server))
      recordFor(player, 'legend')
      title(server, player, { translate: 'starcrumbs.legend.crowned.title', color: 'light_purple', bold: true },
        { translate: 'starcrumbs.legend.crowned.subtitle', color: 'yellow' })
      changed = true
    }
    if (stacks.some(s => isMythic(s))) changed = giveStage(player, 'legend_mythic') || changed
    if (stacks.some(s => isSocketed(s))) changed = giveStage(player, 'legend_socketed') || changed

    // The team goal: every member of the team, online or not, is crowned.
    let team = teamOf(player)
    if (team != null && player.stages.has('legend')) {
      let all = true
      team.getMembers().forEach(id => { if (!isCrowned(server, id)) all = false })
      if (all) changed = giveStage(player, 'fellowship') || changed
    }
    return changed
  }

  ServerEvents.tick(event => {
    if (event.server.getTickCount() % CHECK_INTERVAL_TICKS != 0) return
    event.server.getPlayerList().getPlayers().forEach(player => {
      try {
        checkPlayer(event.server, player)
        recordStageMilestones(event.server, player)
      } catch (err) {
        console.error(`act6: legend check failed for ${player.getName().getString()}: ${err}`)
      }
    })
  })

  // ---- The Chronicle ----

  PlayerEvents.loggedIn(event => {
    recordFor(event.player, 'arrival')
  })

  PlayerEvents.advancement(event => {
    let id = String(event.advancement.id())
    let milestone = MILESTONES.find(m => m.adv == id)
    if (milestone != null) recordFor(event.player, milestone.key)
  })

  function chronicleBook(server, team, lines) {
    let pages = new ListTag()
    let name = teamName(team)
    let first = lines.length > 0 ? lines[0].day : dayOf(server)
    let last = lines.length > 0 ? lines[lines.length - 1].day : dayOf(server)
    pages.add(StringTag.valueOf(json(['', { translate: 'starcrumbs.chronicle.book.cover', with: [name], bold: true }, '\n\n',
      { translate: 'starcrumbs.chronicle.book.span', with: [String(first), String(last)] }, '\n\n',
      { translate: 'starcrumbs.credits.made_for', italic: true }])))
    for (let i = 0; i < lines.length; i += 3) {
      let page = ['']
      lines.slice(i, i + 3).forEach(line => { page.push(milestoneText(line)); page.push('\n\n') })
      pages.add(StringTag.valueOf(json(page)))
    }
    pages.add(StringTag.valueOf(json(['', { translate: 'starcrumbs.credits.thanks', bold: true }])))
    let tag = new CompoundTag()
    tag.putString('title', 'Chronicle')
    tag.putString('author', name == '' ? 'the team' : name)
    tag.putInt('generation', 0)
    tag.putBoolean('resolved', false)
    tag.put('pages', pages)
    return Item.of('minecraft:written_book', tag)
  }

  // Rolls the credits for one player: the team's chronicle, then the thanks.
  function rollCredits(server, player) {
    let team = teamOf(player)
    let lines = team == null ? [] : chronicleOf(server, team.getId())
    let name = player.getName().getString()
    let step = 60
    title(server, player, { translate: 'starcrumbs.credits.title', color: 'gold', bold: true },
      { translate: 'starcrumbs.credits.subtitle', with: [teamName(team)], color: 'yellow' })
    lines.forEach((line, i) => {
      server.scheduleInTicks(step * (i + 1), () => {
        let target = server.getPlayerList().getPlayerByName(name)
        if (target == null) return
        tellraw(server, target, ['', { text: '✦ ', color: 'gold' }, milestoneText(line)])
        server.runCommandSilent(`title ${name} actionbar ${json(milestoneText(line))}`)
      })
    })
    server.scheduleInTicks(step * (lines.length + 2), () => {
      let target = server.getPlayerList().getPlayerByName(name)
      if (target == null) return
      title(server, target, { translate: 'starcrumbs.credits.made_for', color: 'light_purple' },
        { translate: 'starcrumbs.credits.thanks', color: 'yellow' })
      tellraw(server, target, { translate: 'starcrumbs.credits.thanks', color: 'gold', bold: true })
      fireworks(server, target, 9)
      if (team != null) target.give(chronicleBook(server, team, lines))
      // Littlestar's goodbye and the sticker counts (little_star/journey.js).
      try {
        global.littleStar.journey.credits(server, target)
      } catch (err) {
        console.error(`little_star: credits goodbye failed: ${err}`)
      }
    })
  }

  // ---- The Fellowship and the Last Gate ----

  // The gateway id of a Last Gate or Ascension pearl, or null for anything else.
  function finaleGate(stack) {
    if (stack == null || stack.isEmpty() || String(stack.getItem().getDescriptionId()) != 'item.gateways.gate_pearl') return null
    let tag = stack.nbt
    let id = tag == null ? '' : String(tag.getString('gateway'))
    return id == LAST_GATE || id == ASCENSION_GATE ? id : null
  }

  function isLastGatePearl(stack) {
    return finaleGate(stack) == LAST_GATE
  }

  // Why the gate stays shut for this player, or null when it may open.
  function fellowshipBlock(server, player) {
    let dim = level => String(level.dimension)
    if (dim(player.level) != 'minecraft:overworld') return Text.translate('starcrumbs.last_gate.home')
    let team = teamOf(player)
    let missing = []
    let far = []
    let members = team == null ? [player] : team.getOnlineMembers()
    members.forEach(member => {
      if (!isCrowned(server, member.getUuid())) missing.push(member.getName().getString())
      else if (dim(member.level) != dim(player.level) || member.distanceTo(player) > FELLOWSHIP_RADIUS) far.push(member.getName().getString())
    })
    if (missing.length > 0) return Text.translate('starcrumbs.last_gate.uncrowned', missing.join(', '))
    if (far.length > 0) return Text.translate('starcrumbs.last_gate.apart', far.join(', '), String(FELLOWSHIP_RADIUS))
    return null
  }

  BlockEvents.rightClicked(event => {
    let gate = finaleGate(event.item)
    if (gate == null) return
    let reason = fellowshipBlock(event.server, event.player)
    if (reason != null) {
      event.player.displayClientMessage(reason.red(), true)
      event.cancel()
      return
    }
    // Remember where the gate opens: the monument rises there, and a new
    // Ascension run starts (kubejs/server_scripts/act6_postgame.js).
    try {
      let team = teamOf(event.player)
      let id = team == null ? String(event.player.getUuid()) : String(team.getId())
      global.act6Postgame.onGateOpened(event.server, id, gate, event.block.x, event.block.y, event.block.z)
    } catch (err) {
      console.error(`act6: gate position not kept: ${err}`)
    }
  })

  function victory(server, summoner) {
    let team = teamOf(summoner)
    let members = team == null ? [summoner] : team.getOnlineMembers()
    if (team != null) recordMilestone(server, team.getId(), 'victory', summoner.getName().getString())
    members.forEach(member => {
      giveStage(member, 'victor')
      title(server, member, { translate: 'starcrumbs.victory.title', color: 'gold', bold: true },
        { translate: 'starcrumbs.victory.subtitle', color: 'yellow' })
      fireworks(server, member, 6)
    })
    server.players.forEach(p => global.littleStar.say(p, 'starcrumbs.victory.broadcast', [teamName(team) == '' ? summoner.getName().getString() : teamName(team)]))
    try {
      global.act6Postgame.raiseMonument(server, summoner, team)
    } catch (err) {
      console.error(`act6: monument failed: ${err}`)
    }
  }

  // Shared with kubejs/server_scripts/act6_postgame.js (it loads after this file).
  global.act6Core = {
    act6Data: act6Data,
    child: child,
    teamOf: teamOf,
    teamName: teamName,
    dayOf: dayOf,
    recordMilestone: recordMilestone,
    recordFor: recordFor,
    fireworks: fireworks,
    chronicleOf: chronicleOf,
    giveStage: giveStage,
    title: title
  }

  // ---- Recipes ----

  ServerEvents.recipes(event => {
    // The key of six acts: one block per act around the boss trophies.
    event.custom({
      type: 'gateways:gate_recipe',
      pattern: ['CGS', 'KEO', 'VHA'],
      key: {
        C: { item: 'minecraft:campfire' },
        G: { item: 'minecraft:gold_block' },
        S: { item: 'tconstruct:slimesteel_block' },
        K: { item: 'tconstruct:cobalt_block' },
        O: { item: 'tconstruct:manyullyn_block' },
        E: { item: 'cataclysm:gauntlet_of_guard' },
        V: { item: 'cataclysm:void_core' },
        H: { item: 'minecraft:dragon_head' },
        // Act 6 Draconic (P10 L16): the awakened tier replaces one void core.
        A: { item: 'draconicevolution:awakened_draconium_block' }
      },
      result: { item: 'gateways:gate_pearl' },
      gateway: LAST_GATE
    }).id('starcrumbs:last_gate')
  })

  // ---- Commands ----

  function selftest(server) {
    let results = []
    let check = (name, test) => {
      let ok = false
      try { ok = test() } catch (err) { name = `${name} (threw ${err})` }
      results.push(`TEST ${ok ? 'PASS' : 'FAIL'} act6 ${name}`)
    }
    let tool = mods => Item.of('tconstruct:cleaver', `{tic_modifiers:[${mods.map(m => `{name:"tconstruct:${m}",level:1}`).join(',')}]}`)
    let armor = (piece, mods) => Item.of(`tconstruct:plate_${piece}`, `{tic_modifiers:[${mods.map(m => `{name:"tconstruct:${m}",level:1}`).join(',')}]}`)

    check('unbreakable cleaver is legendary', () => isLegendaryTool(tool(['unbreakable'])))
    check('plain cleaver is not legendary', () => !isLegendaryTool(tool(['reinforced'])))
    check('unbreakable armor is not a legendary tool', () => !isLegendaryTool(armor('helmet', ['unbreakable'])))
    check('vanilla item is not legendary', () => !isLegendaryTool(Item.of('minecraft:netherite_sword')))
    let set = [armor('helmet', ['dragonborn']), armor('chestplate', ['wings', 'shulking']), armor('leggings', ['dragonborn']), armor('boots', ['shulking'])]
    check('full end armor is legendary', () => isLegendaryArmor(set))
    let noWings = [set[0], armor('chestplate', ['shulking']), set[2], set[3]]
    check('armor without wings is not legendary', () => !isLegendaryArmor(noWings))
    let slimeWings = [set[0], Item.of('tconstruct:slime_wings', '{tic_modifiers:[{name:"tconstruct:wings",level:1},{name:"tconstruct:shulking",level:1}]}'), set[2], set[3]]
    check('slime wings are not a legendary chestplate', () => !isLegendaryArmor(slimeWings))
    let bareBoots = [set[0], set[1], set[2], armor('boots', ['reinforced'])]
    check('armor with a bare piece is not legendary', () => !isLegendaryArmor(bareBoots))
    check('mythic affix is detected', () => isMythic(Item.of('tconstruct:cleaver', '{tic_modifiers:[],affix_data:{rarity:"apotheosis:mythic"}}')))
    check('rare affix is not mythic', () => !isMythic(Item.of('tconstruct:cleaver', '{tic_modifiers:[],affix_data:{rarity:"apotheosis:rare"}}')))
    check('socketed gem is detected', () => isSocketed(Item.of('tconstruct:cleaver', '{tic_modifiers:[],affix_data:{gems:[{id:"apotheosis:gem",Count:1b}]}}')))
    check('last gate pearl is recognised', () => isLastGatePearl(Item.of('gateways:gate_pearl', `{gateway:"${LAST_GATE}"}`)))
    check('other pearl is not the last gate', () => !isLastGatePearl(Item.of('gateways:gate_pearl', '{gateway:"gateways:basic/blaze"}')))
    check('ascension pearl needs the fellowship too', () => finaleGate(Item.of('gateways:gate_pearl', `{gateway:"${ASCENSION_GATE}"}`)) == ASCENSION_GATE)

    let fake = 'selftest-team'
    act6Data(server).getCompound('chronicle').remove(fake)
    recordMilestone(server, fake, 'smeltery', 'A')
    recordMilestone(server, fake, 'arrival', 'B')
    recordMilestone(server, fake, 'smeltery', 'C')
    let lines = chronicleOf(server, fake)
    check('chronicle keeps story order and first entry', () => lines.length == 2 && lines[0].key == 'arrival' && lines[1].who == 'A')
    act6Data(server).getCompound('chronicle').remove(fake)

    check('act gates sit between the foundry and the end', () => {
      let keys = MILESTONES.map(m => m.key)
      return keys.indexOf('foundry') < keys.indexOf('ember') && keys.indexOf('ember') < keys.indexOf('portal') &&
        keys.indexOf('portal') < keys.indexOf('end')
    })
    check('chronicle book has cover, pages and thanks', () => chronicleBook(server, null, lines).nbt.getList('pages', 8).size() == 3)
    check('engraving adds a lore line', () => {
      let stack = tool(['unbreakable'])
      engrave(stack, 'Tester', 3)
      return stack.nbt.getCompound('display').getList('Lore', 8).size() == 1
    })

    // Recipe links (act6_links.js, P11 L22): the new recipe holds the linked
    // part and the default it replaces is gone.
    let recipes = server.getRecipeManager()
    ;(global.act6Links || []).forEach(link => {
      check(`link ${link.part} -> ${link.id}`, () => {
        let made = recipes.byKey(new ResourceLocation(link.id))
        if (!made.isPresent() || recipes.byKey(new ResourceLocation(link.removed)).isPresent()) return false
        let part = Item.of(link.part)
        let found = false
        made.get().getIngredients().forEach(ing => { if (ing.test(part)) found = true })
        return found
      })
    })
    check('five recipe links are declared', () => (global.act6Links || []).length == 5)
    check('infused breath comes from a mana pool', () => global.act6InfusedBreath != null &&
      recipes.byKey(new ResourceLocation(global.act6InfusedBreath)).isPresent())

    let gateId = new ResourceLocation('starcrumbs', 'last_gate')
    check('last gate recipe is loaded', () => server.getRecipeManager().byKey(gateId).isPresent())
    try {
      let GatewayRegistry = Java.loadClass('dev.shadowsoffire.gateways.gate.GatewayRegistry')
      check('last gate gateway is loaded', () => GatewayRegistry.INSTANCE.getValue(gateId) != null)
      check('last gate has a wave per act and the harbinger', () => GatewayRegistry.INSTANCE.getValue(gateId).waves().size() == 7)
      // The island guard (startup act6_island_guard.js) covers every gate mob,
      // not only Cataclysm ones: a gate blaze may not set the island on fire.
      check('island guard knows a gate blaze from a wild one', () => {
        let wild = server.overworld().createEntity('minecraft:blaze')
        let gated = server.overworld().createEntity('minecraft:blaze')
        gated.getPersistentData().putString('gateways.owner', 'selftest')
        return !global.act6IsGateMonster(wild) && global.act6IsGateMonster(gated)
      })
    } catch (err) {
      check(`last gate gateway lookup (${err})`, () => false)
    }
    try {
      global.act6Postgame.selftest(server).forEach(line => results.push(line))
    } catch (err) {
      results.push(`TEST FAIL act6 postgame selftest threw ${err}`)
    }
    return results
  }

  ServerEvents.commandRegistry(event => {
    let Commands = event.commands
    let Arguments = event.arguments
    let withPlayer = run => Commands.argument('player', Arguments.PLAYER.create(event)).executes(ctx => {
      run(ctx.source.getServer(), Arguments.PLAYER.getResult(ctx, 'player'))
      return 1
    })
    let admin = source => source.hasPermission(2)
    let post = () => global.act6Postgame
    // `chronicle` and `ascensions` are for every player; the rest is for the
    // server, quest rewards and gates (permission 2).
    event.register(Commands.literal('act6')
      .then(Commands.literal('chronicle')
        .executes(ctx => {
          let player = ctx.source.getPlayer()
          if (player != null) post().tellLines(ctx.source, post().chronicleLines(ctx.source.getServer(), player))
          return 1
        })
        .then(Commands.argument('player', Arguments.PLAYER.create(event)).executes(ctx => {
          post().tellLines(ctx.source, post().chronicleLines(ctx.source.getServer(), Arguments.PLAYER.getResult(ctx, 'player')))
          return 1
        })))
      .then(Commands.literal('ascensions').executes(ctx => {
        post().tellLines(ctx.source, post().leaderboardLines(ctx.source.getServer()))
        return 1
      }))
      .then(Commands.literal('ascend').requires(admin).then(withPlayer((server, player) => post().ascend(server, player))))
      .then(Commands.literal('monument').requires(admin).then(withPlayer((server, player) => post().raiseMonument(server, player, teamOf(player)))))
      .then(Commands.literal('selftest').requires(admin).executes(ctx => {
        let server = ctx.source.getServer()
        let lines
        try { lines = selftest(server) } catch (err) { lines = [`TEST FAIL act6 selftest threw ${err}`] }
        lines.forEach(line => server.runCommandSilent(`say ${line}`))
        return 1
      }))
      .then(Commands.literal('credits').requires(admin).then(withPlayer((server, player) => rollCredits(server, player))))
      .then(Commands.literal('victory').requires(admin).then(withPlayer((server, player) => victory(server, player))))
      .then(Commands.literal('check').requires(admin).then(withPlayer((server, player) => checkPlayer(server, player)))))
  })
})()
