"""Looping satin backdrops, one per colour theme. silk.py <theme> <w> <h> <spp> <a:b:step> (loop = 240 frames)"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
import numpy as np
th,W,H,SP=sys.argv[1],*map(int,sys.argv[2:5]);a,b,st=map(int,sys.argv[5].split(':'));L=240
# cloth colour, key light, rim light, ambient colour, ambient strength
T=dict(navy=('#17408f',('#a9c4ff',2600),('#ff8f52',1500),'#2450a6',.62),light=('#eef2fa',('#ffffff',950),('#ffc7a0',700),'#dbe5f8',.98),
 orange=('#f08d58',('#ffe8d0',1700),('#ffa860',900),'#f59a68',.72),violet=('#3b2ea0',('#a7acff',2500),('#e58bff',1300),'#4638b4',.6))[th]
sc=start(W,H,SP);W_=sc.world.node_tree;W_.nodes.clear();o=W_.nodes.new('ShaderNodeOutputWorld');g=W_.nodes.new('ShaderNodeBackground');g.inputs[0].default_value=(*lin(T[3]),1);g.inputs[1].default_value=T[4];W_.links.new(g.outputs[0],o.inputs[0])
sc.cycles.max_bounces=2;sc.render.use_motion_blur=False
m=mat('silk',lin(T[0]),.46,.12,0);m.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value=.5
nx,ny=260,150;X,Y=np.meshgrid(np.linspace(-15,15,nx),np.linspace(-9,9,ny));I=np.arange(nx*ny).reshape(ny,nx)
F=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4)
def z(ph):
    s=np.sin;c=X*.42+Y*.80;d=X*.80-Y*.42   # c runs across the folds, d along them
    w=c+.75*s(d*.33+ph)+.35*s(d*.61-ph+1.7);k=s(w*.95+.5*s(w*.48+ph))
    return 1.7*(np.abs(k)**1.25*np.sign(k))+.42*s(w*2.1-ph+.8*s(d*.4))+.8*s(d*.22+ph)
P=np.stack([X,z(0),Y],-1).reshape(-1,3);ob=mesh('silk',P.tolist(),F.tolist(),mats=[m])
for p in ob.data.polygons:p.use_smooth=True
light((-15,-3.5,11),(0,0,0),T[1][1],7,lin(T[1][0]));light((14,-2.5,-10),(2,0,-1),T[2][1],6,lin(T[2][0]));light((5,-12,10),(0,0,0),T[1][1]*.35,9)
cam=camera(35);cam.location=(0,-17,0);cam.rotation_euler=(math.pi/2,0,0)
OUT=f'{ROOT}/build/ad/silk/{th}';os.makedirs(OUT,exist_ok=True)
for f in range(a,b+1,st):
    p=f'{OUT}/{f:04d}.jpg'
    if os.path.exists(p):continue
    v=np.stack([X,z(2*math.pi*(f-1)/L),Y],-1).astype(np.float32).ravel();ob.data.vertices.foreach_set('co',v);ob.data.update();sc.render.filepath=p;bpy.ops.render.render(write_still=True)
