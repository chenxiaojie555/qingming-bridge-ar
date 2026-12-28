"""从船头看两岸。木排窗、粉墙、檐口、码头、茶肆和老窑烟囱。
虚构建筑按水弄堂与米市、丝业的线索组织，不声称复刻具体店铺。"""
group('04 · 南长街 / 水廊与街屋')
chalk=mat('黄昏粉墙','ffebcb',.85,tex=('b49d89',1.65),bump=.058)
lime=mat('石灰墙','f2e6cf',.84,tex=('b4a89c',1.2),bump=.038)
brick=mat('窑砖','663d37',.89,tex=('b98867',2.3),bump=.065)
lattice=mat('花窗 · 深漆','351f26',.43)
umber=mat('窗棂','754632',.4,tex=('462322',3.),bump=.006)
blind=[mat('窗纸 %d'%i,c,emit=v) for i,(c,v) in enumerate([
    ('ff9d43',1.05),('ffca7e',1.46),('f59d4e',.55),('ffdfa6',1.26),('e8813b',.44),('2e3a4b',.05)])]
calico=mat('织物 · 蓝印花布','1a596e',.88,tex=('244957',7),bump=.004)
sail=mat('织物 · 旧麻','c39461',.83,tex=('e0bc84',5),bump=.006)
signpaper=mat('绢布招幌','ffa95d',emit=1.31)
def win(x,y,z,w,h,col,dtl=False,kind=0):
    # z is the foot of the window
    box((x,y,z+h/2),(w,.061,h),col)
    for i in [-1,1]:
        box((x+i*(w*.5-.036),y-.067,z+h/2),(.072,.123,h+.02),lattice)
    for zz in [z,z+h,z+h*.766]:
        box((x,y-.065,zz),(w,.087,.055 if zz>z else .097),wood)
    count=max(2,round(w/(.169 if dtl else .275)))
    for i in range(1,count):
        u=x+w*(i/count-.5);ht=h*(.766 if kind==1 else 1)
        box((u,y-.059,z+ht/2),(.021 if dtl else .032,.06,ht),lattice)
    if dtl:
        for frac in ([.215,.655,.818,.937] if kind else [.168,.343,.4,.706,.905]):
            box((x,y-.083,z+frac*h),(w,.046,.023),wood)
        if kind:
            for i in range(1,count,2):
                box((x+w*(i/count-.5),y-.082,z+.87*h),(.19,.05,.19),lattice,0,(0,pi*.25,0))
                box((x+w*(i/count-.5),y-.113,z+.87*h),(.131,.012,.131),col,0,(0,pi*.25,0))
def roof(length,depth,altitude,height,details=True,porch=False):
    # local x along the street, y into the building
    wid=length*.5+.54;d=depth*.5+.82
    if porch:d=depth
    lean=.43 if not porch else .31
    sides=[-1] if porch else [-1,1]
    def rpoint(u,v,side,offset=0):
        bend=lean*max(0,(abs(u)-.65)/.35)**2.4
        return (u*wid,side*v*d,altitude+height*((1-v)**1.55)+bend*(.06+.94*v**3)+offset)
    for side in sides:
        grid(30,7,lambda a,b:rpoint(a*2-1,b,side),tile)
        grid(30,4,lambda a,b:rpoint(a*2-1,b,side,-.086),wood)
        for j in range(3 if details else 1):
            line([rpoint(k/14,1-.024*j,side,.026-.082*j) for k in range(-14,15)],.049 if not j else .036,[ridge,wood,wood2][j],6)
        for j in [-1,1]:
            line([rpoint(j,k/8,side,.063) for k in range(9)],.101 if not porch else .069,ridge,7)
            if details:line([rpoint(.975*j,k/8,side,.125) for k in range(9)],.027,chalk,6)
        if details:
            n=round(wid*2/.184)
            for j in range(n+1):
                u=j*2/n-1
                line([rpoint(u,k/4,side,.036) for k in range(5)],.052,ridge if j%7==0 else tile,6)
                a=rpoint(u,1,side,.018)
                tube(a,(a[0],a[1]+side*.05,a[2]),.082,ridge,n=8)
                if j%2==0:
                    line([rpoint(u,k/6,side,-.133)for k in (4,5,6)],.059,wood2,6)
        if side<0:
            line([rpoint(k/14,.953,side,-.119)for k in range(-14,15)],.017 if details else .029,stringlight,5)
    if porch:return
    for zi,ww in [(0,.23),(.126,.13),(.229,.085)]:
        box((0,0,altitude+height+zi),(wid*2,.28,ww),ridge if zi else tile)
    for j in (-1,1):
        line([(j*(wid-t*.39),0,altitude+height+.21+(.44-t*.33)**2) for t in range(4)],.076,tile)
        tube((j*(wid-.06),0,altitude+height),(j*(wid+.092),0,altitude+height+.51),.1,ridge,.052)
