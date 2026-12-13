// Act III Botania gear (P11-L23, D-225), the act 3 half of D-204. Tinkers is
// the only tool and armor line (vision pillar 1); Botania's manasteel tools
// and armor and its two bows competed with the act 3 Tinkers tier and fed no
// recipe. Manasteel lives on as a Tinkers material (mana mending, taught by
// the act 3 quests). The manaweave robes stay (the mage armor of act 4 magic)
// and so does the glass pickaxe (a silk touch utility for glass).
// One list, read by the server (recipe removal, act3_slime_brass.js) and the
// client (JEI hiding, act3_purpose.js), in the format of act5_botania_gear.js.
global.act3BotaniaGearRemoved = [
  '^botania:manasteel_(helmet|chestplate|leggings|boots)$',
  '^botania:manasteel_(sword|pick|axe|shovel|hoe|shears)$',
  'botania:livingwood_bow', 'botania:crystal_bow'
].join('\n')
