// Dev-only KubeJS script: tools/smoke-server.ps1 -Dump copies it into the test
// server as zz_audit_dump.js. It never ships in the pack (tools/ is ignored).
// Writes to kubejs/probe/:
//   recipes.json      every recipe as JSON, after our scripts ran
//   tags.json         every item tag a recipe uses, resolved to item ids
//   entity_tags.json  every entity tag a recipe uses, resolved to entity ids
//   items.json        every registered item: rarity, block, block entity, food,
//                     durability, stack size and its item tags (for
//                     tools/audit/tooltip_frames.ps1, D-421)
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
  // Walk recipe ids, not getRecipes(): with some mod sets Rhino resolves
  // getRecipes() to a collection of recipe types, and some recipe classes
  // hide getId (P9-L9).
  let manager = server.getRecipeManager()
  manager.getRecipeIds().forEach(rid => {
    let id = String(rid)
    let recipe = manager.byKey(rid).get()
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
  JsonIO.write('kubejs/probe/items.json', auditItems(server))
  let spawn = server.overworld().getSharedSpawnPos()
  console.info(`Audit world: spawn biome ${server.overworld().getBiome(spawn).unwrapKey().get().location()}`)
  console.info(`Audit dump:${Object.keys(out).length} recipes, ${Object.keys(items).length} item tags, ${Object.keys(entities).length} entity tags`)
})

// Every item with what tools/audit/tooltip_frames.ps1 needs to match Tooltip
// Overhaul selectors (items, tags, namespace, rarity) and to tell plain
// building blocks from items worth a frame. Only ItemStack and BlockState
// (vanilla classes) reach JavaScript: wrapping a mod's Item or Block makes
// Rhino reflect its methods, and some declare client-only types, which logs a
// RuntimeDistCleaner ERROR on a dedicated server.
function auditItems(server) {
  let items = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries').ITEM
  let blocks = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries').BLOCK
  let Parser = Java.loadClass('net.minecraft.commands.arguments.blocks.BlockStateParser')
  let lookup = blocks.asLookup()
  let out = {}
  items.keySet().forEach(rl => {
    let id = String(rl)
    let row = { t: [] }
    try {
      let stack = Item.of(id)
      row.r = String(stack.getRarity().name()).toLowerCase()
      row.f = !!stack.isEdible()
      row.d = Number(stack.getMaxDamage())
      row.s = Number(stack.getMaxStackSize())
      // An item that shares its id with a block is that block's item; that
      // misses only a few seed-like items, which are not plain blocks anyway.
      row.b = !!blocks.containsKey(rl)
      row.be = row.b && !!Parser.parseForBlock(lookup, id, false).blockState().hasBlockEntity()
    } catch (err) { row.err = String(err) }
    out[id] = row
  })
  // Item tags: ItemStack#getTags() and the registry's tag listings are
  // Streams, whose runtime class Rhino cannot call (module access), so the tag
  // names come from the loaded data packs and Ingredient resolves each one.
  // Rhino reads a property of a java.util.Map as a key lookup, which throws on
  // this TreeMap of ResourceLocation keys; a HashMap copy answers false and
  // falls back to the Java methods.
  let HashMap = Java.loadClass('java.util.HashMap')
  let files = new HashMap(server.getResourceManager().listResources('tags/items', path => String(path).endsWith('.json')))
  let tagNames = {}
  files.keySet().forEach(rl => {
    let path = String(rl.getPath())
    tagNames[`${rl.getNamespace()}:${path.substring('tags/items/'.length, path.length - '.json'.length)}`] = true
  })
  Object.keys(tagNames).forEach(t => {
    try {
      Ingredient.of('#' + t).getItemIds().forEach(i => { if (out[String(i)]) out[String(i)].t.push(t) })
    } catch (err) { console.warn(`audit dump: item tag ${t}: ${err}`) }
  })
  console.info(`Audit dump: ${Object.keys(out).length} items, ${Object.keys(tagNames).length} item tags in items.json`)
  return out
}
