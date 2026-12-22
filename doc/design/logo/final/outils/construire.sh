#!/bin/sh
# Régénère tous les SVG puis les PNG et favicon.ico des icônes. Dépend de python3 + shapely et d'ImageMagick (magick, rsvg).
set -e
cd "$(dirname "$0")/../icones"
python3 ../outils/generer_icones.py .
px() { # source.svg taille sortie.png : rendu haute définition puis réduction (meilleur anticrénelage)
  magick -background none -density 192 "$1" -resize 1024x1024 png:- | magick png:- -filter Lanczos -resize "$2x$2" -depth 8 -strip "$3"
}
for v in a c d; do
  cd $v
  px icon.svg 512 icon-512.png;           px icon.svg 192 icon-192.png
  px icon-maskable.svg 512 icon-maskable-512.png; px icon-maskable.svg 192 icon-maskable-192.png
  px icon-apple.svg 180 apple-touch-icon.png
  px favicon.svg 32 favicon-32.png;       px favicon.svg 48 favicon-48.png
  px favicon-16.svg 16 favicon-16.png
  magick favicon-16.png favicon-32.png favicon-48.png -depth 8 favicon.ico
  cd ..
done
