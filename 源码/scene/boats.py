"""夜泊 · 木船与柳梢。与岸上共用同一批窗灯和灯笼。"""
group('05 · 夜泊 / 画舫与乌篷')
tar=mat('桐油 · 船壳','171b22',.24,tex=('3d2926',3.15,(3,.31,3)),bump=.021)
cane=mat('篷骨','a66a3a',.51,tex=('68442c',3),bump=.022)
shade=mat('乌篷 · 竹青','1e323b',.41,tex=('325561',2,(3,.33,2)),bump=.021)
peach=mat('绸 · 蜜桃','d9484c',.54,tex=('ec9393',3),bump=.02)
silkrope=mat('苎麻绳','99704f',.67)
def gondola(x,y,rot=0,k=1,hut=True,lit=True):
    with place((x,y,.011),rot,k):
        def outer(v,t,side):
            return (side*(1.6-.74*(abs(v)**2.35))*(.74+.26*t),4.69*v,.55*t-.187+.52*abs(v)**3.5)
        for side in [-1,1]:
            grid(28,5,lambda a,b:outer(a*2-1,b,side),tar)
            for frac,col,rad in [(0.37,wood2,.036),(.72,wood2,.076),(.93,aged,.033),(1.03,wood2,.092),(1.1,aged,.033)]:
                line([outer(j/17,frac,side) for j in range(-17,18)],rad,col,7)
            for f in (-1,1):
                A=outer(f,.04,-1);B=outer(f,.04,1);D=outer(f,1,-1);E=outer(f,1,1)
                face((A,B,E,D),tar);tube(D,E,.079,wood2)
                for j in range(4):
                    u=.71*(j+1)/5
                    tube((-.76,f*4.694,.226+u),(.76,f*4.694,.226+u),.023,aged)
            for j in range(-6,7):
                v=j/6.5
                tube(outer(v,.29,side),outer(v,1.02,side),.044,wood)
        for j in range(-14,14):
            v,u=j/14,(j+1)/14
            face([outer(v,.916,-1),outer(v,.916,1),outer(u,.916,1),outer(u,.916,-1)],wood if j%4==0 else wood2)
        if hut:
            # passenger cabin
            box((0,.16,1.261),(2.499,5.34,1.754),wood)
            for sg in [-1,1]:
                with place((sg*1.26,.16,.31),sg*pi*.5):
                    for j in range(5):
                        win(j-2,-.003,.246,.979,1.46,C(blind[:3]),True,j%2)
                        box((j-2,-.13,.179),(1,.074,.116),red)
                    for j in range(6):box((j-2.5,-.099,.964),(.073,.19,1.94),wood)
                    for zz in (1.78,1.86):box((0,-.097,zz),(5.45,.126,.057),aged)
                with place((0,-sg*2.678+.16,.31),0 if sg==1 else pi):
                    for j in range(-1,2):
                        win(j*.736,-.004,.365,.706,1.33,blind[1 if j else 4],True)
                        box((j*.736,-.137,.175),(.728,.116,.256),wood2)
                    for j in [-1,1]:lantern(j*1.25,-.231,1.877,.764,lit)
            with place((0,.11,0),pi*.5):
                roof(5.19,1.908,2.264,.574,True)
        else:
            # Woven arched canopy in three sections
            for j in (-1,0,1):
                k=1.-abs(j)*.053
                def shell(a,b,extra=0.):
                    t=a*pi
                    return ((1.35*k+extra)*cos(t),j*1.286+(b-.5)*1.32,.426+(1.84*k+extra)*sin(t))
                grid(26,5,shell,shade)
                for idx in [0,.089,.89,1.]:
                    line([shell(m/24,idx,.013) for m in range(25)],.044,cane,6)
                for a in range(23):tube(shell(a/22,0),shell(a/22,1),.019,wood2 if a%3==0 else tar,n=5)
            for xx in [-1,1]:
                box((0,xx*2.498,.606),(1.955,.37,.146),wood2,.021)
            with place((0,-1.915,0)):
                for j in [-1,0,1]:
                    win(j*.675,-.017,.438,.64,1.058+(j==0)*.279,blind[0],True,1)
        for sg in (-1,1):
            for q in (-1,1):
                x=sg*1.233;y=q*3.197
                cyl((x,y,.759),.05,.745,wood2,7)
                cyl((x,y,1.141),.073,.11,aged,8)
                cyl((x,y,1.324),.082,.271,paper,8)
                cyl((x,y,1.483),.103,.062,aged,8)
                tube((x,y,1.014),(x*.756,y*1.329,1.053),.036,wood2)
        # tiller, rope and oars
        x=.53
        tube((x,-3.97,.471),(x,-4.045,2.433),.061,wood2)
        tube((x-.071,-4.045,2.36),(x-.828,-4.045,2.36),.04,wood2)
        lantern(x-.618,-4.045,2.355,.919,lit,False)
        line([(-.671,-4.15,.814),(-1.228,-3.92,.588),(-1.34,-3.,.852)],.023,silkrope)
        tube((-2.56,3.6,-.1),(.84,3.45,1.163),.061,cane)
        tube((-2.57,3.6,-.1),(-1.854,3.576,.163),.172,wood2,.059,n=6)
        if lit:light((0,.065,.32),'ff9338',32,.82,(0,-.69,0)).visible_glossy=False
