// Island teams bridge (P2-T3).
// Skyblock Builder owns islands and their members; FTB Quests tracks progress
// per FTB Teams party. This script makes every island a party, so players who
// share an island share quest progress. Skyblock Builder is the source of
// truth: every few seconds (and on login) each online player is moved into
// the party that mirrors their island, or back to their personal team when
// they have no island. Changes made while a player was offline apply on login.

const SkyblockSavedData = Java.loadClass('de.melanx.skyblockbuilder.data.SkyblockSavedData')
const FTBTeamsAPI = Java.loadClass('dev.ftb.mods.ftbteams.api.FTBTeamsAPI')
const TeamProperties = Java.loadClass('dev.ftb.mods.ftbteams.api.property.TeamProperties')
const GameProfile = Java.loadClass('com.mojang.authlib.GameProfile')
const UUID = Java.loadClass('java.util.UUID')

const SYNC_INTERVAL_TICKS = 40
let tickCounter = 0

// island team id -> FTB party id, saved with the world.
function partyMap(server) {
  const data = server.persistentData
  if (!data.contains('islandParties')) data.put('islandParties', {})
  return data.getCompound('islandParties')
}

function findParty(manager, map, islandId) {
  if (!map.contains(islandId)) return null
  const team = manager.getTeamByID(UUID.fromString(map.getString(islandId))).orElse(null)
  return team != null && team.isPartyTeam() ? team : null
}

function leaveParty(server, party, playerId) {
  if (party.getOwner().equals(playerId) && party.getMembers().size() > 1) {
    let heir = null
    party.getMembers().forEach(id => { if (heir == null && !id.equals(playerId)) heir = id })
    party.transferOwnership(server.createCommandSourceStack(), new GameProfile(heir, 'member'))
  }
  party.leave(playerId)
}

function syncPlayer(server, player) {
  const manager = FTBTeamsAPI.api().getManager()
  const map = partyMap(server)
  const playerId = player.getUUID()

  const island = SkyblockSavedData.get(server.overworld()).getTeamFromPlayer(playerId)
  const hasIsland = island != null && !island.isSpawn()
  const islandId = hasIsland ? island.getId().toString() : null
  const wanted = hasIsland ? findParty(manager, map, islandId) : null

  const current = manager.getTeamForPlayerID(playerId).orElse(null)
  if (current == null) return
  const inParty = current.isPartyTeam()

  if (inParty && wanted != null && current.getId().equals(wanted.getId())) {
    if (current.getProperty(TeamProperties.DISPLAY_NAME) != island.getName()) {
      current.setProperty(TeamProperties.DISPLAY_NAME, island.getName())
      manager.syncToAll(current)
    }
    return
  }

  if (inParty) leaveParty(server, current, playerId)
  if (!hasIsland) return

  if (wanted != null) {
    wanted.join(player)
  } else {
    const party = manager.createParty(playerId, player, island.getName(), 'Island team', null)
    map.putString(islandId, party.getId().toString())
  }
}

function syncAll(server) {
  server.getPlayerList().getPlayers().forEach(player => {
    try {
      syncPlayer(server, player)
    } catch (err) {
      console.error(`island_teams: sync failed for ${player.getName().getString()}: ${err}`)
    }
  })
}

PlayerEvents.loggedIn(event => {
  try {
    syncPlayer(event.server, event.player)
  } catch (err) {
    console.error(`island_teams: login sync failed: ${err}`)
  }
})

ServerEvents.tick(event => {
  if (++tickCounter < SYNC_INTERVAL_TICKS) return
  tickCounter = 0
  syncAll(event.server)
})
