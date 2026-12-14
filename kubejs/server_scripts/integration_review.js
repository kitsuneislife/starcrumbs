// P11-L23 integration review: self-tests for the cross-act fixes, one
// sub-command per act (`/act3 integration_selftest` and so on), run from
// tools/tests/act<N>.txt. Design: docs/knowledge/integration-review.md.
// Each sub-command carries its own operator check, never the shared root
// (pitfalls.md, D-231).
ServerEvents.commandRegistry(event => {
  let Commands = event.commands
  let admin = source => source.hasPermission(2)

  // Runs the checks of one act and says one TEST line per check.
  let run = (server, act, checks) => {
    let recipes = server.getRecipeManager()
    let ctx = {
      byId: id => recipes.byKey(new ResourceLocation(id)),
      has: id => recipes.byKey(new ResourceLocation(id)).isPresent(),
      // Walk recipe ids and read the stack id (pitfalls.md: getRecipes() and
      // getItem() are unreliable from Rhino).
      outputs: () => {
        let out = []
        recipes.getRecipeIds().forEach(rid => {
          try { out.push(String(recipes.byKey(rid).get().getResultItem(server.registryAccess()).getId())) } catch (err) { /* special recipes */ }
        })
        return out
      },
      holds: (id, item) => {
        let found = false
        recipes.byKey(new ResourceLocation(id)).get().getIngredients().forEach(ing => { if (ing.test(Item.of(item))) found = true })
        return found
      }
    }
    checks(ctx).forEach(c => {
      let ok = false
      let name = c[0]
      try { ok = c[1]() } catch (err) { name = `${name} (threw ${err})` }
      server.runCommandSilent(`say TEST ${ok ? 'PASS' : 'FAIL'} ${act} ${name}`)
    })
    return 1
  }

  // Act 3 (D-225): Botania's manasteel gear and bows have no recipe left.
  event.register(Commands.literal('act3')
    .then(Commands.literal('integration_selftest').requires(admin).executes(c => run(c.source.getServer(), 'act3', ctx => {
      let gear = String(global.act3BotaniaGearRemoved || '').split('\n').filter(s => s.length)
        .map(s => s.startsWith('^') ? new RegExp(s) : s)
      let outputs = ctx.outputs()
      return [
        [`no recipe makes botania manasteel gear or bows (${outputs.length} outputs)`, () => gear.length == 4 && outputs.length > 1000 &&
          outputs.every(out => !gear.some(p => typeof p == 'string' ? out == p : p.test(out)))],
        ['manaweave robes and the glass pickaxe stay', () => ctx.has('botania:manaweave_helmet') && ctx.has('botania:glass_pickaxe')]
      ]
    }))))

  // Act 4 (D-226): the salvaging table is built from Tinkers heads.
  event.register(Commands.literal('act4')
    .then(Commands.literal('integration_selftest').requires(admin).executes(c => run(c.source.getServer(), 'act4', ctx => [
      ['the salvaging table takes a tinkers pick head and small axe head', () =>
        ctx.holds('starcrumbs:gates/apotheosis/salvaging_table', 'tconstruct:pick_head') &&
        ctx.holds('starcrumbs:gates/apotheosis/salvaging_table', 'tconstruct:small_axe_head') &&
        !ctx.holds('starcrumbs:gates/apotheosis/salvaging_table', 'minecraft:iron_pickaxe')]
    ]))))

  // Act 5 (D-228): ichor steeps earth slime into bloodshroom, and blazewood
  // still casts from its planks.
  event.register(Commands.literal('act5')
    .then(Commands.literal('integration_selftest').requires(admin).executes(c => run(c.source.getServer(), 'act5', ctx => [
      ['ichor fills earth slime seeds and saplings into their blood kind', () =>
        ctx.has('starcrumbs:act5/blood_seeds_from_ichor') && ctx.has('starcrumbs:act5/bloodshroom_from_ichor')],
      ['blazewood casts from bloodshroom planks', () => ctx.has('tconstruct:smeltery/casting/blazewood')]
    ]))))
})
