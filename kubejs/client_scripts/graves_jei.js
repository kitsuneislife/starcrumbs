// JEI hides the Corail Tombstone items the pack turns off (D-331): magic items
// disabled in config/tombstone-server.toml and the recipes removed in
// kubejs/server_scripts/graves.js. Graves, the Grave's Key, marble, decorative
// graves and the Receptacle of Familiar stay visible.
JEIEvents.hideItems(event => {
  event.hide([
    /^tombstone:(ancient_|enchanted_)?scroll_of_/, /^tombstone:(ancient_)?magic_scroll$/,
    /^tombstone:(ancient_)?tablet_of_/, /^tombstone:lost_tablet/, /^tombstone:book_of_/,
    /^tombstone:(ancient_)?fishing_rod_of_misadventure/, /^tombstone:gemstone_of_/, /^tombstone:dust_of_/,
    'tombstone:voodoo_poppet', 'tombstone:smoke_ball', 'tombstone:seeker_rod', 'tombstone:bag_of_seeds',
    'tombstone:enchanted_bundle', 'tombstone:strange_scroll', 'tombstone:strange_tablet'
  ])
})
