// Act 5 "Blaze" (P6): the forge finally burns hot enough. Design and numbers:
// docs/knowledge/act5-blaze.md. Blazing blood itself comes from the blazing
// heart (Act 4 script, stage "blaze"); this script builds on it.

// ------------------------------------------------------------ The End stage
// The Act V gate quest grants the "end" stage to whoever claims it. The stage
// belongs to the island: once one member has it, every member gets it, now or
// at their next login (kubejs/startup_scripts/act5_end_seal.js reads it).
const ACT5_END_STAGE = 'end'
const ACT5_SYNC_TICKS = 100
const Act5Skyblock = Java.loadClass('de.melanx.skyblockbuilder.data.SkyblockSavedData')
let act5Ticks = 0

function act5SyncEndStage(server, player) {
  const island = Act5Skyblock.get(server.overworld()).getTeamFromPlayer(player.getUUID())
  if (island == null || island.isSpawn()) return
  const data = server.persistentData
  if (!data.contains('act5EndIslands')) data.put('act5EndIslands', {})
  const opened = data.getCompound('act5EndIslands')
  const id = island.getId().toString()
  if (player.stages.has(ACT5_END_STAGE)) {
    if (!opened.contains(id)) opened.putBoolean(id, true)
  } else if (opened.contains(id)) {
    player.stages.add(ACT5_END_STAGE)
    player.tell(Text.translate('modpack.end.opened').gold())
  }
}

function act5SyncAll(server) {
  server.getPlayerList().getPlayers().forEach(player => {
    try {
      act5SyncEndStage(server, player)
    } catch (err) {
      console.error(`act5_blaze: end stage sync failed for ${player.getName().getString()}: ${err}`)
    }
  })
}

PlayerEvents.loggedIn(event => act5SyncAll(event.server))

ServerEvents.tick(event => {
  if (++act5Ticks < ACT5_SYNC_TICKS) return
  act5Ticks = 0
  act5SyncAll(event.server)
})
