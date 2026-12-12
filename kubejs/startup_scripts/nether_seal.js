// The Nether stays sealed until the Act III team gate (docs/knowledge/act2-smeltery.md).
// Iron arrives in Act 2, and with it flint and steel; without this seal a team
// could light a portal and skip Acts 3 and 4. A portal frame only lights when a
// player within 8 blocks has the "nether" stage, which the Act III Nether sigil
// grants (act3_slime_brass.js). Admins can open it by hand: /kubejs stages add <player> nether
const NETHER_STAGE = 'nether'
const SEAL_RADIUS_SQ = 8 * 8

ForgeEvents.onEvent('net.minecraftforge.event.level.BlockEvent$PortalSpawnEvent', event => {
  let level = event.getLevel()
  let pos = event.getPos()
  let near = []
  level.players.forEach(player => {
    if (player.blockPosition().distSqr(pos) <= SEAL_RADIUS_SQ) near.push(player)
  })
  if (near.some(player => player.stages.has(NETHER_STAGE))) return
  event.setCanceled(true)
  near.forEach(player => player.displayClientMessage(Text.translate('modpack.nether.sealed').gold(), true))
})
