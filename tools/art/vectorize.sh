#!/usr/bin/env bash
# Turn a flat, outlined raster drawing into a layered SVG in the Starcrumbs palette.
# Each pixel snaps to the nearest palette colour (no dither), every colour is traced
# with potrace, and the layers stack back to front with the plum ink line on top;
# fills grow by a pixel so no seams show between them.
# Needs ImageMagick 7 and potrace, e.g. on rotom:
#   nix shell nixpkgs#imagemagick nixpkgs#potrace -c tools/art/vectorize.sh in.png out.svg
# Optional third argument: alpha threshold in percent (default 50).
# Optional fourth argument N: for scenes with soft sky bands, trace with the brand
# colours plus N of the image's own,
# stacked light to dark, with a median filter against noisy band edges
# (size from MEDIAN, default 5).
set -euo pipefail

in=$1
out=$2
athr=${3:-50}
ncolors=${4:-}

# Back-to-front order; ink last. Names and hex match docs/knowledge/identity.md.
PALETTE=(
  "8FD3F4"  # Day Sky
  "B8A1E3"  # Dusk Lilac
  "2B2F5E"  # Night Navy
  "FFF6E0"  # Paper Cream
  "8BC867"  # Leaf Green
  "A9714F"  # Soil
  "E9A23B"  # Honey
  "FFD966"  # Star Gold
  "FFB3C1"  # Blush Pink
  "3B2A4A"  # Plum Ink
)

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

if [ -n "$ncolors" ]; then
  mapfile -t PALETTE < <( { printf "%s\n" "${PALETTE[@]}"; magick "$in" -background white -alpha remove -alpha off +dither -colors "$ncolors" -unique-colors txt:- \
    | sed -n "s/.*#\([0-9A-F]\{6\}\).*/\1/p"; } | grep -v "^3B2A4A$" \
    | while read -r c; do printf "%d %s\n" $(( 0x${c:0:2}*3 + 0x${c:2:2}*6 + 0x${c:4:2} )) "$c"; done \
    | sort -rn | cut -d" " -f2)
  PALETTE+=("3B2A4A")
  smooth="-statistic median ${MEDIAN:-5}"
else
  smooth=""
fi
ink=3B2A4A

swatches=()
for c in "${PALETTE[@]}"; do swatches+=("xc:#$c"); done
magick -size 1x1 "${swatches[@]}" +append "$tmp/pal.png"

magick "$in" -alpha extract -threshold "${athr}%" "$tmp/alpha.png"
magick "$in" -background white -alpha remove -alpha off $smooth +dither -remap "$tmp/pal.png" "$tmp/q.png"
w=$(magick identify -format '%w' "$in")
h=$(magick identify -format '%h' "$in")

{
  echo "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 $w $h\" width=\"$w\" height=\"$h\">"
  for c in "${PALETTE[@]}"; do
    grow="-morphology Dilate Disk:1.5"
    [ "$c" = "$ink" ] && grow=""
    # shellcheck disable=SC2086
    magick "$tmp/q.png" -fill black +opaque "#$c" -fill white -opaque "#$c" \
      "$tmp/alpha.png" -compose multiply -composite $grow -negate "$tmp/m.pbm"
    # Skip colours that are absent (an all-white mask).
    if [ "$(magick "$tmp/m.pbm" -format '%[fx:minima]' info:)" = "1" ]; then continue; fi
    potrace "$tmp/m.pbm" -b svg -t 6 -a 1.1 -O 0.3 --flat -C "#$c" -o "$tmp/l.svg"
    sed -n '/<g /,/<\/g>/p' "$tmp/l.svg"
  done
  echo "</svg>"
} > "$out"
echo "wrote $out (${w}x${h})"