def dock(x,y,z,w,d,detail):
    # one flight set into a quay
    for i in range(8):
        box((x,y-.1-i*.264,z-(i+.5)*(z-.03)/8),(w,.281,z/8+.064),C(stones),.019 if detail else 0)
    for j in (-1,1):
        box((x+j*(w/2+.133),y-1.025,z*.498),(.26,2.078,z),darkstone)
        box((x+j*(w/2+.133),y-1.025,z+.014),(.32,2.088,.14),C(stones))
def banner(x,y,z,text,angle=0,small=False,lightbg=False):
    with place((x,y,z),angle):
        scale=.8 if small else 1.
        h=scale*(.495*len(text)+.47);w=.724*scale
        box((0,0,0),(w+.12,.14,h+.1),wood,.021)
        for f in (-1,1):
            box((0,f*.081,0),(w,.022,h),signpaper if lightbg else plinth,.01)
            for n in (-1,1):
                box((n*(w/2-.047),f*.103,0),(.016,.018,h-.103),aged)
                box((0,f*.103,n*(h/2-.047)),(w-.074,.018,.016),aged)
            label(text,(0,f*.112,.027),.58*scale,lattice if lightbg else gilt,pi if f==1 else 0,True)
        for sign in (-1,1):
            tube((.46*sign,0,h*.5+.24),(-.46*sign,0,h*.5+.24),.041,wood2)
            tube((sign*w*.32,0,h*.5+.24),(sign*w*.32,0,h*.49),.022,aged)
