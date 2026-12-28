"""清名桥 · 第十一盏灯 | Python / Blender 4.5 LTS
Run from the work's root. One editable scene and two lighting cues from the same boat.
No photographic plates, online service or linked 3D libraries.
"""
import bpy, sys, os, argparse, json, math, random, time, struct
from pathlib import Path
from math import sin, cos, pi, tau, sqrt, radians, atan2, exp
from mathutils import Vector as V, Matrix, Euler
from contextlib import contextmanager
ROOT=Path(__file__).resolve().parents[2]
src=ROOT/'源码'
scratch=ROOT/'工作'/'预览'
scratch.mkdir(exist_ok=True,parents=True)
def include(name):
    f=src/'scene'/name
    exec(compile(f.read_text('utf-8-sig'),str(f),'exec'),globals())
p=argparse.ArgumentParser()
p.add_argument('--width',type=int,default=960)
p.add_argument('--samples',type=int,default=8)
p.add_argument('--shots',default='shore')
p.add_argument('--name',default='first')
p.add_argument('--save',action='store_true')
p.add_argument('--prop',action='store_true')
p.add_argument('--final',action='store_true')
p.add_argument('--cpu',action='store_true')
p.add_argument('--nobloom',action='store_true')
p.add_argument('--film',default='')
p.add_argument('--no-fog',action='store_true')
opt=p.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
s=bpy.context.scene
s.name='第十一盏灯 · 无锡清名桥'
s.render.engine='CYCLES'
s.render.resolution_x=opt.width
s.render.resolution_y=round(opt.width*9/16)
s.render.resolution_percentage=100
s.render.fps=24
s.frame_start=1;s.frame_end=264
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGB'
s.render.film_transparent=False
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.view_settings.exposure=.1
s.cycles.samples=opt.samples
s.cycles.use_denoising=True
s.cycles.max_bounces=5
s.cycles.glossy_bounces=3
s.cycles.diffuse_bounces=2
s.cycles.volume_bounces=0
s.cycles.caustics_reflective=False
s.cycles.caustics_refractive=False
s.cycles.sample_clamp_indirect=6
s.cycles.adaptive_threshold=.02 if opt.samples>24 else .055
s.cycles.seed=231
try:
    if not opt.cpu:
        pref=bpy.context.preferences.addons['cycles'].preferences
        pref.compute_device_type='OPTIX';pref.get_devices()
        for d in pref.devices:d.use=d.type=='OPTIX'
        if any(d.use for d in pref.devices):
            s.cycles.device='GPU'
            print('Using OptiX',flush=True)
