// node render_ad.mjs cues | stills <dir> t1,t2 | tx (both sides of every cut, for Blender) | main <part> <parts> (all frames outside the cuts)
import {createRequire} from 'node:module';import {resolve,dirname} from 'node:path';import {fileURLToPath} from 'node:url';import {mkdirSync,writeFileSync,existsSync} from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');const [,,mode,o,a]=process.argv,FPS=30,D='build/ad';
const br=await chromium.launch({args:['--allow-file-access-from-files']}),p=await br.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>{console.error(e);process.exit(1)});
await p.goto('file://'+resolve(dirname(fileURLToPath(import.meta.url)),'index.html')+'?ad=1');
const draw=(t,only)=>p.evaluate(async([t,only])=>{window.WAIT=[];renderAd(t,only);await Promise.all(WAIT.map(x=>x.catch(()=>{})))},[t,only]);
await draw(0);await p.evaluate(()=>Promise.all([document.fonts.load('700 20px Comfortaa'),...[...document.images].filter(i=>i.src).map(i=>i.decode().catch(()=>{}))]));
const C=await p.evaluate(()=>CUES()),N=30,cf=C.cuts.map(c=>Math.round(c[0]*FPS)-N/2),shot=(path)=>p.screenshot({path,type:'jpeg',quality:95});C.first=cf;C.frames=Math.round(C.total*FPS);
if(mode=='cues'){mkdirSync(D,{recursive:true});writeFileSync(D+'/cues.json',JSON.stringify(C));console.log(C.total.toFixed(2),'s')}
else if(mode=='stills'){mkdirSync(o,{recursive:true});for(const t of a.split(',')){await draw(+t);await p.screenshot({path:`${o}/s${(+t).toFixed(2).padStart(6,'0')}.png`})}}
else if(mode=='tx'){for(let i=+o;i<cf.length;i+=+a)for(const[s,side]of[[i,'a'],[i+1,'b']]){const d=`${D}/tx/${String(i+1).padStart(2,'0')}/${side}`;mkdirSync(d,{recursive:true});for(let f=0;f<N;f++){await draw((cf[i]+f)/FPS,s);await shot(`${d}/${String(f+1).padStart(4,'0')}.jpg`)}}}
else{mkdirSync(D+'/f',{recursive:true});const n=C.frames;for(let f=Math.floor(n*o/a);f<Math.floor(n*(+o+1)/a);f++){if(cf.some(c=>f>=c&&f<c+N))continue;await draw(f/FPS);await shot(`${D}/f/${String(f).padStart(5,'0')}.jpg`)}}
await br.close();
