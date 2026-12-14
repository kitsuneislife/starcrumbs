#!/usr/bin/env bash
# Renders Littlestar's voice (tools/sound/star_voice.py) and converts it to the
# mono Ogg Vorbis files Minecraft plays. Run from the repo root on a machine
# with Python 3 and sox, e.g. on rotom:
#   nix shell nixpkgs#python3 nixpkgs#sox -c bash tools/sound/build.sh
set -euo pipefail
root="${1:-.}"
python3 "$root/tools/sound/star_voice.py" "$root"
for wav in "$root"/kubejs/assets/starcrumbs/sounds/star/*.wav; do
  sox "$wav" -C 5 "${wav%.wav}.ogg"
  rm "$wav"
done
ls -l "$root"/kubejs/assets/starcrumbs/sounds/star/
