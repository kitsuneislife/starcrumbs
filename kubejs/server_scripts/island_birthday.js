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
  const Skyblock = Java.loadClass('de.melanx.skyblockbuilder.data.SkyblockSavedData')
  const CHECK_TICKS = 100
  const CARD_DELAY = 140   // after the 100-tick season title of the Almanac
  // Pink, gold and sky blue, the HUD's sunrise, coin and day colours.
  const COLORS = [15245496, 16766976, 8042736]
  let ticks = 0

  function births(server) {
    const data = server.persistentData
    if (!data.contains('islandBirth')) data.put('islandBirth', {})
    return data.getCompound('islandBirth')
  }

  function celebrate(server, player, name, age) {
    const id = String(player.getUUID())
    const run = cmd => server.runCommandSilent(cmd)
    const ageLine = age == 1
      ? { translate: 'modpack.birthday.age.one', with: [name], color: 'gray' }
      : { translate: 'modpack.birthday.age.many', with: [name, String(age)], color: 'gray' }
    run(`title ${id} times 10 70 20`)
    run(`title ${id} subtitle ${JSON.stringify(ageLine)}`)
    run(`title ${id} title ${JSON.stringify({ translate: 'modpack.birthday.title', color: '#ffb0d0' })}`)
    for (let i = 0; i < 3; i++) {
      const dx = [-2, 0, 2][i]
      run(`execute at ${id} run summon minecraft:firework_rocket ~${dx} ~1 ~${i == 1 ? 2 : -1} ` +
        `{LifeTime:${22 + i * 6},FireworksItem:{id:"minecraft:firework_rocket",Count:1b,tag:{Fireworks:{Explosions:[{Type:${i == 1 ? 1 : 0},Flicker:1b,Trail:1b,Colors:[I;${COLORS[i]}],FadeColors:[I;16777215]}]}}}}`)
    }
    player.give(Item.of('minecraft:cake'))
    global.littleStar.album.award(player, 'birthday')
    player.tell(Text.translate('modpack.birthday.gift').color('#ffb0d0'))
  }

  function check(server) {
    const data = server.persistentData
    if (!data.contains('almanac') || !data.getCompound('almanac').contains('serial')) return
    const serial = data.getCompound('almanac').getInt('serial')
    const born = births(server)
    const islands = Skyblock.get(server.overworld())
    server.getPlayerList().getPlayers().forEach(player => {
      try {
        const island = islands.getTeamFromPlayer(player.getUUID())
        if (island == null || island.isSpawn()) return
        const key = island.getId().toString()
        if (!born.contains(key)) {
          born.putInt(key, serial)
          return
        }
        const age = serial - born.getInt(key)
        const mark = `${key}:${serial}`
        if (age < 1 || player.persistentData.getString('islandBirthday') == mark) return
        if (String(player.level.dimension) != 'minecraft:overworld') return
        // Marked now, so the next checks skip it while the card waits.
        player.persistentData.putString('islandBirthday', mark)
        const name = String(island.getName())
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