except Exception as ex:print('CPU fallback',ex)
R=random.uniform
I=random.randint
C=random.choice
random.seed(4311)
Z=V((0,0,1));Y=V((0,1,0));X=V((1,0,0))
def lin(c):
    if not isinstance(c,str):return tuple(c[:3])
    return tuple(((int(c[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))
def rgba(c):return (*lin(c),1.)
def node(nt,kind,x,y):
    n=nt.nodes.new(kind);n.location=(x,y);return n
def connect(t,a,b):t.links.new(a,b)
def remap(t,source,x,y,off,high,a,b):
    u=node(t,'ShaderNodeMapRange',x,y)
    for i,v in enumerate([off,high,a,b],1):u.inputs[i].default_value=v
    connect(t,source,u.inputs[0]);return u.outputs[0]
def grad(t,source,stops,x,y,kind='EASE'):
    u=node(t,'ShaderNodeValToRGB',x,y)
    u.color_ramp.interpolation=kind
    a,b=u.color_ramp.elements
    for e,(q,c) in zip([a,b],[stops[0],stops[-1]]):e.position=q;e.color=rgba(c)
    for q,c in stops[1:-1]:u.color_ramp.elements.new(q).color=rgba(c)
    connect(t,source,u.inputs[0]);return u.outputs[0]
mats={}
def mat(name,c,r=.73,metal=0,emit=0,tex=None,bump=0):
    m=bpy.data.materials.new(name);mats[name]=m
    m.use_nodes=True;m.diffuse_color=rgba(c)
    nt=m.node_tree; bs=nt.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=rgba(c)
    bs.inputs['Roughness'].default_value=r
    bs.inputs['Metallic'].default_value=metal
    m['emit']=float(emit)
    if emit:
        bs.inputs['Emission Color'].default_value=rgba(c)
        bs.inputs['Emission Strength'].default_value=emit
    if tex:
        t=node(nt,'ShaderNodeTexCoord',-1160,0)
        n=node(nt,'ShaderNodeTexNoise',-790,0)
        n.inputs['Scale'].default_value=tex[1];n.inputs['Detail'].default_value=5.3
        v=t.outputs['Object']
        if len(tex)>2:
            mul=node(nt,'ShaderNodeVectorMath',-980,0);mul.operation='MULTIPLY'
            mul.inputs[1].default_value=tex[2]
            connect(nt,v,mul.inputs[0]);v=mul.outputs[0]
        connect(nt,v,n.inputs['Vector'])
        col=grad(nt,n.outputs[0],[(.225,c),(.77,tex[0])],-480,77)
        connect(nt,col,bs.inputs['Base Color'])
        if bump:
            bumpnode=node(nt,'ShaderNodeBump',-350,-243)
            bumpnode.inputs['Distance'].default_value=bump;bumpnode.inputs['Strength'].default_value=.56
            connect(nt,n.outputs[0],bumpnode.inputs['Height']);connect(nt,bumpnode.outputs[0],bs.inputs['Normal'])
    return m
def mget(m):return m if not isinstance(m,str) else mats.get(m) or mat(m,m)
collection=None
batches={}
pose=Matrix.Identity(4)
def link(name,data):
    ob=bpy.data.objects.new(name,data);collection.objects.link(ob);return ob
def flush():
    for (m,smooth,bev),(vs,fs) in list(batches.items()):
        if not fs:continue
        mesh=bpy.data.meshes.new(m.name)
        mesh.from_pydata(vs,[],fs);mesh.update()
        ob=link(m.name,mesh)
        mesh.materials.append(m)
        if smooth:mesh.polygons.foreach_set('use_smooth',[True]*len(fs))
        if bev:
            mod=ob.modifiers.new('磨掉棱角','BEVEL');mod.width=bev;mod.segments=2
            mod.use_clamp_overlap=True
            ob.modifiers.new('平整的表面','WEIGHTED_NORMAL')
    batches.clear()
def group(name):
    global collection
    flush()
    collection=bpy.data.collections.get(name)
    if not collection:
        collection=bpy.data.collections.new(name);s.collection.children.link(collection)
def props(name,vs,fs,m,sm=False,b=0):
    add(vs,fs,m,sm,b);flush()
def add(vs,fs,m,sm=False,b=0):
    buf=batches.setdefault((mget(m),sm,b),([],[]))
    base=len(buf[0]);buf[0].extend(tuple(pose@V(v)) for v in vs)
    buf[1].extend(tuple(base+v for v in f)for f in fs)
@contextmanager
def place(p,rot=0,k=1.0):
    global pose
    old=pose
    e=(0,0,rot) if isinstance(rot,(float,int)) else rot
    pose=old@Matrix.Translation(p)@Euler(e).to_matrix().to_4x4()@Matrix.Diagonal((k,k,k,1.))
    yield
    pose=old
boxfaces=[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
def box(p,whd,m,b=0,rot=None):
    w,h,d=[v*.5 for v in whd]
    pts=[(-w,-h,-d),(w,-h,-d),(w,h,-d),(-w,h,-d),(-w,-h,d),(w,-h,d),(w,h,d),(-w,h,d)]
    if rot!=None:
        q=Euler(rot if isinstance(rot,tuple) else (0,0,rot)).to_matrix()
        pts=[q@V(v) for v in pts]
    pts=[(x+p[0],y+p[1],z+p[2])for x,y,z in pts]
    add(pts,boxfaces,m,False,b)
def tube(a,b,r,m,end=None,n=8,smooth=False):
    end=r if end==None else end
    a=V(a);b=V(b);v=(b-a).normalized()
    i=v.cross(Z if abs(v.z)<.94 else X).normalized();j=v.cross(i)
    pts=[tuple(o+rr*(i*cos(tau*k/n)+j*sin(tau*k/n)))for o,rr in ((a,r),(b,end))for k in range(n)]
    faces=[(k,(k+1)%n,(k+1)%n+n,k+n)for k in range(n)]
    faces+=[tuple(reversed(range(n))),tuple(range(n,n*2))]
    add(pts,faces,m,smooth)
def line(pts,r,m,n=6):
    for a,b in zip(pts,pts[1:]):tube(a,b,r,m,n=n)
def cyl(p,r,h,m,n=12,top=None):
    x,y,z=p;tube((x,y,z-h/2),(x,y,z+h/2),r,m,top,n)
def ell(p,scale,m,n=10,rot=None):
    rings=max(4,n//2)
    pts=[];fs=[]
    q=Euler(rot).to_matrix() if rot else None
    for j in range(rings+1):
        h=pi*(j/rings-.5)
        for i in range(n):
            a=tau*i/n;v=V((cos(a)*cos(h)*scale[0],sin(a)*cos(h)*scale[1],sin(h)*scale[2]))
            if q:v=q@v
            pts.append(tuple(v+V(p)))
            if j<rings:
                k=j*n+i;l=j*n+(i+1)%n
                fs.append((k,l,l+n,k+n))
    add(pts,fs,m,True)
def grid(w,h,fn,m,sm=True):
    pts=[fn(i/w,j/h)for j in range(h+1)for i in range(w+1)]
    fs=[(i,i+1,i+w+2,i+w+1)for j in range(h)for i in range(j*(w+1),j*(w+1)+w)]
    add(pts,fs,m,sm)
def face(pts,m):
    add(pts,[tuple(range(len(pts)))],m)
def prism(xz,lo,hi,m,bev=0):
    # A counter-clockwise section on the river-facing side.
    n=len(xz)
    pts=[(x,y,z)for y in (lo,hi) for x,z in xz]
    faces=[tuple(range(n)),tuple(reversed(range(n,n*2)))]
    faces += [(j,j+n,n+(j+1)%n,(j+1)%n) for j in range(n)]
    add(pts,faces,m,False,bev)
def aim(o,target):o.rotation_euler=(V(target)-o.location).to_track_quat('-Z','Y').to_euler()
def light(p,color,power,r,towards=None,typ=None,name="暖光"):
    typ=typ or ('AREA' if towards is not None else 'POINT')
    d=bpy.data.lights.new(name,typ);d.color=lin(color);d.energy=power
    o=link(name,d);o.location=pose@V(p)
    if typ=='AREA':d.shape='DISK';d.size=r
    elif typ=='SUN':d.angle=r
    else:d.shadow_soft_size=r
    if towards is not None:aim(o,pose@V(towards))
    return o
font=bpy.data.fonts.load(str(src/'assets'/'canal.ttf'))
font.pack()
def label(body,p,size,m,angle=0,vertical=False,extrude=.006):
    data=bpy.data.curves.new(body,'FONT');ob=link(body,data);data.font=font
    data.body='\n'.join(body) if vertical else body
    data.align_x='CENTER';data.align_y='CENTER'
    data.space_line=1.05;data.size=size;data.extrude=extrude;data.resolution_u=3
    data.materials.append(mget(m))
    ob.matrix_world=pose@Matrix.Translation(p)@Euler((pi/2,0,angle)).to_matrix().to_4x4()
    return ob
def camera(name,p,target,lens):
    d=bpy.data.cameras.new(name);o=link(name,d)
    d.lens=lens;d.sensor_width=36;d.clip_start=.04;d.clip_end=1300
    o.location=p;aim(o,target);return o
def glow():
    s.use_nodes=True;nt=s.node_tree;nt.nodes.clear()
    rl=node(nt,'CompositorNodeRLayers',-800,0)
    g=node(nt,'CompositorNodeGlare',-547,0);g.glare_type='FOG_GLOW';g.quality='HIGH'
    g.inputs['Threshold'].default_value=1.9
    g.inputs['Size'].default_value=.65;g.inputs['Strength'].default_value=.46
    out=node(nt,'CompositorNodeComposite',-240,0)
    connect(nt,rl.outputs[0],g.inputs[0]);connect(nt,g.outputs[0],out.inputs[0])
if not opt.nobloom:glow()
if opt.prop:
    include('device.py')
else:
    include('river.py')
    include('bridge.py')
    include('banks.py')
    include('boats.py')
    include('shoot.py')
