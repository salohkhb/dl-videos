// node render.mjs stills <dir> t1,t2,...   |   node render.mjs seg <out.mp4> <startFrame> <endFrame>   |   node render.mjs cues
// VERT=<section id> renders that section's 9:16 clip instead of the full 16:9 video
import {createRequire} from 'node:module';import {spawn} from 'node:child_process';import {resolve,dirname} from 'node:path';import {fileURLToPath} from 'node:url';import {mkdirSync,writeFileSync} from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');const [,,mode,o,a,b]=process.argv,FPS=30,V=process.env.VERT;
const br=await chromium.launch(),p=await br.newPage({viewport:V?{width:1080,height:1920}:{width:1920,height:1080}});p.on('pageerror',e=>{console.error(e);process.exit(1)});
await p.goto('file://'+resolve(dirname(fileURLToPath(import.meta.url)),'index.html')+(V?'?v='+V:''));
await p.evaluate(async()=>{render(0);await Promise.all([document.fonts.load('700 20px Comfortaa'),document.fonts.load('800 20px Cairo','ع'),...[...document.images].map(i=>i.decode().catch(()=>{}))])});
if(mode=='cues')writeFileSync(V?`build/v/${V}.json`:'cues.json',JSON.stringify(await p.evaluate(()=>CUES())));
else if(mode=='stills'){mkdirSync(o,{recursive:true});for(const t of a.split(',')){await p.evaluate(t=>render(t),+t);await p.screenshot({path:`${o}/s${(+t).toFixed(2).padStart(6,'0')}.png`})}}
else{const f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p',o],{stdio:['pipe','inherit','inherit']});
 for(let i=+a;i<+b;i++){await p.evaluate(t=>render(t),i/FPS);const j=await p.screenshot({type:'jpeg',quality:96});if(!f.stdin.write(j))await new Promise(r=>f.stdin.once('drain',r))}
 f.stdin.end();await new Promise(r=>f.on('close',r))}
await br.close();
