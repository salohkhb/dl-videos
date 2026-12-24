"""Shared Blender 5.3 set-up for the ad version: studio, materials, brand objects. Run with the bpy module (pip install bpy==5.3.1)."""
import bpy,math,random,os
from mathutils import Vector,Matrix,Quaternion,Euler
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def lin(h): return tuple((lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in(1,3,5))
NAVY,OR,YE,WH,DEEP=map(lin,('#1b3a78','#f28a52','#f2c94c','#ffffff','#0d2150'))
def sm(k): k=min(1,max(0,k));return k*k*k*(k*(6*k-15)+10)
def mix(a,b,k): return a+(b-a)*k
def start(w,h,spp,bg=('#2b5cb4','#0e2253')):
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;r=sc.render;r.engine='CYCLES';c=sc.cycles;c.device='CPU'
    c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.05;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=3;c.diffuse_bounces=1;c.glossy_bounces=2;c.transmission_bounces=2;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=4
    r.resolution_x,r.resolution_y=w,h;r.use_persistent_data=True;r.use_motion_blur=True;r.motion_blur_shutter=.55;r.fps=30
    r.image_settings.file_format='JPEG';r.image_settings.quality=96;sc.view_settings.view_transform='Standard'
    W=bpy.data.worlds.new('w');sc.world=W;W.use_nodes=True;n=W.node_tree.nodes;l=W.node_tree.links;n.clear()
    out=n.new('ShaderNodeOutputWorld');mx=n.new('ShaderNodeMixShader');lp=n.new('ShaderNodeLightPath');cam=n.new('ShaderNodeBackground');amb=n.new('ShaderNodeBackground')
    # what the camera sees: soft radial brand gradient
    tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');gr=n.new('ShaderNodeTexGradient');gr.gradient_type='SPHERICAL';ra=n.new('ShaderNodeValToRGB')
    mp.inputs['Location'].default_value=(-.5,-.55,0);mp.vector_type='POINT';mp.inputs['Scale'].default_value=(1,1,0)
    ra.color_ramp.elements[0].color=(*lin(bg[1]),1);ra.color_ramp.elements[1].color=(*lin(bg[0]),1);ra.color_ramp.elements[1].position=.95;ra.color_ramp.elements[0].position=.15
    l.new(tc.outputs['Window'],mp.inputs[0]);l.new(mp.outputs[0],gr.inputs[0]);l.new(gr.outputs[0],ra.inputs[0]);l.new(ra.outputs[0],cam.inputs[0])
    # what lights the objects: bright studio sky, darker floor
    ge=n.new('ShaderNodeNewGeometry');sx=n.new('ShaderNodeSeparateXYZ');r2=n.new('ShaderNodeValToRGB');mr=n.new('ShaderNodeMapRange');mr.inputs[1].default_value=-1
    e=r2.color_ramp.elements;e[0].color=(*lin('#ffcfae'),1);e[1].color=(1,1,1,1);e[1].position=.8;m=e.new(.42);m.color=(*lin('#4f74c4'),1);m2=e.new(.62);m2.color=(*lin('#7fa3e6'),1)
    l.new(ge.outputs['Incoming'],sx.inputs[0]);nv=n.new('ShaderNodeMath');nv.operation='MULTIPLY';nv.inputs[1].default_value=-1;l.new(sx.outputs[2],nv.inputs[0]);l.new(nv.outputs[0],mr.inputs[0]);l.new(mr.outputs[0],r2.inputs[0]);l.new(r2.outputs[0],amb.inputs[0]);amb.inputs[1].default_value=1.0
    l.new(lp.outputs['Is Camera Ray'],mx.inputs[0]);l.new(amb.outputs[0],mx.inputs[1]);l.new(cam.outputs[0],mx.inputs[2]);l.new(mx.outputs[0],out.inputs[0])
    return sc
def mat(name,col,rough=.25,metal=0,coat=.6,emit=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.08
    if emit: b.inputs['Emission Color'].default_value=(*col,1);b.inputs['Emission Strength'].default_value=emit
    return m
def imgmat(name,path,emit=True,frames=0,rough=.35):
    """picture as light (exact colours) or as a painted surface; frames>0 = numbered image sequence"""
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(path);t.extension='EXTEND'
    if frames: t.image.source='SEQUENCE';u=t.image_user;u.frame_duration=frames;u.frame_start=1;u.frame_offset=0;u.use_auto_refresh=True
    if emit: n.remove(n['Principled BSDF']);e=n.new('ShaderNodeEmission');l.new(t.outputs[0],e.inputs[0]);l.new(e.outputs[0],n['Material Output'].inputs[0])
    else: b=n['Principled BSDF'];l.new(t.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough;b.inputs['Coat Weight'].default_value=.4
    return m
def mesh(name,v,f,uv=None,mats=(),mi=None):
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
    if uv:
        L=me.uv_layers.new();
        for i,c in enumerate(uv): L.data[i].uv=c
    for m in mats: me.materials.append(m)
    if mi:
        for p,i in zip(me.polygons,mi): p.material_index=i
    return o
def screen(name,m,w=16,h=9,uv=(0,0,1,1),y=0,back=False):
    """flat picture facing -Y (or +Y when back)"""
    a,b,c,d=uv;x,z=w/2,h/2;v=[(-x,y,-z),(x,y,-z),(x,y,z),(-x,y,z)]
    if back: return mesh(name,[(x,y,-z),(-x,y,-z),(-x,y,z),(x,y,z)],[(0,1,2,3)],[(a,b),(c,b),(c,d),(a,d)],[m])
    return mesh(name,v,[(0,1,2,3)],[(a,b),(c,b),(c,d),(a,d)],[m])
def rbox(name,sx,sy,sz,r,m,seg=4,loc=(0,0,0)):
    x,y,z=sx/2,sy/2,sz/2;v=[(i*x,j*y,k*z) for i in(-1,1) for j in(-1,1) for k in(-1,1)];o=mesh(name,v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],mats=[m])
    b=o.modifiers.new('b','BEVEL');b.width=min(r,min(sx,sy,sz)*.49);b.segments=seg;o.location=loc
    for p in o.data.polygons:p.use_smooth=True
    return o
def slab(name,w,h,d,rad,m,seg=10):
    """rounded card standing in the XZ plane"""
    pts=[]
    for cx,cz,a0 in((w/2-rad,h/2-rad,0),(-w/2+rad,h/2-rad,90),(-w/2+rad,-h/2+rad,180),(w/2-rad,-h/2+rad,270)):
        for i in range(seg+1): a=math.radians(a0+90*i/seg);pts.append((cx+rad*math.cos(a),cz+rad*math.sin(a)))
    n=len(pts);v=[(x,-d/2,z) for x,z in pts]+[(x,d/2,z) for x,z in pts];f=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
    uv=[((x/w+.5),(z/h+.5)) for x,z in pts]+[(0,0)]*n+[(0,0)]*(4*n);o=mesh(name,v,f,uv,[m]);b=o.modifiers.new('b','BEVEL');b.width=min(.05,d*.3);b.segments=3;b.limit_method='ANGLE';b.angle_limit=math.radians(50);return o
def ball(r,m,loc=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=20,radius=r,location=loc);o=bpy.context.object;bpy.ops.object.shade_smooth();o.data.materials.append(m);return o
def ring(R,r,m,loc=(0,0,0),rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=72,minor_segments=18,location=loc,rotation=rot);o=bpy.context.object;bpy.ops.object.shade_smooth();o.data.materials.append(m);return o
def empty(name='e'): o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);return o
def light(loc,target,energy,size,col=(1,1,1)):
    d=bpy.data.lights.new('l','AREA');d.energy=energy;d.size=size;d.color=col;o=bpy.data.objects.new('l',d);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False;return o
def logo3d(width=8,depth=.16):
    """the logo, traced from the PNG and extruded: navy letters + orange pin"""
    import numpy as np
    im=bpy.data.images.load(ROOT+'/assets/logo.png');w,h=im.size;px=np.array(im.pixels[:]).reshape(h,w,4)
    root=empty('logo');s=width/w
    import json;C=json.load(open(ROOT+'/build/ad/logo.json'))
    for name,col in(('navy',NAVY),('orange',lin('#e8743a'))):
        cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=depth/2;cu.bevel_depth=.016;cu.bevel_resolution=2
        for poly in C[name]:
            sp=cu.splines.new('POLY');sp.points.add(len(poly)-1);sp.use_cyclic_u=True
            for p,(x,y) in zip(sp.points,poly): p.co=((x-w/2)*s,(h/2-y)*s,0,1)
        o=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(o);cu.materials.append(mat('logo_'+name,col,.22,0,.8));o.rotation_euler=(math.pi/2,0,0);o.parent=root
    # exact artwork on the front faces
    m=bpy.data.materials.new('face');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;t=n.new('ShaderNodeTexImage');t.image=im;l.new(t.outputs[0],n['Principled BSDF'].inputs['Base Color']);l.new(t.outputs[1],n['Principled BSDF'].inputs['Alpha']);n['Principled BSDF'].inputs['Roughness'].default_value=.45
    o=screen('face',m,width,width*h/w,y=-depth/2-.022);o.parent=root;o.visible_shadow=False
    return root
def glass(tint=(1,1,1),film=420):
    m=bpy.data.materials.new('glass');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*tint,1);b.inputs['Transmission Weight'].default_value=1;b.inputs['Roughness'].default_value=.02;b.inputs['IOR'].default_value=1.32;b.inputs['Thin Film Thickness'].default_value=film;b.inputs['Thin Film IOR'].default_value=1.4;return m
