// Dev-only KubeJS script: tools/smoke-server.ps1 -Dump copies it into the test
// server as zz_audit_dump.js. It never ships in the pack (tools/ is ignored).
// Writes to kubejs/probe/:
//   recipes.json      every recipe as JSON, after our scripts ran
//   tags.json         every item tag a recipe uses, resolved to item ids
//   entity_tags.json  every entity tag a recipe uses, resolved to entity ids
let auditRecipes = {}

ServerEvents.recipes(event => {
  event.forEachRecipe({}, r => {
    auditRecipes[String(r.getOrCreateId())] = r.json
  })
  // Recipes our scripts add are not in forEachRecipe; without their JSON the
  // audit would lose fluid results, temperatures and heat requirements.
  event.addedRecipes.forEach(r => {
    try {
      r.serialize()
      auditRecipes[String(r.getOrCreateId())] = r.json
    } catch (err) {
      console.warn(`audit dump: no JSON for an added recipe: ${err}`)
    }
  })
})

ServerEvents.loaded(event => {
  let server = event.server
  let out = {}
  let itemTags = {}
  let entityTags = {}
  let collect = (node, inEntity) => {
    if (node === null || typeof node !== 'object') return
    if (node.isJsonObject && node.isJsonObject()) {
      if (node.has('tag') && node.get('tag').isJsonPrimitive()) {
        (inEntity ? entityTags : itemTags)[String(node.get('tag').getAsString())] = true
      }
      node.entrySet().forEach(e => collect(e.getValue(), inEntity || String(e.getKey()) == 'entity'))
    } else if (node.isJsonArray && node.isJsonArray()) {
      node.forEach(e => collect(e, inEntity))
    }
  }
  // Keep only recipes that exist after every script ran.
  server.getRecipeManager().getRecipes().forEach(recipe => {
    // Some recipe classes hide getId from Rhino (Create: Dragons Plus fan
    // recipes, P9-L9); the field-style getter still works.
    let id = null
    try { id = String(recipe.getId()) } catch (err) { id = recipe.id ? String(recipe.id) : null }
    if (!id) { console.warn(`audit dump: recipe without id: ${recipe.getClass().getName()}`); return }
    let json = auditRecipes[id]
    if (json) { collect(json, false); out[id] = JSON.parse(String(json.toString())) }
    else {
      // Recipes built in code (KubeJS shortcuts, some mods) have no JSON here:
      // keep their ingredients, one list of alternatives per slot, so the
      // audit does not read them as free.
      let ingredients = []
      recipe.getIngredients().forEach(ing => {
        let alts = ing.getItemIds().toArray().map(i => ({ item: String(i) }))
        if (alts.length) ingredients.push(alts)
      })
      out[id] = { type: String(recipe.getType()), missing_json: true, ingredients: ingredients, result: String(recipe.getResultItem(server.registryAccess()).id) }
    }
  })
  let items = {}
  Object.keys(itemTags).forEach(t => {
    try { items[t] = Ingredient.of('#' + t).getItemIds().toArray().map(String) } catch (err) { items[t] = [] }
  })
  let TagKey = Java.loadClass('net.minecraft.tags.TagKey')
  let Registries = Java.loadClass('net.minecraft.core.registries.Registries')
  let registry = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries').ENTITY_TYPE
  let entities = {}
  Object.keys(entityTags).forEach(t => {
    let key = TagKey.create(Registries.ENTITY_TYPE, new ResourceLocation(t))
    entities[t] = []
    registry.keySet().forEach(id => { if (registry.get(id).is(key)) entities[t].push(String(id)) })
  })
  JsonIO.write('kubejs/probe/recipes.json', out)
  JsonIO.write('kubejs/probe/tags.json', items)
  JsonIO.write('kubejs/probe/entity_tags.json', entities)
  let spawn = server.overworld().getSharedSpawnPos()
  console.info(`Audit world: spawn biome ${server.overworld().getBiome(spawn).unwrapKey().get().location()}`)
  console.info(`Audit dump:${Object.keys(out).length} recipes, ${Object.keys(items).length} item tags, ${Object.keys(entities).length} entity tags`)
})
