> **Summary.** Raw research notes (2026-12-12) on Minecraft Java versions, mod loaders and where the mods are. Counts come from the Modrinth API on that date; CurseForge counts were not retrievable. Synthesis lives in [../../landscape.md](../../landscape.md).

# Loaders and versions (2026-12-12)

## Minecraft versioning
- Year-based scheme `<year>.<drop>` since 26.1 Snapshot 1 (2025-12-16) [S1].
- Releases: 26.1 (2026-03-24), 26.1.1, 26.1.2 (2026-04-09), 26.2 (2026-06-16), 26.3 (2026-09-15), 26.4 "Deep Freeze" (2026-12-08, Vulkan default renderer) [S3, S4]. 26.4.1 in RC.
- Java 25 required from 26.1 [S1, S5]; 26.2–26.4 not checked [unverified]. 1.21.x uses Java 21.
- Mojang ships unobfuscated jars from 26.1; old jars (≤1.21.11) do not load on 26.x [S1].

## Modrinth mod counts by version × loader [measured]
Mods list several loaders, so rows overlap.

| MC | NeoForge | Fabric | Forge | Quilt |
|---|---|---|---|---|
| 1.20.1 | 5,424 | 18,504 | 26,300 | 5,180 |
| 1.21.1 | 23,407 | 20,990 | 5,912 | 5,123 |
| 1.21.4 | 9,935 | 14,297 | 4,655 | 4,503 |
| 1.21.11 | 8,972 | 19,088 | 4,930 | 4,757 |
| 26.1.2 | 9,496 | 14,765 | 3,910 | 3,849 |
| 26.2 | 7,946 | 15,062 | 3,945 | 3,880 |
| 26.3 | 6,872 | 11,871 | 3,400 | 3,352 |
| 26.4 | 2,296 | 3,760 | 1,320 | 1,471 |

Modpack counts: 1.20.1 7,418; 1.21.1 5,380; 1.21.11 3,028; 26.1.2 1,431; 26.2 1,742; 26.3 1,179.

## Loaders
- NeoForge 26.1 launched as beta (2026-03-24); maintainer's guess that 26.1 replaces 1.21.1 is personal, not official [S5]. Maven: 21.1.268 (1.21.1), 26.1.2.130, 26.2.0.95, 26.3.0.119, 26.4.0.24-beta.
- Fabric API current through 26.4 [S7]; Fabric has the most mods on every 26.x.
- Quilt tracks Fabric counts (compat tag); no independent momentum. Legacy Forge 26.x support not checked.

## Cross-loader
- Sinytra Connector: beta only (3.0.0-beta.7 for 26.1.2, 3.1.0-beta.4 for 26.2, 2026-10-30); none for 26.3/26.4 [S8].
- Forgified Fabric API: 1.21.1 and 26.1–26.2 [S7].
- Many big mods are multiloader on 26.x (AE2, RS, Terralith, Tectonic, JEI, Jade, Curios, Sodium, DH, CC:Tweaked, Supplementaries).

## Pack momentum
- 1.21.1 NeoForge: ATM10, ATM10 To the Sky, Integrated Boogaloo, FTB Skies 2, Pixelmon pack [S10, S11].
- 26.1.2 NeoForge: ATM11 (early alpha/beta, 268 mods), FTB Evolution 2, FTB Unstable 6 [S10, S12].
- Fabric dominates Modrinth downloads (Fabulously Optimized, Cobblemon packs, vanilla-plus).

## Big content mods (Modrinth, newest build)
| Mod | Versions |
|---|---|
| Create 6.0.10 (2026-04-21), Create Aeronautics, Crafted Additions | 1.21.1 NeoForge only; no 26.x. Unofficial "Create Fly" Fabric port for 26.x is unstable [S13] |
| Mekanism, Farmer's Delight, Iron's Spells, Ars Nouveau | 1.21.1 NeoForge only |
| AE2 | 1.21.1, 26.1.2, 26.2, 26.3 |
| Refined Storage, KubeJS, Supplementaries | 1.21.1, 26.1.2 |
| Sophisticated Backpacks | 1.21.1 → 26.3 |
| Terralith, Tectonic, JEI, Jade, Curios, CC:Tweaked, BoP | through 26.x |
| Twilight Forest | not resolved [unverified] |

## Thin evidence
Wiki date table self-contradicts; Java for 26.2+ unchecked; NeoForge 26.x beta status unconfirmed; CurseForge-only releases unchecked.

## Sources
- [S1] https://www.minecraft.net/article/minecraft-26-1-snapshot-1
- [S3] https://minecraft.wiki/w/Java_Edition_version_history
- [S4] https://www.gamingonlinux.com/2026/12/minecraft-java-edition-26-4-deep-freeze-is-out-with-vulkan-as-the-default-lots-of-new-content/
- [S5] https://neoforged.net/news/26.1release/
- [S7] Modrinth API project pages (fabric-api, forgified-fabric-api, ae2, jei, …)
- [S8] https://modrinth.com/mod/connector/versions
- [S10] https://www.curseforge.com/minecraft/modpacks
- [S11] https://gdlauncher.com/blog/best-modpacks-2026
- [S12] https://www.omgserv.com/en/news/all_the_mods_11_the_next_generation_modpack_arrives_in_26_1_2-260/
- [S13] https://modrinth.com/mod/create-fly
- NeoForge Maven: https://maven.neoforged.net/api/maven/versions/releases/net/neoforged/neoforge
