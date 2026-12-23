// Fast advertising cut of the 16:9 film (index.html?ad=1): new voice-over (ad.json), punchier timing, one big keyword at a time.
// The changes of section and the opening/closing scenes are rendered in Blender (see blender/ and build_ad.sh).
window.ADV=new URLSearchParams(location.search).get('ad');
if(ADV){document.documentElement.classList.add('adm');
 // per section: [step index in scenes.js, new time, overrides] + keywords [time, text]
 const A={
 dashboard:[[[0,0],[1,.4],[2,2.25],[3,3.1],[4,4.45],[5,6.4]],[[.3,'Tout.<br>Ici.'],[2.25,'Offres'],[3.1,'Candidatures'],[4.45,'Analyse IA'],[6.4,'Recrutements']]],
 offres:[[[0,0],[1,.35],[2,2.05],[3,3],[4,3.95,{click:5.6}]],[[.9,'Sous<br>contrôle'],[2.05,'Candidatures'],[3,'Score<br>de match'],[3.95,'Modifié en<br>1 clic']]],
 candidatures:[[[0,0],[1,.25],[2,.95],[3,2,{click:2.6}],[4,3.05,{click:3.35}],[5,3.85,{click:4.15}],[6,4.65,{click:4.95}],[7,5.55]],[[.35,'Les meilleurs devant'],[2,'CV ouvert'],[3.05,'Message envoyé'],[3.85,'Accepté'],[4.65,'Refusé'],[5.55,"C'est réglé !"]]],
 filtre:[[[0,0],[1,.5],[2,1.95],[3,3.15,{click:3.1}],[4,3.75],[5,5],[6,6.1],[7,7.15]],[[.8,"L'IA<br>en action"],[2.2,'CV lus'],[3.75,'Un score'],[5,'Points<br>forts'],[6.1,'Points<br>faibles'],[7.15,'La<br>reco']]],
 publier:[[[0,0],[1,.8],[3,2.2],[4,3.25],[5,4.1],[7,4.95,{click:5.6}]],[[.3,'Un poste<br>à pourvoir ?'],[1.4,'Métier'],[2.2,'Wilaya'],[3.25,'Contrat'],[4.1,'Description'],[5.35,'Publié !']]],
 abonnement:[[[0,0],[1,1.35],[2,3.45],[3,4.75],[4,7.45],[5,9.4],[6,12.55]],[[.2,'À chacun sa formule'],[1.35,'Gratuit'],[3.45,'Premium'],[7.45,'Corporate'],[12.55,"Annonces à l'unité"]]],
 profil:[[[0,0],[1,1.95],[2,2.65],[4,3.35]],[[.2,'Soyez vus'],[1.95,'Logo'],[2.65,'Secteur'],[3.35,'Présentation'],[4.55,'Votre<br>vitrine']]],
 repertoire:[[[0,0],[1,.4],[2,1.65,{click:2}],[3,2.5],[4,3.15]],[[.3,'Tous<br>vos CV'],[1.75,'Filtrez.'],[2.5,'Triez.'],[3.2,'Trouvé !']]],
 base:[[[0,0],[1,.4],[2,1.85,{click:2.25}],[4,3]],[[.3,"Il n'a pas postulé ?"],[1.95,'Allez le chercher !']]],
 oral:[[[0,0],[1,.35],[2,1.65]],[[.15,'Écoutez-les'],[1.7,"Avant<br>l'entretien"]]],
 quiz:[[[0,0],[1,.7],[2,1.7],[3,2.35,{click:2.65}],[4,2.75],[5,3.35]],[[.05,'Testez-les'],[1.05,'La note'],[1.75,'Le<br>classement'],[2.75,"L'analyse<br>de l'IA"]]],
 preselection:[[[0,0],[1,.45],[2,1.75],[3,2.6,{click:3.3}]],[[.2,'Vos meilleurs candidats'],[1.15,'Classés'],[1.8,'Comparés'],[2.65,'Choisis !']]],
 parametres:[[[0,0],[1,.1],[2,.75,{click:1}],[5,1.55]],[[.05,'Français'],[.8,'Arabe'],[1.6,'Toute<br>votre équipe']]]};
 const X={filtre:{scan:[1.95,3.15]},publier:{confetti:5.7,type:[[1.2,.6,[190,448,1190,50],'Commercial(e) terrain'],[1.8,.3,[190,598,520,46],'Commerce & Vente'],[2.35,.45,[830,598,520,46],'25 - Constantine']]}};
 SCENES.forEach(s=>{s.vo='ad/'+s.id;if(!A[s.id]){s.kind='a'+(s.id=='hook'?'hook':'outro');if(s.id=='outro')s.post=2.3;return}
  const src=s.steps;let full=null;s.steps=A[s.id][0].map(([i,t,o])=>({...src[i],...(src[i].click&&!(o&&o.click)?{click:null}:{}),t,...o}));if(s.id=='parametres')s.steps[3].page='team';
  s.keys=A[s.id][1];s.tips=s.keys;Object.assign(s,X[s.id]||{})});
 SCENES[0].pre=.05}
