// The Wilds lighthouses (D-390, docs/knowledge/hub-wilds.md "Lighthouses").
// The one home of the four sites: kubejs/server_scripts/lighthouses.js places,
// lights and runs them, and reads global.lighthouseSites from here.
//
// Sites: each sits where four island cells of the Commons grid meet, nudged
// 48 blocks toward the hub, so it is 151 blocks from the two ring-1 islands
// beside it (inside a server view distance of 10 chunks, so they see its lamp
// at night) and 218 from the ring-2 islands behind it; the home radius is 128
// and the plains square 48, so it never touches a neighbour's island whatever
// the team count (world-commons.md, D-253, D-256). 360 blocks from 0,0.
// rot turns the template clockwise in quarter turns so the dock points at the
// hub; colour replaces the red stripes; name is the waystone's name.
//
// Guard: an explosion breaks no block inside a lighthouse box (the server
// script cancels player breaking and placing, puts out fire and repairs
// anything missing). A script error inside a Forge event crashes the server,
// hence the try/catch.
global.lighthouseSites = [
  { key: 'north', name: 'North Light', colour: 'red', x: 128, z: -336, rot: 0 },
  { key: 'east', name: 'East Light', colour: 'blue', x: 336, z: 128, rot: 1 },
  { key: 'south', name: 'South Light', colour: 'green', x: -128, z: 336, rot: 2 },
  { key: 'west', name: 'West Light', colour: 'orange', x: -336, z: -128, rot: 3 }
]
global.lighthouseBox = { half: 8, y0: 60, y1: 84 }   // 17 x 25 x 17 around each site

// The site whose box (grown by margin blocks on every side) holds x, y, z, or null.
global.lighthouseAt = (x, y, z, margin) => {
  let m = margin || 0
  let box = global.lighthouseBox
  if (y < box.y0 - m || y > box.y1 + m) return null
  for (let i = 0; i < global.lighthouseSites.length; i++) {
    let site = global.lighthouseSites[i]
    if (Math.abs(x - site.x) <= box.half + m && Math.abs(z - site.z) <= box.half + m) return site
  }
  return null
}

ForgeEvents.onEvent('net.minecraftforge.event.level.ExplosionEvent$Detonate', event => {
  try {
    if (String(event.getLevel().dimension) != 'minecraft:overworld') return
    let it = event.getAffectedBlocks().iterator()
    while (it.hasNext()) {
      let pos = it.next()
      if (global.lighthouseAt(pos.getX(), pos.getY(), pos.getZ(), 0) != null) it.remove()
    }
  } catch (err) {
    console.error(`lighthouse_guard: explosion check failed: ${err}`)
  }
})
