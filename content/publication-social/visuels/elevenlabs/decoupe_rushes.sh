#!/bin/zsh
# Découpe la vidéo ElevenLabs unique (Kling 3 Pro, 15 s, 1080x1920, 5 plans) en 5 rushes, 3 formats chacun.
# Usage : zsh decoupe_rushes.sh <rush.mp4> <dossier videos>
# Coupes mesurées (détection de scène) : 2,958 / 6,125 / 9,167 / 12,583 s. 0,08 s retiré de chaque côté d'une coupe.
# Plan 2 inversé (l'aiguille descend sous zéro). Plan 4 : feuille de facture floutée (pseudo-texte du modèle), le téléphone reste net.
set -e
SRC="$1"; OUT="$2"
typeset -A DEB FIN DATE JOUR FILTRE
DEB=(1 0.00   2 3.04  3 6.21  4 9.25  5 12.66)
FIN=(1 2.88   2 6.04  3 9.08  4 12.50 5 15.00)
DATE=(1 2026-12-02 2 2026-12-09 3 2026-12-16 4 2026-12-23 5 2026-12-30)
JOUR=(1 j49 2 j56 3 j63 4 j70 5 j77)
FLOU="split[a][b];[b]crop=960:920:60:540,boxblur=16:2[h];[a][h]overlay=60:540"
for i in 1 2 3 4 5; do
  base="${FILTRE[$i]:-null}"
  [[ $i == 2 ]] && base="reverse"
  [[ $i == 4 ]] && base="$FLOU"
  mkdir -p "$OUT/${DATE[$i]}"
  for f in 9x16 4x5 1x1; do
    case $f in
      9x16) crop="scale=1080:1920";;
      4x5)  crop="crop=1080:1350:0:285";;
      1x1)  crop="crop=1080:1080:0:420";;
    esac
    ffmpeg -y -loglevel error -ss ${DEB[$i]} -t $(( ${FIN[$i]} - ${DEB[$i]} )) -i "$SRC" -an \
      -vf "$base,$crop,setsar=1,format=yuv420p" -c:v libx264 -preset slow -crf 19 -r 24 -movflags +faststart \
      "$OUT/${DATE[$i]}/${JOUR[$i]}_ig_clip_el_${f}.mp4"
    echo "$OUT/${DATE[$i]}/${JOUR[$i]}_ig_clip_el_${f}.mp4"
  done
done
