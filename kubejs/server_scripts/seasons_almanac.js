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
// scoreboard starcrumbs_almanac mirrors the state for console tests
// (tools/tests/act1.txt): #season 0-3, #sub 0-11, #serial.

let AlmanacSeasonHelper = Java.loadClass('sereneseasons.api.season.SeasonHelper')
let AlmanacTeams = Java.loadClass('dev.ftb.mods.ftbteams.api.FTBTeamsAPI')
let ALMANAC_TICKS = 100
let ALMANAC_SEASONS = ['spring', 'summer', 'autumn', 'winter']
// Quest ids that tools/build-quests.ps1 derives from "seasons_kitchen/<key>"
// (SHA-256 of "starcrumbs:quest/<chapter>/<key>"); they never change while the
// keys stay the same.
let ALMANAC_FESTIVALS = {
  '7204C6D0D9187A95': 'spring',
  '195F2CD04FC9F2A9': 'summer',
  '3B7F38EA8AE13D6C': 'autumn',
  '49838CFF736D15FB': 'winter'
}
let almanacTicks = 0

function almanacData(server) {
  let data = server.persistentData
  if (!data.contains('almanac')) data.put('almanac', {})
  let almanac = data.getCompound('almanac')
  if (!almanac.contains('festivals')) almanac.put('festivals', {})
  return almanac
}

function almanacTeamId(player) {
  let team = AlmanacTeams.api().getManager().getTeamForPlayerID(player.getUuid()).orElse(null)
  return team == null ? player.getUuid().toString() : team.getId().toString()
}

// Puts the player's season and festival stages in step with the world.
function almanacSyncPlayer(server, player, almanac) {
  let season = ALMANAC_SEASONS[almanac.getInt('season')]
  let serial = almanac.getInt('serial')
  let held = almanac.getCompound('festivals')
  let team = almanacTeamId(player)
  let festivalDone = held.contains(team) && held.getInt(team) == serial
  ALMANAC_SEASONS.forEach(s => {
    let seasonStage = `season_${s}`
    let festivalStage = `festival_${s}`
    let wantSeason = s == season
    let wantFestival = wantSeason && !festivalDone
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
  server.getPlayerList().getPlayers().forEach(p => global.littleStar.say(p, `${key}.chat`))
}

function almanacTick(server) {
  let state = AlmanacSeasonHelper.getSeasonState(server.overworld())
  let season = state.getSeason().ordinal()
  let sub = state.getSubSeason().ordinal()
  let almanac = almanacData(server)
  let known = almanac.contains('season')
  if (!known || almanac.getInt('season') != season) {
    almanac.putInt('serial', known ? almanac.getInt('serial') + 1 : 0)
    almanac.putInt('season', season)
    // The first reading of a new world is the start of the game, not a change.
    if (known) almanacAnnounce(server, `starcrumbs.almanac.${ALMANAC_SEASONS[season]}`, ['green', 'yellow', 'gold', 'aqua'][season])
  }
  if (!almanac.contains('sub') || almanac.getInt('sub') != sub) {
    // Late autumn (sub-season 8): eight days before winter (sub_season_duration).
    if (almanac.contains('sub') && sub == 8) almanacAnnounce(server, 'starcrumbs.almanac.frost', 'white')
    almanac.putInt('sub', sub)
  }
  server.runCommandSilent('scoreboard objectives add starcrumbs_almanac dummy')
  server.runCommandSilent(`scoreboard players set #season starcrumbs_almanac ${season}`)
  server.runCommandSilent(`scoreboard players set #sub starcrumbs_almanac ${sub}`)
  server.runCommandSilent(`scoreboard players set #serial starcrumbs_almanac ${almanac.getInt('serial')}`)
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
  let code = String(event.object.codeString).replace(/[^0-9a-fA-F]/g, '').toUpperCase()
  let season = ALMANAC_FESTIVALS[code]
  if (!season) return
  let almanac = almanacData(event.server)
  let held = almanac.getCompound('festivals')
  event.onlineMembers.forEach(player => {
    held.putInt(almanacTeamId(player), almanac.getInt('serial'))
    player.stages.remove(`festival_${season}`)
  })
})
