#!/bin/bash
# 60 rendered frames of a satin loop -> 240 smooth 1080p frames (build/ad/silk/<theme>30)
cd "$(dirname "$0")/.."; for t in "$@"; do (D=build/ad/silk; mkdir -p $D/${t}30; T=$(mktemp -d); for r in 0 1; do i=0; for f in $D/$t/*.jpg; do ln -s "$PWD/$f" $T/$(printf %04d $((r*60+i))).jpg; i=$((i+1)); done; done
ffmpeg -v error -y -framerate 7.5 -i $T/%04d.jpg -vf "gblur=1.2,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir,trim=start_frame=120:end_frame=360,setpts=PTS-STARTPTS,scale=1920:1080:flags=bicubic" -q:v 2 $D/${t}30/r%04d.jpg
# back in phase: output frame 1 is loop frame 121
for n in $(seq 1 240); do mv $D/${t}30/$(printf r%04d $n).jpg $D/${t}30/$(printf %04d $(( (n+119)%240+1 ))).jpg; done; rm -r $T) & done; wait
