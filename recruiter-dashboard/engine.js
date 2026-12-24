// Deterministic renderer: window.render(t) draws the exact frame at time t.
const VT=!!window.VID,VW=VT?1080:1920,VH=VT?1920:1080,AD=!!window.ADV,PRE=AD?.62:VT?.6:.85,POST=AD?.55:VT?.5:.75,TR=AD?1.2:VT?1.15:1.6,CAMT=AD?.85:1.15,CURT=AD?.7:.95; // voice lead-in, tail, transition length
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k;
const sm=k=>{k=cl(k);return k*k*k*(k*(6*k-15)+10)};
const io=k=>{k=cl(k);return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2},out=k=>1-Math.pow(1-cl(k),4);
const cam=(s,q,v)=>q||!s.pan?s.cam[q]:mix(s.pan[0],s.pan[1],sm((v-s.t-.55)/Math.max(.5,s.end-s.t-.75)));
const back=k=>{k=cl(k);const c=1.7;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
const E=(p,c,h='')=>{const d=document.createElement('div');d.className=c;d.innerHTML=h;p.appendChild(d);return d};
const S=(e,o)=>Object.assign(e.style,o),$=i=>document.getElementById(i);
const svg=(n,s)=>`<svg class="i" viewBox="0 0 24 24" width="${s}" height="${s}">${ICONS[n]}</svg>`;
const P=n=>`assets/plates/${n}.jpg`;
const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const CHECK='<svg class="i" viewBox="0 0 24 24" width="24" height="24" style="stroke-width:4"><path d="M5 13l4 4L19 7"/></svg>';
const CROWN='<svg class="i" viewBox="0 0 24 24" width="18" height="18" style="stroke:currentColor;stroke-width:2.4"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 10H5z"/></svg>';
const PLANS=p=>p==null?'':'<div class="plans">'+['Gratuit','Premium','Corporate'].map((n,i)=>`<span class="${i<p?'no':i==2?'yes corp':'yes'}">${i<p?'✕':i==2?CROWN:'✓'} ${n}</span>`).join('')+'</div>';
let T=0;SCENES.forEach(s=>{s.vf=s.vo||s.id;s.vo=VO[s.vf];s.pre=s.pre??PRE;s.start=T;s.dur=s.pre+s.vo+(s.post??POST)+(s.kind=='outro'?2.4:0);s.voAt=T+s.pre;T+=s.dur;s.end=T});
window.TOTAL=T;const N=SCENES.filter(s=>!s.kind).length;

function bg(root,th){const b=E(root,'bg');if(AD)return window.adBg(b,th);const bl=[['#a0646e',.55],['#6e785f',.4],['#2864c8',.5]].map(([c,o])=>{const e=E(b,'blob');S(e,{background:`radial-gradient(circle,${c},transparent 68%)`,opacity:o});return e});
 const g=E(b,'grid'),dots=[...Array(26)].map((_,i)=>{const e=E(b,'dot'),r=3+rnd(i)*7;S(e,{width:r+'px',height:r+'px',opacity:.15+rnd(i+50)*.45});return e});
 return t=>{bl.forEach((e,i)=>S(e,{left:(i*VW/3-150+Math.sin(t*.35+i*2)*170)+'px',top:(i%2?VH*.55:-260)+Math.cos(t*.3+i)*130+'px'}));
  g.style.transform=`translate(${(t*14)%90}px,${(t*9)%90}px)`;
  dots.forEach((e,i)=>{const y=((rnd(i+9)*(VH+120)-t*(12+rnd(i)*34))%(VH+120)+VH+120)%(VH+120);S(e,{left:rnd(i+3)*(VW+100)+Math.sin(t*.6+i)*26+'px',top:y+'px'})})}}

let idx=0;SCENES.forEach((s,si)=>{const el=s.el=E($('view'),'scene '+(s.bg||'navy'));s.drawBg=bg(el,s.bg||'navy');s.bgEl=el.firstChild;const r=s.fg=E(el,'fg');
 if(s.kind){({intro,outro,ahook:window.ahook,aoutro:window.aoutro,vhook:window.vhook,vcta:window.vcta})[s.kind](s,r);return}
 s.n=++idx;const F=s.layout=='F',V=s.layout=='V';
 const W=V?1000:F?1500:1290,sc=W/1904,H=V?860:Math.round(990*sc)-(F?74:0);
 const wx=V?40:F?210:s.layout=='R'?580:50,wy=V?420:F?48:(1080-H-46)/2-14;
 const win=E(r,'win');S(win,{left:wx+'px',top:wy+'px',width:W+'px'});
 E(win,'bar',`<i style="background:#ff6159"></i><i style="background:#ffbd2e"></i><i style="background:#28c941"></i><div class="url">darlemploi.dz/dashboard</div><div class="acct">${CROWN}Compte Corporate</div>`);
 const port=E(win,'port');S(port,{height:H+'px'});const st=E(port,'stage');
 st.insertAdjacentHTML('beforeend',`<img class="abs" src="${P('ui_'+s.ui)}">`);
 const clip=E(st,'clip');S(clip,{background:'#f8fafd'});const pages={},fulls={};
 const pg=n=>{const g=E(clip,'abs');g.innerHTML=`<img class="tall" src="${P(n)}">`;pages[n]=g;return g};
 // resolve steps into cumulative states
 let c={page:s.page,scroll:0,cam:[952,495,1],cur:[140-326,s.nav-101],pop:null,popAbs:null,full:null};
 s.k=s.steps.map((q,i)=>{c={...c,pop:null,popAbs:null,...q};c.i=i;return c});if(V)vcam(s,sc,W,H);
 [...new Set(s.k.map(k=>k.page))].forEach(pg);
 const typed=(s.type||[]).map(([t,d,b,x])=>{const e=E(pages[s.page],'typed');S(e,{left:b[0]+'px',top:b[1]+'px',width:b[2]+'px',height:b[3]+'px'});return{e,t,d,x}});
 const dim=E(st,'dim');
 s.k.forEach(k=>{if(k.full&&!fulls[k.full]){const e=E(st,'abs','<img src="'+P(k.full)+'">');fulls[k.full]=e}});
 const dim2=E(st,'dim');
 s.k.forEach(k=>{const b=k.popAbs||k.pop;if(!b)return;const e=k.el=E(st,'pop');S(e,{width:b[2]+'px',height:b[3]+'px'});
  e.innerHTML=`<img src="${P(k.popAbs?k.full:k.page)}" style="left:${-b[0]}px;top:${-b[1]}px">`;
  if(!k.popAbs)(s.type||[]).forEach(([t,d,q,x])=>{if(q[0]>=b[0]&&q[1]>=b[1]&&q[0]<b[0]+b[2]&&q[1]<b[1]+b[3]){const y=E(e,'typed');S(y,{left:q[0]-b[0]+'px',top:q[1]-b[1]+'px',width:q[2]+'px',height:q[3]+'px'});typed.push({e:y,t,d,x})}})});
 const scan=s.scan&&E(st,'abs');if(scan)S(scan,{height:'150px',background:'linear-gradient(180deg,transparent,rgba(120,80,255,.45) 92%,#b9a4ff 97%,#fff)',left:'434px',right:'112px'});
 const rip=E(st,'rip'),cu=E(st,'cursor','<svg viewBox="0 0 24 24" width="46" height="46"><path d="M4 2l15 11.5-6.8.9L8.6 21z" fill="#fff" stroke="#14264f" stroke-width="1.6" stroke-linejoin="round"/></svg>');
 // caption panel
 const p=E(r,'panel'),num=`<div class="num">${String(s.n).padStart(2,'0')} <b style="opacity:.55">/ ${N}</b></div>`;let tips;
 const fit=(x,m)=>Math.min(m,Math.floor(400/(x[1].length*.63)))+'px';const tipH=([,h])=>`<u>${CHECK}</u><span>${h}</span>`;
 if(V){S(p,{left:'56px',width:'968px',top:'196px'});p.innerHTML=`<div class="hd vhd"><div class="ico">${svg(s.icon,62)}</div><div><div class="title">${s.title}</div>${PLANS(s.plan)}</div></div>`;tips=[]}
 else if(F){S(p,{left:'210px',width:'1500px',top:wy+H+46+26+'px',height:'170px'});
  p.innerHTML=`<div class="hd" style="display:flex;align-items:center;gap:26px"><div class="ico" style="width:84px;height:84px;border-radius:26px">${svg(s.icon,44)}</div><div><div class="title" style="font-size:46px">${s.title}</div></div><div style="margin-left:auto">${PLANS(s.plan)}</div><div>${num}</div></div>`;
  const row=E(p,'');S(row,{display:'flex',gap:'16px',marginTop:'16px',justifyContent:'flex-start'});tips=s.tips.map(x=>{const e=E(row,'tip',tipH(x));S(e,{fontSize:'25px',padding:'7px 18px 7px 20px'});return e})}
 else{S(p,{left:(s.layout=='R'?56:1384)+'px',width:'484px',top:'0',height:'1000px',display:'flex',flexDirection:'column',justifyContent:'center'});
  p.innerHTML=`<div class="hd">${num}<div class="ico" style="margin:22px 0 26px">${svg(s.icon,58)}</div><div class="title" style="font-size:${s.title.length>17?54:62}px;margin-bottom:${s.plan==null?34:22}px">${s.title}</div>${PLANS(s.plan)}</div>`;
  tips=s.tips.map(x=>{const e=E(p,'tip',tipH(x));S(e,{fontSize:fit(x,31),padding:'12px 22px',marginBottom:'18px',alignSelf:'flex-end',width:'100%'});return e})}
 if(AD){tips=[];window.adPanel(s,p,F)}
 const wv=s.wave&&E(r,'abs');if(wv)wv.innerHTML=[...Array(34)].map((_,i)=>`<div style="position:absolute;width:14px;border-radius:7px;left:${V?128+i*24:930+i*22}px;background:linear-gradient(#f2c94c,#f28a52)"></div>`).join('');
 const cf=s.confetti&&E(r,'abs conf');if(cf)cf.innerHTML=[...Array(110)].map((_,i)=>`<div style="position:absolute;width:${10+rnd(i)*14}px;height:${8+rnd(i+7)*10}px;background:${['#f2c94c','#1b3a78','#fff','#13ce7a','#4f35ee'][i%5]};border-radius:3px"></div>`).join('');
 const caps=V&&captions(r,s.words,s.vo);if(V)E(r,'mark','<img src="assets/logo.png">');
 const mails=AD&&s.mails&&window.adMails(s,r);
 s.draw=t=>{const v=t-s.pre; // time relative to the voice line
  let i=0;while(i<s.k.length-1&&v>=s.k[i+1].t)i++;const a=s.k[Math.max(0,i-1)],b=s.k[i],k=i?sm((v-b.t+.12)/CAMT):1;
  const scr=mix(a.scroll,b.scroll,k);let [x,y,z]=[0,1,2].map(q=>mix(cam(a,q,v),cam(b,q,v),k));
  z*=1+.02*Math.sin(v*.5);z=Math.max(z,1.008);const vh=H/sc;x=cl(x,952/z,1896-952/z);y=cl(y,vh/2/z,990-vh/2/z);
  st.style.transform=`translate(${W/2}px,${H/2}px) scale(${sc*z}) translate(${-x}px,${-y}px)`;
  for(const n in pages){const on=n==b.page?(a.page==b.page?1:k):(n==a.page&&k<1?1:0);S(pages[n],{opacity:on,zIndex:n==b.page?2:1,transform:`translateY(${-scr}px)`,display:on?'block':'none'})}
  typed.forEach(o=>{const q=cl((v-o.t)/o.d);S(o.e,{display:q>0?'flex':'none'});const n=Math.ceil(q*o.x.length);o.e.innerHTML=o.x.slice(0,n)+(q<1?'<i style="width:3px;height:26px;background:#f28a52;margin-left:3px"></i>':'')});
  for(const n in fulls){const o=n==b.full?(a.full==b.full?1:cl(k*1.6)):n==a.full?1-k:0;S(fulls[n],{opacity:o,display:o?'block':'none',transform:`scale(${mix(1.06,1,o)})`,transformOrigin:'50% 50%'})}
  const has=(q,f)=>q[f]?1:0;let d1=mix(has(a,'pop'),has(b,'pop'),sm((v-b.t)/(AD?.36:.7))),d2=mix(has(a,'popAbs'),has(b,'popAbs'),sm((v-b.t)/(AD?.36:.7)));s.k.forEach((q,j)=>{if(!q.el)return;const st0=q.t+(AD?.12:.22),en=(s.k[j+1]||{t:1e9}).t;const o=sm((v-st0+.1)/(AD?.36:.5))*(1-sm((v-en+.1)/(AD?.3:.42)));
   const B=q.popAbs||q.pop,g=(B[2]>900?.03:B[2]>350?.055:.13);
   S(q.el,{display:o>.001?'block':'none',opacity:o,left:B[0]+(q.popAbs?0:326)+'px',top:B[1]+(q.popAbs?0:101-scr)+'px',transform:`scale(${1+g*o})`,borderRadius:Math.min(22,B[3]/4)+'px'})});
  S(dim,{opacity:d1*(AD?.25:.34)});S(dim2,{opacity:d2*(AD?.25:.34)});
  if(scan){const q=(v-s.scan[0])/(s.scan[1]-s.scan[0]);S(scan,{display:q>0&&q<1?'block':'none',top:330+((q*2)%1)*520-120+'px',opacity:Math.sin(cl(q)*Math.PI)**.4})}
  // cursor travels on a small arc
  const A=a.cur,Bc=b.cur,ck=i?sm((v-b.t+.12)/CURT):1,arc=Math.sin(ck*Math.PI)*-40;const cx=mix(A[0],Bc[0],ck)+326,isNav=q=>q.i==0;
  const Y=q=>q.cur[1]+101-(isNav(q)||q.full?0:scr);const cy=mix(Y(a),Y(b),ck)+arc;
  let press=0,rp=-1;s.k.forEach(q=>{if(q.click){const e=v-q.click;if(e>-.12&&e<.55){press=Math.max(press,1-Math.abs(cl(e/.12,-1,1)));if(e>0)rp=e/.55}}});
  const e0=v+.15;if(i==0&&e0>0&&e0<.55)rp=e0/.55; // click on the menu entry
  const cs=1/z*1.25;S(cu,{left:cx+'px',top:cy+'px',transform:`scale(${cs*(1-.22*press)})`,transformOrigin:'0 0'});
  S(rip,{display:rp>=0?'block':'none',left:cx-60+'px',top:cy-60+'px',width:'120px',height:'120px',transform:`scale(${out(rp)*1.1})`,opacity:1-cl(rp)});
  // 3D window
  const en=AD?1:sm((t+.75)/1.7),dir=s.layout=='L'?1:-1;const ry=(F||V?0:dir*(6*(1-en)+2.6))+Math.sin(t*.7)*.9,rx=(F?5:3)*(1-en)+Math.cos(t*.6)*.7;
  win.style.transform=`perspective(2200px) translateY(${(1-en)*24+Math.sin(t*1.1)*5}px) rotateY(${ry}deg) rotateX(${rx}deg) scale(${mix(.97,1,en)})`;
  const hd=p.querySelector('.hd');const h=AD?1:sm((t+.1)/1);S(hd,{opacity:h,transform:F||V?`translateY(${(1-h)*24}px)`:`translateX(${dir*(1-h)*36}px)`});
  p.querySelector('.ico').style.transform=`scale(${mix(.8,1,sm((t+.05)/.9))})`;
  p.querySelectorAll('.plans span').forEach((e,j)=>{const q=sm((t-.3-j*.12)/.6);S(e,{opacity:q,transform:`translateY(${(1-q)*14}px)`})});
  tips.forEach((e,j)=>{const q=v-s.tips[j][0],o=sm(q/.55),last=j==s.tips.length-1||v<s.tips[j+1][0];S(e,{opacity:o*(last?1:mix(1,.62,sm((v-s.tips[j+1][0])/.5))),transform:`translate${F?'Y':'X'}(${(F?1:dir)*(1-sm(q/.6))*34}px) scale(1)`})});
  if(mails)mails(v);
  if(AD){const e=window.JOIN?0:sm((t-.62)/.9)*sm((s.dur-.62-t)/.9);win.style.transform=`perspective(2000px) translateY(${Math.sin(t*1.1)*5*e}px) rotateY(${((F?0:dir*4.4)+Math.sin(t*.7)*1.6)*e}deg) rotateX(${(1.2+Math.cos(t*.6)*1.1)*e}deg)`;win.style.boxShadow=`0 50px 120px rgba(4,12,40,${.55*e}),0 0 0 1px rgba(255,255,255,${.3*e})`}
  if(caps)caps(v);if(s.kw)s.kw(v);
  if(wv)[...wv.children].forEach((e,j)=>{const a=cl((v-1.2)/.6)*(1-cl((v-s.vo-.3)/.3)),h=(20+120*Math.abs(Math.sin(v*5.2+j*.55)*Math.sin(v*2.3+j*.23)))*a;S(e,{height:h+'px',top:(V?1120:780)-h/2+'px',opacity:a})});
  if(cf){const q=v-s.confetti;S(cf,{display:q>0?'block':'none'});if(q>0)[...cf.children].forEach((e,j)=>{const an=-Math.PI/2+(rnd(j+1)-.5)*2.4,sp=700+rnd(j+2)*1100;S(e,{left:(V?540:560)+Math.cos(an)*sp*q+'px',top:(V?1000:760)+Math.sin(an)*sp*q+1500*q*q+'px',transform:`rotate(${q*600*(rnd(j)-.5)}deg) scaleY(${Math.cos(q*9+j)})`})})}
 }});

function intro(s,r){
 const w=E(r,'win');S(w,{left:'460px',top:'300px',width:'1000px'});w.innerHTML=`<img src="${P('landing')}" style="width:1000px;display:block">`;
 const minis=['dash','cand','filtreB','quiz','pre','base'].map((n,i)=>{const m=E(r,'win');S(m,{width:'520px',height:'300px',left:'700px',top:'390px',borderRadius:'20px'});m.innerHTML=`<img src="${P(n)}" style="width:560px;margin-left:-20px">`;return m});
 const q=E(r,'big abs','Votre entreprise recrute ?<br><span style="color:#f2c94c">Trouvez les bons talents</span>');S(q,{fontSize:'92px',fontWeight:'900',textAlign:'center',top:'360px',lineHeight:'1.45'});
 const L=E(r,'logobox','<img src="assets/logo.png">');S(L,{position:'absolute',left:'568px',top:'330px'});
 const e=E(r,'big abs','Recruter devient simple');S(e,{fontSize:'62px',fontWeight:'800',textAlign:'center',top:'610px'});
 const x=E(r,'abs','<span class="btn" style="display:inline-block">Espace recruteur</span>');S(x,{textAlign:'center',top:'775px'});
 const cp=E(r,'abs',`<span class="acct" style="font-size:36px;padding:16px 40px;border-radius:50px;gap:16px;margin:0">${CROWN.replace(/"18"/g,'"38"')}Compte Corporate</span>`);S(cp,{textAlign:'center',top:'925px'});
 const im=w; s.draw=t=>{const v=t-PRE;
  const a=out((v+.3)/.6),b=io((v-2.4)/.8);S(q,{opacity:a*(1-b),transform:`scale(${mix(.8,1,back((v+.3)/.7))+b*.6})`,filter:b>0?`blur(${b*14}px)`:'none'});
  S(im,{display:'none'});
  const l=back((v-2.7)/.7);S(L,{opacity:cl((v-2.7)/.2),transform:`scale(${Math.max(l,0)}) translateY(${-60*io((v-3.5)/.9)}px)`});
  const o=out((v-3.9)/.7);S(e,{opacity:o,transform:`translateY(${(1-o)*50}px)`});
  const g=back((v-6.3)/.6);S(x,{opacity:cl((v-6.3)/.2),transform:`scale(${Math.max(0,g)*(1+.025*Math.sin(v*7))})`});
  const cq=back((v-7.6)/.6);S(cp,{opacity:cl((v-7.6)/.2),transform:`scale(${Math.max(0,cq)})`,zIndex:2});
  minis.forEach((m,i)=>{const k=out((v-5.2-i*.12)/.9),col=i%2?1:-1,row=Math.floor(i/2)-1;const X=col*(700+(row==0?70:0)),Y=row*335;
   S(m,{opacity:cl((v-5.2-i*.12)/.2),transform:`perspective(1600px) translate(${X*k}px,${Y*k+Math.sin(v*1.3+i)*9}px) rotateY(${-col*22*k}deg) rotateZ(${col*row*4*k}deg) scale(${mix(.3,1,k)})`,zIndex:0})});
  [q,L,e,x].forEach(n=>n.style.zIndex=2)}}
function outro(s,r){
 const land=E(r,'win');S(land,{left:'410px',top:'130px',width:'1100px'});land.innerHTML=`<img src="${P('landing')}" style="width:1100px;display:block">`;
 const L=E(r,'logobox','<img src="assets/logo.png">');S(L,{position:'absolute',left:'568px',top:'170px'});
 const a=E(r,'big abs','La maison où recruteurs<br>et candidats se rencontrent');S(a,{fontSize:'54px',lineHeight:'1.35',fontWeight:'800',textAlign:'center',top:'425px'});
 const u=E(r,'abs','<span class="btn" style="display:inline-block">www.darlemploi.dz</span>');S(u,{textAlign:'center',top:'612px'});
 const z=E(r,'big abs','Recrutez plus intelligemment !');S(z,{fontSize:'58px',fontWeight:'900',textAlign:'center',top:'775px',color:'#f2c94c'});
 const ics=SCENES.filter(q=>!q.kind).map(q=>{const e=E(r,'ico',svg(q.icon,48));S(e,{position:'absolute',left:'906px',top:'480px',width:'96px',height:'96px',borderRadius:'28px',background:'rgba(255,255,255,.14)',border:'2px solid rgba(255,255,255,.25)',zIndex:0});return e});
 s.draw=t=>{const v=t-PRE;const k=io((v-.2)/.8);S(land,{opacity:1-cl(v/.9),transform:`perspective(1600px) scale(${mix(1,.4,k)}) rotateX(${k*30}deg)`});
  S(L,{opacity:cl((v+.05)/.2),transform:`scale(${Math.max(0,back((v+.05)/.7))})`});
  const o=out((v-.9)/.8);S(a,{opacity:o,transform:`translateY(${(1-o)*50}px)`});
  S(u,{opacity:cl((v-3.9)/.2),transform:`scale(${Math.max(0,back((v-3.9)/.6))*(1+.02*Math.sin(v*6))})`});
  const y=back((v-6.0)/.6);S(z,{opacity:cl((v-6.0)/.2),transform:`scale(${Math.max(0,y)})`});
  ics.forEach((e,i)=>{const q=out((v-.8-i*.05)/1.1),an=i/ics.length*Math.PI*2+v*.12;S(e,{opacity:cl((v-.8)/.4),transform:`translate(${Math.cos(an)*860*q}px,${Math.sin(an)*468*q}px) scale(${q})`})});
  [L,a,u,z].forEach(n=>n.style.zIndex=2)}}

$('prog').innerHTML=SCENES.map(()=>'<div><i></i></div>').join('');const bars=[...$('prog').querySelectorAll('i')];
// Soft blends. The two backgrounds always dissolve into each other while the foregrounds move gently;
// nothing ever covers the screen or cuts. k runs 0..1 across the change of section.
const mask=(e,m)=>{e.style.webkitMaskImage=m;e.style.maskImage=m};
function trans(ty,A,B,k){const e=sm(k),mid=Math.sin(cl(k)*Math.PI),a=A.fg,b=B.fg,oa=1-sm(k/.8),ob=sm((k-.18)/.68);let H='';
 const move=(ax,bx)=>{S(a,{opacity:oa,transform:ax,filter:oa<1?`blur(${(1-oa)*9}px)`:''});S(b,{opacity:ob,transform:bx,filter:ob<1?`blur(${(1-ob)*9}px)`:''})};
 if(ty=='glideL'||ty=='glideR'){const d=ty=='glideL'?-1:1;B.bgEl.style.opacity=e;move(`translateX(${d*e*420}px) scale(${1-.05*e})`,`translateX(${-d*(1-e)*420}px) scale(${.95+.05*e})`)}
 if(ty=='rise'){B.bgEl.style.opacity=e;move(`translateY(${-e*260}px) scale(${1-.06*e})`,`translateY(${(1-e)*260}px) scale(${.94+.06*e})`)}
 if(ty=='depth'){B.bgEl.style.opacity=e;move(`scale(${1+.26*e})`,`scale(${.84+.16*e})`)}
 if(ty=='iris'){const R=e*1560-300;mask(B.el,`radial-gradient(circle at 50% 50%,#000 ${Math.max(0,R)}px,transparent ${Math.max(1,R+340)}px)`);S(a,{transform:`scale(${1-.05*e})`});S(b,{transform:`scale(${1.07-.07*e})`});
  const g=Math.max(0,R+170);H=`<div class="abs" style="opacity:${mid*.55*cl(R/420)};background:radial-gradient(circle at 50% 50%,transparent ${Math.max(0,g-150)}px,rgba(255,205,150,.75) ${g}px,transparent ${g+150}px)"></div>`}
 if(ty=='silk'){const p=e*150-30;mask(B.el,`linear-gradient(112deg,#000 ${p}%,transparent ${p+30}%)`);S(a,{transform:`translateX(${e*70}px)`});S(b,{transform:`translateX(${(e-1)*70}px)`});
  H=`<div class="abs" style="opacity:${mid*.7};background:linear-gradient(112deg,transparent ${p-4}%,rgba(242,138,82,.55) ${p+9}%,rgba(255,240,205,.8) ${p+15}%,rgba(242,201,76,.5) ${p+21}%,transparent ${p+34}%)"></div>`}
 // a few drifting sparkles tie every blend together
 for(let i=0;i<22;i++){const q=(rnd(i+2)+k*(.1+rnd(i+5)*.16))%1,z=4+rnd(i+8)*9;H+=`<div style="position:absolute;left:${q*VW}px;top:${rnd(i+31)*VH-k*70}px;width:${z}px;height:${z}px;border-radius:50%;background:${i%3?'#fff':'#f2c94c'};box-shadow:0 0 ${z*2.5}px ${i%3?'#fff':'#f2c94c'};opacity:${mid*(.25+rnd(i+13)*.5)}"></div>`}
 $('ov').innerHTML=H}

window.render=t=>{$('ov').innerHTML='';let c=SCENES.findIndex(s=>t<s.end);if(c<0)c=SCENES.length-1;
 let A=null,B=null,k=0;for(let i=1;i<SCENES.length;i++){const q=t-SCENES[i].start;if(Math.abs(q)<TR/2){A=SCENES[i-1];B=SCENES[i];k=q/TR+.5;c=i}}
 SCENES.forEach(s=>{const on=A?(s==A||s==B):s==SCENES[c];S(s.el,{display:on?'block':'none',transform:'',filter:'',clipPath:'',opacity:1,transformOrigin:'',zIndex:s==B?2:1});if(on){mask(s.el,'');s.bgEl.style.opacity=1;S(s.fg,{opacity:1,transform:'',filter:''});s.drawBg(t);s.draw(t-s.start)}});
 if(A)trans(TRANS[c],A,B,k);
 bars.forEach((e,i)=>e.style.width=cl((t-SCENES[i].start)/SCENES[i].dur)*100+'%');
 const o=SCENES[SCENES.length-1].end;document.body.style.opacity=VT?1:Math.min(cl(t/.35),cl((TOTAL-t)/.5))};
window.CUES=()=>{const c=({total:TOTAL,vo:SCENES.map(s=>[s.vf,s.voAt]),vert:VT,cuts:SCENES.slice(1).map((s,i)=>[s.start,TRANS[i+1]]),clicks:SCENES.flatMap(s=>s.kind?[]:[s.voAt-.15,...s.steps.filter(q=>q.click).map(q=>s.voAt+q.click)]),pops:SCENES.flatMap(s=>s.kind?[]:s.tips.map(q=>s.voAt+q[0])),scan:SCENES.filter(s=>s.scan).map(s=>s.voAt+s.scan[0]),confetti:SCENES.filter(s=>s.confetti).map(s=>s.voAt+s.confetti)});if(AD)c.mails=SCENES.flatMap(s=>(s.mails||[]).map(m=>[s.voAt+m.t,s.voAt+m.sent,m.ok||0]));const e=SCENES.find(s=>s.fx);if(e)for(const n in e.fx)c[n].push(...e.fx[n].map(t=>e.voAt+t));return c};
// ad version: no CSS blends, the cuts are 3D renders; `only` forces one scene (used to film both sides of a cut)
// layer 'win' | 'text' films one element alone on a transparent ground, so that Blender can move it in 3D
window.renderAd=(t,only,layer)=>{let c=only??SCENES.findIndex(s=>t<s.end);if(c<0)c=SCENES.length-1;document.documentElement.dataset.layer=layer||'';SCENES.forEach((s,i)=>{S(s.el,{display:i==c?'block':'none'});if(i==c){s.drawBg(t);s.draw(t-s.start)}});document.body.style.opacity=only!=null?1:cl((TOTAL-t)/.45)};
window.RECTS=()=>SCENES.map(s=>{SCENES.forEach(q=>q.el.style.display=q==s?'block':'none');s.draw(s.dur/2);if(s.kind)return{id:s.id,bg:'navy'};s.draw(0);const q=e=>{const b=s.el.querySelector(e).getBoundingClientRect();return[b.x,b.y,b.width,b.height]};return{id:s.id,bg:s.bg||'navy',icon:s.icon,layout:s.layout,win:q('.win'),ico:q('.ico')}});
