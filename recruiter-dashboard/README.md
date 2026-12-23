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
