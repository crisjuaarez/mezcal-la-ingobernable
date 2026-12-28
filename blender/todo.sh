#!/bin/bash
# Vuelve a hacer todas las imágenes del sitio. Reanuda donde se quedó; en 2 núcleos sin GPU tarda varias horas.
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p out; touch out/hecho.txt
while read -r linea; do
  grep -qxF -- "$linea" out/hecho.txt && continue
  entorno=""; orden="$linea"
  [[ "$linea" == *=*" "* && "${linea%% *}" == *=* ]] && { entorno="${linea%% *}"; orden="${linea#* }"; }
  echo ">> $linea"; env $entorno python3 $orden < /dev/null; echo "$linea" >> out/hecho.txt
done < renders.txt
python3 s3via.py
python3 cuadros.py jima; python3 cuadros.py fer
for o in v h; do python3 giro.py $o; python3 cuadros.py llena $o; done
python3 empaca.py; python3 empaca2.py
