// Seasons & Kitchen (P9-L5): hide in JEI the items whose recipes
// kubejs/server_scripts/seasons_kitchen.js removes, so nobody hunts for a
// metal knife or neptunium gear that cannot be made (D-046, D-048).
JEIEvents.hideItems(event => {
  event.hide([
    'farmersdelight:flint_knife', 'farmersdelight:iron_knife', 'farmersdelight:golden_knife',
    'farmersdelight:diamond_knife', 'farmersdelight:netherite_knife',
    'aquaculture:iron_fillet_knife', 'aquaculture:gold_fillet_knife', 'aquaculture:diamond_fillet_knife',
    'aquaculture:neptunes_bounty', /^aquaculture:neptunium_/,
    // P10-L11 (D-108): the tin can and the goldfish only ever made metal
    // nuggets, so they no longer come up on the line.
    'aquaculture:tin_can', 'aquaculture:goldfish'
  ])
})
