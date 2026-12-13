// Purpose tooltips for the P10 L13 links (docs/knowledge/act3-slime-brass.md,
// "Expansion (P10, L13)"): how an Act 3 item is unlocked, and what the new
// intermediates are used for. Text: tools/strings.d/l13.jsonc.
ItemEvents.tooltip(event => {
  const tip = (items, key) => event.add(items, Text.translate(`modpack.tip.act3.${key}`).gray())
  tip('create:track', 'track')
  tip('create:precision_mechanism', 'precision_mechanism')
  tip('botania:runic_altar', 'runic_altar')
  tip('tconstruct:pig_iron_nugget', 'pig_iron_nugget')
  tip('botania:manasteel_nugget', 'manasteel_nugget')
  tip(['botania:livingrock_slab', 'botania:livingrock_bricks_slab'], 'livingrock_slab')
  tip('create:electron_tube', 'electron_tube')
  tip(['tconstruct:earth_slime_crystal', 'tconstruct:sky_slime_crystal'], 'slime_crystal')
  tip('#create:postboxes', 'postbox')
})
