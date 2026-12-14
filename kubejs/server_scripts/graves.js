// Corail Tombstone extras the config cannot switch off (D-331). Its config
// already turns off its enchantments, potions and magic items
// (config/tombstone-server.toml) and its abandoned-grave structure is off
// through empty biome tags (kubejs/data/tombstone).
ServerEvents.recipes(event => {
  // Enchanted at a grave soul it becomes a fast, unbreakable rod: a fishing
  // shortcut beside Aquaculture and the kitchen hub's rods.
  event.remove({ output: 'tombstone:fishing_rod_of_misadventure' })
  // Blank scrolls and tablets only become the magic items the config turns off.
  event.remove({ output: 'tombstone:strange_scroll' })
  event.remove({ output: 'tombstone:strange_tablet' })
})