def house(side,cy,l,xfront,floors,base,sign='',detail=False,porch=True,kind=0):
    # local -y faces the river; the visible gable faces an approaching boat
    depth=R(5.55,7.2);h=R(2.88,3.39)
    high=base+floors*h;front=-depth*.5;ln=l/2
    n=max(3,round(l/1.68));w=l/n
    wall=C([chalk,lime,lime,chalk]) if kind!=3 else brick
    back=R(1.65,2.4)
    with place((xfront*side,cy,0),side*(-pi/2)):
        # Stone embankment and plank walk
        box((0,depth/2-.82,base*.5-.11),(l+.045,depth+1.64,base+.22),darkstone)
        box((0,depth/2-.81,base-.097),(l+.13,depth+1.87,.194),C(stones))
        for row in range(4):
            colx=-ln
            while colx<ln:
                ncol=min(ln,colx+R(.92,1.65))
                box(((colx+ncol)/2,-1.65,base-(row+1)*.38),(ncol-colx-.013,.17,.363),C(stones),.011 if detail else 0)
                colx=ncol
        box((0,depth/2,base+(high-base)*.5),(l,depth,high-base),wall,.032 if detail else 0)
        for signx in (-1,1):
            # brick gable, tiled verge
            with place((signx*ln,depth/2,0),pi*.5):
                pts=[(-depth*.5,high-.03),(depth*.5,high-.03)]
                pts.extend((depth/2-d*depth/10,high+back*(1-abs(d/5-1))**1.55) for d in range(11))
                prism(pts,-.088,.088,wall)
                for sg in [-1,1]:
                    line([(sg*(depth*.5+.28)*(i/9),0,high+back*(1-i/9)**1.55+.167) for i in range(10)],.113,tile)
            box((signx*(ln-.05),depth/2,base+.28),( .23,depth,.57),darkstone)
            if detail:
                with place((signx*ln,depth*.43,0),pi/2*signx):
                    for j in range(floors):
                        for u in (-1,1):
                            win(1.22*u,-.031,base+j*h+.84,1.31,1.45,C(blind),True,kind%2)
                            box((1.22*u,-.037,base+j*h+.763),(1.49,.18,.113),darkstone)
                    box((0,-.011,high+.31),(1.2,.09,.31),tile)
        with place((0,depth*.5,0)):
            roof(l,depth,high,back,detail)
        for j in range(floors):
            z=base+j*h
            up=j>0
            for xx in range(n+1):
                px=-ln+xx*w
                box((px,-.121,z+h/2),(.146,.206,h),wood)
                if detail:
                    for off,d in [(.28,.083),(h-.44,.17),(h-.23,.092)]:
                        box((px,-.105,z+off),(.212,.295,d),wood2)
            for off,d in [(0,.17),(.42,.094),(h-.26,.18),(h-.105,.19)]:
                box((0,-.107,z+off),(l+.28,.262,d),wood if d>.1 else wood2)
            for k in range(n):
                px=(k+.5)*w-ln
                if not up and k==n//2:
                    box((px,-.125,z+1.16),(w-.15,.129,2.4),wood2)
                    win(px,-.18,z+1.66,w-.21,.89,C(blind[:3]),detail)
                    box((px,-.216,z+.876),(.049,.044,1.76),wood)
                    if detail:ell((px+.112,-.246,z+1.09),(.048,.059,.048),aged,6)
                else:
                    win(px,-.075,z+.733,w-.21,h-1.183,C(blind[:5] if (detail and k<=1) else blind),detail,(k+kind)%2)
                    box((px,-.138,z+.573),(w-.118,.094,.24),wood2)
            if not up and porch:
                with place((0,.055,0)):roof(l-.13,1.95,z+h-.52,.646,detail,True)
                for k in range(n+1):
                    px=-ln+k*w
                    tube((px,-1.345,base),(px,-1.345,z+h-.29),.101,wood,n=8)
                    cyl((px,-1.345,base+.151),.144,.302,C(stones),8)
                    if detail:
                        box((px,-1.074,z+h-.669),(.135,1.138,.113),wood2)
                        for sg in (-1,1):
                            tube((px,-1.345,z+h-1.15),(px+.402*sg,-1.345,z+h-.67),.051,wood2,n=6)
                    if k and (detail or k%2):
                        lantern(px-.346,-1.715,z+h-.55,R(.685,.96),detail and k%2,kind%3==1)
                if detail:light((0,-1.259,z+2.06),'ff853b',84,l*.69,(0,-.21,z+.43))
            if up and (kind%2==0 or j==2):
                box((0,-.42,z+.003),(l+.25,1.1,.161),wood2)
                for zz in [.194,.668,.826]:
                    box((0,-.914,z+zz),(l+.12,.078,.079),wood)
                for k in range(n*5+1):
                    box((-ln+k*w/5,-.914,z+.441),(.048,.073,.84),wood)
                if detail:
                    for k in range(n):
                        lantern(-ln+(.41+k)*w,-.915,z+h-.105,.713,k==1,True)
        if detail:
            for xx in (-1,1):
                light((xx*ln*.77,-1.99,high-.16),'ffa967',48,1.65,(xx*ln*.72,-.08,high-1.78))
            if sign:
                A=side*(ln-.47)
                banner(A,-1.72,high-1.436,sign,.5*pi*side,False,kind%2==0)
                tube((A,-.097,high-.155),(A,-2.15,high-.155),.064,wood,n=8)
            if cy<0 or cy>25:dock(-ln+1.27,-1.628,base,1.92,2.,True)
            for a in [-ln+.22,ln-.22]:
                cyl((a,-1.907,base+.226),.13,.44,darkstone)
                cyl((a,-1.907,base+.427),.158,.095,stones[0])
        if not detail:
            for a in [-ln+.23,ln-.25]:
                lantern(a,-.658,high-.107,.935)

