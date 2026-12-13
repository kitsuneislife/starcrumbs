// Cataclysm: Spellbooks 1.2.9 registers its two laser beam entities outside
// the MISC category without default attributes, so vanilla's attribute check
// logs "Entity ... has no attributes" about a hundred times each on startup.
// Giving them the plain living-entity attributes silences it and changes no
// behaviour: the beams never read attributes. Remove once the mod fixes it.
// Design: docs/knowledge/act4-nether.md, section "Expansion (P9, L8)".
;(() => {
  const LivingEntity = Java.loadClass('net.minecraft.world.entity.LivingEntity')
  const ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  const ForgeRegistries = Java.loadClass('net.minecraftforge.registries.ForgeRegistries')
  const BEAMS = ['cataclysm_spellbooks:extended_laser_beam', 'cataclysm_spellbooks:extended_death_laser_beam']

  ForgeModEvents.onEvent('net.minecraftforge.event.entity.EntityAttributeCreationEvent', event => {
    BEAMS.forEach(id => {
      let type = ForgeRegistries.ENTITY_TYPES.getValue(new ResourceLocation(id))
      if (type) event.put(type, LivingEntity.createLivingAttributes().build())
    })
  })
})()