gondola(-7.64,-14.452,-.175,.829,False)
gondola(7.97,-10.466,.051,.757,True)
gondola(-3.164,17.134,.212,.581,True)
gondola(5.97,24,.017,.623,False,False)
gondola(1.23,53,.41,.89,True,False)
# Moored just outside the playing cone, framing it with the two sides of a wooden bow
group('05 · 夜泊 / 船头')
for f in [-1,1]:
    line([(f*.93,-35.739,.648),(f*1.23,-34.8,.64),(f*1.52,-34.1,.68),(f*1.537,-33.51,.831)],.093,wood2)
    line([(f*1.21,-35.1,.326),(f*1.23,-34.8,.339),(f*1.52,-34.1,.445),(f*1.537,-33.51,.571)],.119,tar)
    cyl((f*1.538,-33.51,.69),.116,.718,wood,12)
    cyl((f*1.538,-33.51,1.056),.16,.104,aged,12)

group('06 · 岸柳 / 垂条')
leaves=[mat('柳叶 %d'%i,c,.52,emit=.023)for i,c in enumerate(('26483e','53826a','47856a','9eaf63','1a473f','5e7756'))]
trunk=mat('柳皮','43302b',tex=('241e1d',2,(3.,3.,.36)),bump=.053)
twig=mat('小枝','596143',.65)
def quadcurve(a,b,c,k):
    return (1-k)**2*a+2*k*(1-k)*b+k*k*c
def branch(p1,p2,p3,r0,r1,steps=9):
    curve=[quadcurve(V(p1),V(p2),V(p3),j/steps) for j in range(steps+1)]
    for j in range(steps):
        tube(curve[j],curve[j+1],r0+(r1-r0)*j/steps,trunk,r0+(r1-r0)*(j+1)/steps,8,True)
    return curve
def leaf(p,end,w,n,m):
    d=end-p;o=V((cos(n),sin(n),.08))*w
    a=p+.33*d;b=p+.73*d
    v=a+Z*.013
    add([p,a+o,b+.72*o,end,b-.72*o,a-o,v],[(0,1,6),(1,2,6),(6,2,3),(3,4,6),(6,4,5),(0,6,5)],m)
def droop(p,length,n,u=1):
    k=R(.2,.52)
    q=V((cos(n),sin(n),0))
    offset=R(0,2)
    def spot(t):return p+q*(.23*t+.094*sin(t*3))+V((.09*sin(6*t+offset),.032*sin(t*3),-length*t))
    line([spot(i/5)for i in range(6)],.009*u,twig,4)
    for j in range(round(length*12)+2):
        t=j/(length*12+2);P=spot(t)
        a=j*2.618+offset
        scale=u*(1.-.32*t)
        w=V((cos(a),sin(a),0))
        E=P+scale*(w*R(.069,.172)-Z*R(.122,.278))
        leaf(P,E,scale*R(.018,.039),a+1.41,C(leaves))
