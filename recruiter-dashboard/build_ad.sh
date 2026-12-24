#!/bin/bash
# Fast 3D advertising cut -> ../output/recruiter-dashboard.mp4 (about two hours on 4 cores; finished frames are reused).
# BPY = a Python with Blender: uv venv -p 3.13 v && uv pip install -p v/bin/python bpy==5.3.1
set -e; cd "$(dirname "$0")"; BPY=${BPY:-python3}; D=build/ad; mkdir -p $D
[ -f $D/logo.json ] || python3 blender/prep.py
R="1600 900" # 3D render size, enlarged to 1080p at the end
for t in navy light orange violet; do [ -d $D/silk/${t}30 ] || { $BPY blender/silk.py $t 720 405 12 1:240:4; ./blender/silk_loop.sh $t; }; done
$BPY blender/opening.py hook $R 8 1:262:1; $BPY blender/opening.py outro $R 8 1:268:1
node render_ad.mjs cues; python3 audio.py ad
P=(); for i in 0 1 2 3; do (node render_ad.mjs tx $i 4 && node render_ad.mjs main $i 4) & P+=($!); done; for p in "${P[@]}"; do wait $p; done
$BPY blender/transitions.py 1 1 $R 8
python3 - <<'P'
# put the 3D frames in the timeline; the first and last three melt into the page so that no join shows
import json,cv2,os
C=json.load(open('build/ad/cues.json'));N=36
for i,f0 in enumerate(C['first']):
    for f in range(N):
        t=f'build/ad/f/{f0+f:05d}.jpg';o=cv2.resize(cv2.imread(f'build/ad/tx/{i+1:02d}/out/{f+1:04d}.jpg'),(1920,1080),interpolation=cv2.INTER_LANCZOS4);b=cv2.GaussianBlur(o,(0,0),1.1);o=cv2.addWeighted(o,1.35,b,-.35,0)
        w=[.75,.4,.15][min(f,N-1-f)] if min(f,N-1-f)<3 else 0
        if w: o=cv2.addWeighted(o,1-w,cv2.imread(t),w,0)
        cv2.imwrite(t,o,[1,96])
miss=[f for f in range(C['frames']) if not os.path.exists(f'build/ad/f/{f:05d}.jpg')];assert not miss,miss[:9]
P
ffmpeg -v error -y -framerate 30 -i $D/f/%05d.jpg -i $D/mix.wav -vf format=yuv420p -c:v libx264 -preset medium -crf ${CRF:-20} -c:a aac -b:a 256k -shortest -movflags +faststart ../output/recruiter-dashboard.mp4; echo DONE
