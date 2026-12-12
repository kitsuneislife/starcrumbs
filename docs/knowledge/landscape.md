> **Summary.** Where modded Minecraft stands as of 2026-12-12 and what it means for our loader and version choice. Evidence and sources are in [research/notes/2026-12-12-loaders-versions.md](research/notes/2026-12-12-loaders-versions.md). The choice itself is recorded in [decisions.md](decisions.md).

# Modding landscape (2026-12)

## Facts that drive the choice
- Minecraft now uses year versions (26.1 … 26.4, latest 26.4 on 2026-12-08). 26.x needs Java 25 and ships unobfuscated, so pre-26 mod jars never load on it [measured].
- **1.21.1 NeoForge is still the biggest content hub**: about 23.4k NeoForge mods on Modrinth, 2.4× any later NeoForge version [measured].
- **26.1.2 is the first 26.x version with real traction** (about 9.5k NeoForge, 14.8k Fabric mods; ATM11 and FTB Evolution 2 target it). NeoForge 26.x started as beta and its stable status is unconfirmed [measured / unverified].
- **The big content mods are still 1.21.1-only**: Create (and its addons), Mekanism, Farmer's Delight, Iron's Spells, Ars Nouveau. AE2, Refined Storage, KubeJS, Supplementaries and most library and performance mods exist on 26.1.2 too [measured].
- **Pack tooling is weaker on 26.x**: EMI, ProbeJS, CraftTweaker and AlmostUnified are 1.21.1-only; KubeJS on 26.1.2 is beta [measured].
- Fabric has the most mods on every 26.x version and the best loader support, but no Create and no KubeJS on 26.x [measured].
- Avoid as a base: Sinytra Connector (beta), Quilt, 26.3/26.4 (thin mod pool).

## Candidate bases
| Base | Java | Best for | Cost |
|---|---|---|---|
| **NeoForge 1.21.1** | 21 | Content-heavy packs (Create, Mekanism, magic), full pack tooling (KubeJS stable, EMI, ProbeJS, AlmostUnified) | Version is two years old; new mods and Mojang features stop arriving during 2027 |
| NeoForge 26.1.2 | 25 | Packs that don't need Create/Mekanism and want newer vanilla content | Beta loader, KubeJS beta, smaller pool, no EMI/ProbeJS |
| Fabric 26.2+ | 25 | Vanilla-plus, exploration, performance packs | No Create, no KubeJS on 26.x |

General default without a specific vision: **NeoForge 1.21.1** [inferred from the facts above]. For this pack the Tinkers' Construct requirement points to Forge 1.20.1 instead; see D-001 in [decisions.md](decisions.md).
