// The Island Almanac (P9-L5): Serene Seasons made visible and festive.
// Design: docs/knowledge/hub-seasons-kitchen.md (D-047).
//
// Every few seconds the script reads the overworld season from the Serene
// Seasons API and:
//   - announces each new season (title + chat) and the frost warning at the
//     start of late autumn ("Before the frost");
//   - keeps one KubeJS stage per player for the current season
//     (season_spring ... season_winter), which the "First <season>" quests
//     of the Seasons & Kitchen chapter check with gamestage tasks;
//   - grants festival_<season> to players whose quest team has not yet held
//     this season's festival. The festival quests are repeatable and need
//     that stage, so each team can celebrate once per season, every year.
//     When a festival quest completes, the team is recorded for this season
//     and the stage is taken back from its members (online now, or at their
//     next login).
// The season serial (one number per season that has passed, never reused)
// and the festival records live in the server's persistent data. The
// scoreboard modpack_almanac mirrors the state for console tests
// (tools/tests/act1.txt): #season 0-3, #sub 0-11, #serial.

const AlmanacSeasonHelper = Java.loadClass('sereneseasons.api.season.SeasonHelper')
const AlmanacTeams = Java.loadClass('dev.ftb.mods.ftbteams.api.FTBTeamsAPI')
const ALMANAC_TICKS = 100
const ALMANAC_SEASONS = ['spring', 'summer', 'autumn', 'winter']
// Quest ids that tools/build-quests.ps1 derives from "seasons_kitchen/<key>"
// (SHA-256 of "modpack:quest/<chapter>/<key>"); they never change while the
// keys stay the same.
const ALMANAC_FESTIVALS = {
  '4DAA30C3B0A63EC9': 'spring',
  '3C3C42F8C1D52801': 'summer',
  '27ED857FF5D071F9': 'autumn',
  '2C50FCFB9DC7CB38': 'winter'
}
let almanacTicks = 0

function almanacData(server) {
  const data = server.persistentData
  if (!data.contains('almanac')) data.put('almanac', {})
  const almanac = data.getCompound('almanac')
  if (!almanac.contains('festivals')) almanac.put('festivals', {})
  return almanac
}

function almanacTeamId(player) {
  const team = AlmanacTeams.api().getManager().getTeamForPlayerID(player.getUUID()).orElse(null)
  return team == null ? player.getUUID().toString() : team.getId().toString()
}

// Puts the player's season and festival stages in step with the world.
function almanacSyncPlayer(server, player, almanac) {
  const season = ALMANAC_SEASONS[almanac.getInt('season')]
  const serial = almanac.getInt('serial')
  const held = almanac.getCompound('festivals')
  const team = almanacTeamId(player)
  const festivalDone = held.contains(team) && held.getInt(team) == serial
  ALMANAC_SEASONS.forEach(s => {
    const seasonStage = `season_${s}`
    const festivalStage = `festival_${s}`
    const wantSeason = s == season
    const wantFestival = wantSeason && !festivalDone
    if (wantSeason && !player.stages.has(seasonStage)) player.stages.add(seasonStage)
    if (!wantSeason && player.stages.has(seasonStage)) player.stages.remove(seasonStage)
    if (wantFestival && !player.stages.has(festivalStage)) player.stages.add(festivalStage)
    if (!wantFestival && player.stages.has(festivalStage)) player.stages.remove(festivalStage)
  })
}

function almanacAnnounce(server, key, color) {
  server.runCommandSilent(`title @a times 10 70 20`)
  server.runCommandSilent(`title @a title {"translate":"${key}.title","color":"${color}"}`)
  server.runCommandSilent(`title @a subtitle {"translate":"${key}.subtitle","color":"gray"}`)
  server.getPlayerList().getPlayers().forEach(p => p.tell(Text.translate(`${key}.chat`).color(color)))
}

function almanacTick(server) {
  const state = AlmanacSeasonHelper.getSeasonState(server.overworld())
  const season = state.getSeason().ordinal()
  const sub = state.getSubSeason().ordinal()
  const almanac = almanacData(server)
  const known = almanac.contains('season')
  if (!known || almanac.getInt('season') != season) {
    almanac.putInt('serial', known ? almanac.getInt('serial') + 1 : 0)
    almanac.putInt('season', season)
    // The first reading of a new world is the start of the game, not a change.
    if (known) almanacAnnounce(server, `modpack.almanac.${ALMANAC_SEASONS[season]}`, ['green', 'yellow', 'gold', 'aqua'][season])
  }
  if (!almanac.contains('sub') || almanac.getInt('sub') != sub) {
    // Late autumn (sub-season 8): eight days before winter (sub_season_duration).
    if (almanac.contains('sub') && sub == 8) almanacAnnounce(server, 'modpack.almanac.frost', 'white')
    almanac.putInt('sub', sub)
  }
  server.runCommandSilent('scoreboard objectives add modpack_almanac dummy')
  server.runCommandSilent(`scoreboard players set #season modpack_almanac ${season}`)
  server.runCommandSilent(`scoreboard players set #sub modpack_almanac ${sub}`)
  server.runCommandSilent(`scoreboard players set #serial modpack_almanac ${almanac.getInt('serial')}`)
  server.getPlayerList().getPlayers().forEach(player => {
    try {
      almanacSyncPlayer(server, player, almanac)
    } catch (err) {
      console.error(`seasons_almanac: stage sync failed for ${player.getName().getString()}: ${err}`)
    }
  })
}

function almanacSafeTick(server) {
  try {
    almanacTick(server)
  } catch (err) {
    console.error(`seasons_almanac: season read failed: ${err}`)
  }
}

ServerEvents.loaded(event => almanacSafeTick(event.server))
// On login first, so a festival stage held over from an earlier season never
// completes a festival quest before the regular sync takes it back.
PlayerEvents.loggedIn(event => almanacSafeTick(event.server))

ServerEvents.tick(event => {
  if (++almanacTicks < ALMANAC_TICKS) return
  almanacTicks = 0
  almanacSafeTick(event.server)
})

// A festival quest completed: record the team for this season and take the
// stage back from every online member, so the repeatable quest stays done
// until the same season comes round again.
FTBQuestsEvents.completed(event => {
  const code = String(event.object.codeString).replace(/[^0-9a-fA-F]/g, '').toUpperCase()
  const season = ALMANAC_FESTIVALS[code]
  if (!season) return
  const almanac = almanacData(event.server)
  const held = almanac.getCompound('festivals')
  event.onlineMembers.forEach(player => {
    held.putInt(almanacTeamId(player), almanac.getInt('serial'))
    player.stages.remove(`festival_${season}`)
  })
})
