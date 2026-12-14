#!/usr/bin/env sh
# Starcrumbs dedicated server (docs/knowledge/performance.md, "Server profile").
# Run from the server folder, where the Forge 1.20.1-47.4.29 server is installed,
# packwiz-installer-bootstrap.jar sits and user_jvm_args.txt is the pack's copy.
# Syncs the server-side mods and configs from main, then starts Forge.
set -e
cd "$(dirname "$0")"
PACK_URL="${PACK_URL:-https://raw.githubusercontent.com/kitsuneislife/starcrumbs/main/pack.toml}"
java -jar packwiz-installer-bootstrap.jar -g -s server "$PACK_URL"
exec java @user_jvm_args.txt @libraries/net/minecraftforge/forge/1.20.1-47.4.29/unix_args.txt nogui "$@"
