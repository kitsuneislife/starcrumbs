// Act V Botania gear (P11-L21, D-204). Terrasteel and elementium are Act V
// metals, and Tinkers is the only tool and armor line (vision pillar 1), so
// Botania's own terrasteel and elementium tools, weapons and armor leave the
// pack. Their effects live on as Tinkers modifiers from Tinkers'
// Integrations: Terra (beam) on melee tools, Terrestrial on each plate armor
// piece, Elemental and Great Fairy from elementium.
// One list, read by the server (recipe removal, act5_blaze.js) and the client
// (JEI hiding, act5_purpose.js). Entries that start with ^ are regular
// expressions; the list travels as one newline-joined string because startup,
// server and client scripts do not share JS objects.
global.act5BotaniaGearRemoved = [
  '^botania:(terrasteel|elementium)_(helmet|chestplate|leggings|boots)$',
  '^botania:elementium_(sword|pickaxe|axe|shovel|hoe|shears)$',
  '^botania:terra_(sword|pick|axe)$',
  'botania:star_sword', 'botania:thunder_sword'
].join('\n')
