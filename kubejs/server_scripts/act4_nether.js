// Act 4 "Nether" (P5). Design: docs/knowledge/act4-nether.md.

// ------------------------------------------------------------ Blazing blood
// Blazing blood (1500 degree fuel) opens Act 5: manyullyn, hepatizon and
// queen's slime. Its only source is the blazing heart, which a blaze drops
// only when a player of a woken island (stage "blaze", granted by the Act 4
// gate below) kills it. Tinkers' blaze melting and blaze head melting go.
const BLAZE_STAGE = 'blaze'

ServerEvents.recipes(event => {
  event.remove({ id: 'tconstruct:smeltery/entity_melting/blaze' })
  event.remove({ id: 'tconstruct:smeltery/entity_melting/heads/blaze' })
  // Lava (1000 degrees) melts a heart, so the first one bootstraps the fuel.
  event.custom({
    type: 'tconstruct:melting',
    ingredient: { item: 'modpack:blazing_heart' },
    result: { fluid: 'tconstruct:blazing_blood', amount: 250 },
    temperature: 900,
    time: 90
  }).id('modpack:smeltery/melting/blazing_heart')
})

EntityEvents.death('minecraft:blaze', event => {
  const player = event.source.player
  if (!player || !player.stages.has(BLAZE_STAGE)) return
  event.entity.block.popItem('modpack:blazing_heart')
})

// ------------------------------------------------------------ Act 4 sources
// What a void island cannot find in the Nether, made with Act 4 tools.
ServerEvents.recipes(event => {
  // Living geode: molten quartz cast over smooth basalt (consumed) grows a
  // budding amethyst. Placed on the island it grows the amethyst that
  // amethyst bronze needs (90 copper + 100 amethyst in the smeltery).
  event.custom({
    type: 'tconstruct:casting_basin',
    cast: { item: 'minecraft:smooth_basalt' },
    cast_consumed: true,
    fluid: { fluid: 'tconstruct:molten_quartz', amount: 1000 },
    result: 'minecraft:budding_amethyst',
    cooling_time: 300
  }).id('modpack:casting/living_geode')

  // Deep stone under heat and pressure: a heated basin (blaze burner) presses
  // cobblestone into cobbled deepslate, for polished deepslate (scroll forge)
  // and Apotheosis' gem-fused slate.
  event.custom({
    type: 'create:compacting',
    heatRequirement: 'heated',
    ingredients: [{ item: 'minecraft:cobblestone' }, { item: 'minecraft:cobblestone' }],
    results: [{ item: 'minecraft:cobbled_deepslate' }]
  }).id('modpack:compacting/cobbled_deepslate')

  // Cinder essence (Iron's alchemist cauldron and fire spells): blazes melt
  // into molten cinder essence instead of blazing blood; Construct's Casting
  // casts 250 mB into one essence. The citadel keeper stays a bonus source.
  event.custom({
    type: 'tconstruct:entity_melting',
    entity: { tag: 'forge:blazes' },
    result: { fluid: 'constructs_casting:cinder_essence', amount: 10 },
    damage: 2
  }).id('modpack:smeltery/entity_melting/blaze_cinder')
})
