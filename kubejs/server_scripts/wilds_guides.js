// priority: 0
// The Wilds guides (P13-L27-T4, docs/knowledge/hub-wilds.md, D-277, D-278).
// After FTB StoneBlock 4's dungeon compasses: a needle leads you, the reward
// is what you find.
//   - A wayfinder (village or dungeon), used in the overworld, finds the
//     nearest wild structure of its kind that no guide has pointed at yet and
//     turns into a lodestone compass aimed at it. While held, the action bar
//     counts the blocks left.
//   - A weathered chart does the same for a wild landmark and becomes an
//     explorer map with a red X.
//   - Reaching the spot (within ARRIVE blocks) says so once and feeds the
//     album; flying past 1000 blocks from 0,0 does too.
// The kinds search the structure tags #starcrumbs:wilds/villages|dungeons|
// landmarks (kubejs/data/starcrumbs/tags/worldgen/structure/wilds). Their mod
// entries are optional: until the structure mods are in the pack a guide
// finds nothing, says so and stays in the hand.
//   `/wilds guides_selftest` checks the tags, the compass and the chart.
;(function () {
  let ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  let TagKey = Java.loadClass('net.minecraft.tags.TagKey')
  let Registries = Java.loadClass('net.minecraft.core.registries.Registries')
  let BlockPos = Java.loadClass('net.minecraft.core.BlockPos')
  let ItemStack = Java.loadClass('net.minecraft.world.item.ItemStack')
  let Items = Java.loadClass('net.minecraft.world.item.Items')
  let NbtUtils = Java.loadClass('net.minecraft.nbt.NbtUtils')
  let MapItem = Java.loadClass('net.minecraft.world.item.MapItem')
  let MapItemSavedData = Java.loadClass('net.minecraft.world.level.saveddata.maps.MapItemSavedData')
  let MapDecorationType = Java.loadClass('net.minecraft.world.level.saveddata.maps.MapDecoration$Type')

  let KIND_OF = { 'starcrumbs:wayfinder_village': 'village', 'starcrumbs:wayfinder_dungeon': 'dungeon', 'starcrumbs:wild_chart': 'landmark' }
  let KINDS = ['village', 'dungeon', 'landmark']
  let TAG_OF = { village: 'starcrumbs:wilds/villages', dungeon: 'starcrumbs:wilds/dungeons', landmark: 'starcrumbs:wilds/landmarks' }
  // Placement cells around the holder (D-295): 16 cells reach 5 to 7 km. A
  // search that finds nothing holds the server thread (4.8 s at 16 cells
  // measured; the vanilla 50 would take most of a minute).
  let SEARCH = 16
  let ARRIVE = 32      // blocks, horizontal
  let RADIUS = 1000    // where the wilds begin
  let EVERY = 20       // ticks between readouts

  function tagKey(kind) {
    return TagKey.create(Registries.STRUCTURE, new ResourceLocation(TAG_OF[kind]))
  }

  // Nearest structure of the kind not yet pointed at by any guide, or null.
  function locate(level, kind, pos, radius) {
    return level.findNearestMapStructure(tagKey(kind), pos, radius, true)
  }

  function kindName(kind) {
    return Text.translate(`starcrumbs.wilds.kind.${kind}`)
  }

  function compassFor(kind, target) {
    let stack = new ItemStack(Items.COMPASS)
    let tag = stack.getOrCreateTag()
    tag.put('LodestonePos', NbtUtils.writeBlockPos(target))
    tag.putString('LodestoneDimension', 'minecraft:overworld')
    tag.putBoolean('LodestoneTracked', false)
    tag.putString('WildsKind', kind)
    stack.setHoverName(Text.translate('starcrumbs.wilds.guide.bound', kindName(kind)).yellow().italic(false))
    return stack
  }

  function chartFor(level, kind, target) {
    let stack = MapItem.create(level, target.x, target.z, 2, true, true)
    MapItem.renderBiomePreviewMap(level, stack)
    MapItemSavedData.addTargetDecoration(stack, target, '+', MapDecorationType.RED_X)
    let tag = stack.getOrCreateTag()
    tag.put('WildsPos', NbtUtils.writeBlockPos(target))
    tag.putString('WildsKind', kind)
    stack.setHoverName(Text.translate('starcrumbs.wilds.guide.chart', kindName(kind)).yellow().italic(false))
    return stack
  }

  function sound(player, name, pitch) {
    player.server.runCommandSilent(`execute as ${player.username} at @s run playsound ${name} player @s ~ ~ ~ 0.8 ${pitch}`)
  }

  // Stages feed the wilds quests and the album stickers (tools/album/album.jsonc).
  function stage(player, name) {
    if (!player.stages.has(name)) player.stages.add(name)
  }

  ItemEvents.rightClicked(event => {
    let kind = KIND_OF[String(event.item.id)]
    if (!kind) return
    let player = event.player
    let level = event.level
    event.cancel()
    if (String(level.dimension) != 'minecraft:overworld') {
      player.setStatusMessage(Text.translate('starcrumbs.wilds.guide.overworld').gray())
      return
    }
    let target = null
    try {
      target = locate(level, kind, player.blockPosition(), SEARCH)
    } catch (err) {
      console.warn(`wilds_guides: locating ${kind} failed: ${err}`)
    }
    if (target == null) {
      player.setStatusMessage(Text.translate('starcrumbs.wilds.guide.none').gray())
      sound(player, 'minecraft:block.note_block.bass', 0.6)
      return
    }
    let made = kind == 'landmark' ? chartFor(level, kind, target) : compassFor(kind, target)
    event.item.shrink(1)
    player.give(made)
    player.setStatusMessage(Text.translate(kind == 'landmark' ? 'starcrumbs.wilds.guide.drawn' : 'starcrumbs.wilds.guide.found').gold())
    sound(player, kind == 'landmark' ? 'minecraft:ui.cartography_table.take_result' : 'minecraft:item.lodestone_compass.lock', 1.2)
  })

  // The guide a player holds (main hand first) with its kind and target.
  function heldGuide(player) {
    let hands = [player.mainHandItem, player.offHandItem]
    for (let i = 0; i < hands.length; i++) {
      let stack = hands[i]
      if (stack == null || stack.isEmpty() || stack.nbt == null) continue
      let tag = stack.nbt
      if (!tag.contains('WildsKind')) continue
      let posTag = tag.contains('LodestonePos') ? tag.getCompound('LodestonePos') : tag.getCompound('WildsPos')
      if (!posTag.contains('X')) continue
      return { stack: stack, tag: tag, kind: String(tag.getString('WildsKind')), pos: NbtUtils.readBlockPos(posTag) }
    }
    return null
  }

  function arrive(player, guide) {
    guide.tag.putBoolean('WildsArrived', true)
    player.setStatusMessage(Text.translate('starcrumbs.wilds.guide.arrived', kindName(guide.kind)).gold())
    sound(player, 'minecraft:entity.player.levelup', 1.4)
    stage(player, 'wilds_arrived')
    stage(player, `wilds_arrived_${guide.kind}`)
    if (KINDS.every(k => player.stages.has(`wilds_arrived_${k}`))) stage(player, 'wilds_cartographer')
  }

  PlayerEvents.tick(event => {
    let player = event.player
    if (player.tickCount % EVERY != 0) return
    let level = player.level
    if (String(level.dimension) != 'minecraft:overworld') return
    try {
      if (Math.hypot(player.x, player.z) > RADIUS) stage(player, 'wilds_far')
      let guide = heldGuide(player)
      if (guide == null || guide.tag.getBoolean('WildsArrived')) return
      let left = Math.round(Math.hypot(guide.pos.x + 0.5 - player.x, guide.pos.z + 0.5 - player.z))
      if (left <= ARRIVE) arrive(player, guide)
      else player.setStatusMessage(Text.translate('starcrumbs.wilds.guide.distance', kindName(guide.kind), String(left)).yellow())
    } catch (err) {
      console.warn(`wilds_guides: tick failed for ${player.username}: ${err}`)
    }
  })

  // ---- selftest -------------------------------------------------------------

  function selftest(server) {
    let results = []
    let check = (name, test) => {
      let ok = false
      try { ok = !!test() } catch (err) { results.push(`TEST FAIL wilds ${name} (threw ${err})`); return }
      results.push(`${ok ? 'TEST PASS' : 'TEST FAIL'} wilds ${name}`)
    }
    let level = server.overworld()
    let registry = server.registryAccess().registryOrThrow(Registries.STRUCTURE)
    KINDS.forEach(kind => {
      check(`structure tag ${TAG_OF[kind]} is loaded`, () => registry.getTag(tagKey(kind)).isPresent())
      check(`locating a ${kind} answers without error`, () => {
        let found = locate(level, kind, new BlockPos(2000, 100, 0), 1)
        return found == null || typeof found.x == 'number'
      })
    })
    let target = new BlockPos(2048, 90, -512)
    check('a wayfinder becomes a lodestone compass', () => {
      let c = compassFor('village', target)
      let t = c.nbt
      return String(c.id) == 'minecraft:compass' && t.getCompound('LodestonePos').getInt('X') == 2048 && !t.getBoolean('LodestoneTracked') && String(t.getString('WildsKind')) == 'village'
    })
    check('a chart becomes a map with its target', () => {
      let m = chartFor(level, 'landmark', target)
      return String(m.id) == 'minecraft:filled_map' && m.nbt.getCompound('WildsPos').getInt('Z') == -512
    })
    return results
  }

  ServerEvents.commandRegistry(event => {
    let { commands: Commands } = event
    event.register(Commands.literal('wilds')
      .then(Commands.literal('guides_selftest').requires(source => source.hasPermission(2)).executes(ctx => {
        let server = ctx.source.getServer()
        let lines
        try { lines = selftest(server) } catch (err) { lines = [`TEST FAIL wilds guides selftest threw ${err}`] }
        lines.forEach(line => server.runCommandSilent(`say ${line}`))
        return 1
      })))
  })
})()
