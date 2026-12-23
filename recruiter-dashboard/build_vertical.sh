#!/bin/bash
# 9:16 clips for Reels/TikTok, one per section -> ../output/reels/. Usage: ./build_vertical.sh [section ids]
cd "$(dirname "$0")"; mkdir -p build/v ../output/reels
ALL=(dashboard offres candidatures filtre publier abonnement profil repertoire base oral quiz preselection parametres)
one(){ set -e; id=$2; VERT=$id node render.mjs cues; OPENBLAS_NUM_THREADS=1 python3 audio.py $id >/dev/null
 F=$(node -p "Math.round(JSON.parse(require('fs').readFileSync('build/v/$id.json')).total*30)")
 VERT=$id node render.mjs seg build/v/$id.mp4 0 $F
 ffmpeg -v error -y -threads 2 -i build/v/$id.mp4 -i build/v/$id.wav -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart ../output/reels/$1-$id.mp4; echo "$1-$id ok"; }
export -f one
for i in "${!ALL[@]}"; do [[ $# == 0 || " $* " == *" ${ALL[$i]} "* ]] && printf '%02d %s\n' $((i+1)) ${ALL[$i]}; done | xargs -P4 -L1 bash -c 'one $0 $1 || echo "$1 FAILED"'
