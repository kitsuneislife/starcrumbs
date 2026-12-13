> **Summary.** What the pack is: a co-op skyblock with one island per player or team, no sieves, Tinkers' Construct at the center of every tier, seasons and weather with a clean HUD, dungeons and new mobs for exploration, and a classic magic + tech progression, kept light. Every mod and custom feature is checked against the pillars below. Draft from kitsuneislife's brief of 2026-12-12; open points are listed at the end.

# Vision

## Pitch
Each friend starts on their own floating island. You grow it by forging: every metal passes through the smeltery, every tool and armor piece is Tinkers, and the gear you build takes you through portals into dungeons full of new mobs and bosses. Seasons change what your island can grow, and magic and tech come in as you progress, always feeding back into better Tinkers gear.

## kitsuneislife's brief (2026-12-12)
- Skyblock, but unconventional: **no sieving, no SkyFactory-style trees**.
- Fun, and fun with friends: **each player gets their own island**.
- **Day, time, weather and seasons** with a nice UI, like Simply Seasons' HUD (his fork `kitsuneislife/Simply-Seasons` is buggy).
- **Coins**, if it turns out to be a good idea; otherwise dropped.
- **Tinkers' Construct as the star**, visible and constant through the whole pack, with armor (like Construct's Armory) and integrated with Apotheosis.
- **Exploration through dungeons and cool, different mobs**, not open worlds.
  - Amended 2026-12-13 (D-242): the overworld becomes an archipelago; the Wilds are optional exploration with loot that never skips an act.
- **Classic magic/tech progression** as in technical packs.
- **Base always clean and light, maximum optimization.**

## Pillars
1. **Tinkers in every tier.** Each new mod tier unlocks Tinkers materials, modifiers or upgrades; no other tool or armor line replaces it.
2. **Resources come from play, not from waiting.** Smeltery, fights, dungeon loot, farming and machines; no sieves, no resource trees.
3. **Co-op without stepping on each other.** Own island per player or team, easy visits, shared goals.
4. **Every mod earns its place.** If it doesn't serve a pillar or costs too much performance, it stays out.
5. **Readable systems.** Seasons, time and progress are always visible in a clean HUD; quests explain the path.
6. **Depth before breadth.** Use what the pack already has before adding a mod. A new mod enters only when no existing mod can deliver the experience; it is then configured to its full potential and tied to at least two existing systems, and every item it adds has a visible purpose (kitsuneislife, 2026-12-12, P10).

## Concept draft (to validate)
How the brief maps onto mods, based on the research notes from 2026-12-12 [inferred]:

| Brief item | Proposal | Evidence |
|---|---|---|
| Islands per player | Skyblock Builder (teams, invites, visits, templates); dungeons in separate dimensions because it voids overworld structures | [skyblock-exploration](knowledge/research/notes/2026-12-12-skyblock-exploration.md) |
| No sieves | Tinkers smeltery as the ore processor; ores and metals from mob drops, dungeon loot, Mystical Agriculture crops and Create machines; recipes reworked in KubeJS | same, plus [seasons-economy-progression](knowledge/research/notes/2026-12-12-seasons-economy-progression.md) |
| Tinkers + armor + Apotheosis | Official Tinkers' Construct 3 (plate, travelers and slime armor built in) + addons (Levelling, Things, Integrations and Tweaks); Apotheosis affixes and gems on Tinkers gear via a compat mod/datapack | [tinkers-apotheosis](knowledge/research/notes/2026-12-12-tinkers-apotheosis.md) |
| Seasons, time, weather + HUD | Serene Seasons for mechanics; our own corner HUD (KubeJS Painter, D-238) for the clock, day, season, weather, money and moon events, after Stardew HUD fell short. Simply Seasons is a dead end | seasons-economy-progression |
| Coins | Optional, decided later: Lightman's Currency, coins earned only from quests and dungeons, spent on rare items and dungeon keys; no sell-everything shop | seasons-economy-progression |
| Dungeons and mobs | Dimensional Dungeons (dungeon dimension, Lootr), Gateways to Eternity (wave fights), boss and mob mods such as Cataclysm, Mowzie's, Born in Chaos | skyblock-exploration |
| Magic + tech | Light core: Create, Mystical Agriculture, one magic mod (Ars Nouveau or Occultism), AE2 or Refined Storage late; skip Mekanism and Thermal for weight | seasons-economy-progression |
| Light and optimized | Performance baseline per version in the notes; budget about 150–200 mods | customization.md |

## Open points
- **Version** (D-001): every study points to **Forge 1.20.1**, the only version with official Tinkers' Construct and its addons.
- Island mod: Skyblock Builder (Modrinth, flexible) or FTB Team Bases (CurseForge, private dimensions).
- Coins: in or out, after the first playable loop.
- Which magic mod. Create is the tech spine (D-008).
- Shaders and the overall visual style.
