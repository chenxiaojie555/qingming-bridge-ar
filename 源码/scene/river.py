"""日落后的蓝调时刻。远处的云层和月色都来自世界坐标。"""
group('01 · 运河与天光')
w=bpy.data.worlds.new('江南薄暮');s.world=w
w.use_nodes=True;nt=w.node_tree
bg=nt.nodes.get('Background');bg.inputs[1].default_value=.62
geo=node(nt,'ShaderNodeTexCoord',-1400,0)
v=geo.outputs['Normal']
separate=node(nt,'ShaderNodeSeparateXYZ',-1100,0)
connect(nt,v,separate.inputs[0])
h=separate.outputs[2]
skyZ=remap(nt,h,-860,245,.045,-.246,0,1.)
sk=grad(nt,skyZ,[(0,'ffbe99'),(.14,'ef8c7e'),(.28,'b482a3'),(.49,'536b9d'),(.76,'224674'),(1.,'0e274d')],-626,296)
stretch=node(nt,'ShaderNodeVectorMath',-1140,-375);stretch.operation='MULTIPLY'
stretch.inputs[1].default_value=(4,4,17)
connect(nt,v,stretch.inputs[0])
n=node(nt,'ShaderNodeTexNoise',-850,-370);n.inputs['Scale'].default_value=1.5
n.inputs['Detail'].default_value=6;n.inputs['Roughness'].default_value=.55
n.inputs['Distortion'].default_value=.4
connect(nt,stretch.outputs[0],n.inputs['Vector'])
cloud=remap(nt,n.outputs[0],-610,-412,.49,.665,0,.66)
sh=grad(nt,skyZ,[(0,'ffbd91'),(.235,'ffac85'),(.48,'b16886'),(.78,'375382'),(1,'1f3d6f')],-600,-24)
mx=node(nt,'ShaderNodeMixRGB',-233,207)
for i,u in enumerate([cloud,sk,sh]):connect(nt,u,mx.inputs[i])
connect(nt,mx.outputs[0],bg.inputs[0])
# Violet skylight and a low amber light catching the eaves
light((38,50,25),'ffa37b',1.18,.17,(0,0,4),'SUN','最后一线霞光')
light((-10,-17,48),'70adff',1.31,.56,(0,4,0),'SUN','蓝调天光')
water=mat('水 · 蛙青','104456',.068,.385,emit=.239)
wt=water.node_tree;pbs=wt.nodes.get('Principled BSDF')
pbs.inputs['IOR'].default_value=1.333
pbs.inputs['Specular IOR Level'].default_value=.86
co=node(wt,'ShaderNodeTexCoord',-1290,0).outputs['Object']
def bumpwaves(scale,mul,rnd,power,distance,normal=None):
    y=-490 if normal else 60
    tup=node(wt,'ShaderNodeVectorMath',-1040,y);tup.operation='MULTIPLY'
    tup.inputs[1].default_value=mul;connect(wt,co,tup.inputs[0])
    cloud=node(wt,'ShaderNodeTexNoise',-773,y);connect(wt,tup.outputs[0],cloud.inputs[0])
    cloud.inputs['Scale'].default_value=scale
    cloud.inputs['Detail'].default_value=rnd
    cloud.inputs['Roughness'].default_value=.42
    b=node(wt,'ShaderNodeBump',-320 if normal else -550,y)
    connect(wt,cloud.outputs[0],b.inputs['Height'])
    b.inputs['Distance'].default_value=distance;b.inputs['Strength'].default_value=power
    if normal:connect(wt,normal,b.inputs['Normal'])
    return b.outputs[0]
b0=bumpwaves(1.3,(.18,1.,.47),2.6,.46,.021)
b1=bumpwaves(5.,(.38,1.5,1),1.7,.41,.0021,b0)
connect(wt,b1,pbs.inputs['Normal'])
grid(140,340,lambda a,b:((a-.5)*27.,-68+b*213.,.009*sin(b*740+a*9)*cos(b*531-a*10)+.004*cos(b*532+a*37)),water)
# distant ivory moon with rim haze
moon=mat('月华','fff3ca',emit=7.2)
ell((29,130,44.6),(6.8,6.8,6.8),moon,64)
stars=mat('残星','ffead2',emit=3.)
for i in range(380):
    a=R(-.91,.91);h=R(.205,.61);r=R(.028,.112)
    if abs(a-.21)<.05 and abs(h-.22)<.051:continue
    o=V((242*a,208,242*h))
    face([o-r*X-r*Z,o+r*X-r*Z,o+r*X+r*Z,o-r*X+r*Z],stars)
