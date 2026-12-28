// 《损友快跑》H5 1.8.0 单人闯关共用规则。比赛版不分发私人装扮、语音和平台服务。
import {clockText,accuracy,clamp} from '../web/game/rules.js';
export {clockText,accuracy,clamp};
export const HP=150;
// 保留原 H5 前三个槽位的节奏与弹量，显示名对应此关可选的三种光笔。
export const GUNS=[
  {name:'流萤',damage:12,mag:18,ms:165},
  {name:'白鹭',damage:29,mag:6,ms:437},
  {name:'骤雨',damage:9,mag:26,ms:108}
];

export const baseDamage=(gun)=>GUNS[gun].damage;
const resetClocks=['reloadAt','shieldTo','nextShield','returnAt','armorTo','fastTo','steadyTo','rushTo','aegisTo','skillAt','chooseTo','surgeTo'];
export function fresh(p){
  p.hp=p.maxHP||HP;p.vest=0;p.focus=p.returned=0;p.ammo=GUNS[p.gun].mag;p.last=-10000;p.armor=p.streak=p.periodKills=p.reloadDelay=0;
  for(const k of resetClocks)p[k]=0;
}
function fighter(x,cfg){
  const p={nick:x.nick,maxHP:health(cfg),gun:x.gun,card:x.card,assigned:x.card,vestId:x.vestId,uses:x.card===5?2:0,applied:0,suit:0,paint:0,
    hits:0,shots:0,damage:0,taken:0,blocked:0,heads:0,kills:0,deaths:0,picks:0,best:0};
  fresh(p);
  return p;
}

export function players(choices,cfg){
  return choices.map(({gun})=>fighter({gun,nick:'',card:0,vestId:0},{...cfg,seconds:0}))
}
function health(){return HP}

export function refill(p,t){
  if(p.reloadAt&&t>=p.reloadAt){p.reloadAt=0;p.ammo=GUNS[p.gun].mag}
  if(p.armorTo&&t>=p.armorTo){p.armorTo=0;p.armor=0}
  if(p.surgeTo&&t>=p.surgeTo)p.surgeTo=0;
  if(p.returnAt&&t>=p.returnAt){
    p.hp=p.maxHP||HP;p.ammo=GUNS[p.gun].mag;p.shieldTo=p.returnAt+1200;p.nextShield=p.shieldTo+1600;p.returnAt=0;
  }
}
export function reload(p,t){
  if(p.reloadAt||p.ammo>=GUNS[p.gun].mag)return false;
  p.reloadDelay=p.fastTo>t?650:(GUNS[p.gun].reload||1450);p.reloadAt=t+p.reloadDelay;
  return true;
}
export function fire(p,t,tolerance=0){
  refill(p,t);
  const g=GUNS[p.gun];
  if(p.hp<=0||t<p.shieldTo||p.reloadAt||!p.ammo||t-p.last<g.ms-tolerance)return false;
  p.last=Math.max(t,p.last+g.ms);p.shots++;p.ammo--;
  if(!p.ammo)reload(p,t);
  return true;
}
export function defend(p,t){
  if(!p.hp||p.nextShield>t||p.shieldTo>t)return false;
  p.shieldTo=t+1600;p.nextShield=t+9000;return true;
}
// 霰弹每次只消耗一发，圆心与六个落点分别检测。同一次扳机最多命中一人。
export const PELLETS=7;
export const scatter=Array.from({length:PELLETS},(_,i)=>i?[Math.cos(i*Math.PI/3),Math.sin(i*Math.PI/3)]:[0,0]);
export function damage(p,head,t,cfg,n){
  const pellets=p.gun===4?Math.max(1,Math.min(PELLETS,Number.isInteger(n)?n:1))/PELLETS:1;
  return Math.round(baseDamage(p.gun,cfg)*(head?1.5:1)*(p.rushTo>t?1.25:1)*pellets);
}
// 临时补给先吸收，其次战前盔甲。破甲不补，换轮才重新配发。
export function receive(p,raw){
  const temp=Math.min(raw,p.armor),plate=Math.min(raw-temp,p.vest);
  p.armor-=temp;p.vest-=plate;
  if(!p.armor)p.armorTo=0;
  const lost=Math.min(p.hp,raw-temp-plate),total=lost+temp+plate;
  p.hp-=lost;p.taken+=total;
  return {total,soak:temp+plate,broke:plate>0&&!p.vest};
}

export const charge=(p,head)=>{if(p.focus<5)p.focus=head?p.focus+1:0};
export function surge(p,t){
  if(p.hp<=0||p.focus<5||t<p.surgeTo)return;
  p.focus=0;p.ammo=GUNS[p.gun].mag;p.reloadAt=0;
  p.surgeTo=t+8000;p.steadyTo=Math.max(p.steadyTo,p.surgeTo);p.fastTo=Math.max(p.fastTo,p.surgeTo);
  return ['surge'];
}
