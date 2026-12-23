// 9:16 version (index.html?v=<section id>): spoken hook, one section, call to action.
// Loaded before engine.js, which draws the section itself with layout 'V'.
window.VID=new URLSearchParams(location.search).get('v');
if(VID){document.documentElement.classList.add('vert');
 const m=SCENES.find(s=>s.id==VID);m.layout='V';m.words=WORDS[VID];
 if(VID=='parametres'){m.vo='hooks/_parametres';const o=.78;[m.steps,m.tips].forEach(a=>a.forEach(q=>{if(q.t)q.t-=o;if(q.click)q.click-=o;if(q[0])q[0]-=o}))}
 (VSTEPS[VID]||[]).forEach(([i,o])=>Object.assign(m.steps[i],o));
 if(VID=='oral')m.page='oral_v';
 window.MAIN=m;
 window.SCENES=[{id:'hook',kind:'vhook',vo:'hooks/'+VID,bg:m.bg=='navy'?'orange':'navy',pre:.12,post:.5},m,{id:'cta',kind:'vcta',vo:'hooks/_cta',bg:m.bg=='navy'?'violet':'navy',post:1.5}];
 window.TRANS=['none','iris',{light:'silk',navy:'rise',orange:'depth',violet:'silk'}[m.bg]]}

// camera for a 1000px-wide port: frames the highlighted box, and pans along it when it is wider than the port
function vcam(s,sc,W,H){const zmin=H/990/sc*1.004;s.k.forEach((q,i)=>{const end=(s.k[i+1]||{t:s.vo+.6}).t,b=q.popAbs||q.pop,B=b&&[b[0]+(q.popAbs?0:326),b[1]+(q.popAbs?0:101-q.scroll),b[2],b[3]];
  let z=zmin,x=i?952:0,y=495;if(B){z=Math.min(q.zmax||3.4,Math.max(zmin,Math.min(W*.9/B[2],H*.72/B[3])/sc));x=B[0]+B[2]/2;y=B[1]+B[3]/2;
   const half=W/2/sc/z;if(B[2]>half*2*.96){q.pan=[B[0]+half*.93,B[0]+B[2]-half*.93];x=q.pan[0]}}
  if(q.vcam)[x,y,z]=[q.vcam[0],q.vcam[1],q.vcam[2]||z];q.cam=[x,y,z];q.end=end})}

