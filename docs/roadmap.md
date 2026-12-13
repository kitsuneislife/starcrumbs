> **Summary.** Phase plan for building the pack act by act, from [knowledge/progression.md](knowledge/progression.md). Each phase has task IDs and a gate; a phase is done when its gate passes. Tasks land as one commit each.

# Roadmap

Principles for every phase: gate with recipes and config before adding a staging mod; no grind (automate what was done by hand in the act before); QoL from the start; quests teach every new mechanic and reward with things that save time, never with raw power.

## P2 Foundation + Act 1 "Spark" (in progress)
- P2-T1 QoL baseline: Mouse Tweaks, AppleSkin, Controlling, Clumps, Polymorph, TrashSlot, Corpse, Crash Assistant, Default Options, Configured, Catalogue.
- P2-T2 Scripting and quests stack: KubeJS (+ Rhino, Architectury), FTB Quests, FTB Teams, FTB Library, FTB XMod Compat.
- P2-T3 Team bridge: Skyblock Builder island teams mirrored into FTB Teams parties so island-mates share quest progress.
- P2-T4 Seasons HUD (Stardew HUD) configured.
- P2-T5 Start island template and starter kit; no vanilla-skyblock chest.
- P2-T6 Act 1 resource loop without sieves or grind: cobble generator, gravel and sand, renewable lava, clay, dirt.
- P2-T7 Act 1 quest chapter plus the quest book's welcome and hub layout.
- Gate: server smoke test passes; the progression audit shows no skips up to act 1; a fresh world goes from spawn to a working smeltery using only quest guidance; two players on one island share quest progress.

## P3 Act 2 "Smeltery" (in progress)
- P3-T1 Create 6.0.8 added; Create recipe types mapped in the progression audit. Done.
- P3-T2 Metal from monsters: drowned copper, storm gold (summer storms), witch emerald; Create gaps for a plains island (andesite, belts, washing, grout); gravel washing without iron; no early slime. Done (D-008, D-009).
- P3-T3 Nether sealed until Act III by the `nether` stage (D-010). Done.
- P3-T4 Act II quest chapter and the Bestiary hub. Done.
- P3-T5 Console regression tests in the smoke test (`-Tests`). Done.
- P3-T6 Market and coins: built in P6 as the emerald Market chapter, no coin mod ([act5-blaze.md](knowledge/act5-blaze.md)). Done.
- Gate: a first Create machine feeds the smeltery; the audit shows no skips up to act 2 (passes [measured]); kitsuneislife plays act 2 in game.

## P4 Act 3 "Slime & Brass" (built, not playtested)
As built: [knowledge/act3-slime-brass.md](knowledge/act3-slime-brass.md) (D-012…D-019). Plan was:
Slime islands (spread template), zinc source, Travelers' gear and Slimesuit, Botania basics, Dimensional Dungeons key 1, Lootr. Gate: Nether portal opened by the team (the Act 3 gate quest grants the `nether` stage, D-010).

## P5 Act 4 "Nether" (built, not playtested)
As built: [knowledge/act4-nether.md](knowledge/act4-nether.md) (D-020…D-027, D-044). Plan was:
Nether content, Iron's Spells + Construct's Casting, Apotheosis + Tinkers compat, Mystical Agriculture (short list), dungeon key 2, Seasons & Kitchen hub complete. Gate: blazing blood fuel.

## P6 Act 5 "Blaze" (built, not playtested)
As built: [knowledge/act5-blaze.md](knowledge/act5-blaze.md) (D-028…D-033). Plan was:
T4 alloys, Gateways to Eternity, Botania Terra tier, higher dungeon keys and bosses. Gate: End reached.

## P7 Act 6 "End" and finale (built, not playtested)
As built: [knowledge/act6-end.md](knowledge/act6-end.md) (D-036…D-043). Plan was:
End content, AE2, legendary sets, final boss chapter, credits. Gate: full playthrough by a test team.

## P9 Expansion (built, not playtested)
Six parallel lotes (L5–L10), one per act, each owning a theme and a hub: [knowledge/expansion-p9.md](knowledge/expansion-p9.md). Gate: every lote merged, 0 skips in the audit, all console tests pass, quests in EN and PT for every new mechanic.

## P10 Depth (built, not playtested)
Six parallel lotes (L11–L16), one per act: cross-mod progression chains, automation pull, one event per act, purpose tooltips, and Draconic Evolution as the act 5–6 power tier. Charter in [knowledge/expansion-p10.md](knowledge/expansion-p10.md), chains in [knowledge/progression-chains.md](knowledge/progression-chains.md). Gate met on 2026-12-13: every lote merged, audit 0/0/0, 204 of 204 console tests pass.

## P11 Review (built, not playtested)
Six parallel lotes (L17–L22) review and polish one act each, then L23 reviews the vertical integration after the merge. Charter in [knowledge/expansion-p11.md](knowledge/expansion-p11.md). Gate: every lote merged, audit 0/0/0, all console tests pass.

## P13 The Archipelago (built, not playtested)
Five parallel lotes (L24–L28): terrain and water, the Commons, wild structures, the meaning of the Wilds, ambience; then L29 integration. Charter in [knowledge/expansion-p13.md](knowledge/expansion-p13.md). Gate: every lote merged, audit 0 skips, all console tests pass, map preview and screenshots of the Commons and the Wilds.

## P8 Polish
Main menu and loading branding, performance pass with spark, balance pass from playtests, first release.
