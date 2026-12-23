// Deterministic renderer: window.render(t) draws the exact frame at time t.
const PRE=.55,POST=.6,TR=.9; // voice lead-in, tail, transition length
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k;
const io=k=>{k=cl(k);return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2},out=k=>1-Math.pow(1-cl(k),4);
const back=k=>{k=cl(k);const c=1.7;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
const E=(p,c,h='')=>{const d=document.createElement('div');d.className=c;d.innerHTML=h;p.appendChild(d);return d};
const S=(e,o)=>Object.assign(e.style,o),$=i=>document.getElementById(i);
const svg=(n,s)=>`<svg class="i" viewBox="0 0 24 24" width="${s}" height="${s}">${ICONS[n]}</svg>`;
const P=n=>`assets/plates/${n}.jpg`;
const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const CHECK='<svg class="i" viewBox="0 0 24 24" width="24" height="24" style="stroke-width:4"><path d="M5 13l4 4L19 7"/></svg>';
const CROWN='<svg class="i" viewBox="0 0 24 24" width="18" height="18" style="stroke:currentColor;stroke-width:2.4"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 10H5z"/></svg>';
const PLANS=p=>p==null?'':'<div class="plans">'+['Gratuit','Premium','Corporate'].map((n,i)=>`<span class="${i<p?'no':i==2?'yes corp':'yes'}">${i<p?'✕':i==2?CROWN:'✓'} ${n}</span>`).join('')+'</div>';
let T=0;SCENES.forEach(s=>{s.vo=VO[s.id];s.start=T;s.dur=PRE+s.vo+POST+(s.kind=='outro'?2.4:0);s.voAt=T+PRE;T+=s.dur;s.end=T});
window.TOTAL=T;const N=SCENES.filter(s=>!s.kind).length;

function bg(root){const b=E(root,'bg');const bl=[['#a0646e',.55],['#6e785f',.4],['#2864c8',.5]].map(([c,o])=>{const e=E(b,'blob');S(e,{background:`radial-gradient(circle,${c},transparent 68%)`,opacity:o});return e});
 const g=E(b,'grid'),dots=[...Array(26)].map((_,i)=>{const e=E(b,'dot'),r=3+rnd(i)*7;S(e,{width:r+'px',height:r+'px',opacity:.15+rnd(i+50)*.45});return e});
 return t=>{bl.forEach((e,i)=>S(e,{left:(i*640-150+Math.sin(t*.35+i*2)*170)+'px',top:(i%2?380:-260)+Math.cos(t*.3+i)*130+'px'}));
  g.style.transform=`translate(${(t*14)%90}px,${(t*9)%90}px)`;
  dots.forEach((e,i)=>{const y=((rnd(i+9)*1200-t*(12+rnd(i)*34))%1200+1200)%1200;S(e,{left:rnd(i+3)*2020+Math.sin(t*.6+i)*26+'px',top:y+'px'})})}}

let idx=0;SCENES.forEach((s,si)=>{const r=s.el=E($('view'),'scene '+(s.bg||'navy'));s.drawBg=bg(r);
 if(s.kind){(s.kind=='intro'?intro:outro)(s,r);return}
 s.n=++idx;const F=s.layout=='F';
 const W=F?1500:1290,sc=W/1904,H=Math.round(990*sc)-(F?74:0);
 const wx=F?210:s.layout=='R'?580:50,wy=F?48:(1080-H-46)/2-14;
 const win=E(r,'win');S(win,{left:wx+'px',top:wy+'px',width:W+'px'});
 E(win,'bar',`<i style="background:#ff6159"></i><i style="background:#ffbd2e"></i><i style="background:#28c941"></i><div class="url">darlemploi.dz/dashboard</div><div class="acct">${CROWN}Compte Corporate</div>`);
 const port=E(win,'port');S(port,{height:H+'px'});const st=E(port,'stage');
 st.insertAdjacentHTML('beforeend',`<img class="abs" src="${P('ui_'+s.ui)}">`);
 const clip=E(st,'clip');S(clip,{background:'#f8fafd'});const pages={},fulls={};
 const pg=n=>{const g=E(clip,'abs');g.innerHTML=`<img class="tall" src="${P(n)}">`;pages[n]=g;return g};
 // resolve steps into cumulative states
 let c={page:s.page,scroll:0,cam:[952,495,1],cur:[140-326,s.nav-101],pop:null,popAbs:null,full:null};
 s.k=s.steps.map((q,i)=>{c={...c,pop:null,popAbs:null,...q};c.i=i;return c});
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
 const tipH=([,h])=>`<u>${CHECK}</u><span>${h}</span>`;
 if(F){S(p,{left:'210px',width:'1500px',top:wy+H+46+26+'px',height:'170px'});
  p.innerHTML=`<div class="hd" style="display:flex;align-items:center;gap:26px"><div class="ico" style="width:84px;height:84px;border-radius:26px">${svg(s.icon,44)}</div><div><div class="title" style="font-size:46px">${s.title}</div></div><div style="margin-left:auto">${PLANS(s.plan)}</div><div>${num}</div></div>`;
  const row=E(p,'');S(row,{display:'flex',direction:'rtl',gap:'16px',marginTop:'16px',justifyContent:'flex-start'});tips=s.tips.map(x=>{const e=E(row,'tip',tipH(x));S(e,{fontSize:'26px',padding:'7px 18px 7px 20px'});return e})}
 else{S(p,{left:(s.layout=='R'?56:1384)+'px',width:'484px',top:'0',height:'1000px',display:'flex',flexDirection:'column',justifyContent:'center'});
  p.innerHTML=`<div class="hd">${num}<div class="ico" style="margin:22px 0 26px">${svg(s.icon,58)}</div><div class="title" style="font-size:${s.title.length>17?54:62}px;margin-bottom:${s.plan==null?34:22}px">${s.title}</div>${PLANS(s.plan)}</div>`;
  tips=s.tips.map(x=>{const e=E(p,'tip',tipH(x));S(e,{fontSize:(x[1].replace(/<[^>]+>/g,'').length>=20?27:33)+'px',padding:'12px 22px',marginBottom:'18px',alignSelf:'flex-end',width:'100%'});return e})}
 const wv=s.wave&&E(r,'abs');if(wv)wv.innerHTML=[...Array(34)].map((_,i)=>`<div style="position:absolute;width:14px;border-radius:7px;left:${930+i*22}px;background:linear-gradient(#f2c94c,#f28a52)"></div>`).join('');
 const cf=s.confetti&&E(r,'abs');if(cf)cf.innerHTML=[...Array(110)].map((_,i)=>`<div style="position:absolute;width:${10+rnd(i)*14}px;height:${8+rnd(i+7)*10}px;background:${['#f2c94c','#1b3a78','#fff','#13ce7a','#4f35ee'][i%5]};border-radius:3px"></div>`).join('');
 s.draw=t=>{const v=t-PRE; // time relative to the voice line
  let i=0;while(i<s.k.length-1&&v>=s.k[i+1].t)i++;const a=s.k[Math.max(0,i-1)],b=s.k[i],k=i?io((v-b.t)/.75):1;
  const scr=mix(a.scroll,b.scroll,k);let [x,y,z]=[0,1,2].map(q=>mix(a.cam[q],b.cam[q],k));
  z*=1+.02*Math.sin(v*.5);z=Math.max(z,1.008);const vh=H/sc;x=cl(x,952/z,1896-952/z);y=cl(y,vh/2/z,990-vh/2/z);
  st.style.transform=`translate(${W/2}px,${H/2}px) scale(${sc*z}) translate(${-x}px,${-y}px)`;
  for(const n in pages){const on=n==b.page?(a.page==b.page?1:k):(n==a.page&&k<1?1:0);S(pages[n],{opacity:on,zIndex:n==b.page?2:1,transform:`translateY(${-scr}px)`,display:on?'block':'none'})}
  typed.forEach(o=>{const q=cl((v-o.t)/o.d);S(o.e,{display:q>0?'flex':'none'});const n=Math.ceil(q*o.x.length);o.e.innerHTML=o.x.slice(0,n)+(q<1?'<i style="width:3px;height:26px;background:#f28a52;margin-left:3px"></i>':'')});
  for(const n in fulls){const o=n==b.full?(a.full==b.full?1:cl(k*1.6)):n==a.full?1-k:0;S(fulls[n],{opacity:o,display:o?'block':'none',transform:`scale(${mix(1.06,1,o)})`,transformOrigin:'50% 50%'})}
  let d1=0,d2=0;s.k.forEach((q,j)=>{if(!q.el)return;const st0=q.t+.22,en=(s.k[j+1]||{t:1e9}).t;const o=out((v-st0)/.35)*(1-cl((v-en)/.22));
   if(q.popAbs)d2=Math.max(d2,o);else d1=Math.max(d1,o);const B=q.popAbs||q.pop,g=(B[2]>900?.03:B[2]>350?.055:.13);
   S(q.el,{display:o>.001?'block':'none',opacity:o,left:B[0]+(q.popAbs?0:326)+'px',top:B[1]+(q.popAbs?0:101-scr)+'px',transform:`scale(${1+g*back((v-st0)/.45)*o})`,borderRadius:Math.min(22,B[3]/4)+'px'})});
  S(dim,{opacity:d1*.34});S(dim2,{opacity:d2*.34});
  if(scan){const q=(v-s.scan[0])/(s.scan[1]-s.scan[0]);S(scan,{display:q>0&&q<1?'block':'none',top:330+((q*2)%1)*520-120+'px',opacity:Math.sin(cl(q)*Math.PI)**.4})}
  // cursor travels on a small arc
  const A=a.cur,Bc=b.cur,ck=i?io((v-b.t)/.62):1,arc=Math.sin(ck*Math.PI)*-40;const cx=mix(A[0],Bc[0],ck)+326,isNav=q=>q.i==0;
  const Y=q=>q.cur[1]+101-(isNav(q)||q.full?0:scr);const cy=mix(Y(a),Y(b),ck)+arc;
  let press=0,rp=-1;s.k.forEach(q=>{if(q.click){const e=v-q.click;if(e>-.12&&e<.55){press=Math.max(press,1-Math.abs(cl(e/.12,-1,1)));if(e>0)rp=e/.55}}});
  const e0=v+.15;if(i==0&&e0>0&&e0<.55)rp=e0/.55; // click on the menu entry
  const cs=1/z*1.25;S(cu,{left:cx+'px',top:cy+'px',transform:`scale(${cs*(1-.22*press)})`,transformOrigin:'0 0'});
  S(rip,{display:rp>=0?'block':'none',left:cx-60+'px',top:cy-60+'px',width:'120px',height:'120px',transform:`scale(${out(rp)*1.1})`,opacity:1-cl(rp)});
  // 3D window
  const en=out((t+.1)/1.1),dir=s.layout=='L'?1:-1;const ry=(F?0:dir*(16*(1-en)+2.6))+Math.sin(t*.7)*.9,rx=(F?14:7)*(1-en)+Math.cos(t*.6)*.7;
  win.style.transform=`perspective(2200px) translateY(${(1-en)*80+Math.sin(t*1.1)*5}px) rotateY(${ry}deg) rotateX(${rx}deg) scale(${mix(.9,1,en)})`;
  const hd=p.querySelector('.hd');const h=out((t-.15)/.6);S(hd,{opacity:h,transform:F?`translateY(${(1-h)*50}px)`:`translateX(${dir*(1-h)*90}px)`});
  p.querySelector('.ico').style.transform=`scale(${back((t-.2)/.6)}) rotate(${(1-out((t-.2)/.7))*-90}deg)`;
  p.querySelectorAll('.plans span').forEach((e,j)=>{const q=back((t-.45-j*.13)/.5);S(e,{opacity:cl((t-.45-j*.13)/.2),transform:`scale(${Math.max(0,q)})`})});
  tips.forEach((e,j)=>{const q=v-s.tips[j][0],o=out(q/.4),last=j==s.tips.length-1||v<s.tips[j+1][0];S(e,{opacity:o*(last?1:.62),transform:`translate${F?'Y':'X'}(${(F?1:dir)*(1-back(q/.5))*70}px) scale(${last&&q>0?1.03:1})`})});
  if(wv)[...wv.children].forEach((e,j)=>{const a=cl((v-1.2)/.6)*(1-cl((v-s.vo-.3)/.3)),h=(20+120*Math.abs(Math.sin(v*5.2+j*.55)*Math.sin(v*2.3+j*.23)))*a;S(e,{height:h+'px',top:780-h/2+'px',opacity:a})});
  if(cf){const q=v-s.confetti;S(cf,{display:q>0?'block':'none'});if(q>0)[...cf.children].forEach((e,j)=>{const an=-Math.PI/2+(rnd(j+1)-.5)*2.4,sp=700+rnd(j+2)*1100;S(e,{left:560+Math.cos(an)*sp*q+'px',top:760+Math.sin(an)*sp*q+1500*q*q+'px',transform:`rotate(${q*600*(rnd(j)-.5)}deg) scaleY(${Math.cos(q*9+j)})`})})}
 }});

function intro(s,r){
 const w=E(r,'win');S(w,{left:'460px',top:'300px',width:'1000px'});w.innerHTML=`<img src="${P('landing')}" style="width:1000px;display:block">`;
 const minis=['dash','cand','filtreB','quiz','pre','base'].map((n,i)=>{const m=E(r,'win');S(m,{width:'520px',height:'300px',left:'700px',top:'390px',borderRadius:'20px'});m.innerHTML=`<img src="${P(n)}" style="width:560px;margin-left:-20px">`;return m});
 const q=E(r,'ar abs','عندك شركة…<br><span style="color:#f2c94c">و تحوّس على الناس اللي يليقو بيك؟</span>');S(q,{fontSize:'104px',fontWeight:'900',textAlign:'center',top:'360px',lineHeight:'1.45'});
 const L=E(r,'logobox','<img src="assets/logo.png">');S(L,{position:'absolute',left:'568px',top:'330px'});
 const e=E(r,'ar abs','التوظيف ولّى ساهل');S(e,{fontSize:'78px',fontWeight:'800',textAlign:'center',top:'590px'});
 const x=E(r,'abs','<span class="btn" style="display:inline-block">Espace recruteur</span>');S(x,{textAlign:'center',top:'775px'});
 const cp=E(r,'abs',`<span class="acct" style="font-size:36px;padding:16px 40px;border-radius:50px;gap:16px;margin:0">${CROWN.replace(/"18"/g,'"38"')}Compte Corporate</span>`);S(cp,{textAlign:'center',top:'925px'});
 const im=w; s.draw=t=>{const v=t-PRE;
  const a=out((v+.3)/.6),b=io((v-2.95)/.6);S(q,{opacity:a*(1-b),transform:`scale(${mix(.8,1,back((v+.3)/.7))+b*.6})`,filter:b>0?`blur(${b*14}px)`:'none'});
  S(im,{display:'none'});
  const l=back((v-3.2)/.7);S(L,{opacity:cl((v-3.2)/.2),transform:`scale(${Math.max(l,0)}) translateY(${-60*io((v-4.1)/.6)}px)`});
  const o=out((v-4.5)/.5);S(e,{opacity:o,transform:`translateY(${(1-o)*50}px)`});
  const g=back((v-8.0)/.6);S(x,{opacity:cl((v-8.0)/.2),transform:`scale(${Math.max(0,g)*(1+.025*Math.sin(v*7))})`});
  const cq=back((v-9.7)/.6);S(cp,{opacity:cl((v-9.7)/.2),transform:`scale(${Math.max(0,cq)})`,zIndex:2});
  minis.forEach((m,i)=>{const k=out((v-6.4-i*.14)/.9),col=i%2?1:-1,row=Math.floor(i/2)-1;const X=col*(700+(row==0?70:0)),Y=row*335;
   S(m,{opacity:cl((v-6.4-i*.14)/.2),transform:`perspective(1600px) translate(${X*k}px,${Y*k+Math.sin(v*1.3+i)*9}px) rotateY(${-col*22*k}deg) rotateZ(${col*row*4*k}deg) scale(${mix(.3,1,k)})`,zIndex:0})});
  [q,L,e,x].forEach(n=>n.style.zIndex=2)}}
function outro(s,r){
 const land=E(r,'win');S(land,{left:'410px',top:'130px',width:'1100px'});land.innerHTML=`<img src="${P('landing')}" style="width:1100px;display:block">`;
 const L=E(r,'logobox','<img src="assets/logo.png">');S(L,{position:'absolute',left:'568px',top:'170px'});
 const a=E(r,'ar abs','الدار اللي يتلاقاو فيها الشركات و المواهب');S(a,{fontSize:'66px',fontWeight:'800',textAlign:'center',top:'435px'});
 const u=E(r,'abs','<span class="btn" style="display:inline-block">www.darlemploi.dz</span>');S(u,{textAlign:'center',top:'580px'});
 const z=E(r,'ar abs','وظّف بذكاء!');S(z,{fontSize:'92px',fontWeight:'900',textAlign:'center',top:'730px',color:'#f2c94c'});
 const ics=SCENES.filter(q=>!q.kind).map(q=>{const e=E(r,'ico',svg(q.icon,48));S(e,{position:'absolute',left:'906px',top:'480px',width:'96px',height:'96px',borderRadius:'28px',background:'rgba(255,255,255,.14)',border:'2px solid rgba(255,255,255,.25)',zIndex:0});return e});
 s.draw=t=>{const v=t-PRE;const k=io((v-.2)/.8);S(land,{opacity:1-cl(v/.9),transform:`perspective(1600px) scale(${mix(1,.4,k)}) rotateX(${k*30}deg)`});
  S(L,{opacity:cl((v+.05)/.2),transform:`scale(${Math.max(0,back((v+.05)/.7))})`});
  const o=out((v-1.1)/.5);S(a,{opacity:o,transform:`translateY(${(1-o)*50}px)`});
  S(u,{opacity:cl((v-3.8)/.2),transform:`scale(${Math.max(0,back((v-3.8)/.6))*(1+.02*Math.sin(v*6))})`});
  const y=back((v-6.0)/.6);S(z,{opacity:cl((v-6.0)/.2),transform:`scale(${Math.max(0,y)})`});
  ics.forEach((e,i)=>{const q=out((v-.8-i*.05)/1.1),an=i/ics.length*Math.PI*2+v*.12;S(e,{opacity:cl((v-.8)/.4),transform:`translate(${Math.cos(an)*860*q}px,${Math.sin(an)*468*q}px) scale(${q})`})});
  [L,a,u,z].forEach(n=>n.style.zIndex=2)}}

$('prog').innerHTML=SCENES.map(()=>'<div><i></i></div>').join('');const bars=[...$('prog').querySelectorAll('i')];
const COL={navy:'#1b3a78',light:'#f28a52',orange:'#ef8149',violet:'#4f35c8'};
const badge=(s,o)=>s.icon?`<div class="badge" style="opacity:${o};transform:translateY(-50%) scale(${mix(.7,1,o)})"><div class="ico" style="width:170px;height:170px;border-radius:50px;background:#fff">${svg(s.icon,92).replace('class="i"','class="i" style="stroke:#1b3a78"')}</div><span>${s.title}</span></div>`:`<div class="badge" style="opacity:${o};transform:translateY(-50%)"><div class="logobox"><img src="assets/logo.png"></div></div>`;
// k: 0..1 across the cut. Returns via styles on A (old), B (new) and the overlay.
function trans(ty,A,B,k,s){const a=A.el,b=B.el,ov=$('ov'),h=io(k),C=[COL[B.bg]||COL.navy,'#f28a52','#f2c94c'];let sw=false,mid=Math.sin(cl(k)*Math.PI);
 const bo=cl((mid-.72)/.22);
 if(ty=='whip'||ty=='whipV'){const V=ty=='whipV',d=V?1080:1920,f=V?'by':'bx';$(f+'g').setAttribute('stdDeviation',V?`0 ${mid*46}`:`${mid*70} 0`);const X=V?'Y':'X';
  S(a,{transform:`translate${X}(${-h*d}px)`,filter:`url(#${f})`});S(b,{transform:`translate${X}(${(1-h)*d}px)`,filter:`url(#${f})`});
  ov.innerHTML=[...Array(16)].map((_,i)=>{const p=rnd(i+3),l=500+rnd(i)*900,q=(1-k)*3600-1300+rnd(i+20)*900;return `<div style="position:absolute;${V?`top:${q*.7}px;left:${p*1920}px;height:${l*.6}px;width:${3+rnd(i+8)*9}px`:`left:${q}px;top:${p*1080}px;width:${l}px;height:${3+rnd(i+8)*9}px`};border-radius:9px;opacity:${mid*.85};background:${['#f28a52','#f2c94c','#fff'][i%3]}"></div>`}).join('');return}
 if(ty=='cube'){const o='50% 50% -960px';S(a,{transformOrigin:o,transform:`translateZ(${-mid*500}px) rotateY(${-90*h}deg)`,opacity:h<.5?1:0});S(b,{transformOrigin:o,transform:`translateZ(${-mid*500}px) rotateY(${90-90*h}deg)`,opacity:h<.5?0:1});return}
 if(ty=='zoom'){const e=cl(k*2),g=cl(k*2-1);S(a,{transform:`scale(${1+e*e*e*5})`,filter:`blur(${e*e*16}px)`,opacity:k<.5?1:0});S(b,{transform:`scale(${mix(.45,1,out(g))})`,filter:`blur(${(1-out(g))*14}px)`,opacity:k<.5?0:1});ov.innerHTML=`<div class="abs" style="background:radial-gradient(circle,#fff,rgba(255,255,255,.7) 40%,transparent 80%);opacity:${Math.pow(mid,8)*.8}"></div>`;return}
 if(ty=='spin'){S(a,{transform:`rotate(${h*70}deg) scale(${1+h*1.6})`,filter:`blur(${mid*12}px)`,opacity:1-cl(h*2-.6)});S(b,{transform:`rotate(${(h-1)*70}deg) scale(${mix(1.9,1,h)})`,filter:`blur(${mid*12}px)`,opacity:cl(h*2-.4)});return}
 if(ty=='iris'){const R=out(cl(k*1.15))*1250*(k<1?1:1);const e=io(k);S(b,{clipPath:`circle(${cl(e*1.25-.22,0,1.1)*1200}px at 50% 50%)`});ov.innerHTML=[0,1,2].map(i=>{const q=cl(e*1.25-.22+i*.07,0,1.2)*1200;return `<div style="position:absolute;left:${960-q}px;top:${540-q}px;width:${2*q}px;height:${2*q}px;border-radius:50%;border:${26-i*6}px solid ${C[(i+1)%3]};opacity:${1-i*.2}"></div>`}).join('');return}
 // covering transitions: overlay hides the cut, shows the next section name
 S(a,{opacity:k<.5?1:0});S(b,{opacity:k<.5?0:1});let H='';
 if(ty=='shutter'){for(let i=0;i<12;i++){const q=cl(k*2.6-i*.05),z=cl((k-.55)*2.9-i*.05);H+=`<div style="position:absolute;left:${i*160-1}px;width:162px;top:0;height:1080px;background:${i%2?C[0]:'#234b98'};transform-origin:50% ${i%2?0:100}%;transform:scaleY(${k<.55?io(q):1-io(z)})"></div>`}}
 if(ty=='slash'){for(let i=0;i<4;i++){const q=k<.55?io(cl(k*2.4-i*.09)):1,z=io(cl((k-.52)*2.7-(3-i)*.09));H+=`<div style="position:absolute;left:-700px;width:3300px;top:-20px;height:1120px;background:${['#f2c94c','#f28a52','#fff',C[0]][i]};transform:translateX(${mix(-3400,0,q)+z*3400}px) skewX(-22deg)"></div>`}}
 if(ty=='tiles'){for(let y=0;y<6;y++)for(let x=0;x<10;x++){const d=(x+y)/14*.35,q=io(cl(k*2.7-d*1.3)),z=io(cl((k-.52)*3.1-d*1.4));H+=`<div style="position:absolute;left:${x*192-1}px;top:${y*180-1}px;width:194px;height:182px;background:${(x+y)%2?C[0]:'#f0f0ff22'};background-color:${(x+y)%2?C[0]:'#234b98'};transform:perspective(700px) rotateY(${(1-q)*90+z*90}deg) scale(${q*(1-z*.4)});opacity:${q>0&&z<1?1:0}"></div>`}}
 if(ty=='wave'){const mk=(p,c,am)=>{let d='';const y=mix(1300,-260,p);for(let x=0;x<=1920;x+=40)d+=`L${x} ${y+Math.sin(x/210+k*9+am)*70}`;return `<path d="M0 ${k<.5?2000:-1500} ${d} L1920 ${k<.5?2000:-1500}Z" fill="${c}"/>`};
  H='<svg class="abs" width="1920" height="1080" viewBox="0 0 1920 1080">'+['#f2c94c','#f28a52',C[0]].map((c,i)=>k<.5?mk(io(cl(k*2.4-i*.1)),c,i):mk(io(cl((k-.5)*2.4-(2-i)*.1)),c,i)).join('')+'</svg>'}
 ov.innerHTML=H+badge(B,bo)}

window.render=t=>{$('ov').innerHTML='';let c=SCENES.findIndex(s=>t<s.end);if(c<0)c=SCENES.length-1;
 let A=null,B=null,k=0;for(let i=1;i<SCENES.length;i++){const q=t-SCENES[i].start;if(Math.abs(q)<TR/2){A=SCENES[i-1];B=SCENES[i];k=q/TR+.5;c=i}}
 SCENES.forEach(s=>{const on=A?(s==A||s==B):s==SCENES[c];S(s.el,{display:on?'block':'none',transform:'',filter:'',clipPath:'',opacity:1,transformOrigin:'',zIndex:s==B?2:1});if(on){s.drawBg(t);s.draw(t-s.start)}});
 if(A)trans(TRANS[c],A,B,k);
 bars.forEach((e,i)=>e.style.width=cl((t-SCENES[i].start)/SCENES[i].dur)*100+'%');
 const o=SCENES[SCENES.length-1].end;document.body.style.opacity=Math.min(cl(t/.35),cl((TOTAL-t)/.5))};
window.CUES=()=>({total:TOTAL,vo:SCENES.map(s=>[s.id,s.voAt]),cuts:SCENES.slice(1).map((s,i)=>[s.start,TRANS[i+1]]),clicks:SCENES.flatMap(s=>s.kind?[]:[s.voAt-.15,...s.steps.filter(q=>q.click).map(q=>s.voAt+q.click)]),pops:SCENES.flatMap(s=>s.kind?[]:s.tips.map(q=>s.voAt+q[0])),scan:SCENES.filter(s=>s.scan).map(s=>s.voAt+s.scan[0]),confetti:SCENES.filter(s=>s.confetti).map(s=>s.voAt+s.confetti)});
