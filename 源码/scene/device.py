"""在一支光笔上叠三种训练武器的芯片。笔身以半圆桥券与水花重复构形。"""
group('01 · 桥灯发射器 / 灯管')
brass=mat('贴金','f2ab57',.25,.82)
gold=mat('古铜','b27237',.26,.71)
ceramic=mat('靛蓝瓷釉','144858',.21,.3,tex=('083144',4),bump=.001)
enamel=mat('月白瓷','f7eacb',.2,.24)
obs=mat('黑金','10232f',.29,.61)
jade=mat('青玉','30e4cf',.19,.26,2.1)
red=mat('胭脂','b52c29',.26,.16)
ember=mat('灯管','ff962c',.19,.13,4.8)
heart=mat('光芯','fff9d7',.18,.0,5.2)
def barrel(y0,y1,r,m,r1=None,z=0,x=0,n=40):
    tube((x,y0,z),(x,y1,z),r,m,r1,n)
def rim(y,x,z,ra,rb,h,m,seg=40,start=0,stop=tau):
    pts=[];fs=[]
    for j in range(seg+1):
        t=start+(stop-start)*j/seg
        for r,dy in [(ra,-h/2),(rb,-h/2),(rb,h/2),(ra,h/2)]:
            pts.append((x+cos(t)*r,y+dy,z+sin(t)*r))
        if j:
            for i in range(4):
                u=4*(j-1)+i;v=4*(j-1)+(i+1)%4
                fs.append((u,v,v+4,u+4))
    fs.append((0,1,2,3));fs.append((seg*4+3,seg*4+2,seg*4+1,seg*4));add(pts,fs,m)
barrel(-1.45,1.391,.284,ceramic,.18)
barrel(.48,1.298,.234,obs,.236)
barrel(.65,1.181,.245,jade)
barrel(1.165,1.238,.279,brass)
barrel(1.26,1.467,.214,gold,.281)
barrel(1.466,1.525,.285,obs)
barrel(1.524,1.574,.244,ember)
barrel(1.573,1.617,.188,heart,.111)
barrel(1.506,1.546,.29,brass)
barrel(1.373,1.403,.272,jade)
for i in range(8):
    a=tau*i/8.
    with place((0,0,0),(0,a,0)):
        box((0,.922,.235),(.139,.659,.043),ceramic,.012)
        box((0,.93,.254),(.105,.542,.017),gold,.003)
        box((0,1.,.264),(.032,.335,.01),jade,.002)
        box((0,.384,.293),(.153,.419,.054),enamel,.023)
        box((0,.354,.314),(.118,.218,.023),brass,.011)
barrel(.121,.679,.291,ceramic)
for pos,r,m in [(.168,.33,gold),(.222,.323,brass),(.562,.324,brass),(.649,.312,obs),(.704,.289,brass),(.747,.275,jade)]:
    barrel(pos-.029,pos+.029,r,m)
group('02 · 灯匣 / 小拱圈')
for i in range(3):
    with place((0,-.011-i*.117,.0)):
        barrel(-.049,.049,.381,obs)
        barrel(-.037,.037,.387,gold if i!=1 else jade)
        for j in range(24):
            with place((0,0,0),(0,tau*j/24,0)):
                box((0,0,.385),(.061,.094,.038),ceramic,.009)
barrel(-1.32,-.277,.392,ceramic,.361)
for i in range(6):
    with place((0,0,0),(0,tau*i/6,0)):
        box((0,-.772,.365),(.285,.908,.09),enamel,.03)
        box((0,-.83,.412),(.178,.64,.015),gold,.005)
        box((0,-.842,.426),(.106,.538,.016),obs,.007)
        for j in range(5):
            box((0,-1.032+j*.092,.438),(.081,.057,.009),jade if j<4 else ember,.003)
        for sgn in (-1,1):
            tube((sgn*.137,-1.178,.39),(sgn*.137,-.318,.39),.018,brass,n=8)
