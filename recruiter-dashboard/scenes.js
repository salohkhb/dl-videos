// Every section of the recruiter dashboard. Times (t) are seconds after the voice line starts.
// Coordinates are in page pixels (pop/cur) - they follow the scroll automatically.
// layout: R = window right, L = window left, F = full width with captions below.
// plan: lowest subscription that includes the section, as listed on the platform's Abonnement page
// (0 Gratuit, 1 Premium, 2 Corporate). Sections that page does not list have no plan badge.
window.SCENES=[
{id:'hook',kind:'intro'},
{id:'dashboard',plan:0,icon:'layout-dashboard',title:'Tableau de bord',ui:'dash',page:'dash',layout:'R',bg:'navy',nav:167,steps:[
 {t:0},
 {t:1.2,cam:[1110,440,1.18],cur:[270,340]},
 {t:3.6,pop:[108,184,316,316],cur:[300,400]},
 {t:4.6,pop:[457,184,316,316],cur:[650,400]},
 {t:5.8,pop:[804,184,314,316],cur:[1000,400]},
 {t:7.7,pop:[1151,184,317,316],cur:[1350,400]},
 {t:9.4,scroll:520,cam:[1000,520,1.18],cur:[620,820],pop:[108,551,893,822]}],
 tips:[[1.4, "Tout est là"], [3.6, "Offres et candidatures"], [5.8, "Profils analysés par l'IA"], [9.4, "Derniers candidats"]]},
{id:'offres',plan:0,icon:'briefcase',title:'Mes offres',ui:'offres',page:'offres',layout:'L',bg:'light',nav:227,steps:[
 {t:0},
 {t:.9,cam:[660,480,1.35],pop:[119,168,424,594],cur:[330,330]},
 {t:3.3,cam:[660,580,1.75],pop:[167,477,154,113],cur:[260,560]},
 {t:6.1,pop:[340,477,154,113],cur:[430,560]},
 {t:8.5,cam:[660,680,1.75],pop:[336,636,160,82],cur:[374,682],click:9.5}],
 tips:[[0.9, "Toutes vos annonces"], [3.3, "Nombre de candidatures"], [6.1, "Score de match"], [8.6, "Modifier ou supprimer"]]},
{id:'candidatures',plan:0,icon:'users',title:'Candidatures',ui:'cand',page:'cand',layout:'F',bg:'navy',nav:287,steps:[
 {t:0},
 {t:.8,scroll:200,cam:[1110,520,1.12],cur:[500,560]},
 {t:3.4,pop:[905,362,150,713],cur:[985,520]},
 {t:5.8,scroll:200,cam:[1450,360,1.75],pop:[1064,382,64,62],cur:[1096,418],click:6.4},
 {t:7.0,pop:[1228,382,58,62],cur:[1257,418],click:7.5},
 {t:8.2,pop:[1333,382,57,62],cur:[1362,418],click:8.6},
 {t:9.0,pop:[1386,382,57,62],cur:[1414,418]},
 {t:9.9,cam:[1110,520,1.05],cur:[1200,700]}],
 tips:[[1.0, "Candidats par offre"], [3.4, "Classés par match"], [6.0, "CV et message"], [8.3, "Accepter ou refuser"]]},
{id:'filtre',plan:1,icon:'cpu',title:'Filtre IA',ui:'filtre',page:'filtreA',layout:'R',bg:'violet',nav:407,scan:[3.0,5.4],steps:[
 {t:0},
 {t:1.4,scroll:134,cam:[1110,560,1.12],cur:[1000,430]},
 {t:3.0,pop:[108,436,1359,555],cur:[1408,491]},
 {t:5.6,page:'filtreB',scroll:300,cam:[1110,560,1.14],pop:null,cur:[1408,491],click:5.4},
 {t:6.8,scroll:430,pop:[570,570,430,285],cur:[800,700],cam:[1110,420,1.3]},
 {t:8.1,scroll:496,pop:[128,866,632,370],cur:[450,1000],cam:[900,600,1.35]},
 {t:9.2,pop:[790,866,650,410],cur:[1100,1000],cam:[1400,600,1.35]},
 {t:10.3,scroll:430,pop:[1010,570,430,165],cur:[1250,660],cam:[1450,360,1.5]}],
 tips:[[3.0, "L'IA lit les CV pour vous"], [6.8, "Un score par candidat"], [8.1, "Points forts et faibles"], [10.3, "Une recommandation"]]},
{id:'publier',plan:0,icon:'circle-plus',title:'Publier une offre',ui:'post',page:'post',layout:'L',bg:'orange',nav:552,confetti:9.85,
 type:[[1.7,.8,[190,448,1190,50],'Commercial(e) terrain'],[2.8,.5,[190,598,520,46],'Commerce & Vente'],[3.6,.5,[830,598,520,46],'25 - Constantine']],steps:[
 {t:0},
 {t:1.4,scroll:260,cam:[1110,420,1.16],pop:[158,400,1260,120],cur:[420,475]},
 {t:2.6,pop:[158,550,622,116],cur:[420,625]},
 {t:3.3,pop:[796,550,622,116],cur:[1100,625]},
 {t:4.1,pop:[158,686,622,116],cur:[420,762]},
 {t:5.4,scroll:830,cam:[1110,560,1.15],pop:[158,838,1260,392],cur:[700,1040]},
 {t:6.9,scroll:1180,pop:[158,1265,1260,460],cur:[700,1420]},
 {t:8.1,scroll:1260,cam:[1050,720,1.2],pop:[160,1956,626,104],cur:[470,2010],click:9.7}],
 tips:[[1.7, "Poste et secteur"], [3.3, "Wilaya et contrat"], [5.4, "Description et exigences"], [8.2, "Publier l'offre"]]},
{id:'abonnement',icon:'gem',title:'Abonnement',ui:'abo',page:'abo',layout:'F',bg:'navy',nav:612,steps:[
 {t:0},
 {t:1.9,cam:[1110,500,1.1],pop:[108,24,426,774],cur:[380,300]},
 {t:5.2,pop:[572,24,430,790],cur:[840,300]},
 {t:6.5,cam:[1110,560,1.3],pop:[602,472,300,78],cur:[860,512]},
 {t:9.4,cam:[1110,500,1.1],pop:[1040,18,430,800],cur:[1300,300]},
 {t:11.5,cam:[1350,600,1.3],pop:[1068,545,320,112],cur:[1330,600]},
 {t:15.1,scroll:910,cam:[1110,560,1.14],pop:[108,1231,1361,534],cur:[800,1520]}],
 tips:[[1.9, "Gratuit : l'essentiel"], [5.2, "Premium : + IA et CV"], [9.4, "Corporate : complet"], [15.1, "Annonces à l'unité"]]},
{id:'profil',icon:'building-2',title:'Profil Entreprise',ui:'profil',page:'profil',layout:'R',bg:'light',nav:672,steps:[
 {t:0},
 {t:2.3,cam:[800,480,1.4],pop:[155,228,240,315],cur:[290,370]},
 {t:3.2,cam:[1350,430,1.4],pop:[930,240,490,116],cur:[1180,310]},
 {t:4.2,cam:[1000,600,1.3],pop:[428,526,490,116],cur:[700,595]},
 {t:5.3,scroll:200,cam:[1110,560,1.14],pop:[155,685,1264,212],cur:[700,790]}],
 tips:[[0.8, "Votre vitrine"], [2.3, "Logo et secteur"], [4.2, "Ville et présentation"], [6.7, "Visible par les candidats"]]},
{id:'repertoire',plan:1,icon:'book-open',title:'Répertoire CV',ui:'rep',page:'rep',layout:'L',bg:'navy',nav:406,steps:[
 {t:0},
 {t:.8,scroll:330,cam:[1110,560,1.1],cur:[700,800]},
 {t:2.5,scroll:120,cam:[1110,470,1.18],pop:[108,342,1360,203],cur:[300,403],click:3.0},
 {t:3.5,pop:[985,650,190,480],cur:[1080,740]},
 {t:4.4,scroll:620,cam:[1110,560,1.12],cur:[400,1330],pop:[110,1258,1330,151]}],
 tips:[[0.8, "Tous les CV reçus"], [2.5, "Filtrer"], [3.5, "Trier par score IA"], [4.4, "Le bon profil, vite"]]},
{id:'base',icon:'database',title:'Base de CV',ui:'base',page:'base',layout:'F',bg:'orange',nav:466,steps:[
 {t:0},
 {t:.9,cam:[1110,440,1.1],cur:[500,257]},
 {t:2.5,pop:[108,197,1360,128],cur:[400,262],click:2.9},
 {t:4.0,scroll:380,cur:[800,900]},
 {t:5.1,scroll:760,cur:[700,1000],pop:[570,1114,434,312]}],
 tips:[[0.4, "N'attendez plus"], [2.5, "Cherchez dans toute la plateforme"], [5.0, "Même sans candidature"]]},
{id:'oral',plan:2,icon:'mic',title:'Présentations orales',ui:'oral',page:'oral',layout:'R',bg:'violet',nav:526,wave:true,steps:[
 {t:0},
 {t:.9,cam:[1110,400,1.2],pop:[102,158,1370,156],cur:[600,250]},
 {t:2.6,pop:[102,357,1370,100],cur:[1300,405]}],
 tips:[[0.7, "Présentation orale"], [1.7, "Communication"], [2.8, "Confiance en soi"]]},
{id:'quiz',plan:2,icon:'award',title:'Résultats Quiz',ui:'quiz',page:'quiz',layout:'L',bg:'light',nav:586,steps:[
 {t:0},
 {t:1.0,scroll:230,cam:[1110,560,1.14],pop:[632,581,182,550],cur:[720,650]},
 {t:3.0,pop:[1080,581,150,550],cur:[1150,650]},
 {t:3.8,cam:[1350,480,1.3],pop:[1264,600,185,96],cur:[1356,655],click:4.15},
 {t:4.25,full:'modal',cam:[952,300,1.35],cur:[330,170],popAbs:[505,226,296,100]},
 {t:5.3,cam:[952,740,1.45],popAbs:[560,684,798,264],cur:[640,740]}],
 tips:[[1.0, "La note de chacun"], [2.9, "Le classement"], [4.2, "L'analyse de l'IA"], [5.3, "Réponse par réponse"]]},
{id:'preselection',plan:2,icon:'star',title:'Présélection',ui:'pre',page:'pre',layout:'F',bg:'navy',nav:646,steps:[
 {t:0},
 {t:.7,scroll:260,cam:[1110,520,1.1],pop:[108,351,1360,205],cur:[500,470]},
 {t:2.9,scroll:560,pop:[139,625,1296,528],cur:[700,800]},
 {t:4.0,scroll:560,cam:[1420,430,1.6],pop:[1098,645,190,52],cur:[1190,672],click:4.8}],
 tips:[[0.7, "Classement par offre"], [3.0, "Comparez les candidats"], [4.0, "Choisissez les meilleurs"]]},
{id:'parametres',icon:'settings',title:'Paramètres',ui:'param',page:'langue',layout:'R',bg:'orange',nav:851,steps:[
 {t:0},
 {t:1.6,cam:[1300,440,1.3],pop:[633,318,390,130],cur:[830,385]},
 {t:3.2,pop:[1046,318,398,130],cur:[1240,385],click:3.8},
 {t:3.95,full:'arabe',cam:[952,495,1],cur:[1000,250]},
 {t:4.9,full:null,page:'team',cam:[1350,480,1.3],pop:[1150,218,274,66],cur:[1290,253],click:5.6},
 {t:6.2,pop:[618,360,804,430],cur:[1000,560]}],
 tips:[[1.6, "Français ou arabe"], [4.7, "Invitez votre équipe"], [6.2, "Un seul compte partagé"]]},
{id:'outro',kind:'outro'}
];
// soft blend used to ENTER each scene (see trans() in engine.js)
window.TRANS=['none','iris','glideL','silk','depth','glideR','iris','rise','silk','glideL','depth','silk','rise','glideR','iris'];
