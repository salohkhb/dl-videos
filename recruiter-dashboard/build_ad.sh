#!/bin/bash
# Fast 3D advertising cut -> ../output/recruiter-dashboard.mp4 (about an hour on 4 cores; finished frames are reused).
# BPY = a Python with Blender: uv venv -p 3.13 v && uv pip install -p v/bin/python bpy==5.3.1
set -e; cd "$(dirname "$0")"; BPY=${BPY:-python3}; D=build/ad; mkdir -p $D
[ -f $D/logo.json ] || python3 blender/prep.py
$BPY blender/opening.py hook 1920 1080 8 1:150:1; $BPY blender/opening.py outro 1920 1080 8 1:110:1
node render_ad.mjs cues; python3 audio.py ad
P=(); for i in 0 1 2 3; do (node render_ad.mjs tx $i 4 && node render_ad.mjs main $i 4) & P+=($!); done; for p in "${P[@]}"; do wait $p; done
$BPY blender/transitions.py 1 1 1920 1080 12
python3 - <<'P'
# put the 3D frames in the timeline; the first and last two melt into the filmed picture so no join shows
import json,cv2,shutil
C=json.load(open('build/ad/cues.json'));I=lambda p:cv2.imread(p)
for i,f0 in enumerate(C['first']):
    d=f'build/ad/tx/{i+1:02d}'
    for f in range(30):
        o=f'{d}/out/{f+1:04d}.jpg';t=f'build/ad/f/{f0+f:05d}.jpg';w={0:.7,1:.35,28:.35,29:.7}.get(f)
        if w: cv2.imwrite(t,cv2.addWeighted(I(o),1-w,I(f"{d}/{'a' if f<15 else 'b'}/{f+1:04d}.jpg"),w,0),[1,96])
        else: shutil.copy(o,t)
import os;n=C['frames'];miss=[f for f in range(n) if not os.path.exists(f'build/ad/f/{f:05d}.jpg')];assert not miss,miss[:9]
P
ffmpeg -v error -y -framerate 30 -i $D/f/%05d.jpg -i $D/mix.wav -vf format=yuv420p -c:v libx264 -preset medium -crf ${CRF:-20} -c:a aac -b:a 256k -shortest -movflags +faststart ../output/recruiter-dashboard.mp4; echo DONE
