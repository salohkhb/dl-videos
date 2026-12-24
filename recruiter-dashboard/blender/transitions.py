"""The 14 changes of section. The window of the dashboard is a flexible sheet that folds, rolls, twists... from one section into the
next, while the round icon badge flips in 3D and lands exactly where the next section shows it. Window, text and satin backdrop are
the live pictures filmed by `render_ad.mjs tx`.   transitions.py <first> <step> <w> <h> <spp> [frame step]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
import numpy as np,json
i0,st,W,H,SP=map(int,sys.argv[1:6]);fs=int(sys.argv[6]) if len(sys.argv)>6 else 1
N=36;D=16*35/36;PI=math.pi;R_=range(0,N+2);K=lambda f:min(1,max(0,(f-1)/(N-1)))
C=json.load(open(ROOT+'/build/ad/cues.json'))['rects']
PLAN=[('burst',(1,0)),('cyl',(1,0)),('twist',(.7,.7)),('genie',(-1,0)),('jelly',(0,1)),('pleats',(1,0)),('carousel',(-1,0)),('curl',(-1,0)),('drum',(0,-1)),('bars',(1,0)),('twisty',(0,-1)),('podium',(1,0)),('helix',(.7,-.7)),('portal',(0,0))]
def S(x): x=np.clip(x,0,1);return x*x*x*(x*(6*x-15)+10)
def box(q): return ((q[0]+q[2]/2-960)/120,(540-q[1]-q[3]/2)/120,q[2]/120,q[3]/120)
def keyv(sock,f,v): sock.default_value=v;sock.keyframe_insert('default_value',frame=f)
def tex(n,l,path,uv=None):
    t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(path);t.image.source='SEQUENCE';u=t.image_user;u.frame_duration=N;u.frame_start=1;u.use_auto_refresh=True;t.extension='EXTEND'
    if path.endswith('png'): t.image.alpha_mode='CHANNEL_PACKED'
    if uv: m=n.new('ShaderNodeUVMap');m.uv_map=uv;l.new(m.outputs[0],t.inputs[0])
    return t
def M(n,l,op,a,b=None,c=None):
    m=n.new('ShaderNodeMath');m.operation=op
    for i,x in enumerate((a,b,c)):
        if x is None: continue
        if hasattr(x,'default_value') and hasattr(x,'is_output'): l.new(x,m.inputs[i])
        else: m.inputs[i].default_value=x
    return m.outputs[0]
def value(n,name): v=n.new('ShaderNodeValue');v.name=name;return v.outputs[0]
def sheetmat(A,B=None,mode='flip',back=None):
    """mode flip: A on the front, B on the back; wipe: B wherever u (or v) has passed the threshold `thr`"""
    m=bpy.data.materials.new('sheet');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;n.clear();out=n.new('ShaderNodeOutputMaterial');gl=value(n,'gloss');vis=value(n,'vis');vis.default_value=1
    a=tex(n,l,A,'uv');col,al=a.outputs[0],a.outputs[1];geo=n.new('ShaderNodeNewGeometry')
    if B:
        b=tex(n,l,B,'uvb' if mode=='flip' else 'uv')
        if mode=='flip': fac=geo.outputs['Backfacing']
        else:
            uv=n.new('ShaderNodeUVMap');uv.uv_map='uv';sp=n.new('ShaderNodeSeparateXYZ');l.new(uv.outputs[0],sp.inputs[0]);fac=M(n,l,'GREATER_THAN',sp.outputs[0 if mode=='wipe' else 1],value(n,'thr'))
        x=n.new('ShaderNodeMix');x.data_type='RGBA';l.new(fac,x.inputs[0]);l.new(col,x.inputs[6]);l.new(b.outputs[0],x.inputs[7]);col=x.outputs[2]
        y=n.new('ShaderNodeMix');l.new(fac,y.inputs[0]);l.new(al,y.inputs[2]);l.new(b.outputs[1],y.inputs[3]);al=y.outputs[0]
    # same edge softness as the browser, which blends in display space
    al=M(n,l,'SUBTRACT',1,M(n,l,'POWER',M(n,l,'SUBTRACT',1,al),2.2));al=M(n,l,'MULTIPLY',al,vis)
    lw=n.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.5;sh=M(n,l,'SUBTRACT',1,M(n,l,'MULTIPLY',M(n,l,'MULTIPLY',lw.outputs[1],gl),.55))
    if mode!='flip': sh=M(n,l,'MULTIPLY',sh,M(n,l,'SUBTRACT',1,M(n,l,'MULTIPLY',geo.outputs['Backfacing'],.55)))
    e=n.new('ShaderNodeEmission');l.new(col,e.inputs[0]);l.new(sh,e.inputs[1]);g=n.new('ShaderNodeBsdfGlossy');g.inputs['Roughness'].default_value=.16;c=n.new('ShaderNodeCombineColor');v=M(n,l,'MULTIPLY',gl,.10);[l.new(v,c.inputs[i]) for i in range(3)];l.new(c.outputs[0],g.inputs[0])
    ad=n.new('ShaderNodeAddShader');l.new(e.outputs[0],ad.inputs[0]);l.new(g.outputs[0],ad.inputs[1]);tr=n.new('ShaderNodeBsdfTransparent');mx=n.new('ShaderNodeMixShader');l.new(al,mx.inputs[0]);l.new(tr.outputs[0],mx.inputs[1]);l.new(ad.outputs[0],mx.inputs[2]);l.new(mx.outputs[0],out.inputs[0]);return m
def sheet(m,rect,strips=1,axis=0,flip='x',nu=72,nv=40,edge=None):
    """grid of (s,t) in -.5..+.5, cut in strips; returns object + coordinates (s,t,strip centre,strip index)"""
    w,h=rect[2:];r=26/120;V=[];F=[];U=[];Ub=[];Ce=[];Id=[];E=[];o=0
    for q in range(strips):
        a,b=q/strips-.5,(q+1)/strips-.5;n1=max(3,nu//strips) if axis==0 else nu;n2=nv if axis==0 else max(3,nv//strips)
        s=np.linspace(a,b,n1) if axis==0 else np.linspace(-.5,.5,n1);t=np.linspace(-.5,.5,n2) if axis==0 else np.linspace(a,b,n2)
        x=r/h*np.array([0,.04,.15,.35,.65,1]);t=np.unique(np.r_[t,(-.5+x) if t[0]==-.5 else [],(.5-x) if t[-1]==.5 else []].round(6));G=np.stack(np.meshgrid(s,t),-1);n1,n2=len(s),len(t)
        d=(.5-np.abs(G[...,1]))*h;ins=np.where(d<r,r-np.sqrt(np.clip(r*r-(r-d)**2,0,None)),0);lim=.5-ins/w;G[...,0]=np.clip(G[...,0],-lim,lim);G=G.reshape(-1,2)
        I=o+np.arange(n1*n2).reshape(n2,n1);F.append(np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4));E.append(np.r_[I[0,:-1],I[:-1,-1],I[-1,:0:-1],I[:0:-1,0]]);V.append(G);c=(a+b)/2;Ce.append(np.full(len(G),c));Id.append(np.full(len(G),q))
        u=G+.5;U.append(u);cx=c+.5 if axis==0 else .5;cy=c+.5 if axis==1 else .5;Ub.append(np.stack([u[:,0],2*cy-u[:,1]],1) if flip=='x' else np.stack([2*cx-u[:,0],u[:,1]],1));o+=len(G)
    V,F,U,Ub,Ce,Id=map(np.concatenate,(V,F,U,Ub,Ce,Id));ob=mesh('sheet',[(a*w,0,b*h) for a,b in V],F.tolist(),mats=[m]);me=ob.data
    for nm,Q in(('uv',U),('uvb',Ub)): me.uv_layers.new(name=nm).data.foreach_set('uv',Q[F.ravel()].astype(np.float32).ravel())
    for p in me.polygons:p.use_smooth=True
    ob['n']=len(V);rim=None
    if edge:
        rv=[];rf=[]
        for e in E: k=len(e);b=len(rv);rv+=[(0,0,0)]*(2*k);rf+=[(b+2*j,b+2*((j+1)%k),b+2*((j+1)%k)+1,b+2*j+1) for j in range(k)]
        rim=mesh('rim',rv,rf,mats=[edge]);rim['E']=0
    return dict(o=ob,s=V[:,0],t=V[:,1],c=Ce,i=Id,m=m,E=np.concatenate(E),rim=rim,F=F)
def bake(o,L):
    """one shape per frame, blended linearly: exact motion blur on a deforming surface"""
    o.data.vertices.foreach_set('co',L[0].astype(np.float32).ravel());o.shape_key_add(name='b')
    for f,p in enumerate(L):
        k=o.shape_key_add(name=str(f));k.data.foreach_set('co',p.astype(np.float32).ravel())
        for g,v in((f-1,0),(f,1),(f+1,0)): k.value=v;k.keyframe_insert('value',frame=g)
def move(q,fn,gl=lambda k:math.sin(PI*k)**.6 if 0<k<1 else 0,vis=None,thr=None):
    L=[];RL=[]
    for f in R_:
        k=K(f);p=fn(k,q);L.append(p);nd=q['m'].node_tree.nodes;keyv(nd['gloss'].outputs[0],f,gl(k))
        if vis: keyv(nd['vis'].outputs[0],f,vis(k))
        if thr: keyv(nd['thr'].outputs[0],f,thr(k))
        if q['rim']:
            a=p[q['F'][:,1]]-p[q['F'][:,0]];b=p[q['F'][:,3]]-p[q['F'][:,0]];nf=np.cross(a,b);nv=np.zeros_like(p);[np.add.at(nv,q['F'][:,j],nf) for j in range(4)];nv/=np.linalg.norm(nv,axis=1,keepdims=True)+1e-9
            e=q['E'];w=.045*min(1,gl(k)*2)*(vis(k)>.5 if vis else 1);RL.append(np.stack([p[e]-nv[e]*w,p[e]+nv[e]*w],1).reshape(-1,3))
    bake(q['o'],L);q['rim'] and bake(q['rim'],RL)
def P3(x,y,z): return np.stack(np.broadcast_arrays(x,y,z),-1).astype(float)
def rot2(a,b,th): return a*np.cos(th)-b*np.sin(th),a*np.sin(th)+b*np.cos(th)
def lerp(A,B,e): return [mix(a,b,e) for a,b in zip(A,B)]
def badge(A,B):
    """3D icon badge: section A on one face, section B on the other (unit = badge width)"""
    e=empty('badge');gold=mat('gold',lin('#f0b93a'),.16,1,.6);wh=mat('wh',(.95,.96,1),.2,0,.8,emit=.25)
    for q,sg in((A,1),(B,-1)):
        if not q: q=B or A
        c=lin('#1b3a78' if q['bg']=='orange' else '#f28a52');h=empty();h.parent=e;h.rotation_euler=(0,0,0 if sg>0 else PI);b=slab('b',1,1,.13,.296,mat('bd',c,.18,0,1,emit=.30));b.parent=h;b.location=(0,-.075,0);b.modifiers['b'].width=.045
        k=58/108/24
        for pl in q['strokes']:
            cu=bpy.data.curves.new('s','CURVE');cu.dimensions='3D';cu.bevel_depth=k;cu.bevel_resolution=4;cu.use_fill_caps=True;sp=cu.splines.new('POLY');closed=math.dist(pl[0],pl[-1])<.05 and len(pl)>5
            if closed: pl=pl[:-1]
            sp.points.add(len(pl)-1);sp.use_cyclic_u=closed
            for p,(x,y) in zip(sp.points,pl): p.co=((x-12)*k,-.15,(12-y)*k,1)
            o=bpy.data.objects.new('s',cu);bpy.context.collection.objects.link(o);cu.materials.append(wh);o.parent=h
    r=slab('rim',1.035,1.035,.07,.31,gold);r.parent=e;return e
def backdrop(cam,A,B,dr):
    m=bpy.data.materials.new('back');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;n.clear();out=n.new('ShaderNodeOutputMaterial');uv=n.new('ShaderNodeUVMap');uv.uv_map='uv';T=[]
    for p in(A,B):
        mp=n.new('ShaderNodeMapping');mp.vector_type='POINT';l.new(uv.outputs[0],mp.inputs[0]);t=tex(n,l,p);t.extension='MIRROR';l.new(mp.outputs[0],t.inputs[0]);T.append((mp,t))
    sp=n.new('ShaderNodeSeparateXYZ');l.new(uv.outputs[0],sp.inputs[0]);cx=M(n,l,'SUBTRACT',sp.outputs[0],.5);cy=M(n,l,'MULTIPLY',M(n,l,'SUBTRACT',sp.outputs[1],.5),.5625)
    if dr==(0,0): c=M(n,l,'SQRT',M(n,l,'ADD',M(n,l,'MULTIPLY',cx,cx),M(n,l,'MULTIPLY',cy,cy)));c=M(n,l,'SUBTRACT',M(n,l,'MULTIPLY',c,1.75),.5)
    else: c=M(n,l,'ADD',M(n,l,'MULTIPLY',cx,-dr[0]),M(n,l,'MULTIPLY',cy,-dr[1]))
    mr=n.new('ShaderNodeMapRange');mr.interpolation_type='SMOOTHERSTEP';l.new(M(n,l,'SUBTRACT',value(n,'sweep'),c),mr.inputs[0]);mr.inputs[1].default_value=0;mr.inputs[2].default_value=.30;k=mr.outputs[0]
    x=n.new('ShaderNodeMix');x.data_type='RGBA';l.new(k,x.inputs[0]);l.new(T[0][1].outputs[0],x.inputs[6]);l.new(T[1][1].outputs[0],x.inputs[7])
    # warm light carried by the wave front
    w=M(n,l,'MULTIPLY',M(n,l,'MULTIPLY',k,M(n,l,'SUBTRACT',1,k)),.9);y=n.new('ShaderNodeMix');y.data_type='RGBA';y.blend_type='ADD';l.new(w,y.inputs[0]);l.new(x.outputs[2],y.inputs[6]);y.inputs[7].default_value=(*lin('#ffb27a'),1)
    e=n.new('ShaderNodeEmission');l.new(y.outputs[2],e.inputs[0]);l.new(e.outputs[0],out.inputs[0]);dd=44;w_=dd*36/35;q=3;o=mesh('back',[(-w_*q/2,-w_*q*.28125,-dd),(w_*q/2,-w_*q*.28125,-dd),(w_*q/2,w_*q*.28125,-dd),(-w_*q/2,w_*q*.28125,-dd)],[(0,1,2,3)],mats=[m])
    a,b=.5-q/2,.5+q/2;o.data.uv_layers.new(name='uv').data.foreach_set('uv',[a,a,b,a,b,b,a,b]);o.parent=cam;o.visible_glossy=False;o.visible_diffuse=False;return n,T
def do(i):
    kind,dr=PLAN[i];qa,qb=C[i],C[i+1];qa=qa if 'win' in qa else None;qb=qb if 'win' in qb else None;tx=f'{ROOT}/build/ad/tx/{i+1:02d}';px=lambda s,l:f"{tx}/{s}_{l}/0001.{'jpg' if l=='bg' else 'png'}"
    sc=start(W,H,SP);c=sc.cycles;c.max_bounces=9;c.transmission_bounces=8;c.glossy_bounces=3;c.transparent_max_bounces=14;sc.render.motion_blur_shutter=.5;sc.frame_start,sc.frame_end=1,N;random.seed(i+4)
    cam=camera(35);bn,bT=backdrop(cam,px('a','bg'),px('b','bg'),dr);light((-9,-13,10),(0,0,0),1500,6);light((11,-10,3),(0,0,0),900,5,lin('#ffc79c'));light((0,6,12),(0,0,0),900,8,lin('#8fb4ff'));light((0,-14,-9),(0,0,0),500,7,lin('#b9ccff'))
    edge=mat('edge',lin('#ffd9b8'),.2,.4,.8,emit=.5);RA=box(qa['win']) if qa else None;RB=box(qb['win']) if qb else None
    IA=box(qa['ico']) if qa else (0,.6,.05,.05);IB=box(qb['ico']) if qb else (0,.9,.05,.05)
    # path of the badge: from its old place, large in the middle, down to its new place
    hub=Vector(((RA or RB)[0]*.5+(RB or RA)[0]*.5,-3.2,0))*1.0;big={'bars':2.1,'podium':2.1,'cyl':2.5,'drum':2.3,'portal':1.7}.get(kind,2.6)
    def hero(k):
        a=S(k/.5);b=S((k-.42)/.58);p=Vector((IA[0],-.04,IA[1])).lerp(hub,float(a)).lerp(Vector((IB[0],-.04,IB[1])),float(b));z=mix(IA[2],IB[2],float(b))+(big-1)*float(a*(1-b));return p,z,a,b
    if qa or qb:
        B_=badge(qa,qb);turn=PI*(3 if i%2 else -3)
        for f in R_:
            k=K(f);p,z,a,b=hero(k);h=math.sin(PI*k)
            if not qb: z*=1-float(S((k-.5)/.3))
            if not qa: z*=float(S(k/.35))
            key(B_,f,p,(.35*h*(1 if i%3 else -1),.18*h*math.sin(5*k+i),turn*float(S(k*1.02))),max(z,.001))
    # orbiting glass
    G=glass();G2=glass(lin('#ffd9bf'),300);gold=mat('gd',lin('#f0b93a'),.15,1,.5);ob=[]
    if qa or qb:
        for j in range(2): ob.append(('ring',ring(1,.115 if j==0 else .035,G if j==0 else gold),1.0+.34*j,j))
        for j in range(11): r=random.uniform(.10,.36);ob.append(('drop',ball(r,[G,G2,gold][j%3]),random.uniform(2.6,6.4),random.random()*6.283))
        for f in R_:
            k=K(f);p,z,a,b=hero(k);h=float(S(k/.34)*(1-S((k-.66)/.34)))
            for j,(ty,o,r,w) in enumerate(ob):
                if ty=='ring': key(o,f,p,(PI/2+1.1*math.sin(2.2*k*PI+w*1.7),2.6*k+w,k*5*(1-2*w)),max(.001,h*r*big*.92))
                else: A=w+k*3.4*(1 if j%2 else -1);key(o,f,(p.x+r*math.cos(A)*1.25,p.y+1+r*.55*math.sin(A*1.3),p.z+r*.72*math.sin(A)),scale=max(.001,h))
    # window(s)
    P=lambda l,R:P3(R[0]+l['s']*R[2],0,R[1]+l['t']*R[3])
    if kind in('twist','helix','twisty','bars','podium'):
        fl='y' if kind in('twisty','podium') else 'x';nst={'bars':26,'podium':3}.get(kind,1);q=sheet(sheetmat(px('a','win'),px('b','win')),RA,nst,0,fl,nu=100 if kind!='bars' else 78,nv=48,edge=edge);rn=np.array([random.random() for _ in range(40)])[q['i']]
        def fn(k,l):
            R=lerp(RA,RB,sm(k));h=math.sin(PI*k);s,t=l['s'],l['t']
            if kind in('twist','helix'):
                n=1 if kind=='twist' else 3;sg=1 if kind=='twist' else -1;d=.62;th=sg*n*PI*S((k*(1+d)-d*(s*sg+.5)));sq=1-.30*h;y,z=rot2(0*t,t*R[3]*sq,th);return P3(R[0]+s*R[2]*(1+.06*h),y+1.6*h+1.1*h*np.sin(s*5+k*4),R[1]+z+.5*h*np.sin(s*4+k*5))
            if kind=='twisty':
                d=.62;th=PI*S(k*(1+d)-d*(t+.5));x,y=rot2(s*R[2]*(1-.35*h),0*s,th);return P3(R[0]+x,y+2.0*h,R[1]+t*R[3]*(1+.05*h))
            if kind=='bars':
                th=PI*S((k*1.55-.55*(.55*rn+.45*np.abs(l['c'])*2)));amp=1+h*(.75*np.abs(np.sin(l['i']*.9+k*13))*np.abs(np.sin(l['i']*.37+k*7+1))-.45);y,z=rot2(0*t,t*R[3]*amp,th);return P3(R[0]+l['c']*R[2]*(1+.10*h)+(s-l['c'])*R[2]*(1-.30*h),y+1.5*h,R[1]+z)
            j=l['i'];o=np.array([0,-.16,.16])[j];th=PI*S(k*1.35-.18+o);x,y=rot2((s-l['c'])*R[2],0*s,th);up=np.array([.55,1.75,-.45])[j]*h;return P3(R[0]+l['c']*R[2]*(1+.24*h)+x,y+(1.2-np.array([0,1.6,.4])[j])*h,R[1]+t*R[3]*(1-.22*h)+up)
        move(q,fn)
    if kind in('cyl','drum'):
        ax=kind=='cyl';q=sheet(sheetmat(px('a','win'),px('b','win'),'wipe' if ax else 'wipev'),RA,1,0,'x',nu=110 if ax else 60,nv=40 if ax else 84,edge=edge);bend=lambda k:.93*float(S(k/.34)*(1-S((k-.66)/.34)));phi=lambda k:2*PI*float(S((k-.06)/.88))
        def fn(k,l):
            R=lerp(RA,RB,sm(k));b=max(bend(k),1e-4);h=math.sin(PI*k);u,L=(l['s'],R[2]) if ax else (l['t'],R[3]);sh=(1-.30*bend(k)) if ax else 1.0;a=u*2*PI*b;r=L*sh/(2*PI*b);x=r*np.sin(a);y=r*(1-np.cos(a));c_=r if b>.02 else 0
            if b>.02: x,y=rot2(x,y-c_,phi(k)*1);y=y+c_
            y=y+(-r+1.0)*bend(k)*.35
            if ax: tz=l['t']*R[3]*(1-.12*h);return P3(R[0]+x,y+1.2*h,R[1]+tz+.10*h*x)
            return P3(R[0]+l['s']*R[2]*(1-.10*h),y+1.2*h,R[1]+x)
        # the new picture replaces the old one on the hidden side of the roll
        move(q,fn,thr=lambda k:2.0 if k<.12 else -1.0 if k>.9 else (PI-phi(k))/(2*PI*max(bend(k),.02))+.5)
    if kind=='pleats':
        n=16;q=sheet(sheetmat(px('a','win'),px('b','win'),'wipe'),RA,1,0,'x',nu=n*4+1,nv=30,edge=edge)
        def fn(k,l):
            R=lerp(RA,RB,sm(k));s,t=l['s'],l['t'];d=1-abs(2*k-1);ps=1.47*S(np.clip(d*1.55-.55*(1-np.abs(s)*2),0,1));lw=R[2]/n;o=np.argsort(s,kind='stable');us=np.unique(s.round(6));pu=1.47*S(np.clip(d*1.55-.55*(1-np.abs(us)*2),0,1));cx=np.r_[0,np.cumsum(np.diff(us)*R[2]*np.cos((pu[1:]+pu[:-1])/2))];cx-=np.interp(0,us,cx);x=np.interp(s,us,cx);z=(s+.5)*n;tri=np.abs((z%2)-1);y=(1-tri)*lw*np.sin(ps);h=math.sin(PI*k);x,y=rot2(x,y,.9*math.sin(2*PI*k)*h);return P3(R[0]+x,y+.6*h,R[1]+t*R[3]*(1-.16*h)+.22*h*np.sin(s*20))
        move(q,fn,thr=lambda k:2. if k<.5 else -1.)
    if kind in('genie','burst','portal'):
        def suck(q,R,kk,inv):
            def fn(k,l):
                g=kk(k);p,z,_,_=hero(k);b=P(l,R);hx,hz=p.x,p.z;v=b[:,[0,2]]-np.array([hx,hz]);d=np.linalg.norm(v,axis=1);d=d/d.max();e=S(g*1.5-.5*d)*.985;an=e*2.6*(1 if inv else -1);r=(1-e);x,zz=rot2(v[:,0]*r,v[:,1]*r,an);return P3(hx+x,b[:,1]*0+(p.y+.3)*e+1.4*np.sin(PI*e)*(1-d*.4),hz+zz)
            move(q,fn,gl=lambda k:math.sin(PI*min(1,max(0,kk(k))))**.6,vis=lambda k:0. if kk(k)>.985 else 1.)
        if qa: suck(sheet(sheetmat(px('a','win')),RA,nu=90,nv=60,edge=edge),RA,lambda k:float(np.clip(k/.52,0,1)),False)
        if qb: suck(sheet(sheetmat(px('b','win')),RB,nu=90,nv=60,edge=edge),RB,lambda k:float(np.clip((1-k)/.60,0,1)),True)
    if kind=='jelly':
        for sd,R,sg in(('a',RA,1),('b',RB,-1)):
            def fn(k,l,R=R,sg=sg):
                kk=k if sg>0 else 1-k;lag=(.5-l['t']*sg)*.75+.25*(np.abs(l['s'])*2)**2;g=np.clip(kk/.66*1.5-.5*lag,0,1.6);e=g*g*(1.15);b=P(l,R);tilt=np.sin(np.clip(g,0,1)*PI);return P3(R[0]+l['s']*R[2]*(1-.35*np.clip(e,0,1)),2.4*tilt-3.2*np.clip(e,0,1.3)*(sg>0)+5*np.clip(e,0,1.5)*(sg<0),b[:,2]+sg*13.5*e)
            move(sheet(sheetmat(px(sd,'win')),R,nu=60,nv=60,edge=edge),fn)
    if kind=='carousel':
        rr=9.5
        for sd,R,o in(('a',RA,0),('b',RB,1)):
            def fn(k,l,R=R,o=o):
                e=float(S(k));an=(e-o)*-dr[0]*2.15*-1;cv=float(S(k/.3)*(1-S((k-.7)/.3)));cx=mix(RA[0],RB[0],e);bx=l['s']*R[2]+(R[0]-cx);a=bx/rr*cv;x=mix(1,0,cv)*bx+cv*rr*np.sin(a) if cv<1 else rr*np.sin(a);y=cv*rr*(1-np.cos(a));x,y=rot2(x,y-rr,-an);off=(1-float(S(k/.3))) if o else float(S((k-.7)/.3));x=x+(9 if (o==0)==(dr[0]<0) else -9)*off*-1;return P3(cx+x,y+rr+1.2*cv,R[1]+l['t']*R[3]*(1-.10*cv)+.07*cv*x)
            move(sheet(sheetmat(px(sd,'win')),R,nu=70,nv=40,edge=edge),fn)
    if kind=='curl':
        def fa(k,l):
            b=P(l,RA);x=b[:,0]+.22*b[:,2];xr=RA[0]+RA[2]/2+1.0;xl=mix(xr,RA[0]-RA[2]/2-12.5,float(S(k/.86)**1.05));d=np.clip(x-xl,0,None);rho=.62+.035*d;an=d/rho;nx=np.where(d>0,xl+rho*np.sin(an),x);y=np.where(d>0,-rho*(1-np.cos(an)),0);return P3(b[:,0]+(nx-x),y-.35*float(S(k/.2)),b[:,2]+.12*(nx-x))
        move(sheet(sheetmat(px('a','win'),None,'wipe'),RA,nu=190,nv=40,edge=edge),fa)
        def fb(k,l): e=float(S((k-.10)/.84));b=P(l,RB);z=mix(.80,1,e);return P3(RB[0]+(b[:,0]-RB[0])*z+(1-e)*1.2*l['s'],(1-e)*(3.4+3*l['s']),RB[1]+(b[:,2]-RB[1])*z)
        move(sheet(sheetmat(px('b','win')),RB,nu=40,nv=30,edge=edge),fb,vis=lambda k:float(S((k-.03)/.2)))
    # titles
    for sd,q in(('a',qa),('b',qb)):
        if not q: continue
        m=sheetmat(px(sd,'text'));o=screen('txt',m);o.data.uv_layers[0].name='uv';ic=box(q['ico']);n=m.node_tree.nodes
        for f in R_:
            k=K(f);g=float(S(k/.42)) if sd=='a' else float(S((1-k)/.46));s_=1 if ic[0]>0 else -1;u=Vector((s_*5.5*g,-3.2*g,0)) if q['layout']!='F' else Vector((0,-3*g,-3.6*g));key(o,f,u+Vector((0,-.012,0)),((0,0,s_*-.8*g) if q['layout']!='F' else (-.8*g,0,0)));keyv(n['vis'].outputs[0],f,1-float(S(g*1.25)));keyv(n['gloss'].outputs[0],f,0)
    if kind=='portal':
        for j in range(3):
            o=ring(1,[.05,.018,.03][j],[G,gold,edge][j])
            for f in R_: k=K(f);u=float(S((k-.22-j*.05)/.78));key(o,f,(0,-1-j*.8,.4*(1-u)),(PI/2+(1-u)*1.6*(1-j),(1-u)*2.4,0),max(.001,u*16.5))
    for f in R_:
        k=K(f);h=math.sin(PI*k);e=sm(k);sg=1 if i%2 else -1;keyv(bn['sweep'].outputs[0],f,mix(-.60,.92,S(k*1.0)))
        for j,(mp,t) in enumerate(bT):
            z=1-.16*h
            if kind=='burst' and j==0: z=mix(1,.32,float(S(k*1.15)))
            if kind=='portal' and j==1: z=1
            mp.inputs['Scale'].default_value=(z,z,1);mp.inputs['Scale'].keyframe_insert('default_value',frame=f);mp.inputs['Location'].default_value=(.5-.5*z+.05*h*sg*0,.5-.5*z,0);mp.inputs['Location'].keyframe_insert('default_value',frame=f)
        w=h**1.5;key(cam,f,(sg*1.5*w,-D-2.0*w,.8*w*(1 if i%3 else -1)),(PI/2-.045*w*(1 if i%3 else -1),sg*.05*w,sg*.085*w))
    # straight lines between the baked keys
    for coll in(bpy.data.actions,):
        for ac in coll:
            for l in ac.layers:
                for s in l.strips:
                    for cb in s.channelbags:
                        for fc in cb.fcurves: fc.keyframe_points.foreach_set('interpolation',[1]*len(fc.keyframe_points))
    render(sc,tx+('/out' if W>=1280 else '/draft'),range(1,N+1,fs))
for i in range(i0-1,len(PLAN),st): do(i)
