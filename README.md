<p align="center">
  <img src="config/fancymenu/assets/starcrumbs/logo.png" alt="Starcrumbs" width="560">
</p>

<p align="center">
  <b>A cozy co-op skyblock for Minecraft 1.20.1 (Forge)</b><br>
  Every friend gets a floating island. Forge your way up through six acts, with a little fallen star keeping you company.
</p>

<p align="center">
  <img src="docs/readme/sprites.png" alt="Fallen star, relics, a wild chart and Starlit Records" width="640">
</p>

## What's inside

- **Tinkers' Construct in every tier.** Every metal passes through the smeltery; your gear grows from flint to dragon-scaled legend.
- **Six acts:** Spark, Smeltery, Slime & Brass, Nether, Blaze and the End, each sealed by a gate your team opens together.
- **Littlestar,** the fallen star: she talks, gives gifts, keeps a sticker album of everything you do, and dances to the Magic Jukebox.
- **The Archipelago:** your own island, the Wilds past 1000 blocks with villages, ruins, lighthouses and wild roads, a richer Nether and End.
- **Seasons, moon nights and festivals** shown in a small HUD, plus dungeons, gateways and bosses with homes of their own.
- **Light by design:** about 135 mods, each tied into the rest instead of sitting on its own.

<p align="center">
  <img src="config/fancymenu/assets/starcrumbs/bg_night.png" alt="Littlestar asleep on the moon over the islands" width="720">
</p>

## Play

1. Install [Prism Launcher](https://prismlauncher.org/).
2. Download `Starcrumbs.zip` from the [latest release](../../releases/latest).
3. In Prism: **Add Instance → Import**, pick the zip, then **Launch**.

The instance updates itself from this repository every time it starts, so you always play the newest version. Give it 6 GB of RAM (already set); Prism finds or downloads Java 17 on its own. New worlds start as Skyblock.

**Playing with friends.** Everyone imports the same zip. The host opens a world, presses **Esc → Open to LAN → Start LAN World**, and sends the address that appears in chat (e4mc makes it reachable over the internet). Friends paste it in **Multiplayer → Direct Connection**. On the island, `/skyblock invite <name>` and `/skyblock accept` put everyone on one team with shared quests. For a server that stays online, see [tools/server](tools/server).

**Music (optional).** The Starlit Records ship without audio. If you have the `Starcrumbs Music.zip` resource pack, drop it into the instance's `resourcepacks` folder and turn it on.

## Under the hood

The pack is managed with [packwiz](https://packwiz.infra.link/): `pack.toml` and `mods/*.pw.toml` say what to download, and `config/`, `kubejs/` and `defaultconfigs/` hold our own work. Releases are tagged `v*`; changes are in [CHANGELOG.md](CHANGELOG.md), design and state in [docs/](docs/index.md).

Mods belong to their authors and are downloaded from Modrinth and CurseForge, never bundled here.