for side,bases in [(-1,[(-7.54,6.05,12.63,2,'南长街',2),(-14.455,7.47,13.11,2,'茶楼',1),(-21.21,5.94,13.59,1,'米行',3),(-28.98,8.77,14.23,2,'',1),(-37.7,8.3,13.7,2,'',0),(7.07,7.66,13.42,2,'',1),(15.04,7.97,13.1,1,'酒馆',1),(23.695,8.91,13.7,2,'',0),(31.4,6.31,12.23,2,'丝行',3)]),
                   (1,[(-6.51,6.01,12.19,2,'南下塘',1),(-13.26,7.19,12.88,3,'酒',2),(-20.173,6.18,12.4,2,'茶楼',2),(-27.39,7.8,14.64,1,'',1),(-34.81,6.94,13.86,2,'',2),(7.04,6.19,12.33,2,'',1),(14.27,7.68,13.12,2,'',0),(22.,7.43,12.62,2,'布坊',2),(30.43,8.995,12.01,1,'大窑',1)])]:
    if side==1:group('04 · 南下塘 / 米市与灯火')
    for cy,l,x,fl,sign,kind in bases:
        house(side,cy,l,x,fl,land(side),sign,abs(cy)<24,True,kind)
    group('04 · '+('东' if side==1 else '西')+' / 船行远处')
    start=35.6
    while start<87:
        ln=R(5.,9.7)
        house(side,start+ln*.5,ln-.07,R(10.13,13.),I(1,2),R(1.27,1.62),'',False,True,I(0,3))
        start+=ln
    for offset in [-30,-19,-8,8,19,30]:
        house(side,offset,10.81,R(20,22),C([1,2,2,3]),1.61,'',False,False,2)
    for cy in [-4.82,5.05,18.66,31.,50.,70.]:
        for k in range(3):
            x=side*(8.23+k*.95);z=R(1.,2.39)
            cyl((x,cy,z*.5),.121,z,wood,10,.101)
            for j in range(3):cyl((x,cy,z-.12-j*.048),.124,.035,sail,9)
    for k in range(15):
        x=side*(R(9.3,10.2));y=-33+k*4.63
        cyl((x,y,.63),.092,1.54,wood,9)
        if k%3==0:
            cyl((x,y,1.426),.135,.176,paper)
            cyl((x,y,1.571),.211,.152,tile,8,.034)
# Signed masonry and a few rooftop factory stacks beyond the near houses.
group('04 · 远岸 / 锡城剪影')
kiln=mat('烧结砖','824933',tex=('9c664a',2,(1.,.8,3.5)),bump=.095)
for x,y,z in [(-11.08,33,12.26),(16.91,28.91,13.45),(32,40,13.5),(-21.16,43.45,19.7)]:
    cyl((x,y,z/2),1.22,z,kiln,24,.579)
    for dz in [.21,.51,1.84,4.,6.]:
        cyl((x,y,z-dz),.58+dz*.055+.049,.098,brick,24)
    cyl((x,y,z),.705,.212,darkstone,24)
    cyl((x,y,z+.16),.624,.19,kiln,24)
    ell((x,y-.711,z+.14),(.058,.055,.065),silk)
# A slight turn in the waterway, roofs through the arch
for i in range(-4,5):
    with place((i*5.94,85-abs(i)*1.272,0),R(-.16,.16)):
        z=R(5.03,9.18)
        box((0,0,z/2),(6.01,5.92,z),lime)
        roof(5.72,5.85,z,1.65,False)
        for j in [-2,-1,0,1,2]:
            win(j*1.15,-3,1.09,1.02,1.72,C(blind[:4]))
            win(j*1.15,-3,z-2.31,.95,1.47,C(blind))
            lantern(j*1.15,-3.62,z,1.14)
# skyline is deliberately distant, only a suggestion, no other playable location
glass=mat('楼影','2e405a',.4,.36,emit=.11)
for i in range(51):
    x=R(-76,76);y=R(89,119);z=R(9.1,24.42)*(.57 if abs(x)<8 else 1)
    wd=R(3.5,7.62)
    box((x,y,z/2),(wd,R(3.,5.),z),glass)
    box((x,y,z+.48),(wd*.7,2.41,.96),glass)
    for j in range(I(1,6)):
        q=x+R(-.4,.4)*wd
        for l in range(6,int(z)):
            if R(0,1)<.5:box((q,y-2.576,l),(.41,.023,.397),C(blind))

# Consolidated street beds, lane paving and overlapping town blocks
for side in (-1,1):
    pad=land(side)
    box((side*61.11,26,pad*.5-.36),(100,176,pad+.34),darkstone)
    box((side*16.5,0,pad-.093),(10.85,9.27,.173),stones[4])
    for j in range(10):
        for i in range(7):
            box((side*(11.405+j*1.19),1.16*i-3.48,pad-.008),(1.183,1.15,.051),C(stones))
    for r in range(3):
        for j in range(-5,10):
            px=side*(29+r*8.84);py=j*9.16
            high=R(4.65,9.595)+r*1.3
            with place((px+R(-1,1),py,0),C([0,pi/2])):
                box((0,0,high*.5),(8.3,8.55,high),lime)
                prism([(-5.2,high-.07),(5.2,high-.07),(0,high+1.87)],-4.84,4.84,tile)
                box((0,0,high+1.9),(.36,9.8,.22),ridge)
                for k in [-2,0,2]:
                    box((k,-4.31,high-1.635),(1.22,.12,1.746),C(blind))
# Remove the infinite horizon under the roofs
box((0,121,-.28),(224,63,.48),darkstone)

