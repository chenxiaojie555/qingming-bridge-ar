// 《损友快跑》单人训练的无锡特关。投影单位为画面短边，原点在船头视场中心。
import {Training} from './solo.js';
import {GUNS,HP,clamp,refill,receive,accuracy} from './rules.js';

export const KITS=[
  {name:'流萤',detail:'均衡点射',rate:1},
  {name:'白鹭',detail:'重击',rate:1},
  {name:'骤雨',detail:'高速连发',rate:1},
];
export const LEGS=['南长街','南下塘','运河之眼'];
const groups=[[0],[1,2],[3],[4,5],[6],[7,8],[9],[10]];
const HP_TABLE=[18,32,34,37,45,42,52,51,50,60,54];
export const SURFACE=.0952633;
const TAU=Math.PI*2;
export const legOf=k=>k<4?0:k<7?1:2;
export const mirrorY=y=>SURFACE*2-y;

export class Canal extends Training {
  constructor({gun=0,hard=false,random=Math.random,ratio=16/9}={}){
    super('drone',0,hard?48:90,{gun},random);
    this.targets=[];this.time=0;this.go=false;this.hard=hard;
    this.signals=[];this.serial=0;this.index=0;this.nextAt=0;
    this.solved=0;this.retries=0;this.earned=0;
    this.trickHits=0;
    this.x=this.y=0;this.ratio=ratio;this.result='';
    this.volley();
    this.advance(0);
  }
  get left(){return Math.max(0,this.duration-this.time)}
  get leg(){return legOf(groups[this.index]?.[0]??10)}
  get final(){return this.index===groups.length-1}
  get weapon(){return GUNS[this.p.gun]}
  emit(kind,detail={}){this.signals.push({kind,t:this.time,...detail})}
  events(){return this.signals.splice(0)}
  aim(x,y){
    this.x=clamp(x,-.869,.869);
    this.y=clamp(y,-.476,.476);
  }
  setRatio(ratio){
    this.ratio=ratio;this.advance(0);
  }
  volley(){
    const ids=groups[this.index];
    const at=this.time;
    const delay=ids[0]===0?0:ids[0]===4||ids[0]===7||ids[0]===10?1930:868;
    this.emit('wave',{key:ids[0],leg:this.leg,delay});
    for(let k=0;k<ids.length;k++)this.put(ids[k],at+delay+k*664,ids.length);
    this.coolTo=at+delay;
  }
  put(id,born,count){
    const tlen=(id===0||id===10?13500:(9800-335*this.leg))*(this.hard?.64:1);
    const a={id,active:false,born,deadline:born+tlen,life:HP_TABLE[id],hp:HP_TABLE[id],
             phase:this.rng()*TAU,flash:-6000,count,serial:++this.serial,bank:0,alert:false};
    this.targets.push(a)
  }
  // May hit a visible "shadow" in the water. On the eleventh light this is the only way.
  zone(a,ox=0,oy=0){
    if(a.id!==10)return super.zone(a,ox,oy);
    const dy=a.y-mirrorY(a.y);
    return super.zone(a,ox,oy+dy)
  }
  advance(){
    const lane=clamp(this.ratio*.367,.316,.64);
    for(const a of this.targets){
      const d=this.time-a.born;
      a.active=d>=0&&this.time<a.deadline;
      if(!a.active)continue;
      a.lifeLeft=(a.deadline-this.time)/(a.deadline-a.born);
      a.fade=a.id===0?1:Math.min(1,.58+Math.max(0,d)/430);
      const t=d*.001*(this.hard?1.5:1);
      let n,y;
      if(a.id===0){
        n=.065*Math.sin(.965*t); y=-.036+.018*Math.sin(1.43*t);
      }else if(a.id===10){
        n=.172*Math.sin(.958*t); y=-.024+.018*Math.sin(1.84*t);
      }else{
        const phase=a.phase+t*(.72+a.id*.044);
        const flip=a.id%2===0?1:-1;
        n=a.count>1?flip*(.545+.344*Math.sin(phase)):.796*Math.sin(phase)*flip;
        y=-.113-.102*Math.sin(.883*phase+.21*a.id)-.037*Math.sin(phase*1.85);
        if(a.id===9)y-=.046;
      }
      a.x=n*lane;a.y=y;
      a.z=1+.055*Math.sin(t*1.46+a.phase);
      a.r=(a.id===10?.098:(a.id===0?.089:.076-.002*this.leg))*(this.hard?.89:1)*a.z;
      a.bank=(a.id?9:3)*Math.sin((t+a.phase)*1.46)
    }
  }
  tick(dt){
    if(this.complete)return;
    if(!this.go){this.advance();return}
    this.time=Math.min(this.time+dt,this.duration);
    if(!this.left)return this.finish('timeout');
    const t=this.time,p=this.p;
    refill(p,t);
    if(t-this.lastHit>2790)p.streak=0;
    for(const a of this.targets.slice()){
      if(t<a.born)continue;
      if(t>=a.deadline){
        const {x,y,id,count}=a;
        if(t>=p.shieldTo){
          this.missed++;p.streak=0;p.focus=0;
          const cost=this.hard?48:32;receive(p,cost);
          this.emit('hurt',{cost,x,y});
          if(!p.hp)return this.finish('dark')
        }else{p.blocked++;this.emit('block',{x,y})}
        this.targets.splice(this.targets.indexOf(a),1);
        this.retries++;this.put(id,t+660,count);
      }else if(!a.alert&&a.deadline-t<=1550){
        a.alert=true;this.emit('danger',{x:a.x,y:a.y})
      }
    }
    this.advance()
  }
  action(action){
    if(this.complete)return;
    const t=this.time,p=this.p;
    if(action==='fire'){
      if(!this.targets.some(a=>a.active))return;
      if(!this.go){this.go=true;this.emit('start')}
    }else if(!this.go)return;
    // Snapshot the pre-respawn coordinates. Training.action immediately recycles a downed target.
    const chosen=action==='fire'?this.pick():null;
    const old=chosen?{...chosen.a}:null;
    const prev=p.reloadAt;
    const ret=super.action(action);
    if(!ret)return;
    const kind=ret[0];
    if(action!=='fire'){this.emit(kind);return ret}
    const data={x:this.x,y:this.y,gun:p.gun};
    this.emit('fire',data);
    if(kind==='miss'){
      const hint=this.final&&this.targets.some(a=>a.active&&Math.hypot(this.x-a.x,this.y-a.y)<a.r*1.3);
      this.emit('miss',{...data,hint});
    }
    if(kind==='hit'){
      const [, ,damage,critical,down,,combo]=ret;
      if(this.final){
        this.trickHits++;
        this.score+=15
      }
      this.emit('hit',{...data,damage,critical,down,combo,surface:this.final});
      if(down){
        this.targets.splice(this.targets.indexOf(chosen.a),1);
        const num=this.solved++;
        this.emit('light',{number:num,from:[old.x,this.final?mirrorY(old.y):old.y],id:old.id});
        if(!this.targets.length){
          if(this.solved===11)return this.finish('clear');
          this.index++;this.volley();
        }
      }
      if(p.focus===5&&p.surgeTo<=t){if(super.action('surge'))this.emit('surge')}
    }
    if(!prev&&p.reloadAt)this.emit('reload');
    return ret;
  }
  finish(why){
    if(this.complete)return;
    this.complete=true;this.result=why;
    if(why==='clear'){
      this.earned=Math.ceil(this.left/1000)*3+Math.round(this.p.hp/HP*110)+accuracy(this.p);
      this.score+=this.earned;
    }
    this.emit('end',{why,report:this.report()});
  }
  report(){
    const p=this.p;
    return {why:this.result,hard:this.hard,score:this.score,lights:this.solved,accuracy:accuracy(p),
      hits:p.hits,shots:p.shots,heads:p.heads,best:p.best,seconds:this.time/1000,reflections:this.trickHits,
      hp:p.hp,missed:this.missed,blocked:p.blocked,gun:p.gun}
  }
}

