// Purpose tooltips for the P10 L13 links (docs/knowledge/act3-slime-brass.md,
// "Expansion (P10, L13)"): how an Act 3 item is unlocked, and what the new
// intermediates are used for, in the purpose pattern of D-106 (gold "Act 3:",
// dark aqua "Used for:", gray for a mechanic). Text: tools/strings.d/l13.jsonc (keys
// starcrumbs.purpose.act3.*, renamed from starcrumbs.tip.act3.* in P11 L23, D-224).
ItemEvents.tooltip(event => {
  let line = key => Text.translate(`starcrumbs.purpose.act3.${key}`)
  let unlock = (items, key) => event.add(items, line(key).gold())
  let use = (items, key) => event.add(items, line(key).darkAqua())
  let how = (items, key) => event.add(items, line(key).gray())
  unlock('create:track', 'track')
  unlock('create:precision_mechanism', 'precision_mechanism')
  unlock('botania:runic_altar', 'runic_altar')
  unlock('starcrumbs:nether_sigil', 'nether_sigil') // P11 L19 (tools/strings.d/l19.jsonc)
  use('tconstruct:pig_iron_nugget', 'pig_iron_nugget')
  use('botania:manasteel_nugget', 'manasteel_nugget')
  use(['botania:livingrock_slab', 'botania:livingrock_bricks_slab'], 'livingrock_slab')
  use('create:electron_tube', 'electron_tube')
  use(['tconstruct:earth_slime_crystal', 'tconstruct:sky_slime_crystal'], 'slime_crystal')
  how(['tconstruct:earth_slime_crystal', 'tconstruct:sky_slime_crystal'], 'slime_crystal.how')
  how('#create:postboxes', 'postbox')
})

// JEI hides what left the pack in Act III: Botania's manasteel gear and bows
// (P11-L23, D-225; list in startup_scripts/act3_botania_gear.js).
JEIEvents.hideItems(event => {
  event.hide(String(global.act3BotaniaGearRemoved || '').split('\n').filter(s => s.length)
    .map(s => s.startsWith('^') ? new RegExp(s) : s))
})
