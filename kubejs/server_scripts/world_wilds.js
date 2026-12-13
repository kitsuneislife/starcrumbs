// The Wilds (P13 L24, docs/knowledge/world-terrain.md): recipe fixes for what
// the floating islands give for free from act 1.
// Calcite is part of the island stone (stony peaks, Regions Unexplored cliffs
// and our own underside bands). Create compacts flint and calcite into
// diorite and crushes diorite (and its cut forms) back into quartz, which
// would bring quartz into act 3; quartz stays a Nether (act 4) resource
// (D-248).

ServerEvents.recipes(event => {
  event.remove({ id: 'create:crushing/diorite' })
  event.remove({ id: 'create:crushing/diorite_recycling' })
})
