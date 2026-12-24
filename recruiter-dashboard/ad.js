// Fast advertising cut of the 16:9 film (index.html?ad=1): new voice-over (ad.json), punchier timing, one big keyword at a time.
// The changes of section and the opening/closing scenes are rendered in Blender (see blender/ and build_ad.sh).
window.ADV=new URLSearchParams(location.search).get('ad');
if(ADV){document.documentElement.classList.add('adm');
 // per section: [step index in scenes.js, new time, overrides] + keywords [time, text]
 const A={
 dashboard:[[[0,0],[1,.45],[2,2.1],[3,2.75],[4,4.0],[5,6.0]],[[.2,"Dès<br>l'ouverture"],[2.1,'Offres'],[2.75,'Candidatures'],[4,'Analyse IA'],[6,'Recrutements']]],
 offres:[[[0,0],[1,.35],[2,1.5],[3,2.6],[4,3.85,{click:4.95}]],[[.15,'Sous<br>contrôle'],[1.5,'Candidats'],[2.6,'Score<br>de match'],[3.8,'Modifiée<br>en 1 clic']]],
 candidatures:[[[0,0],[1,.2],[2,.7],[3,2.6,{click:3.05,pop:[1064,484,64,62],cur:[1096,520],cam:[1450,430,1.75]}],[5,4.6,{click:5.15,pop:[1333,484,57,62],cur:[1362,520],cam:[1450,430,1.75]}],[7,5.6,{cur:[1300,780],cam:[1110,520,1.06]}],[6,7.55,{click:8.1,pop:[1386,592,57,62],cur:[1414,628]}],[7,8.5,{cur:[1300,780],cam:[1110,520,1.06]}]],[[.15,'Les meilleurs en tête'],[2.6,'Le CV, ouvert'],[4.7,"E-mail d'acceptation"],[6.15,'Entretien à organiser'],[7.55,'E-mail de refus']]],
 filtre:[[[0,0],[1,.45],[2,2.3],[3,3.6,{click:3.5}],[4,4.1],[5,5.4],[6,6.0],[7,7.0]],[[.3,"L'IA<br>en scène"],[2.4,'Chaque<br>CV lu'],[4.05,'Un score'],[5.4,'Points<br>forts'],[6.1,'Points<br>faibles'],[7.05,'Sa reco']]],
 publier:[[[0,0],[1,.75],[3,2.1],[4,2.8],[5,3.3],[7,3.9,{click:4.3}]],[[.1,'Un poste<br>à pourvoir ?'],[1.25,'Métier'],[2.1,'Wilaya'],[2.8,'Contrat'],[3.3,'Description'],[4.1,'En ligne']]],
 abonnement:[[[0,0],[1,2.7],[2,4.85],[3,6.2],[4,8.6],[5,10.4],[6,13.45]],[[.2,'À chacun sa formule'],[2.75,'Gratuit'],[4.9,'Premium'],[8.6,'Corporate'],[13.5,"Annonces à l'unité"]]],
 profil:[[[0,0],[1,2.55],[2,3.25],[4,4.1]],[[.15,'Votre<br>image'],[2.6,'Logo'],[3.3,'Secteur'],[4.1,'Présentation'],[5.35,'Votre<br>vitrine']]],
 repertoire:[[[0,0],[1,.3],[2,1.5,{click:1.75}],[3,2.05],[4,2.4]],[[.1,'Tous<br>vos CV'],[1.6,'Filtrez.'],[2.1,'Triez.'],[2.48,'Trouvez.']]],
 base:[[[0,0],[1,.3],[2,1.25,{click:1.55}],[4,2.1]],[[.1,"Il n'a pas postulé ?"],[1.32,'Allez le chercher.']]],
 oral:[[[0,0],[1,.35],[2,2.25]],[[.1,'Écoutez-les'],[2.4,'Avant la<br>rencontre']]],
 quiz:[[[0,0],[1,2.95],[2,3.85],[3,4.6,{click:4.85}],[4,5],[5,6]],[[.2,'Leurs<br>compétences'],[3.15,'La note'],[3.95,'Le<br>classement'],[4.95,"L'analyse<br>de l'IA"]]],
 preselection:[[[0,0],[1,.4],[2,1.85],[3,2.75,{click:3.25}]],[[.15,'Vos meilleurs candidats'],[1.2,'Classés'],[1.9,'Comparés'],[2.8,'Prêts à être choisis']]],
 parametres:[[[0,0],[1,.05],[2,.7,{click:.98}],[5,1.6]],[[.05,'Français'],[.8,'Arabe'],[1.7,'Toute<br>votre équipe']]]};
 const X={filtre:{scan:[2.35,3.6]},publier:{confetti:4.4,type:[[1.25,.6,[190,448,1190,50],'Commercial(e) terrain'],[1.75,.3,[190,598,520,46],'Commerce & Vente'],[2.2,.45,[830,598,520,46],'25 - Constantine']]},
  // the green tick / red cross send an e-mail (illustrative texts)
  candidatures:{mails:[{t:5.25,end:7.45,ok:1,to:'Yasmine Khelifi',sub:'Votre candidature est retenue',txt:'Bonjour Yasmine,<br>Votre profil nous a convaincus. Nous souhaitons vous rencontrer.',chip:'Entretien à organiser',sent:6.9},{t:8.2,end:99,to:'Karim Belaid',sub:'Réponse à votre candidature',txt:"Bonjour Karim,<br>Merci pour l'intérêt porté à notre offre. Nous ne donnons pas suite à votre candidature.",sent:9.35}]}};
 SCENES.forEach(s=>{s.vo='ad/'+s.id;if(!A[s.id]){s.kind='a'+(s.id=='hook'?'hook':'outro');if(s.id=='outro')s.post=2.5;return}
  const src=s.steps;s.steps=A[s.id][0].map(([i,t,o])=>({...src[i],...(src[i].click&&!(o&&o.click)?{click:null}:{}),t,...o}));if(s.id=='parametres')s.steps[3].page='team';
  const L=s.steps[s.steps.length-1];s.steps.push({t:VO[s.vo]-.32,cur:L.cur}); // clear the highlight before leaving
  s.keys=A[s.id][1];s.tips=s.keys;Object.assign(s,X[s.id]||{})});
 SCENES[0].pre=.25}
