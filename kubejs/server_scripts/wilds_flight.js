// Lote Q2 W2 (D-481, docs/knowledge/wilds-flight.md): flight for the Wilds in
// Act 3. The End elytra stays Act 6; Tinkers' slimelytra (slime wings) now
// also comes from a wing frame cast in liquid slime, so a team with a slime
// farm and brass can glide between wild islands. It is a chestplate with no
// defense and 222 base durability, so the Act 6 elytra (Wings on a real
// Tinkers chestplate, armor and flight together, the legend of D-037) still
// matters.
// /wildsflight selftest checks the recipes (tools/tests/q2-flight.txt).
ServerEvents.recipes(event => {
  // Create (brass sheet from the press) + Act 1 animals (feathers, leather).
  event.shaped('starcrumbs:wing_frame', ['FBF', 'L L', 'F F'], {
    F: 'minecraft:feather',
    B: 'create:brass_sheet',
    L: 'minecraft:leather'
  }).id('starcrumbs:wilds_flight/wing_frame')
  // Tinkers: the same basin tool casting as the elytra recipe
  // (tconstruct:tools/armor/slimelytra), with the frame as the consumed cast;
  // the slime poured in picks the material (earth slime in Act 3).
  event.custom({
    type: 'tconstruct:basin_tool_casting',
    cast: { item: 'starcrumbs:wing_frame' },
    cast_purpose: 'consumed',
    item_cost: 8,
    result: 'tconstruct:slime_wings'
  }).id('starcrumbs:wilds_flight/slimelytra_from_frame')
})

const WILDS_FLIGHT_RL = Java.loadClass('net.minecraft.resources.ResourceLocation')

ServerEvents.commandRegistry(event => {
  let C = event.commands
  event.register(C.literal('wildsflight').requires(s => s.hasPermission(2))
    .then(C.literal('selftest').executes(ctx => {
      let server = ctx.source.server
      let out = []
      let check = (what, ok) => out.push(`TEST ${ok ? 'PASS' : 'FAIL'} wildsflight: ${what}`)
      let recipes = server.getRecipeManager()
      let has = id => recipes.byKey(new WILDS_FLIGHT_RL(id)).isPresent()
      try {
        check('the wing frame has its recipe', has('starcrumbs:wilds_flight/wing_frame'))
        check('the frame casts into slime wings', has('starcrumbs:wilds_flight/slimelytra_from_frame'))
        check('the elytra still casts into slime wings', has('tconstruct:tools/armor/slimelytra'))
        check('the Wings modifier still needs an elytra', has('tconstruct:tools/modifiers/ability/wings'))
      } catch (err) { out.push(`TEST FAIL wildsflight selftest threw ${err}`) }
      out.forEach(line => server.runCommandSilent(`say ${line}`))
      return 1
    })))
})
