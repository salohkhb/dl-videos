"""3D opening (hook) and closing (outro). opening.py hook|outro <w> <h> <spp> <frames a:b:step>"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
what,W,H,SP,FR=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5];a,b,s=map(int,FR.split(':'));random.seed(5)
sc=start(W,H,SP);cam=camera(30);sc.cycles.max_bounces=8;sc.cycles.transmission_bounces=7;satin(cam,'navy',130 if what=='hook' else 60,.8 if what=='hook' else 1.);GL=glass();OUT=ROOT+'/build/ad/'+what+('' if W>=1280 else '_draft')
gold=mat('gold',lin('#f0b93a'),.18,1,.5);orange=mat('or',OR,.2,0,.9);navy=mat('na',lin('#24509f'),.2,0,.9);white=mat('wh',(.9,.92,.96),.22,0,.6)
light((-9,-12,12),(0,0,0),1700,7);light((12,-6,6),(0,0,0),900,5,lin('#ffc79c'));light((0,14,8),(0,0,0),1100,6,lin('#8fb4ff'))
def plaque():
    e=empty('plaque');p=slab('p',9.6,3.3,.5,.62,white);p.parent=e;l=logo3d(8);l.parent=e;l.location=(0,-.33,.02);r=slab('rim',9.9,3.6,.36,.74,gold);r.parent=e;r.location=(0,.14,0)
    b=slab('p2',9.6,3.3,.2,.62,white);b.parent=e;b.location=(0,.46,0);q=logo3d(8);q.parent=e;q.location=(0,.62,.02);q.rotation_euler=(0,0,math.pi);return e
if what=='hook':
    N=262;P=plaque();cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=.075;mats=[imgmat('cv',ROOT+'/build/ad/cv.jpg',False),imgmat('cv2',ROOT+'/build/ad/cv2.jpg',False)]
    base=[slab('cv',2.1,2.97,.05,.12,m) for m in mats];sheets=[]
    for i in range(80):
        o=base[i%2] if i<2 else base[i%2].copy()
        if i>=2:bpy.context.collection.objects.link(o)
        sheets.append((o,random.random()*6.283,random.uniform(4.3,10.5),random.uniform(0,90),random.uniform(-1,1),random.uniform(-1,1)))
    G=slab('g',2.1,2.97,.07,.12,imgmat('g',ROOT+'/build/ad/cvgold.jpg',False,rough=.2));ge=empty('ge');G.parent=ge;gr=slab('gr',2.26,3.13,.05,.17,gold);gr.parent=ge;gr.location=(0,.05,0)
    rings=[ring(12.5,.30 if i%2 else .07,GL if i%2 else gold,(0,i*13-6,0),(math.pi/2,0,0)) for i in range(7)]
    def trav(t): # metres flown: fast, then braking on "Commencez a choisir"
        k=min(1,max(0,(t-1.9)/1.1));return 26*t if t<1.9 else 26*1.9+26*1.1*(k-k**3/3)*.9+3*max(0,t-1.9)
    for f in range(0,N+2):
        t=(f-1)/30;tr=trav(t);sp=sm((t-3.0)/.9);sl=1-sm((t-1.9)/1)
        for o,an,r,y0,q,w in sheets:
            y=(y0-tr)%90-14;A=an+t*.35+tr*.006;R=r*(1+3.6*sp);key(o,f,(R*math.cos(A),y+sp*-6,R*math.sin(A)*.72),(q*.35+t*w*.4,math.pi*0+w*.4+math.sin(t+an)*.2,-math.cos(A)*.55+q*.3+t*q*.4))
            o.hide_render=False
        for i,o in enumerate(rings):
            y=(i*13-tr)%91-12;key(o,f,(0,y,0),(math.pi/2,0,0),1+sp*1.5)
        k=sm((t-1.65)/1.0);u=sm((t-2.95)/.7)
        key(ge,f,(0,mix(60,1.5,k)-u*3,mix(.4,.75,k)+u*9.5),(mix(-.6,0,k)+u*1.2,0,mix(12.566,.12*math.sin(t*2),k)),mix(1,1.12,k))
        p=sm((t-2.95)/1.1);b_=math.sin(min(1,max(0,(t-3.4)/.8))*math.pi)*.06
        key(P,f,(0,mix(26,2.2,p),mix(-32,.95,p)),(mix(1.1,0,p),0,mix(-3.6,0,p)),mix(.6,1,p)+b_)
        key(cam,f,(math.sin(t*.8)*.35*(1-p),-14.5,.0),(math.pi/2,mix(.10*math.sin(t*1.3),0,sm((t-2.6)/1)),0));cam.data.dof.focus_distance=mix(mix(20,16,k),15.8,p);cam.data.dof.keyframe_insert('focus_distance',frame=f)
else:
    N=268;P=plaque();
    O=[]
    for i in range(26):
        m=[orange,gold,GL,white,GL][i%5];r=random.uniform(.16,.55);o=ball(r,m) if i%3 else ring(r*1.7,r*.45,m);O.append((o,random.random()*6.283,random.uniform(6.4,11.5),random.uniform(3.6,6.2) if i%3==0 else -3.9+(i*2.6)%7,random.uniform(.3,1)*(1 if i%2 else -1)))
    halo=[ring(6.6,.34,GL,(0,3.2,1.5),(math.pi/2,0,0)),ring(7.5,.05,gold,(0,3.6,1.5),(math.pi/2,0,0))]
    for f in range(0,N+2):
        t=(f-1)/30;p=sm((t+.1)/1.25);s_=sm(t/3.3);w=1.6*sm(t/2.2)+.5*s_+.10*t
        key(P,f,(0,0,mix(1.2,1.5,p)),(0,0,mix(-6.0,0,p)),mix(.72,1,p))
        for o,an,r,z,q in O:
            A=an+w;xx=r*math.cos(A) if z>3.3 else math.copysign(7+(r-6.4)*.75+.5*math.sin(t*.6+an),q);key(o,f,(xx*mix(.2,1,p),r*math.sin(A)*.35*mix(.2,1,p)+5,z*mix(.4,1,p)),(w*q*3,w*2,w*q))
        for i,h in enumerate(halo): key(h,f,(0,3.2+i*.4,1.5),(math.pi/2+(1-p)*(1.4-2.8*i)+.10*math.sin(t*.9+i),(1-p)*2+.12*math.sin(t*.7+i*2),0),mix(.3,1,p))
        key(cam,f,(mix(3.4,0,s_),mix(-13,-15.8,s_),mix(1.4,.35,s_)));d=Vector((0,0,mix(.6,.35,s_)))-cam.location;key(cam,f,rot=d.to_track_quat('-Z','Y').to_euler())
render(sc,OUT,range(a,b+1,s))
