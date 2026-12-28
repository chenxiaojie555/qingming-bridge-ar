"""升灯后，从玩家的位置起航。265 到 456 帧穿过这一座桥。"""
filmcam=camera('06 · 过桥 / 游船长镜头',(0,-37.2,2.46),(0,0,2.21),29.75)
s.frame_end=456
duration=192
def cubic(t):
    t=max(0,min(t,1))
    return t*t*(3.-2*t)
def sailcam(t):
    f=cubic(t)
    # The boat shrinks from a high viewing position to a passenger's waterline.
    p=V((-.64*sin(t*pi)**2+.57*f,-37.2+48.1*f,2.46-1.21*cubic(t*1.4)+.41*cubic((t-.55)*2.55)+.042*sin(9*t)*sin(pi*t)))
    # Look slightly up under the arch. The outgoing low waterline gives way to the lights above.
    yaw=.047*sin(t*pi*1.8)-.046*cubic((t-.74)*4)
    pit=-.25/37.2+.061*cubic(t*2.14)+.074*cubic((t-.573)*3.05)+.046*cubic((t-.71)*3.12)
    target=p+V((sin(yaw),cos(yaw),pit))*29.
    return p,target,29.75-5.18*cubic((t-.13)*1.92)+3.4*cubic((t-.748)*4.6)
for frame in range(265,s.frame_end+1):
    pos,target,focal=sailcam((frame-265.)/(duration-1))
    filmcam.location=pos;aim(filmcam,target);filmcam.data.lens=focal
    filmcam.keyframe_insert(data_path='location',frame=frame)
    filmcam.keyframe_insert(data_path='rotation_euler',frame=frame)
    filmcam.data.keyframe_insert(data_path='lens',frame=frame)
# Pan the actual water bump in object coordinates. Both lighting cues share the same surface.
offset=node(wt,'ShaderNodeVectorMath',-1280,-450);offset.operation='ADD'
for l in list(co.links):
    connect(wt,offset.outputs[0],l.to_socket)
connect(wt,co,offset.inputs[0])
for stamp,where in [(264,(0,0,0)),(456,(.81,-.476,.984))]:
    offset.inputs[1].default_value=where;offset.inputs[1].keyframe_insert('default_value',frame=stamp)
s.timeline_markers.new('接住第一束光',frame=1).camera=cameras['shore']
for j in range(11):s.timeline_markers.new('第 %02d 盏'%(j+1),frame=22+21*j)
s.timeline_markers.new('摇橹过桥',frame=265).camera=filmcam
s.frame_set(255)
def filmout():
    d=ROOT/'工作'/'航行'/opt.name
    d.mkdir(exist_ok=True,parents=True)
    parts=opt.film.split(':')
    start,end,step=(int(q)for q in parts)
    assert 265<=start<=end<=456 and step>0
    s.render.image_settings.file_format='PNG'
    s.render.use_persistent_data=True
    # CPU denoiser in preview can be slower than rendering the whole frame.
    if not opt.cpu and s.cycles.device=='GPU':
        s.cycles.denoiser='OPTIX'
    for f in range(start,end+1,step):
        dest=d/('%03d.png'%f)
        if dest.exists() and dest.stat().st_size>8192:continue
        s.frame_set(f);s.camera=filmcam
        s.render.filepath=str(dest)
        bpy.ops.render.render(write_still=True)

