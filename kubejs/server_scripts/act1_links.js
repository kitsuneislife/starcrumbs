// Act 1 cross-mod links (P10-L11, docs/knowledge/act1-spark.md#expansion-p10-l11).
// The cozy loop pays into tech: straw that a knife (the Tinkers dagger or a
// fillet knife) gathers from grass and wheat is woven into the canvas and
// rope that the first Create machines of Act 2 need (D-105), and fishing
// junk feeds the farm (D-108). The fallen star of the Starfall event bottles
// into experience for the Tinkers Experienced modifier (D-107).
// /act1 selftest (act1_starfall.js) checks every recipe here.

ServerEvents.recipes(event => {
  // D-105: sails are canvas, a rope pulley holds a rope, and a hose is
  // canvas too. The hose pulley wanted a dried kelp block, which a sky island
  // never sees, so it was unreachable before this (found by the audit).
  event.replaceInput({ id: 'create:crafting/kinetics/white_sail' }, '#minecraft:wool', 'farmersdelight:canvas')
  event.replaceInput({ id: 'create:crafting/kinetics/rope_pulley' }, '#minecraft:wool', 'farmersdelight:rope')
  event.replaceInput({ id: 'create:crafting/kinetics/hose_pulley' }, 'minecraft:dried_kelp_block', 'farmersdelight:canvas')

  // D-107: a fallen star fills three glass bottles with experience: three
  // bottles are one level of the Tinkers Experienced modifier.
  event.shapeless('3x minecraft:experience_bottle', [
    'starcrumbs:fallen_star', 'minecraft:glass_bottle', 'minecraft:glass_bottle', 'minecraft:glass_bottle'
  ]).id('starcrumbs:act1/experience_from_fallen_star')

  // D-108: pond algae has no other use; it composts like tree bark.
  event.shapeless('farmersdelight:organic_compost', [
    'minecraft:dirt', 'farmersdelight:straw', 'farmersdelight:straw', 'minecraft:bone_meal', 'minecraft:bone_meal',
    'aquaculture:algae', 'aquaculture:algae', 'aquaculture:algae', 'aquaculture:algae'
  ]).id('starcrumbs:act1/organic_compost_from_algae')
})
