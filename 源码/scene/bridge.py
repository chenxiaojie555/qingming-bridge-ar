"""一孔 · 两坡 · 十一节。尺寸按无锡市档案史志馆的文字记录建成，
水位、坡度、题名、灯带和拱石分缝是本次游戏的艺术解释。"""
group('02 · 清名桥 / 桥身与驳岸')
archC=-.105; ar=6.55; outer=7.31; half=21.6; top=8.5; flat=2.02
bridgeW=5.5
mort=mat('缝 · 湿石灰','443f3e',tex=('76665a',2),bump=.034)
darkstone=mat('旧石','383433',tex=('64574f',2),bump=.026)
topstone=mat('风化石','8b8075',tex=('c3b099',3.2),bump=.042)
plinth=mat('桐油匾','402e27',tex=('251e22',2.),bump=.016)
edge=mat('桥上檐灯','ffbb6c',emit=2.8)
def land(side):return 1.42 if side==1 else 1.88
def deck(x,side):return top-(top-land(side))*max(0,x-flat)/(half-flat)
def slope_end(z,side):return min(half,flat+(top-z)*(half-flat)/(top-land(side)))
def intr(z):return sqrt(max(0,outer**2-(max(0,z-archC))**2))
for side in (-1,1):
    # load-bearing stone mass
    section=[(outer,-1),(half,-1),(half,land(side)-.14),(flat,top-.14),(0,top-.14)]
    section += [(outer*cos(t),archC+outer*sin(t))for t in (pi/2*(1-i/56)for i in range(57))]
    if side==-1:section=[(-x,z)for x,z in section[::-1]]
    prism(section,-2.675,2.675,mort)
    for k in range(18):
        z0=-.42+k*.485;z1=z0+.485
        q0=.009+z0;q1=z1-.01
        for f in (-1,1):
            shift=R(.1,1.35); xl=0.
            # edge stones follow the extrados, avoiding the bridge opening
            hi0=slope_end(q0+.12,side);hi1=slope_end(q1+.12,side)
            a=max(0,intr(q0)-.014);d=max(0,intr(q1)-.014)
            if a==0 and d==0:xl=-shift
            while xl<max(hi0,hi1):
                xr=xl+R(.95,1.79);xa=xl+.012;xb=xr-.012
                xl=xr
                if xb<=min(a,d):continue
                # Clip a rectangle to the arc's local chord and to the slope.
                pts=[(xa,q0),(xb,q0),(xb,q1),(xa,q1)]
                for test in [lambda x,z:x-(a+(d-a)*(z-q0)/(q1-q0)),lambda x,z:hi0+(hi1-hi0)*(z-q0)/(q1-q0)-x]:
                    ins=pts;pts=[]
                    for srcp,dst in zip(ins,ins[1:]+ins[:1]):
                        A=test(*srcp);B=test(*dst)
                        if A>=0:pts.append(srcp)
                        if (A>=0)!=(B>=0):
                            fac=A/(A-B);pts.append(tuple((1-fac)*i+fac*j for i,j in zip(srcp,dst)))
                if len(pts)<3:continue
                if side<0:pts=[(-x,z)for x,z in pts[::-1]]
                yl=sorted([2.64*f,(2.721+R(-.012,.014))*f])
                prism(pts,*yl,C(stones),.011)
    # White stone block foundations catch the first light
    for f in [-1,1]:
        for j in range(3):
            box((side*(10.42+j*.22),f*2.786,.04+j*.32),(5.96-j*.44,.52,.327),C(stones),.026)
group('02 · 清名桥 / 东四十六级 · 西四十三级')
stairs=[]
for side,steps in ((1,46),(-1,43)):
    step=(half-flat)/steps
    for i in range(steps):
        x=flat+step*(i+.5);z=deck(x-step/2,side)
        box((x*side,0,z-.151),(step+.003,5.5,.302),C(stones+[topstone]),.016)
        stairs.append((side,i))
    # Parapet without carved ornaments. Two posts on each face.
    for f in (-1,1):
        y=f*2.595
        a=atan2(top-land(side),half-flat)
        def slant(low,high,offset,width,ht,m,b=.022,yo=0):
            x=(low+high)*.5
            box((side*x,y+f*yo,deck(x,side)+offset),((high-low)/cos(a)-.008,width,ht),m,b,(0,side*a,0))
        for i in range(11):
            aa=flat+i*(half-flat)/11
            bb=flat+(i+1)*(half-flat)/11
            slant(aa,bb,.393,.305,.75,C(stones[:4]))
            slant(aa,bb,.811,.35,.143,topstone)
            slant(aa,bb,-.048,.37,.185,topstone)
            slant(aa,bb,-.154,.073,.029,edge,.003,.174)
        box((side*flat,y,top+.489),(.37,.41,1.08),topstone,.025)
        box((side*flat,y,top+1.026),(.399,.44,.11),stones[2],.021)
for i in range(8):
    box((-flat+flat/8+i*flat/4,0,top-.129),(flat/4-.006,bridgeW,.258),C(stones),.011)