barrel(-1.44,-1.27,.429,obs)
barrel(-1.377,-1.295,.44,brass)
barrel(-1.492,-1.397,.396,ceramic,.435)
barrel(-1.52,-1.475,.326,obs)
for r,wid,m in [(.31,.017,brass),(.265,.016,gold),(.249,.017,jade),(.102,.072,brass),(.025,.077,ember)]:
    rim(-1.539,0,0,r,r+wid,.051,m)
for i in range(11):
    rim(-1.561,0,0,.178,.225,.024,ember,6,i*pi/11+.054,(i+1)*pi/11-.054)
for i in range(8):
    a=i*tau/8.
    barrel(-1.513,-1.499,.029,brass,z=.357*sin(a),x=.357*cos(a),n=7)
group('03 · 瞄环 / 玉扣')
box((0,-.49,.413),(.263,.44,.19),obs,.04)
box((0,-.49,.505),(.308,.415,.076),gold,.021)
for py in [-.59,-.394]:
    rim(py,0,.663,.177,.222,.055,brass,36)
    rim(py-.029,0,.663,.165,.181,.013,jade,36,0,pi)
    for n in (-1,1):
        tube((.153*n,py,.706),(.226*n,py,.493),.023,ceramic)
box((0,-.49,.436),(.35,.314,.033),brass,.008)
for n in (-1,1):
    tube((0,-.587,.5),(0,-.587,.569),.016,gold)
    tube((.159*n,-.587,.673),(.103*n,-.587,.673),.007,ember)
ell((0,-.584,.585),(.023,.023,.023),ember)
# A knotted red silk handle near the base
box((0,-1.136,-.659),(.355,.429,.81),obs,.054,(.15,0,0))
for i in range(7):
    box((0,-1.175+i*.013,-.382-i*.083),(.376,.45,.063),red if i not in [0,6] else brass,.032)
for f in (-1,1):
    tube((f*.283,-1.43,.04),(f*.333,-1.613,-.03),.033,brass)
    rim(-1.637,f*.341,-.102,.049,.07,.022,brass,20)
    tube((f*.341,-1.641,-.152),(f*.412,-1.687,-.387),.022,red)
    ell((f*.411,-1.683,-.43),(.052,.052,.075),jade)
    tube((f*.414,-1.682,-.458),(f*.493,-1.674,-.881),.05,red,.108)
    cyl((f*.43,-1.685,-.536),.073,.049,brass)
group('04 · 月色与灯火')
w=bpy.data.worlds.new('海蓝');s.world=w;w.color=(.047,.072,.128)
light((-2.8,-2.8,3),'ffe4cb',118,3,(0,0,0))
light((1.2,.8,2),'66e5ff',148,2.5,(0,0,.1))
light((-1.5,1.7,.64),'ff9343',69,1.45,(0,.33,.1))
light((2.1,-1.7,-.21),'ff7a24',77,1.4,(0,-.76,0))
light((0,1.56,.31),'ffc953',5,.3)
s.camera=camera('船头 · 光笔',(-1.935,-3.811,1.761),(.12,.235,.036),39.2)
s.render.film_transparent=True
s.render.image_settings.color_mode='RGBA'
s.render.resolution_y=round(s.render.resolution_x*.813)
s.frame_end=1
bpy.context.view_layer.update()
from bpy_extras.object_utils import world_to_camera_view
pos=world_to_camera_view(s,s.camera,V((0,1.583,0)))
print('Muzzle',pos.x,1-pos.y,flush=True)
if opt.save:
    for scr in bpy.data.screens:
        for a in scr.areas:
            if a.type=='VIEW_3D':
                a.spaces.active.region_3d.view_perspective='CAMERA'
                a.spaces.active.overlay.show_overlays=False
                a.spaces.active.shading.color_type='MATERIAL'
    s.render.filepath='//成图/流萤'
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'模型'/'流萤·光笔.blend'),compress=True)
s.render.filepath=str((src/'assets'/'pen.png')if opt.final else (scratch/(opt.name+'-pen.png')))
bpy.ops.render.render(write_still=True)