# Slate in front of small lights on the far bank; depth haze falls across roof lines.
haze=mat('远 · 天水之间','5e7095',emit=.17)
for j in range(2):
    pts=[(-210, -2)]
    for i in range(240):
        x=-210+i*1.8
        pts.append((x,2.2+1.8*sin(i*.28+j*11)+1.45*cos(i*.127)+R(-.35,.55)+j*2.4))
    pts.append((230,-2));prism(pts[::-1],101+j*32,104+j*32,haze)
if not opt.no_fog:
    # Keep the play lane clear. Volumes outside it separate distant roofs.
    def fog(corner,size,density,tint,name):
        m=mat(name,'fff1cd')
        nt=m.node_tree
        nt.nodes.remove(nt.nodes.get('Principled BSDF'))
        vol=node(nt,'ShaderNodeVolumeScatter',-390,20)
        vol.inputs['Color'].default_value=rgba(tint);vol.inputs['Density'].default_value=density
        vol.inputs['Anisotropy'].default_value=.27
        connect(nt,vol.outputs[0],nt.nodes.get('Material Output').inputs['Volume'])
        box(corner,size,m);flush()
        obj=next(ob for ob in collection.objects if ob.data and getattr(ob,'active_material',None)==m)
        obj.display_type='WIRE';obj.hide_set(True);obj.hide_render=False
    fog((0,65,7),(164,117,21),.0112,'71a8df','江雾')
    fog((0,-15,3),(65,35,23),.0019,'accff5','近水')
# Shared shades of stone, wood, lamps
wood=mat('柱 · 乌木','251820',.42,tex=('573930',3.1,(3,3,.21)),bump=.013)
wood2=mat('舷 · 栗','381e22',.55,tex=('8f5237',2,(.33,3,3)),bump=.015)
red=mat('漆 · 朱砂','a83920',.3,tex=('6a251a',3),bump=.004)
aged=mat('铜 · 旧金','d6944c',.29,.68)
tile=mat('黛瓦','1a2433',.46,tex=('434858',3.4),bump=.017)
ridge=mat('瓦当','444858',.5,tex=('242838',4),bump=.02)
iron=mat('墨色','142134',.47,.15)
silk=mat('灯绢 · 桃红','ff421b',emit=2.9)
wicker=mat('竹篾','c44c25',emit=.4)
paper=mat('灯绢 · 暖玉','ff9d38',emit=3.15)
stringlight=mat('檐灯','ff9846',emit=4.9)
gilt=mat('匾 · 贴金','ffc375',.34,.32,emit=1.4)
stones=[mat('花岗岩 %02d'%(i+1),c,.77,tex=(d,2.5,(1.,1.24,1.62)),bump=.053) for i,(c,d) in enumerate([('504746','928475'),('514a4b','988b79'),('665953','ad9e8c'),('544e49','9a9186'),('575253','88827c'),('434344','817b74')])]
def lantern(x,y,z,size=1,lit=False,white=False):
    # Origin is the top of the suspension cord.
    with place((x,y,z),0,size):
        tube((0,0,0),(0,0,-.3),.014,wood,n=5)
        cyl((0,0,-.298),.118,.085,aged)
        col=paper if white else silk
        ell((0,0,-.62),(.252,.252,.344),col,14)
        for h in (-.87,-.74,-.5,-.37):
            r=.256*sqrt(1-((h+.62)/.344)**2)
            cyl((0,0,h),r,.009,wicker,16)
        cyl((0,0,-.941),.124,.074,aged)
        cyl((0,0,-1.079),.04,.237,red,8,.062)
        cyl((0,0,-1.012),.05,.039,gilt)
        if lit:light((.0,-.21,-.59),'ff9134',24*size**2,.39*size)

