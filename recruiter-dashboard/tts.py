"""Generate the voice-over. Usage: GEMINI_API_KEY=... python3 tts.py [id ...]"""
import json,os,sys,base64,wave,time,urllib.request,urllib.error,re
MODEL=os.environ.get('TTS_MODEL','gemini-3.8-flash-tts');VOICE=os.environ.get('TTS_VOICE','Sulafat');OUT=os.environ.get('TTS_OUT','assets/vo')
for s in json.load(open('script.json')):
    if len(sys.argv)>1 and s['id'] not in sys.argv[1:]: continue
    body={"contents":[{"parts":[{"text":s['text']}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":VOICE}}}}}
    for a in range(5):
        try:
            r=json.load(urllib.request.urlopen(urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent',json.dumps(body).encode(),{'Content-Type':'application/json','x-goog-api-key':os.environ['GEMINI_API_KEY']}),timeout=120))
            d=r['candidates'][0]['content']['parts'][0]['inlineData'];break
        except urllib.error.HTTPError as e: print(s['id'],e.code,e.read()[:400].decode());time.sleep(15*(a+1))
        except Exception as e: print(s['id'],repr(e));time.sleep(5)
    else: sys.exit(1)
    raw=base64.b64decode(d['data']);rate=int((re.search(r'rate=(\d+)',d['mimeType']) or [0,24000])[1])
    p=f"{OUT}/{s['id']}.wav"
    if raw[:4]==b'RIFF': open(p,'wb').write(raw)
    else:
        w=wave.open(p,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(rate);w.writeframes(raw);w.close()
    print(s['id'],d['mimeType'],round(len(raw)/2/rate,2),flush=True)