// keyword panel: replaces the check-list, one big word at a time, in time with the voice
window.adPanel=(s,p,F)=>{[...p.children].slice(1).forEach(e=>e.remove());const k=E(p,'kw');const L=s.keys.map(([t,h])=>{const e=E(k,'',h),n=Math.max(...h.split('<br>').map(x=>x.length));S(e,{fontSize:(F?76:Math.min(96,Math.floor(478/(n*.62))))+'px'});return{e,t}});
 if(F){S(k,{marginTop:'8px',height:'96px'});p.querySelector('.title').style.fontSize='44px'}else{S(k,{marginTop:s.plan==null?'10px':'22px'});p.querySelector('.title').style.fontSize=s.title.length>17?'44px':'50px'}
 s.kw=v=>L.forEach(({e,t},i)=>{const n=L[i+1]?L[i+1].t:99,a=sm((v-t+.1)/.3),b=sm((v-n+.16)/.22);S(e,{opacity:a*(1-b),transform:`translateY(${(1-a)*46-b*40}px)`,filter:a<1||b>0?`blur(${((1-a)+b)*7}px)`:''})})};
const seq=(r,dir,n)=>{const im=new Image();S(im,{position:'absolute',left:0,top:0,width:'1920px',height:'1080px'});r.appendChild(im);let cur=0;return f=>{f=Math.min(n,Math.max(1,f));if(f!=cur){cur=f;im.src=`build/ad/${dir}/${String(f).padStart(4,'0')}.jpg`;(window.WAIT??=[]).push(im.decode())}return im}};
const line=(r,h,top,size,css={})=>{const e=E(r,'at',h);S(e,{top:top+'px',fontSize:size+'px',...css});return(v,a,b=99)=>{const q=sm((v-a+.1)/.3),z=sm((v-b+.14)/.2);S(e,{opacity:q*(1-z),transform:`scale(${mix(1.25,1,q)-z*.08})`,filter:q<1||z>0?`blur(${((1-q)+z)*9}px)`:''})}};
window.ahook=(s,r)=>{const pic=seq(r,'hook',150),sh=E(r,'abs'),a=line(r,'Vous recrutez ?',425,170),b=line(r,'Arrêtez de <span style="color:#f28a52">chercher.</span>',435,150),c=line(r,'Commencez à <span style="color:#f2c94c">choisir !</span>',845,138),
 d=line(r,'L\u2019espace recruteur',735,84),e=line(r,`<span class="acct" style="font-size:44px;padding:18px 48px;border-radius:60px;gap:18px;margin:0;-webkit-text-stroke:.8px;text-shadow:none">${CROWN.replace(/"18"/g,'"44"')}Version Corporate</span>`,885,44);
 s.draw=t=>{const v=t-s.pre,im=pic(Math.round(t*30)+1);im.style.transform=`scale(${1+.03*sm((t-4.9)/4)})`;S(sh,{background:'radial-gradient(62% 46% at 50% 50%,rgba(10,27,74,.8),rgba(10,27,74,.45) 60%,transparent)',opacity:1-sm((v-2.2)/.4)});a(v,-.3,1.18);b(v,1.18,2.38);c(v,2.38,3.9);d(v,5.4);e(v,6.5)}};
window.aoutro=(s,r)=>{const pic=seq(r,'outro',110),a=line(r,'Moins de tri,',640,104),b=line(r,'plus de <span style="color:#f2c94c">talents.</span>',765,104),c=line(r,'Inscrivez-vous sur',660,66),d=line(r,'<span class="btn" style="display:inline-block;font-size:84px;padding:36px 96px;-webkit-text-stroke:2px;text-shadow:none">darlemploi.dz</span>',775,84);
 s.draw=t=>{const v=t-s.pre,im=pic(Math.round((t+.5)*30)+1);im.style.transform=`scale(${1+.035*sm((t-3)/5)})`;a(v,1.08,3.05);b(v,1.95,3.05);c(v,3.11);d(v,3.95);r.lastChild.firstChild.style.transform=`scale(${1+.022*Math.sin(Math.max(0,v-4.6)*5.5)})`}};
