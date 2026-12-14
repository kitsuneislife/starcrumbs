// Littlestar's star lamp (docs/knowledge/little-star.md, section 2: the 27
// sticker reward). A decorative block, not craftable: the island's album
// hands one to every member (kubejs/server_scripts/little_star/rewards.js).
// It glows at full light and, rarely and only at night, hums one soft chime
// within 16 blocks (a random tick: about once every few minutes per lamp).
// Model: models/block/star_lamp.json; art: tools/art/littlestar_rewards.py.
// Name and tooltip: tools/strings.d/littlestar_rewards.jsonc.
StartupEvents.registry('block', event => {
  event.create('starcrumbs:star_lamp')
    .soundType('glass')
    .hardness(0.4)
    .resistance(0.4)
    .lightLevel(1.0)
    .notSolid()
    .renderType('cutout')
    .box(2, 0, 2, 14, 16, 14, true)
    .model('starcrumbs:block/star_lamp')
    .item(item => {
      try {
        item.tooltip(Text.translate('starcrumbs.star_lamp.tooltip').gray())
        item.tooltip(Text.translate('starcrumbs.star_lamp.tooltip2').darkGray())
      } catch (err) {
        console.error(`little_star_blocks: tooltip failed: ${err}`)
      }
    })
    .randomTick(tick => {
      try {
        let block = tick.block
        let level = block.level
        let timeOfDay = level.getDayTime() % 24000
        if (timeOfDay < 13500 || timeOfDay > 22500 || Math.random() > 0.5) return
        level.server.runCommandSilent(`execute in ${level.dimension} run playsound starcrumbs:star.end ambient @a ${block.x + 0.5} ${block.y + 0.5} ${block.z + 0.5} 0.25 1.5`)
      } catch (err) {
        console.error(`little_star_blocks: chime failed: ${err}`)
      }
    })
})
