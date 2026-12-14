// Act 4 magic depth (P9 lote L8). Design: docs/knowledge/act4-nether.md,
// section "Expansion (P9, L8)".
//   Cataclysm: Spellbooks turns boss trophies into spell gear: Ignis drops
//     burning knowledge fragments (template below) for the Ignis spell book
//     and wizard armor, and the monstrosity's horn makes the monstrous wizard
//     hat from a netherite mage helmet. Mage gear stays;
//     what would replace a Tinkers weapon or the act 6 wings goes (D-027):
//     the melee blades and the two elytra chestplates.
ServerEvents.recipes(event => {
  ;[
    'cataclysm_spellbooks:murasama_blade',
    'cataclysm_spellbooks:monstrous_flamberge',
    'cataclysm_spellbooks:spirit_sunderer',
    'cataclysm_spellbooks:ignis_chestplate_elytra',
    'cataclysm_spellbooks:cursium_mage_elytra'
  ].forEach(item => event.remove({ output: item }))

  // D-027 removed Cataclysm's own template recipe with the ignitium armor.
  // The template comes back made from Ignis' knowledge fragments, so it only
  // opens the Ignis spell book and wizard armor (the ignitium armor recipes
  // stay removed in mod_entry_gates.js).
  event.shaped('cataclysm:ignitium_upgrade_smithing_template', [' F ', 'FIF', ' N '], {
    F: 'cataclysm_spellbooks:burning_knowledge_fragment',
    I: 'cataclysm:ignitium_ingot',
    N: 'minecraft:netherrack'
  }).id('starcrumbs:act4/ignitium_template')
})
