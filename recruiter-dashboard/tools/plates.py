import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
from stitch import tall,L,off,X,Y
import os
O='/home/user/dl-videos/recruiter-dashboard/assets/plates/';os.makedirs(O,exist_ok=True)
def F(s,w=500):
    f=ImageFont.truetype('font/Comfortaa.ttf',s);f.set_variation_by_axes([w]);return f
def crop(n): return L(n)[Y:,X:1904].copy()
def T(n): return cv2.imread(f'tall_{n}.png')
tall([71,74],'fA')
A=T('fA');d74=off(L(71),L(74),0,300)[1];d2=off(L(78),L(81),50,600)[1]
B=np.zeros((d74+d2+889,1578,3),np.uint8);B[:A.shape[0]]=A;c=crop(78);B[d74:d74+889]=c;c=crop(81);B[d74+d2:d74+d2+889]=c
print('filtre offs',d74,d2,B.shape)
class P:
    def __init__(s,im): s.a=im
    def bg(s,x,y): return tuple(int(v) for v in np.median(s.a[y-1:y+2,x-1:x+2].reshape(-1,3),0))
    def erase(s,x0,y0,x1,y1): s.a[y0:y1,x0:x1]=s.bg(x0,(y0+y1)//2)
    def text(s,x,y,t,size,col,w=500,anchor='lm'):
        i=Image.fromarray(s.a[:,:,::-1]);ImageDraw.Draw(i).text((x,y),t,font=F(size,w),fill=col,anchor=anchor);s.a=np.array(i)[:,:,::-1].copy()
    def rep(s,x,y,t,size,col,wid,h=15,w=500): s.erase(x-3,y-h,x+wid,y+h);s.text(x,y,t,size,col,w)
    def av(s,cx,cy,r,t,fill,col,size,rad=None):
        i=Image.fromarray(s.a[:,:,::-1]).convert('RGB');S=4;m=Image.new('L',(2*r*S,)*2,0);ImageDraw.Draw(m).rounded_rectangle((0,0,2*r*S-1,2*r*S-1),radius=(r if rad is None else rad)*S,fill=255)
        i.paste(Image.new('RGB',(2*r,2*r),fill),(cx-r,cy-r),m.resize((2*r,2*r),Image.LANCZOS));ImageDraw.Draw(i).text((cx,cy),t,font=F(size,600),fill=col,anchor='mm');s.a=np.array(i)[:,:,::-1].copy()
    def inp(s,x,y,w=22,h=30):
        m=np.zeros(s.a.shape[:2],np.uint8);m[y:y+h,x:x+w]=255;s.a=cv2.inpaint(s.a,m,3,cv2.INPAINT_TELEA)
    def save(s,n): cv2.imwrite(O+n+'.jpg',s.a,[cv2.IMWRITE_JPEG_QUALITY,95]);print(n,s.a.shape)
NAVY='#1b3e7a'
D={'nt':('Lina Saidi','LS'),'rb':('Yasmine Khelifi','YK'),'rm':('Karim Belaid','KB'),'bb':('Amel Boudiaf','AB'),'sk':('Adam Ziri','AZ'),'ac':('Nour Haddad','NH'),'lc':('Sarah Benali','SB'),'td':('Ines Cherif','IC'),'sh':('Samir Djemai','SD'),'im':('Meriem Tahar','MT'),'we':('Rayan Meziane','RM'),'at':('Nadia Ferhat','NF'),'hb':('Lyes Hamidi','LH')}
mail=lambda k:D[k][0].lower().replace(' ','.')+'@exemple.dz'
# candidatures
p=P(T('cand'))
for k,yn,ya,w in [('nt',412,413,114),('rb',498,516,240),('rm',618,619,156),('bb',704,722,240),('sk',824,825,106),('ac',910,928,200),('lc',1015,1033,240),('td',1120,1137,200),('sh',1240,1241,158)]:
    p.rep(263,yn,D[k][0],21,NAVY,w,14);p.av(218,ya,29,D[k][1],NAVY,'white',19,14)
p.inp(445,870,22,28);p.save('cand')
# dashboard : restore non hovered stat cards from frame 1
t=T('dash');c=crop(1);t[:530]=c[:530];p=P(t)
for k,y in [('sk',769),('lc',929),('nt',1089),('rm',1249)]:
    p.rep(288,y,D[k][0],24,NAVY,260,16);cy=y+13
    s=p.a[cy+8:cy+52,226:270].copy() # score bubble
    p.a[cy-42:cy+42,176:260]=(255,255,255);p.av(218,cy,39,D[k][0][0],'#eff4ff',NAVY,26,18)
    if k!='lc':
        i=p.a;m=np.zeros((44,44),np.uint8);cv2.circle(m,(22,22),19,255,-1);i[cy+8:cy+52,226:270][m>0]=s[m>0]
p.inp(488,850,24,30);p.save('dash')
# repertoire
p=P(T('rep'))
for n,k in enumerate(['td','im','ac','we','nt','rb','rm']):
    y=716+151*n;p.rep(208,y,D[k][0],20,'#0b1736',245,13);p.rep(208,y+28,mail(k),18,'#64748b',245,13,400);p.av(158,y+14,30,D[k][1],'#dbeafe','#1d4ed8',20)
p.inp(502,418,22,30);p.a[965:1055,495:610]=p.a[814:904,495:610]
p.save('rep')
# quiz
p=P(T('quiz'))
for n,k in enumerate(['at','hb','sk','sh']):
    y=636+136*n;p.rep(208,y,D[k][0],20,'#0b1736',245,13);p.rep(208,y+28,mail(k),18,'#64748b',245,13,400);p.av(158,y+13,30,D[k][1],'#dbeafe','#1d4ed8',20)
p.inp(122,726,20,28);p.save('quiz')
# preselection
p=P(T('pre'))
for k,y,ym in [('nt',665,756),('rb',905,1030),('rm',1214,1340),('bb',1523,1614),('sk',1763,1888)]:
    p.rep(311,y,D[k][0],21,NAVY,240,14);p.rep(820,ym,mail(k),19,'#475569',345,14,400)
    p.av(261,y+16,30,D[k][0][0],'#132a57','white',21)
p.a[440:480,440:480]=crop(199)[440:480,440:480];p.a[915:975,300:560]=crop(198)[915-146:975-146,300:560]
p.a[1470:1512,446:480]=p.a[1470:1512,500:534]
p.save('pre')
# base CV
p=P(T('base'))
W=[('Sami Belkacem','Candidat','16 - Alger'),('Leila Mansour','Candidat','25 - Constantine'),('Omar Hadji','Candidat','31 - Oran'),('Hana Slimani','Candidat','25 - Constantine'),('Farid Amrani','Commercial','19 - Sétif'),('Dina Rezki','Candidat','43 - Mila'),('Walid Cherfi','Candidat','06 - Béjaïa'),('Mounir Saadi','Commercial','19 - Sétif'),('Asma Zidane','Designer','16 - Alger'),('Reda Kaci','Commercial','23 - Annaba'),('Imane Toumi','Candidat','19 - Sétif'),('Nassim Ouali','Développeur','09 - Blida'),('Lamia Bensaid','Candidat','19 - Sétif'),('Yacine Moussa','Candidat','16 - Alger'),('Rania Ferhani','Candidat','06 - Béjaïa')]
for n,(nm,po,wi) in enumerate(W):
    r,c=divmod(n,3);x=143+[0,463,927][c];y=487+342*r
    if y+40>p.a.shape[0]: continue
    p.erase(x+88,y-15,x+365,y+45);p.text(x+90,y,nm,21,NAVY);p.text(x+90,y+28,po,18,'#9aa3b2',600);p.av(x+35,y+13,35,nm[0],NAVY,'white',22,16)
    if y+130<p.a.shape[0]:
        p.erase(x+26,y+70,x+365,y+135);p.text(x+29,y+85,wi,18,'#64748b',400);p.text(x+29,y+120,'CV '+nm+'.pdf',18,'#64748b',400)
p.inp(558,750,22,30);p.inp(558,1252,22,30);p.inp(558,210,22,30);p.save('base')
# filtre
for nm,im,ys in [('filtreA',A,None),('filtreB',B,None)]:
    p=P(im)
    if nm=='filtreA': p.inp(956,512,24,30)
    else:
        d3=off(L(78),L(80),50,600)[1];q=crop(80);yy=1030-d74-d3;print('d3',d3,yy);p.a[1030:1075,640:760]=q[yy:yy+45,640:760]
    rows=[(k,) for k in ['nt','rb','bb','rm','sk']]
    base=477 # first row name y (found from frame 71)
    if nm=='filtreA':
        for n,(k,) in enumerate(rows): p.rep(128,base+n*111,D[k][0],20,'#0b1736',220,14)
    else:
        p.rep(128,base,D['nt'][0],20,'#0b1736',220,14);p.rep(128,d74+d2+931-101,D['rb'][0],20,'#0b1736',220,14)
    p.save(nm)
# team
p=P(crop(223))
for y,nm in [(611,'Sofia Merabet'),(721,'Riad Bouzid'),(831,'Lynda Kherfi')]:
    y-=Y;p.erase(712,y-14,1000,y+38);p.text(715,y,nm,20,NAVY);p.text(715,y+25,nm.lower().replace(' ','.')+'@exemple.dz',16,'#94a3b8',400)
    p.erase(655,y-2,685,y+22);p.text(670,y+10,nm[0],20,NAVY,500,'mm')
p.inp(985,262,24,30);p.save('team')
p=P(crop(212));p.inp(266,230,24,32);p.save('langue')

# profile phone
p=P(T('profil'));p.inp(960,830,26,30);p.rep(976,595,'0550 00 00 00',19,NAVY,170,14);p.save('profil')
p=P(T('post'));p.inp(403,1184,24,30);p.inp(396,1733,24,30);p.save('post')
t=T('abo');t[:860]=crop(107)[:860];o=off(L(107),L(115),0,300)[1];q=crop(115);t[860:965]=q[860-o:965-o];print('abo',o)
p=P(t);p.inp(104,110,26,32);p.inp(410,878,24,32);p.inp(546,1303,24,32);p.save('abo')
p=P(crop(155));p.inp(358,250,24,32);p.save('oral');p=P(crop(29));p.inp(228,150,26,32);p.save('offres')
# modal
p=P(L(190))
g=p.a[130,440+60];
a=p.a; # refill gradient by horizontal interpolation
def gfill(x0,y0,x1,y1):
    for y in range(y0,y1):
        l=a[y,x0-6:x0-1].mean(0);r=a[y,x1+1:x1+6].mean(0);t=np.linspace(0,1,x1-x0)[:,None];a[y,x0:x1]=l*(1-t)+r*t
gfill(505,108,800,160);gfill(534,170,790,206)
p.a=a;p.text(511,131,'Nadia Ferhat',38,'white',500);p.text(538,187,'nadia.ferhat@exemple.dz',18,'#b9c8e4',400)
p.a[366:672,570:1348]=cv2.GaussianBlur(p.a[366:672,570:1348],(0,0),5)
p.inp(822,786,20,26);p.save('modal')
P(L(232)).save('landing');p=P(L(216));p.inp(1476,512,26,34);p.save('arabe')
# only sidebar + header are kept: the page area holds real personal data
for n,i in dict(dash=1,offres=31,cand=42,filtre=74,post=91,abo=107,profil=132,rep=140,base=148,oral=155,quiz=161,pre=199,param=223).items(): im=L(i).copy();im[104:,330:]=(253,250,248);P(im).save('ui_'+n)
