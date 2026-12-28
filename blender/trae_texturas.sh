#!/bin/bash
# Baja a foto/ los mapas 2K que usan las escenas (Poly Haven, CC0, desde el espejo zuujis-cc0 en GitHub)
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p foto; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
trae() { local r=$1; shift; git clone -q --depth 1 --filter=blob:none --no-checkout "https://github.com/zuujis-cc0/polyhaven-textures-$r.git" "$T/$r"
  for n in "$@"; do for m in diff disp rough; do git -C "$T/$r" checkout -q HEAD -- "$n/2k/${n}_${m}_2k.jpg"; cp "$T/$r/$n/2k/${n}_${m}_2k.jpg" foto/; done; done; }
trae concrete-3 rough_plaster_brick_02 rough_plaster_broken
trae concrete clay_plaster clay_floor_001
trae concrete-2 embedded_rock_floor
trae stone cliff_side coast_land_rocks_01
trae stone-3 rock_08
trae stone-5 worn_rock_natural_01
trae wood-3 rough_wood
trae wood-4 wood_table_worn
trae wood-2 oak_veneer_01
