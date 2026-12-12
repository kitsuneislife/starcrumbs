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