for f in [-1,1]:
    y=f*2.595
    box((0,y,top+.374),(flat*2,.305,.78),stones[2],.023)
    box((0,y,top+.811),(flat*2,.35,.148),topstone,.018)
    box((0,y,top-.08),(flat*2,.37,.2),topstone,.019)
    box((0,f*2.782,7.884),(3.585,.086,.91),darkstone,.025)
    box((0,f*2.831,7.885),(3.358,.049,.815),plinth,.022)
    for q in (-1,1):
        box((q*1.635,f*2.862,7.884),(.018,.009,.761),aged)
        box((0,f*2.862,7.884+q*.372),(3.276,.009,.018),aged)
    label('清 名 橋',(0,f*2.875,7.873),.758,gilt,pi if f==1 else 0)
    light((0,f*3.55,7.35),'ffbc61',18,2.07,(0,f*2.75,8.36))
    for sign in (-1,1):
        for px in [2.02,6.58,11.25,15.88]:
            z=deck(px,sign)+.25
            a=sign*px
            if px==2.02:
                tube((a,y*.99,z-.05),(a,y*.99,z+1.4),.033,aged)
                tube((a,y*.99,z+1.4),(a,y*1.17,z+1.4),.042,aged)
                lantern(a,y*1.157,z+1.4,.69,True,False)
            light((a,f*3.18,z-.417),'ffad58',(27 if px==2.02 else 49),1.34,(a,y,z-1.94))
# individual stones and lights animate in pairs, from the water up
def sector(r0,r1,a,b,y0,y1,m,bevel=0,n=8):
    tt=[a+(b-a)*i/n for i in range(n+1)]
    ps=[(r*cos(t),archC+r*sin(t)) for r,ang in ((r1,tt),(r0,tt[::-1]))for t in ang]
    prism(ps,y0,y1,m,bevel)
def arch_at(a,r,y):return V((r*cos(a),y,archC+r*sin(a)))
ring=[]
order=[10,0,9,1,8,2,7,3,6,4,5]
for i in range(11):
    idx=order.index(i)
    group('03 · 第 %02d 盏 / 拱券'%(idx+1))
    a=i*pi/11; b=(i+1)*pi/11; t=(a+b)*.5
    sector(ar+.05,outer+.01,a,b,-2.73,2.73,mort)
    lamp=mat('弧光 %02d'%(idx+1),'ffaf46',emit=6.93)
    bead=mat('灯芯 %02d'%(idx+1),'ffeba9',emit=10.6)
    lamps=[]
    for j in range(6):
        ya=-2.75+j*5.5/6;yb=ya+5.5/6
        sector(ar,outer+.03,a+.002,b-.002,ya+.007,yb-.007,C(stones+[topstone,topstone]),.013)
    for f in (-1,1):
        def arcband(r0,r1,off,pad,width,m):
            yl=sorted([f*(2.74+off),f*(2.74+off+width)])
            sector(r0,r1,a+pad,b-pad,*yl,m,.001 if off>0 else 0)
        arcband(ar-.012,ar+.201,0,.004,.054,darkstone)
        arcband(ar+.597,outer+.074,0,.002,.061,topstone)
        arcband(ar+.034,ar+.139,.055,.0065,.044,lamp)
        arcband(ar+.61,ar+.638,.061,.009,.015,lamp)
        arcband(ar-.04,ar+.013,-.46,.008,.38,lamp)
        # Small brass lozenges, each lighting independently
        with place(arch_at(t,ar+.394,2.807*f),(0,pi/2-t,0)):
            for m,r,o in [(aged,.255,.0),(plinth,.21,.042),(bead,.142,.075)]:
                prism([(0,-r),(r*.89,0),(0,r),(-r*.89,0)],*sorted([f*o,f*(o+.041)]),m,.009)
            for u in (-1,1):
                box((u*.46,f*.022,0),(.377,.036,.018),aged)
        l=light(arch_at(t,ar-.23,f*2.87),'ff9936',92,.94,arch_at(t,ar+.5,f*2.62),name='照拱 %02d'%(idx+1))
        lamps.append(l)
    l=light(arch_at(t,ar-.3,-1.96),'ffa849',62,.58,name='水中 %02d'%(idx+1));l.visible_glossy=False;lamps.append(l)
    ring.append(dict(mats=(lamp,bead),lights=lamps,angle=t,index=i,no=idx,pt=arch_at(t,ar+.39,-2.891)))
ring.sort(key=lambda a:a['no'])
for row in ring:
    period=(1,8+row['no']*21,22+row['no']*21)
    for material in row['mats']:
        socket=material.node_tree.nodes.get('Principled BSDF').inputs['Emission Strength']
        for stamp,k in zip(period,[.008,.008,1.]):
            socket.default_value=material['emit']*k;socket.keyframe_insert('default_value',frame=stamp)
    for l in row['lights']:
        val=l.data.energy
        for stamp,k in zip(period,[0.,0.,1.]):
            l.data.energy=k*val;l.data.keyframe_insert('energy',frame=stamp)

