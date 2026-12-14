// Gateways to Eternity events for the gate safety net (Q3, D-431 to D-433).
// The logic lives in kubejs/server_scripts/gates_resilience.js, which sets
// global.gatesResilience; these hooks only forward to it. Forge events can
// only be bound from startup scripts. A script error inside a Forge event
// crashes the server, hence the try/catch.
let GATES_GATEWAY_ENTITY = Java.loadClass('dev.shadowsoffire.gateways.entity.GatewayEntity')

function gatesForward(name, gate, extra) {
  try {
    let handler = global.gatesResilience
    if (handler != null && handler[name] != null) handler[name](gate, extra)
  } catch (err) {
    console.error(`gates_events: ${name} failed: ${err}`)
  }
}

// Fired after the gate is added and before Gateways shrinks the pearl, so the
// summoner still holds the pearl that opened it.
ForgeEvents.onEvent('dev.shadowsoffire.gateways.event.GateEvent$Opened', event => {
  let gate = event.getEntity()
  if (gate.level.isClientSide()) return
  gatesForward('onOpened', gate, null)
})

// Fired before the wave mobs and the gate are removed.
ForgeEvents.onEvent('dev.shadowsoffire.gateways.event.GateEvent$Failed', event => {
  let gate = event.getEntity()
  if (gate.level.isClientSide()) return
  gatesForward('onFailed', gate, null)
})

// A gate that leaves the world any other way (completed, or killed by a
// command) may leave wave mobs it no longer tracks.
ForgeEvents.onEvent('net.minecraftforge.event.entity.EntityLeaveLevelEvent', event => {
  let entity = event.getEntity()
  if (!(entity instanceof GATES_GATEWAY_ENTITY) || event.getLevel().isClientSide()) return
  gatesForward('onLeft', entity, entity.getRemovalReason())
})