def willow(x,y,alt,angle,k=1,many=False):
    with place((x,y,alt),angle,k):
        base=branch((0,0,-.3),(-.42,.12,2.2),(.52,.14,3.48),.32,.192)
        tip=branch(base[-1],(.95,-.24,5.64),(3.92,.79,5.66),.195,.082)
        for j in range(8 if many else 5):
            a=R(-1.,.84);q=V((cos(a),sin(a),0))
            start=C(tip[1:]) if j else base[6]
            end=q*R(3.91,6.23)+Z*R(4.91,7.55)
            if j==0:end=V((3.64,-.04,4.61))
            if j==1 and many:end=V((7.83,.088,5.72))
            verts=branch(start,(start+end)/2+Z*R(.41,1.28),end,.11,.022)
            for b in range(3 if many else 2):
                point=C(verts[4:]);a=R(-1.1,1.13)
                far=point+V((cos(a),sin(a),R(-.65,.18)))*R(.68,2.03)
                jj=branch(point,(point+far)/2+Z*R(.15,.65),far,.035,.008,6)
                for vtx in jj[1::1 if many else 2]:
                    length=R(.56,2.39)
                    if many and vtx.x>6:length*=.55
                    droop(vtx,length,a,.88 if many else 1.)
        for j in range(5):
            a=R(0,tau)
            branch((0,0,.7),(0,0,.07),(cos(a)*.67,sin(a)*.67,-.07),.123,.048,4)
willow(-10.487,-25.459,1.831,.036,1.023,True)
willow(10.431,-22.83,1.344,pi+.24,.947)
willow(10.347,8.867,1.43,pi-.19,.837)
willow(-10.368,6.718,1.767,.61,1.114)
willow(-10.88,34.2,1.578,.337,.85)
willow(11.11,42.51,1.46,pi,.814)
light((-6,-26,4.6),'95c3cd',69,3.,(-5.2,-25,7.11))
light((7.26,-18.94,5.92),'e7a853',72,2.7,(5.6,-22,7.1))
light((-8.57,-20.53,2.26),'ff9a39',55,1.87,(-8,-20.75,.19))
group('06 · 岸柳 / 零星花木')
def shrubs(x,y,z,r):
    for j in range(10):
        a=tau*j/10
        p=V((x,y,z+R(.47,.81)*r))+V((cos(a),sin(a),0))*r*.36
        tube((x,y,z),p,r*.017,twig,.008,n=5)
        for m in range(17):
            a=R(0,tau)
            q=V((cos(a),sin(a),R(-.95,.95)))
            leaf(p+q*r*.24,p+q*r*.66,r*.104,a+.79,C(leaves))
        if j%3==1:ell(p+Z*.143*r,(r*.093,r*.089,r*.12),peach,6)
for side in [-1,1]:
    for y in [-30.1,-21.57,-18.1,-14.22,-7.92,-6.04,6.2,7.11,13,23.05,33.57]:
        x=R(10.37,11.357)*side
        cyl((x,y,land(side)+.17),.263,.36,brick,10,.374)
        shrubs(x,y,land(side)+.323,R(.48,1.08))
    for k in range(8):
        x=side*R(18.9,25.3);y=R(-33,31)
        with place((x,y,2),0,R(.81,1.4)):
            for j in range(4):
                a=R(0,tau);e=(2*cos(a),2*sin(a),R(4.,7.04))
                tube((0,0,0),e,.139,trunk,.067,n=7)
                for l in range(13):
                    v=V(e)+V((R(-1.35,1.35),R(-1.35,1.35),R(-.72,1.)))
                    leafcol=C(leaves[:3])
                    ell(v,(.521,.55,.444),leafcol,6)
                    for f in range(41):
                        a=R(0,tau);u=R(-1,1);r=sqrt(1-u*u)
                        n=V((cos(a)*r,sin(a)*r,u))
                        p=v+n*R(.364,.53)
                        up=V((cos(a+.92),sin(a+.92),R(.17,.56)))
                        add([p+up*.231,p+up*.098+n*.281,p-up*.17+n*R(.24,.51),p-.19*up,p-Z*.115],
                            [(0,1,3),(1,2,3),(0,3,4)],C(leaves[:3]) if f%4==1 else leafcol)
group('07 · 水面 / 桃花灯与浮叶')
petal=mat('花灯纸 · 蜜桃','fd483f',emit=1.68)
lip=mat('花灯纸 · 玉白','ffbe68',emit=3.9)
def lotus(x,y,k):
    with place((x,y,.031),R(0,pi),k):
        cyl((0,0,.024),.213,.041,aged,12)
        for idx,r in enumerate((.29,.217)):
            for j in range(8):
                angle=j*pi*.25+idx*.33
                with place((0,0,.021+idx*.054),angle):
                    def bud(u,v):
                        alpha=(u-.5)*.962*sin(v*pi)**.647
                        radius=r*(.28+v*.72)
                        return (radius*cos(alpha),radius*sin(alpha),v*v*(.117+.047*idx)+.026*abs(2*u-1))
                    grid(4,5,bud,petal if idx==0 else lip,False)
        ell((0,0,.173),(.063,.063,.108),beadfire,10)
        light((0,0,.133),'ff6832',1.74*k*k,.119*k)
