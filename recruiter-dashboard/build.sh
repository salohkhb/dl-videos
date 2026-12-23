#!/bin/bash
# Full render: frames in 4 parallel parts, then audio mix and mux. Vertical clips: ./build_vertical.sh
set -e; cd "$(dirname "$0")"; mkdir -p build; node render.mjs cues; python3 audio.py
F=$(node -p "Math.round(JSON.parse(require('fs').readFileSync('cues.json')).total*30)")
P=(); for i in 0 1 2 3; do node render.mjs seg build/p$i.mp4 $((F*i/4)) $((F*(i+1)/4)) & P+=($!); done
for p in "${P[@]}"; do wait $p; done
printf "file 'p0.mp4'\nfile 'p1.mp4'\nfile 'p2.mp4'\nfile 'p3.mp4'\n" > build/l.txt
ffmpeg -v error -y -f concat -safe 0 -i build/l.txt -i build/mix.wav -c:v libx264 -preset medium -crf 23 -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -movflags +faststart ../output/recruiter-dashboard-long.mp4
