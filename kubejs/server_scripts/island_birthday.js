// Island birthday (P12, docs/knowledge/polish-p12.md).
// Each full season since an island was first seen, every member gets a title
// card ("Happy island birthday!", the island's age in seasons), a burst of
// fireworks over them and a cake. Seasons come from the Island Almanac's season
// serial (seasons_almanac.js), so the birthday falls on the morning a season
// turns; the card waits a few seconds so it follows the season title.
// A member who is away (offline or in another dimension) gets it on the next
// check back in the overworld. State: server.persistentData.islandBirth
// {island id: serial when first seen}; player.persistentData.islandBirthday
// "<island id>:<serial>" for the last birthday they were given.

;(() => {
  let Skyblock = Java.loadClass('de.melanx.skyblockbuilder.data.SkyblockSavedData')
  let CHECK_TICKS = 100
  let CARD_DELAY = 140   // after the 100-tick season title of the Almanac
  // Pink, gold and sky blue, the HUD's sunrise, coin and day colours.
  let COLORS = [15245496, 16766976, 8042736]
  let ticks = 0

  function births(server) {
    let data = server.persistentData
    if (!data.contains('islandBirth')) data.put('islandBirth', {})
    return data.getCompound('islandBirth')
  }

  function celebrate(server, player, name, age) {
    let id = String(player.getUuid())
    let run = cmd => server.runCommandSilent(cmd)
    let ageLine = age == 1
      ? { translate: 'starcrumbs.birthday.age.one', with: [name], color: 'gray' }
      : { translate: 'starcrumbs.birthday.age.many', with: [name, String(age)], color: 'gray' }
    run(`title ${id} times 10 70 20`)
    run(`title ${id} subtitle ${JSON.stringify(ageLine)}`)
    run(`title ${id} title ${JSON.stringify({ translate: 'starcrumbs.birthday.title', color: '#ffb0d0' })}`)
    for (let i = 0; i < 3; i++) {
      let dx = [-2, 0, 2][i]
      run(`execute at ${id} run summon minecraft:firework_rocket ~${dx} ~1 ~${i == 1 ? 2 : -1} ` +
        `{LifeTime:${22 + i * 6},FireworksItem:{id:"minecraft:firework_rocket",Count:1b,tag:{Fireworks:{Explosions:[{Type:${i == 1 ? 1 : 0},Flicker:1b,Trail:1b,Colors:[I;${COLORS[i]}],FadeColors:[I;16777215]}]}}}}`)
    }
    player.give(Item.of('minecraft:cake'))
    global.littleStar.album.award(player, 'birthday')
    global.littleStar.say(player, 'starcrumbs.birthday.gift')
  }

  function check(server) {
    let data = server.persistentData
    if (!data.contains('almanac') || !data.getCompound('almanac').contains('serial')) return
    let serial = data.getCompound('almanac').getInt('serial')
    let born = births(server)
    let islands = Skyblock.get(server.overworld())
    server.getPlayerList().getPlayers().forEach(player => {
      try {
        let island = islands.getTeamFromPlayer(player.getUuid())
        if (island == null || island.isSpawn()) return
        let key = island.getId().toString()
        if (!born.contains(key)) {
          born.putInt(key, serial)
          return
        }
        let age = serial - born.getInt(key)
        let mark = `${key}:${serial}`
        if (age < 1 || player.persistentData.getString('islandBirthday') == mark) return
        if (String(player.level.dimension) != 'minecraft:overworld') return
        // Marked now, so the next checks skip it while the card waits.
        player.persistentData.putString('islandBirthday', mark)
        let name = String(island.getName())
        server.scheduleInTicks(CARD_DELAY, () => {
          if (!player.hasDisconnected()) celebrate(server, player, name, age)
        })
      } catch (err) {
        console.error(`island_birthday: check failed for ${player.getName().getString()}: ${err}`)
      }
    })
  }

  ServerEvents.tick(event => {
    if (++ticks < CHECK_TICKS) return
    ticks = 0
    check(event.server)
  })
})()
