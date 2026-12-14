// Act 3 logistics (P10 L13). Design: docs/knowledge/act3-slime-brass.md
// ("Expansion (P10, L13)"). Botania, Create and Tinkers feed each other:
//   1. Train track lies on living-rock sleepers (Botania pure daisy) and is
//      spiked with a pig iron nugget (Tinkers slime flux alloy).
//   2. The precision mechanism takes manasteel nuggets for its last step, so
//      train controls, the factory gauge and the mechanical arm wait for mana.
//   3. The runic altar is wired with an electron tube (Create), so the runes
//      and the Nether Sigil wait for rose quartz and brass-age Create.

ServerEvents.tags('item', event => {
  // The tag is read only by the track recipe below; JEI shows it as the sleeper.
  event.removeAll('create:sleepers')
  event.add('create:sleepers', ['botania:livingrock_slab', 'botania:livingrock_bricks_slab'])
})

ServerEvents.recipes(event => {
  // ------------------------------------------------------------ 1. Train track
  event.remove({ id: 'create:sequenced_assembly/track' })
  event.custom({
    type: 'create:sequenced_assembly',
    ingredient: { tag: 'create:sleepers' },
    loops: 1,
    results: [{ item: 'create:track' }],
    sequence: [
      {
        type: 'create:deploying',
        ingredients: [{ item: 'create:incomplete_track' }, { tag: 'forge:nuggets/pig_iron' }],
        results: [{ item: 'create:incomplete_track' }]
      },
      {
        type: 'create:deploying',
        ingredients: [{ item: 'create:incomplete_track' }, [{ tag: 'forge:nuggets/iron' }, { tag: 'forge:nuggets/zinc' }]],
        results: [{ item: 'create:incomplete_track' }]
      },
      {
        type: 'create:pressing',
        ingredients: [{ item: 'create:incomplete_track' }],
        results: [{ item: 'create:incomplete_track' }]
      }
    ],
    transitionalItem: { item: 'create:incomplete_track' }
  }).id('starcrumbs:sequenced_assembly/track')

  // ---------------------------------------------- 2. Precision mechanism
  // Create's own recipe with the iron nugget step turned to manasteel.
  event.remove({ id: 'create:sequenced_assembly/precision_mechanism' })
  let pm = 'create:incomplete_precision_mechanism'
  event.custom({
    type: 'create:sequenced_assembly',
    ingredient: { tag: 'forge:plates/gold' },
    loops: 5,
    results: [
      { item: 'create:precision_mechanism', chance: 120 },
      { item: 'create:golden_sheet', chance: 8 },
      { item: 'create:andesite_alloy', chance: 8 },
      { item: 'create:cogwheel', chance: 5 },
      { item: 'minecraft:gold_nugget', chance: 3 },
      { item: 'create:shaft', chance: 2 },
      { item: 'create:crushed_raw_gold', chance: 2 },
      { item: 'minecraft:iron_ingot' },
      { item: 'minecraft:clock' }
    ],
    sequence: [
      { type: 'create:deploying', ingredients: [{ item: pm }, { item: 'create:cogwheel' }], results: [{ item: pm }] },
      { type: 'create:deploying', ingredients: [{ item: pm }, { item: 'create:large_cogwheel' }], results: [{ item: pm }] },
      { type: 'create:deploying', ingredients: [{ item: pm }, { tag: 'forge:nuggets/manasteel' }], results: [{ item: pm }] }
    ],
    transitionalItem: { item: pm }
  }).id('starcrumbs:sequenced_assembly/precision_mechanism')

  // ------------------------------------------------------ 3. Runic altar
  // Both Botania recipes (mana pearl, mana diamond) gain the electron tube.
  event.remove({ id: 'botania:runic_altar' })
  event.remove({ id: 'botania:runic_altar_alt' })
  event.shaped('botania:runic_altar', ['SSS', 'SPS', ' T '], {
    S: 'botania:livingrock',
    P: 'botania:mana_pearl',
    T: 'create:electron_tube'
  }).id('starcrumbs:crafting/runic_altar')
  event.shaped('botania:runic_altar', ['SSS', 'SPS', ' T '], {
    S: 'botania:livingrock',
    P: '#botania:mana_diamond_gems',
    T: 'create:electron_tube'
  }).id('starcrumbs:crafting/runic_altar_alt')
})
