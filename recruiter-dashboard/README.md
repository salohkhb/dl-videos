# Dar L'emploi: recruiter dashboard explainer (1920x1080, ~2:48)

Motion-graphics edit of the dashboard screen recording, with an French female voice-over and French captions.

- `script.json`: voice-over text, one entry per section
- `scenes.js`: what happens in each section (camera, highlights, cursor, captions) and the transition list
- `engine.js`, `index.html`: renderer
- `audio.py`: music bed, sound effects and voice mix, all synthesised in the script
- `tts.py`: regenerates voice lines with Gemini TTS (`GEMINI_API_KEY=... python3 tts.py quiz`), then update the durations in `data.js`. Don't put directions in the request: this model reads them aloud
- `tools/`: how the page plates were cut from the recording; kept for reference
- `./build.sh`: full render to `../output/recruiter-dashboard.mp4`. Needs node + playwright, ffmpeg, python3 with numpy and scipy

Candidate and team names, emails, photos and the phone number in the plates are fictitious demo data, not the real ones from the recording.

## Vertical 9:16 clips (Reels / TikTok)

`./build_vertical.sh [section ids]` renders one stand-alone 1080x1920 clip per section into `../output/reels/`
(spoken hook, the section with word-by-word subtitles, its own ending). Preview: `index.html?v=<section id>`.

- `hooks.json` hook lines, `assets/vo/hooks/` their voice clips (`_parametres` is cut from the main voice-over)
- `endings.json` closing lines, `assets/vo/endings/` their voice clips, `endings.js` one different closing scene per clip
- `vertical.js` layout, camera and subtitles; `vsteps.js` tighter highlights for the narrow frame
- `tools/align.py` writes `words.js`, the measured time of every spoken word (run again after changing a voice clip)
- Text stays clear of the areas covered by the app's own buttons and caption (top 190 px, bottom 370 px)

## 3D film (current `../output/recruiter-dashboard.mp4`, about 1:52)

`BPY=<python with bpy> ./build_ad.sh` (about two hours on 4 cores, finished frames are reused). `./build.sh` still makes the longer 2:48 version, as `recruiter-dashboard-long.mp4`.

- `ad.json` voice-over text (voice Gacrux, one take cut into `assets/vo/ad/`), `ad.js` timing, keywords, e-mail sheets, opening and closing text (preview: `index.html?ad=1`)
- `blender/silk.py` + `silk_loop.sh` looping satin backdrops, `blender/opening.py` opening and closing
- `blender/transitions.py` the 14 changes of section: the window is filmed alone on a transparent ground (`render_ad.mjs tx`) and
  becomes a flexible sheet in Blender (roll, twist, pleats, equaliser, podium...), while the 3D icon badge flips to the next section
  and lands exactly on its place in the page
