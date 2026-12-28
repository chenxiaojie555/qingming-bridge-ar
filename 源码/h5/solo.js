import {players,HP,damage,fire,defend,reload,refill,clamp,charge,surge,receive,scatter} from './rules.js';
import {randomId} from './transport.js';
// 与安卓 SoloArena 共用的靶子数值，坐标用游戏短边换算。瞄准镜只改变投影，不改变判定范围。
const targetOrder=[0];
export class Training{
  constructor(kind,level,seconds,choice,rng=Math.random){
    this.kind=kind;this.level=level;this.duration=seconds*1000;this.rng=rng;
    this.id=randomId();this.time=-2200;this.complete=false;
    this.p=players([{...choice,paintTo:0,suitTo:0}],{count:1,mode:'score'},0)[0];
    this.score=0;this.serial=0;this.missed=0;this.lastHit=-5000;
    this.x=0;this.y=0;this.lean=0;this.targets=[];
    for(let i=0;i<(level===0?2:3);i++){
      const a={};this.spawn(a,i*(level===0?1900:1160));this.targets.push(a);
    }
  }
  spawn(a,at){
    const rand=this.rng,d=this.level;
    a.born=at;a.serial=++this.serial;a.phase=rand()*Math.PI*2;
    a.skin=targetOrder[(this.serial-1)%targetOrder.length];a.hp=a.life=(this.kind==='drone'?22:24)+d*5+(Math.floor(this.p.kills/8)%3)*3;
    a.deadline=at+[9500,7350,5630][d]-Math.min(1170,this.p.kills*29)+Math.floor(rand()*990);
    a.dx=(this.serial%2?-1:1)*(.34+.125*rand());a.dy=(rand()-.5)*.38;
    a.bend=(rand()-.5)*.18;a.flash=-5000;a.active=false;
  }
  steer(dx,dy){this.x=clamp(this.x+dx,-.52,.52);this.y=clamp(this.y+dy,-.30,.30)}
  tick(dt){
    if(this.complete)return;
    this.time+=dt;
    const t=this.time,p=this.p;
    if(t>=this.duration){this.complete=true;return}
    if(t<0)return;
    refill(p,t);
    if(t-this.lastHit>2000)p.streak=0;
    for(const a of this.targets){
      if(t<a.born)continue;
      if(t>=a.deadline){
        if(t>=p.shieldTo){
          this.missed++;p.streak=0;
          const {broke}=receive(p,[6,9,13][this.level]);this.hurtAt=t;if(broke)this.brokeAt=t;
          if(!p.hp){this.complete=true;return}
        }else p.blocked++;
        this.spawn(a,t+470);continue;
      }
      const f=(t-a.born)/(a.deadline-a.born),wave=f*(this.level===2?15.7:9.42)+a.phase;
      const cos=Math.cos(wave),drone=this.kind==='drone';
      a.active=true;a.z=.80+.31*f+.093*cos;
      a.x=a.dx*(1-2*f)+Math.sin(wave)*(.06+.027*this.level)+a.bend*(1-4*(f-.5)**2);
      a.y=a.dy*(1-1.34*f)+(drone?.115:.051)*cos+.035*Math.sin(wave*.57);
      a.r=(drone?.066:.058)*a.z*[1.17,1,.91][this.level];
      a.bank=cos*9-4*a.dx;
    }
  }
  get aimX(){return this.x+this.lean}
  zone(a,ox=0,oy=0){
    if(!a.active||this.time<a.born||this.time>=a.deadline)return 0;
    const x=(this.aimX+ox-a.x)/a.r,y=(this.y+oy-a.y)/a.r;
    if(this.kind==='drone')return x*x+y*y<=.084?2:x*x/1.42+y*y/.52<=1?1:0;
    return x*x/.31+(y+.93)**2/.34<=1?2:x*x/.57+(y-.22)**2/1.56<=1?1:0;
  }
  pick(radius=0){
    let best=Infinity,found;
    for(const a of this.targets){
      const center=this.zone(a);
      const count=radius?scatter.reduce((n,[x,y])=>n+Number(!!this.zone(a,x*radius,y*radius)),0):0;
      if(!center&&!count)continue;
      const zone=center||1;
      const dist=Math.hypot(a.x-this.aimX,a.y-this.y);
      if(dist<best){found={a,zone,count};best=dist}
    }
    return found;
  }
  action(cmd){
    const p=this.p,t=this.time;
    if(t<0||this.complete)return;
    if(cmd==='surge')return surge(p,t);
    if(cmd==='reload')return reload(p,t)?['reload']:undefined;
    if(cmd==='shield')return defend(p,t)?['shield']:undefined;
    if(cmd!=='fire'||!fire(p,t))return;
    const target=this.pick(p.gun===4?(this.spread||.056):0);
    if(!target){p.streak=0;charge(p,false);return ['miss']}
    const {a,zone}=target,critical=zone===2;
    charge(p,critical);
    const value=Math.min(a.hp,damage(p,critical,t,undefined,target.count));
    p.hits++;p.damage+=value;p.best=Math.max(p.best,++p.streak);
    a.hp-=value;a.flash=this.lastHit=t;
    const down=a.hp===0;
    if(critical){p.heads++;this.score+=10}
    const combo=down?Math.min(8,p.streak-1)*5:0;
    if(down){
      p.kills++;this.score+=100+combo;
      if(p.kills%5===0)p.hp=Math.min(HP,p.hp+15);
      this.spawn(a,t+410+this.rng()*600);
    }
    return ['hit',-1,value,Number(critical),Number(down),0,combo,0];
  }
}
