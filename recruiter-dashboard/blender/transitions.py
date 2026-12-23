"""The 14 changes of section: both sides of the cut (build/ad/tx/NN/a|b) are live pictures on real 3D objects.
transitions.py <first> <step> <w> <h> <spp> [frame step]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
i0,st,W,H,SP=map(int,sys.argv[1:6]);fs=int(sys.argv[6]) if len(sys.argv)>6 else 1
N=30;D=16*35/36;BG=[('#2f62bd','#0e2253'),('#f39a63','#b04a1c'),('#5a48cc','#171b5c')]
PLAN=[('doors',0),('fly',dict(p=(29,15,0),r=-58,pull=7,lift=2.2)),('cube',(2,1)),('tiles',(8,5,'diag')),('fly',dict(p=(3,7,14),r=0,tilt=38,pull=10,lift=0,roll=.1)),('tiles',(10,1,'x')),('fly',dict(p=(-29,15,0),r=58,pull=7,lift=-1.6,roll=-.22)),
('cube',(0,1)),('fly',dict(p=(17,20,5),r=-28,pull=8,lift=3,roll=.3)),('tiles',(8,5,'center')),('tiles',(1,6,'z')),('cube',(2,-1)),('fly',dict(p=(-6,8,-13),r=14,tilt=-34,pull=10,lift=0,roll=-.14)),('doors',1)]
def props(seed,center=(0,10,0),spread=(20,11,11),n=20,clear=()):
    # clear: screens (position, rotation) whose view must stay free of floating objects
    free=lambda p:not any(-D-3<(l:=q.inverted()@(p-c)).y<2.6 and abs(l.x)<10.8 and abs(l.z)<7.6 for c,q in clear)
    random.seed(seed);M=[mat('o',OR,.2,0,.9),mat('g',lin('#f0b93a'),.18,1,.5),mat('w',(.9,.92,.96),.22,0,.6),mat('n',lin('#2b57ad'),.2,0,.9)];O=[]
    for i in range(n):
        r=random.uniform(.25,.95);m=M[i%4];o=[lambda:ball(r,m),lambda:ring(r*1.6,r*.42,m),lambda:rbox('c',r*1.7,r*1.7,r*1.7,r*.42,m)][i%3]();p=next((p for p in(Vector([center[j]+random.uniform(-1,1)*spread[j] for j in range(3)]) for _ in range(400)) if free(p)),Vector((0,90,0)));O.append((o,p,[random.uniform(-2.4,2.4) for _ in range(3)]))
    return O
def spin(O,f,k,drift=(0,0,0)):
    for o,p,w in O: key(o,f,p+Vector(drift)*(k-.5),[x*k*1.6+x for x in w])
def do(i):
    kind,a=PLAN[i];tx=f'{ROOT}/build/ad/tx/{i+1:02d}';sc=start(W,H,SP,BG[[0,0,2,1,0,0,2,0,1,0,2,0,1,0][i]]);cam=camera(35)
    A=imgmat('A',tx+'/a/0001.jpg',frames=N);B=imgmat('B',tx+'/b/0001.jpg',frames=N);sc.frame_start,sc.frame_end=1,N
    light((-16,-14,18),(0,4,0),4200,10);light((20,-8,10),(4,6,0),2600,8,lin('#ffc79c'));light((0,30,12),(0,6,0),2600,10,lin('#8fb4ff'))
    edge=mat('edge',lin('#f7a26f'),.25,.3,.8,emit=.35);body=mat('body',lin('#1d3f86'),.2,.1,.8);glow=mat('glow',YE,.3,0,0,emit=2.2);R=range(0,N+2);K=lambda f:min(1,max(0,(f-1)/(N-1)))
    up=Quaternion((1,0,0),math.pi/2)
    if kind=='fly':
        q=Euler((math.radians(a.get('tilt',0)),0,math.radians(a['r'])),'ZXY' if False else 'XYZ').to_quaternion();pB=Vector(a['p'])
        for m,p,r in((A,Vector(),Quaternion()),(B,pB,q)):
            e=empty();e.location=p;e.rotation_mode='QUATERNION';e.rotation_quaternion=r;s=screen('s',m);s.parent=e;b=slab('b',15.98,8.98,.45,.05,body);b.parent=e;b.location=(0,.24,0);g=slab('g',16.5,9.5,.2,.28,edge);g.parent=e;g.location=(0,.42,0)
        P=props(i,center=(pB.x/2,pB.y/2+3,pB.z/2),spread=(21,9,13),n=26,clear=((Vector(),Quaternion()),(pB,q)));cA=Vector((0,-D,0));cB=pB+q@Vector((0,-D,0));mid=(cA+cB)/2;back=((q@Vector((0,-1,0)))+Vector((0,-1,0))).normalized()
        for f in R:
            k=K(f);u=sm(k);h=math.sin(math.pi*u);key(cam,f,cA.lerp(cB,u)+back*a['pull']*h+Vector((0,0,a['lift']*h)),q=(Quaternion().slerp(q,u)@up)@Quaternion((0,0,1),a.get('roll',.0)*h));spin(P,f,k)
    if kind=='cube':
        ax,sg=a;deep=16 if ax==2 else 9;e=empty();e.location=(0,deep/2,0);s=screen('a',A,y=-deep/2);s.parent=e
        t=screen('b',B,y=-deep/2);t.parent=e;ang=math.pi/2*sg;t.rotation_euler=(0,0,ang) if ax==2 else (ang,0,0)
        b=rbox('bd',15.96,deep-.04,8.96,.02,body,1) if ax==2 else rbox('bd',15.96,8.96,8.96,.02,body,1);b.parent=e
        for z in(-1,1):
            c=rbox('cap',15.7 if ax==2 else .5,deep-.3 if ax==2 else 8.7,.5 if ax==2 else 8.7,.2,edge);c.parent=e;c.location=(0,0,z*4.62) if ax==2 else (z*8.1,0,0)
        P=props(i+3,center=(0,14,0),spread=(20,9,12),n=22)
        for f in R:
            k=K(f);u=sm(k);h=math.sin(math.pi*u);key(e,f,(0,deep/2,0),(0,0,-ang*u) if ax==2 else (-ang*u,0,0));key(cam,f,(0,-D-9.5*h,2.2*h if ax==2 else 0),(math.pi/2-.10*h*(ax==2),.07*h*sg,0));spin(P,f,k,(5*sg,0,0) if ax==2 else (0,0,6))
    if kind=='tiles':
        nx,ny,mode=a;w,h_=16/nx,9/ny;th=.22 if nx>1 and ny>1 else .3;T=[]
        for x in range(nx):
            for y in range(ny):
                uv=(x/nx,y/ny,(x+1)/nx,(y+1)/ny);e=empty();c=Vector((-8+w*(x+.5),0,-4.5+h_*(y+.5)));s=screen('a',A,w,h_,uv,-th/2);s.parent=e
                if mode=='z':
                    hx,hz=w/2,h_/2;t=mesh('b',[(-hx,th/2,-hz),(hx,th/2,-hz),(hx,th/2,hz),(-hx,th/2,hz)],[(0,1,2,3)],[(uv[0],uv[3]),(uv[2],uv[3]),(uv[2],uv[1]),(uv[0],uv[1])],[B])
                else: t=screen('b',B,w,h_,uv,th/2,True)
                t.parent=e;b=rbox('bd',w-.03,th-.02,h_-.03,.02,edge if (x+y)%2 else body,1);b.parent=e
                dl={'diag':(x/max(1,nx-1)+(1-y/max(1,ny-1)))/2,'x':x/max(1,nx-1),'z':1-y/max(1,ny-1),'center':math.hypot((x-(nx-1)/2)/nx,(y-(ny-1)/2)/ny)/.64}[mode];T.append((e,c,min(1,dl)))
        P=props(i+3,center=(0,13,0),spread=(18,6,11),n=20);sp=.42 if mode!='center' else .38
        for f in R:
            k=K(f);g=math.sin(math.pi*sm(k))
            for e,c,dl in T:
                u=sm((k*1.0-dl*sp)/(1-sp));h=math.sin(math.pi*u);key(e,f,c+Vector((c.x*.10*h,-2.6*h,c.z*.10*h)),(math.pi*u,0,0) if mode=='z' else (0,0,-math.pi*u),1-.07*h)
            key(cam,f,(1.6*g*(1 if i%2 else -1),-D-th/2-4.2*g,.9*g),(math.pi/2-.045*g,0,.075*g*(1 if i%2 else -1)));spin(P,f,k,(4,-3,3))
    if kind=='doors':
        L=[]
        for sd in(0,1):
            e=empty();e.location=(-8 if sd==0 else 8,0,0);s=screen('a',A,8,9,(sd*.5,0,.5+sd*.5,1));s.parent=e;s.location=(4 if sd==0 else -4,0,0);b=rbox('bd',7.97,.34,8.97,.02,body,1);b.parent=e;b.location=(4 if sd==0 else -4,.18,0);g=rbox('gd',.12,.3,8.9,.05,edge);g.parent=e;g.location=(7.9 if sd==0 else -7.9,.19,0);L.append(e)
        Y=26;s=screen('b',B,y=Y);b=slab('b',15.98,8.98,.45,.05,body);b.location=(0,Y+.24,0);g=slab('g',16.6,9.6,.2,.3,edge);g.location=(0,Y+.42,0)
        rg=[ring(11.5+j*.6,.16,glow if j%2 else edge,(0,5+j*6.5,0),(math.pi/2,0,0)) for j in range(3)];P=props(i+9,center=(0,13,0),spread=(15,9,9),n=26);P=[(o,Vector((math.copysign(max(abs(p.x),8.5),p.x),p.y,p.z)),w) for o,p,w in P]
        for f in R:
            k=K(f);u=sm(k*1.35);v=sm((k-.06)/.94)
            for sd,e in enumerate(L): key(e,f,rot=(0,0,(1 if sd==0 else -1)*math.radians(112)*u))
            for j,o in enumerate(rg): key(o,f,rot=(math.pi/2+.5*(1-k)*(j-1),.4*(1-k),0))
            key(cam,f,(0,mix(-D,Y-D,v),0),(math.pi/2,(.16 if a==0 else -.16)*math.sin(math.pi*v),0));spin(P,f,k)
    for o in bpy.context.scene.objects:
        ad=o.animation_data
        if ad and ad.action:
            for l in ad.action.layers:
                for s in l.strips:
                    for cb in s.channelbags:
                        for fc in cb.fcurves:
                            for kp in fc.keyframe_points: kp.interpolation='LINEAR'
    render(sc,tx+('/out' if W>=1280 else '/draft'),range(1,N+1,fs))
for i in range(i0-1,len(PLAN),st): do(i)