// word-by-word subtitles
function captions(root,words,end){const box=E(root,'caps'),n=words.length,len=(i,j)=>words.slice(i,j).reduce((a,x)=>a+x[0].length+1,-1);
 const small=/^(et,?|ou|la|le|les|de|des|du|un|une|à|en|par|qui|que|vos|votre|vous|dans|sur|au|avec|pour|chaque|même|bon|ils|sont|ses|se|ne|ont|n'ont|Filtre|présentations|toute|du)$/i,stop=/[.!?]$/;
 // best grouping: break at punctuation, never after a small linking word, no tiny groups
 const best=[[0,-1]];for(let j=1;j<=n;j++){best[j]=[1e9,0];for(let i=Math.max(0,j-7);i<j;i++){const l=len(i,j),w=words[j-1][0];if(l>30&&j-i>1)continue;let c=best[i][0]+4+(l<9?5:0)+(/[.!?,:]$/.test(w)||j==n?0:small.test(w)?14:4);
  for(let q=i;q<j-1;q++)c+=stop.test(words[q][0])?30:/[,:]$/.test(words[q][0])?8:0;if(c<best[j][0])best[j]=[c,i]}}
 const G=[];for(let j=n;j>0;j=best[j][1])G.unshift(words.slice(best[j][1],j));
 const L=G.map(g=>{const e=E(box,'cap');const l=g.reduce((a,x)=>a+x[0].length+1,-1);let c=0,br=-1;if(l>24)g.forEach((w,i)=>{if(br<0&&(c+=w[0].length+1)>=l/2)br=i});
  e.innerHTML=g.map((w,i)=>`<span>${w[0].replace(/[.]$/,'')}</span>`+(i==br&&i<g.length-1?'<i></i>':'')).join('');return{e,g,a:g[0][1],sp:[...e.querySelectorAll('span')]}});
 return v=>L.forEach((l,i)=>{const b=L[i+1]?L[i+1].a:end+.5,o=sm((v-l.a+.12)/.16)*(1-sm((v-b+.24)/.12));S(l.e,{display:o>0?'flex':'none',opacity:o,transform:`translateY(${(1-sm((v-l.a+.12)/.24))*26}px)`});
  l.sp.forEach((e,j)=>{const t=l.g[j][1],n=l.g[j+1]?l.g[j+1][1]:b,on=v>=t-.04&&v<n-.04;e.className=on?'on':v>=n-.04?'past':'';e.style.transform=on?`scale(${1+.05*sm((v-t+.04)/.12)})`:''})})}

function vhook(s,r){
 const w=E(r,'win');S(w,{left:'90px',top:'1010px',width:'900px',height:'760px'});
 w.innerHTML=`<div class="bar"><i style="background:#ff6159"></i><i style="background:#ffbd2e"></i><i style="background:#28c941"></i><div class="url">darlemploi.dz/dashboard</div></div><img src="${P(MAIN.page)}" style="width:1180px;margin-left:-70px;display:block">`;
 const ic=E(r,'ico',svg(MAIN.icon,96));S(ic,{position:'absolute',left:'450px',top:'270px',width:'180px',height:'180px',borderRadius:'54px'});
 const tx=WORDS['hook:'+VID],h=E(r,'hook',tx.map(x=>`<span>${x[0]}</span>`).join(' '));const sp=[...h.children];
 s.draw=t=>{const v=t-s.pre,q=out((v+.5)/1.1);
  S(ic,{transform:`scale(${mix(.86,1,q)}) rotate(${Math.sin(t*2.2)*4}deg)`});
  S(w,{transform:`perspective(1800px) translateY(${(1-q)*120-t*16}px) rotateX(${mix(26,15,q)}deg) rotateY(${Math.sin(t*.9)*3-4}deg) rotateZ(-2deg)`});
  sp.forEach((e,j)=>{const k=sm((v-tx[j][1]+.1)/.22);S(e,{opacity:mix(.5,1,k),transform:`scale(${1+.07*Math.sin(k*Math.PI)})`,color:j>=tx.length/2?'var(--hl)':''})})}}

const sq=x=>Math.sign(x)*Math.abs(x)**.45; // rounds the icon orbit into a frame around the text
function vcta(s,r){
 const ics=ALLSC.map(q=>{const e=E(r,'ico',svg(q[1],46));S(e,{position:'absolute',left:'494px',top:'899px',width:'92px',height:'92px',borderRadius:'28px',background:q[0]==VID?'var(--or)':'rgba(255,255,255,.14)',border:'2px solid rgba(255,255,255,.25)'});return e});
 const L=E(r,'logobox','<img src="assets/logo.png">');S(L,{position:'absolute',left:'148px',top:'560px'});
 const a=E(r,'big abs','Inscrivez-vous sur');S(a,{fontSize:'62px',textAlign:'center',top:'830px'});
 const u=E(r,'abs','<span class="btn" style="display:inline-block;font-size:72px;padding:34px 74px">darlemploi.dz</span>');S(u,{textAlign:'center',top:'945px'});
 const z=E(r,'big abs','et recrutez plus<br>intelligemment !');S(z,{fontSize:'66px',textAlign:'center',top:'1165px',color:'#f2c94c'});
 s.draw=t=>{const v=t-s.pre,f=(e,t0,d=.6)=>{const k=sm((v-t0)/d);S(e,{opacity:k,transform:`translateY(${(1-k)*40}px)`,zIndex:2})};
  S(L,{transform:`scale(${mix(.9,1,sm((v+.5)/.9))})`,zIndex:2});f(a,-.2);f(u,.65);u.firstChild.style.transform=`scale(${1+.022*Math.sin(Math.max(0,v-1.2)*5)})`;f(z,2.3);
  ics.forEach((e,i)=>{const q=out((v+.35-i*.03)/1.3),an=i/ics.length*Math.PI*2+v*.13;S(e,{opacity:q,transform:`translate(${sq(Math.cos(an))*478*q}px,${sq(Math.sin(an))*640*q}px) scale(${q})`})})}}