Object.assign(ICONS,{mok:'<path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/><path d="m16 19 2 2 4-4"/>',mno:'<path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h9"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/><path d="m17 17 4 4"/><path d="m21 17-4 4"/>',cal:'<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/>'});
// satin backdrop filmed in Blender (blender/silk.py), 240-frame loop
window.adBg=(b,th)=>{const im=new Image();b.appendChild(im);let c=0;return t=>{const f=Math.round(t*30)%240+1;if(f!=c){c=f;im.src=`build/ad/silk/${th}30/${String(f).padStart(4,'0')}.jpg`;(window.WAIT??=[]).push(im.decode().catch(()=>{}))}}};
// e-mail sheets of the Candidatures section
window.adMails=(s,r)=>{const L=s.mails.map(m=>{const c=m.ok?'#12b76a':'#d92d4a',e=E(r,'mail',`<div class="mh" style="background:${c}">${svg(m.ok?'mok':'mno',46)}<div><small>E-MAIL ${m.ok?"D'ACCEPTATION":'DE REFUS'}</small><b>${m.sub}</b></div></div><div class="mb"><div class="to"><i>À</i>${m.to}</div><p>${m.txt}</p>${m.chip?`<div class="chip">${svg('cal',34)}${m.chip}</div>`:''}<div class="snd" style="background:${c}"><span>Envoyer</span><span>✓ Envoyé</span></div></div>`);return{e,m,sp:e.querySelectorAll('.snd span')}});
 return v=>L.forEach(({e,m,sp})=>{const a=sm((v-m.t)/.62),b=sm((v-m.end+.45)/.5),k=sm((v-m.sent)/.22);S(e,{display:a>0&&b<1?'block':'none',opacity:cl(a*1.6)*(1-b),transform:`perspective(1500px) translate(${(1-a)*300+b*420}px,${(1-a)*170-b*330+Math.sin(v*1.6)*5}px) rotateY(${-9-(1-a)*52+b*30}deg) rotateX(${4+(1-a)*24}deg) rotateZ(${b*9}deg) scale(${mix(.45,1,a)*(1-.45*b)})`});S(sp[0],{opacity:1-k});S(sp[1],{opacity:k})})};