def satin(cam,theme,d=60,dark=1.):
    """the looping satin of blender/silk.py as a camera-fixed backdrop"""
    m=imgmat('satin',f'{ROOT}/build/ad/silk/{theme}30/0001.jpg',frames=240);n=m.node_tree.nodes;t=next(x for x in n if x.type=='TEX_IMAGE');t.image_user.use_cyclic=True;t.extension='MIRROR';e=next(x for x in n if x.type=='EMISSION');e.inputs[1].default_value=dark
    w=d*36/cam.data.lens;o=mesh('satin',[(-1.5*w,-1.5*w*.5625,-d),(1.5*w,-1.5*w*.5625,-d),(1.5*w,1.5*w*.5625,-d),(-1.5*w,1.5*w*.5625,-d)],[(0,1,2,3)],[(-1,-1),(2,-1),(2,2),(-1,2)],[m]);o.parent=cam;o.visible_glossy=o.visible_diffuse=False
    n.active=None;return o
def key(o,f,loc=None,rot=None,scale=None,q=None):
    if loc is not None:o.location=loc;o.keyframe_insert('location',frame=f)
    if q is not None:o.rotation_mode='QUATERNION';o.rotation_quaternion=q;o.keyframe_insert('rotation_quaternion',frame=f)
    if rot is not None:o.rotation_euler=rot;o.keyframe_insert('rotation_euler',frame=f)
    if scale is not None:o.scale=(scale,)*3 if not hasattr(scale,'__len__') else scale;o.keyframe_insert('scale',frame=f)
def camera(lens=35):
    d=bpy.data.cameras.new('c');d.lens=lens;o=bpy.data.objects.new('c',d);bpy.context.collection.objects.link(o);bpy.context.scene.camera=o;d.clip_end=400;return o
def render(sc,out,frames):
    import time;os.makedirs(out,exist_ok=True)
    for f in frames:
        p=f'{out}/{f:04d}.jpg'
        if os.path.exists(p): continue
        t=time.time();sc.frame_set(f);sc.render.filepath=p;bpy.ops.render.render(write_still=True);print('F',out[-12:],f,round(time.time()-t,1),flush=True)
