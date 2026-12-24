// node render_ad.mjs cues | stills <dir> t1,t2 | tx <part> <parts> (window and text of both sides of every cut on transparent ground, for Blender) | main <part> <parts> (all frames outside the cuts)
import {createRequire} from 'node:module';import {resolve,dirname} from 'node:path';import {fileURLToPath} from 'node:url';import {mkdirSync,writeFileSync,existsSync,rmSync,symlinkSync} from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');const [,,mode,o,a]=process.argv,FPS=30,D='build/ad';
const br=await chromium.launch({args:['--allow-file-access-from-files']}),p=await br.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>{console.error(e);process.exit(1)});
await p.goto('file://'+resolve(dirname(fileURLToPath(import.meta.url)),'index.html')+'?ad=1');
const draw=(t,only,layer)=>p.evaluate(async([t,only,layer])=>{window.WAIT=[];renderAd(t,only,layer);await Promise.all(WAIT.map(x=>x.catch(()=>{})))},[t,only,layer]);
await draw(0);await p.evaluate(()=>Promise.all([document.fonts.load('700 20px Comfortaa'),...[...document.images].filter(i=>i.src).map(i=>i.decode().catch(()=>{}))]));
const C=await p.evaluate(()=>CUES()),N=36,cf=C.cuts.map(c=>Math.round(c[0]*FPS)-N/2),shot=(path)=>p.screenshot({path,type:'jpeg',quality:95});C.first=cf;C.frames=Math.round(C.total*FPS);
if(mode=='cues'){mkdirSync(D,{recursive:true});
 // where the window and the icon badge of every section sit, and the icon strokes as points
 C.rects=await p.evaluate(()=>RECTS().map(r=>{if(!r.icon)return r;const d=document.createElementNS('http://www.w3.org/2000/svg','svg');d.innerHTML=ICONS[r.icon];document.body.appendChild(d);
  r.strokes=[...d.children].flatMap(e=>{const L=e.getTotalLength(),n=Math.max(2,Math.ceil(L/.3)),o=[];let c=[];for(let i=0;i<=n;i++){const q=e.getPointAtLength(L*i/n),l=c[c.length-1];if(l&&Math.hypot(q.x-l[0],q.y-l[1])>L/n*1.6){o.push(c);c=[]}c.push([q.x,q.y])}o.push(c);return o.filter(x=>x.length>1)});d.remove();return r}));
 writeFileSync(D+'/cues.json',JSON.stringify(C));console.log(C.total.toFixed(2),'s')}
else if(mode=='stills'){mkdirSync(o,{recursive:true});for(const t of a.split(',')){await draw(+t);await p.screenshot({path:`${o}/s${(+t).toFixed(2).padStart(6,'0')}.png`})}}
else if(mode=='tx'){const K=await p.evaluate(()=>SCENES.map(s=>[!!s.kind,s.bg||'navy']));const RC=await p.evaluate(()=>RECTS());
 for(let i=+o;i<cf.length;i+=+a)for(const[s,side]of[[i,'a'],[i+1,'b']]){const T=`${D}/tx/${String(i+1).padStart(2,'0')}`;const [full,th]=K[s];for(const l of ['bg','win','text'])mkdirSync(`${T}/${side}_${l}`,{recursive:true});
  for(let f=0;f<N;f++){const g=cf[i]+f,n=String(f+1).padStart(4,'0'),at=l=>`${T}/${side}_${l}/${n}`;
   if(full){await draw(g/FPS,s);await shot(at('bg')+'.jpg');continue}
   rmSync(at('bg')+'.jpg',{force:true});symlinkSync(resolve(`${D}/silk/${th}30/${String(g%240+1).padStart(4,'0')}.jpg`),at('bg')+'.jpg');
   const R=RC[s].win;
   await draw(g/FPS,s,'win');await p.screenshot({path:at('win')+'.png',omitBackground:true,clip:{x:R[0],y:R[1],width:Math.round(R[2]),height:Math.round(R[3])}});
   await draw(g/FPS,s,'text');await p.screenshot({path:at('text')+'.png',omitBackground:true})}}}
else{mkdirSync(D+'/f',{recursive:true});const n=C.frames;for(let f=Math.floor(n*o/a);f<Math.floor(n*(+o+1)/a);f++){if(cf.some(c=>f>=c+3&&f<c+N-3))continue;await draw(f/FPS);await shot(`${D}/f/${String(f).padStart(5,'0')}.jpg`)}}
await br.close();
