// The End stays sealed until the Act V team gate (docs/knowledge/act5-blaze.md).
// A void world has no strongholds, so the team crafts twelve End portal frames
// (kubejs/server_scripts/act5_blaze.js) and builds the portal itself. Two locks:
// 1. An eye of ender will not seat in a frame unless the player has the "end"
//    stage, which the Act V gate quest grants to every island member.
// 2. Nothing crosses into the End unless it is a player with the stage, or a
//    mob or item with such a player within 8 blocks (a portal made by other
//    means stays shut too).
// Admins can open it by hand: /kubejs stages add <player> end
let END_STAGE = 'end'
let END_SEAL_RADIUS_SQ = 8 * 8

ForgeEvents.onEvent('net.minecraftforge.event.entity.player.PlayerInteractEvent$RightClickBlock', event => {
  let level = event.getLevel()
  if (level.isClientSide()) return
  if (event.getItemStack().getId() != 'minecraft:ender_eye') return
  let block = level.getBlock(event.getPos())
  if (block.id != 'minecraft:end_portal_frame' || block.properties.get('eye') == 'true') return
  let player = event.getEntity()
  if (player.stages.has(END_STAGE)) return
  event.setCanceled(true)
  player.displayClientMessage(Text.translate('starcrumbs.end.eye_refused').gold(), true)
})

ForgeEvents.onEvent('net.minecraftforge.event.entity.EntityTravelToDimensionEvent', event => {
  if (event.getDimension().location().toString() != 'minecraft:the_end') return
  let entity = event.getEntity()
  if (entity.isPlayer()) {
    if (entity.stages.has(END_STAGE)) return
    event.setCanceled(true)
    entity.displayClientMessage(Text.translate('starcrumbs.end.sealed').gold(), true)
    return
  }
  let pos = entity.blockPosition()
  let allowed = false
  entity.level.players.forEach(player => {
    if (player.blockPosition().distSqr(pos) <= END_SEAL_RADIUS_SQ && player.stages.has(END_STAGE)) allowed = true
  })
  if (!allowed) event.setCanceled(true)
})