beadfire=mat('小烛光','ffdd81',emit=13.)
for a,b,k in [(-3.81,-28.02,.92),(3.34,-27.07,.64),(5.42,-25.23,.76),(-4.17,-19.14,.82),(-5.92,-22.52,.751),(6.37,-19.84,.643),(-4.21,-4.6,.68),(4.41,1.29,.7)]:
    lotus(a,b,k)
for _ in range(224):
    x=R(-9.23,9.23);y=R(-34.,3.7)
    if abs(x)<3.51 and R(0,1)<.9:continue
    a=R(0,tau)
    p=V((x,y,.018))
    leaf(p,p+V((.132*cos(a),.132*sin(a),R(-.01,.01))),R(.014,.028),a+pi/2,C([peach,peach,leaves[1],aged]))

# The flight of lantern-shaped light completes the game when the eleventh lamp is lit.
# In the story they are virtual lights, no physical launches.
group('07 · 通关幻景 / 桃灯星河')
pinks=[mat('绢 · 灯影 %d'%i,c,.58,emit=t)for i,(c,t) in enumerate([('ff5622',3.3),('f57645',5.6),('ffac50',4.1),('ff8977',3.8)])]
glint=mat('投影 · 萤','ffdd86',emit=7.5)
def projection(x,y,z,d,idx):
    # rise from behind the spandrel. No stage light reaches the sky in the aiming view
    v=V((.57,10.9,1.66));moonpos=V((29.,130,44.6))
    if ((V((x,y,z))-v).normalized()-(moonpos-v).normalized()).length<.107:x-=.173*(y-10.9)
    flush()
    offset=len(collection.objects)
    with place((x,y,z),(R(-.26,.14),R(-.219,.189),R(-.73,.76)),d):
        cyl((0,0,.226),.293,.452,pinks[idx%4],9,.35)
        cyl((0,0,.542),.35,.182,pinks[idx%4],9,.292)
        cyl((0,0,.663),.292,.065,pinks[idx%4],9,.118)
        cyl((0,0,-.023),.291,.051,wood,9,.294)
        cyl((0,0,-.051),.252,.025,glint,9)
        for j in range(6):
            a=j*tau/6
            tube((.289*cos(a),.289*sin(a),.027),(.349*cos(a),.349*sin(a),.455),.005,cane,n=4)
        for f in [-1,1]:
            for k in range(3):
                o=V((f*.16,0,-.034-.1*k))
                face((o-.028*X,o+.027*X,o+.021*X+Y*.031-Z*.13,o-.013*X+Y*.031-Z*.13),red)
    flush()
    pieces=list(collection.objects)[offset:]
    origin=V((x,y,z))
    root=link('虚拟光影 %03d'%idx,None)
    root.empty_display_size=.107
    for ob in pieces:
        ob.parent=root;ob.location=-origin
    start=330+(idx*13%44)
    for f,k in [(start,.00001),(start+29,1.)]:
        root.scale=(k,k,k);root.keyframe_insert('scale',frame=f)
    for f,u in [(start,0.),(456,1.)]:
        root.location=origin+V((.366*(u-.5),-.583*u,(u-1)*(1.68+.27*(idx%6))))
        root.keyframe_insert('location',frame=f)
for i in range(97):
    u=R(-1,1)
    x=u*R(7.55,30);y=R(26.,82.51);z=R(7.91,24.34)+abs(x)*.167
    # Do not distract from the bridge in the hero view.
    if abs(x/(y+37))<.071:z+=6.61
    projection(x,y,z,R(.26,.924),i)
for i,p in enumerate([(-6.24,15.5,7.,.85),(4.02,19,6.53,.745),(6.75,28,6.83,.51),(-7.86,23.21,4.67,1.01),(-1.89,31.84,6.24,.683)]):
    projection(*p,i+100)
# Narrow pools of reflected colour under the roof eaves
for x,y,z,col,power in [(-9.57,-13.05,2.97,'e0975c',121),(10.13,-9.85,3.6,'ff7745',107),(-4.91,14.36,4.69,'ed9449',148),(7.24,22.14,4.11,'ffa456',183)]:
    light((x,y,z),col,power,1.41,(x*.784,y-.49,.28)).visible_glossy=False