// keyword panel: replaces the check-list, one big word at a time, in time with the voice
window.adPanel=(s,p,F)=>{[...p.children].slice(1).forEach(e=>e.remove());const k=E(p,'kw');const L=s.keys.map(([t,h])=>{const e=E(k,'',h),n=Math.max(...h.split('<br>').map(x=>x.length));S(e,{fontSize:(F?76:Math.min(96,Math.floor(478/(n*.62))))+'px'});return{e,t}});
 if(F){S(k,{marginTop:'8px',height:'96px'});p.querySelector('.title').style.fontSize='44px'}else{S(k,{marginTop:s.plan==null?'10px':'22px'});p.querySelector('.title').style.fontSize=s.title.length>17?'44px':'50px'}
 s.kw=v=>L.forEach(({e,t},i)=>{const n=L[i+1]?L[i+1].t:99,a=sm((v-t+.1)/.3),b=sm((v-n+.16)/.22);S(e,{opacity:a*(1-b),transform:`translateY(${(1-a)*46-b*40}px)`,filter:a<1||b>0?`blur(${((1-a)+b)*7}px)`:''})})};
const seq=(r,dir,n)=>{const im=new Image();S(im,{position:'absolute',left:0,top:0,width:'1920px',height:'1080px'});r.appendChild(im);let cur=0;return f=>{f=Math.min(n,Math.max(1,f));if(f!=cur){cur=f;im.src=`build/ad/${dir}/${String(f).padStart(4,'0')}.jpg`;(window.WAIT??=[]).push(im.decode().catch(()=>{}))}return im}};
const line=(r,h,top,size,css={})=>{const e=E(r,'at',h);S(e,{top:top+'px',fontSize:size+'px',...css});return(v,a,b=99)=>{const q=sm((v-a+.1)/.3),z=sm((v-b+.14)/.2);S(e,{opacity:q*(1-z),transform:`scale(${mix(1.25,1,q)-z*.08})`,filter:q<1||z>0?`blur(${((1-q)+z)*9}px)`:''})}};
const fade=(r,h,top,size,css={})=>{const e=E(r,'at',h);S(e,{top:top+'px',fontSize:size+'px',...css});const L=[...e.querySelectorAll('w')];return(v,ts,b=99)=>{const z=sm((v-b+.2)/.28);S(e,{opacity:1-z,transform:`scale(${1+z*.06})`,filter:z>0?`blur(${z*10}px)`:'',display:v>ts[0]-.2&&z<1?'block':'none'});L.forEach((w,i)=>{const q=sm((v-ts[i]+.12)/.45);S(w,{display:'inline-block',whiteSpace:'pre',opacity:q,transform:`translateY(${(1-q)*46}px)`,filter:q<1?`blur(${(1-q)*12}px)`:''})})}};
window.ahook=(s,r)=>{const pic=seq(r,'hook',262),a=fade(r,'<w>Recruter,</w>',425,176),b=fade(r,'<w>ce n\u2019est pas </w><w style="color:#ff9f68">chercher.</w>',440,132),c=fade(r,'<w>C\u2019est </w><w style="color:#f7d264">choisir.</w>',850,146),
 d=fade(r,'<w>L\u2019espace </w><w>recruteur</w>',742,84),e=fade(r,`<w><span class="acct" style="font-size:44px;padding:18px 48px;border-radius:60px;gap:18px;margin:0;-webkit-text-stroke:.8px;text-shadow:none">${CROWN.replace(/"18"/g,'"44"')}Version Corporate</span></w>`,890,44);
 s.draw=t=>{const v=t-s.pre,im=pic(Math.round(t*30)+1);a(v,[.02],.98);b(v,[.98,1.3],2.08);c(v,[2.08,2.3],3.3);d(v,[4.62,5.05]);e(v,[6.05])}};
window.aoutro=(s,r)=>{const pic=seq(r,'outro',268),a=fade(r,'<w>Moins </w><w>de tri,</w>',655,100),b=fade(r,'<w>plus de </w><w style="color:#f7d264">talents.</w>',775,100),c=fade(r,'<w>Inscrivez-vous </w><w>sur</w>',668,64),d=fade(r,'<w><span class="btn" style="display:inline-block;font-size:84px;padding:34px 96px;-webkit-text-stroke:2px;text-shadow:none">darlemploi.dz</span></w>',775,84);
 s.draw=t=>{const v=t-s.pre,im=pic(Math.round((t+.6)*30)+1);a(v,[1.12,1.35],2.95);b(v,[1.82,2.1],2.95);c(v,[2.98,3.55]);d(v,[3.95])}};
