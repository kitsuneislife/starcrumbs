// Fireflies follow the season (P13-L29-T6, D-299, docs/knowledge/ambience.md).
// Particular Reforged picks firefly biomes by their base temperature
// (0.5 to 0.99, config/particular-common.toml), not by Serene Seasons' seasonal
// one, so a plains island had fireflies on winter nights. This client script
// turns Particular's firefly toggle on from late spring to early autumn and
// off for the rest of the year, checking every 5 seconds and only writing the
// setting when the season crosses the line. The firefly sticker
// (archipelago_deeds.js) uses the same window.
;(() => {
  let SeasonHelper = Java.loadClass('sereneseasons.api.season.SeasonHelper')
  let ParticularConfig = Java.loadClass('com.leclowndu93150.particular.ParticularConfig')

  let WARM = ['LATE_SPRING', 'EARLY_SUMMER', 'MID_SUMMER', 'LATE_SUMMER', 'EARLY_AUTUMN']
  let EVERY = 100
  let ticks = 0
  let broken = false

  ClientEvents.tick(event => {
    if (broken || ++ticks % EVERY != 0 || Client.level == null) return
    try {
      let level = Client.level
      let on = String(level.dimension()).indexOf('minecraft:overworld') < 0 ||
        WARM.indexOf(String(SeasonHelper.getSeasonState(level).getSubSeason())) >= 0
      let value = ParticularConfig.COMMON.fireflies
      if (String(value.get()) != String(on)) value.set(on)
    } catch (err) {
      broken = true
      console.warn(`fireflies_season: disabled: ${err}`)
    }
  })
})()
