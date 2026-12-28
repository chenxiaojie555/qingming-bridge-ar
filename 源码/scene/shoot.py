group('08 · 船头与取景')
cameras={
    'shore':camera('01 · 船头 / 游戏',(0,-37.2,2.46),(0,0,2.21),29.75),
    'before':None,
    'high':camera('02 · 水弄堂 / 俯瞰',(-15.8,-32,20.7),(1,0,4.85),31),
    'eye':camera('03 · 运河之眼',(0,-22.5,1.13),(0,0,1.72),29),
    'road':camera('04 · 西岸拾级',(-17.53,-1.72,5.34),(4,0,8.4),24),
    'bow':camera('05 · 桃灯泊处',(-5.6,-27.4,1.71),(1,-5,3.47),32),
}
cameras['before']=cameras['shore']
include('journey.py')
s.camera=cameras['shore'];s.frame_set(255);bpy.context.view_layer.update()
from bpy_extras.object_utils import world_to_camera_view
def uv(v):
    pt=world_to_camera_view(s,cameras['shore'],V(v))
    return [round(pt.x,7),round(1-pt.y,7)]
def reflect(v):return V((v[0],v[1],-v[2]))
meta=dict(center=uv((0,-2.84,0)),arch=[],details=dict(span=13.1,width=5.5,length=43.2,height=8.5,east=sum(i==1 for i,j in stairs),west=sum(i==-1 for i,j in stairs)))
for row in ring:
    v=row['pt'];a=row['angle']
    seg=lambda t:arch_at(t,ar+.089,-2.842)
    meta['arch'].append(dict(index=row['index'],lit=uv(v),water=uv(reflect(v)),curve=[uv(seg(a+(i/12-.5)*pi/11)) for i in range(13)],fall=[uv(reflect(seg(a+(i/12-.5)*pi/11))) for i in range(13)]))
if opt.final or opt.save:
    (src/'assets'/'bridge.json').write_text(json.dumps(meta,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
print('Scene',len(bpy.data.objects),'objects',sum(len(ob.data.polygons) for ob in s.objects if ob.type=='MESH'),'polygons',flush=True)
if opt.save:
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                area.spaces.active.region_3d.view_perspective='CAMERA'
                area.spaces.active.region_3d.view_camera_zoom=5
                area.spaces.active.overlay.show_overlays=False
                area.spaces.active.shading.color_type='MATERIAL'
    s.render.filepath='//成图/清名桥-'
    s.render.resolution_x=2560;s.render.resolution_y=1440;s.cycles.samples=64
    dest=ROOT/'模型'/'无锡·清名桥.blend'
    dest.parent.mkdir(exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(dest),compress=True)
    s.render.resolution_x=opt.width;s.render.resolution_y=round(opt.width*9/16);s.cycles.samples=opt.samples
# An animation marker takes precedence over the manually selected render camera.
# Detach it only in memory, after saving the editable timeline.
for mark in s.timeline_markers:mark.camera=None
for title in opt.shots.split(','):
    if not title or title=='none':continue
    s.frame_set(1 if title=='before' else 255);s.camera=cameras[title]
    if title=='high' and s.cycles.device=='GPU':s.cycles.denoiser='OPTIX'
    s.render.filepath=str(scratch/(opt.name+'-'+title+'.png'))
    bpy.ops.render.render(write_still=True)
if opt.film:filmout()

