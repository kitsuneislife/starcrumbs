// Slime is the Act 3 resource (docs/knowledge/act3-slime-brass.md). The
// wandering trader sells slime balls for emeralds, and witch emeralds arrive
// in Act 2, so its slime offer is removed. Every other offer stays.
const A3_RandomSource = Java.loadClass('net.minecraft.util.RandomSource')
const A3_ForgeRegistries = Java.loadClass('net.minecraftforge.registries.ForgeRegistries')
const A3_BLOCKED_TRADES = ['minecraft:slime_ball']

ForgeEvents.onEvent('net.minecraftforge.event.village.WandererTradesEvent', event => {
  const random = A3_RandomSource.create()
  const sellsBlocked = listing => {
    try {
      // The vanilla wandering listings ignore the trader entity.
      let offer = listing.getOffer(null, random)
      if (offer == null) return false
      let id = String(A3_ForgeRegistries.ITEMS.getKey(offer.getResult().getItem()))
      return A3_BLOCKED_TRADES.indexOf(id) >= 0
    } catch (err) {
      return false
    }
  }
  let removed = 0
  for (let list of [event.getGenericTrades(), event.getRareTrades()]) {
    let keep = []
    list.forEach(listing => {
      if (sellsBlocked(listing)) removed++
      else keep.push(listing)
    })
    list.clear()
    keep.forEach(listing => list.add(listing))
  }
  console.info(`act3_trades: removed ${removed} wandering trader offer(s)`)
})
