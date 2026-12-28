// Node 22+; no network. These tests exercise the real single-player engine.
import {strict as A} from 'node:assert';
import {Canal,mirrorY} from '../h5/canal.js';
import {HP} from '../h5/rules.js';
import {travel} from '../h5/gyro.js';
let rounds=0;
function run(gun,ratio,hard,dt,aim){
  const g=new Canal({gun,ratio,hard,random:()=>.2});
  const activated=[],hits=[];let reflected=0,checked=false;
  for(let i=0;i<12000&&!g.complete;i++){
    const a=g.targets.find(t=>t.active);
    if(a){
      if(g.final&&!checked){
        checked=true;
        g.aim(a.x,a.y);A.equal(g.pick(),undefined);
      }
      g.aim(a.x+(aim?a.r*.478:0),g.final?mirrorY(a.y):a.y);
      if(g.final)A.ok(g.pick());
      g.action('fire');
      if(g.final)reflected++;
    }
    g.tick(dt);
    for(const e of g.events()){
      if(e.kind==='light')activated.push(e.number);
      if(e.kind==='hit')hits.push(e)
    }
  }
  A.equal(g.result,'clear');A.equal(g.solved,11);
  A.equal(g.p.kills,11);A.equal(g.targets.length,0);
  A.equal(g.report().accuracy,100);A.ok(reflected&&g.trickHits);
  A.deepEqual(activated,[0,1,2,3,4,5,6,7,8,9,10]);
  A.equal(hits.length,g.p.hits);
  A.ok(g.p.ammo>=0);A.ok(g.score>1100);
  A.ok(g.p.hp>0&&g.p.hp<=HP);
  const score=g.score;
  g.tick(5000);g.action('fire');A.equal(g.score,score);
  rounds++;
}
for(let gun=0;gun<3;gun++)for(const w of [.94,1.28,16/9,2.21])for(const h of [true,false])for(const dt of [1000/30,1000/60,1000/90])for(const aim of [true,false])run(gun,w,h,dt,aim);
let g=new Canal({random:()=>.2});
g.tick(120000);A.equal(g.time,0);
g.aim(.61,-.31);g.action('fire');A.equal(g.p.ammo,17);
g.action('fire');A.equal(g.p.ammo,17);
g.action('reload');A.ok(g.p.reloadAt);
g.tick(1449);A.equal(g.p.ammo,17);g.tick(2);A.equal(g.p.ammo,18);
g.tick(11600);g.action('shield');A.ok(g.p.shieldTo>g.time);
g.action('fire');A.equal(g.p.ammo,18);g.tick(500);
A.equal(g.p.blocked,1);A.equal(g.p.hp,HP);
g.tick(1800);A.equal(g.action('shield'),undefined);
for(let i=0;i<2000&&!g.complete;i++)g.tick(60);
A.equal(g.result,'dark');A.equal(g.p.hp,0);
g=new Canal({hard:true});g.aim(.51,.2);g.action('fire');g.tick(48001);A.equal(g.result,'timeout');
A.ok(travel(45,0,90,16)[0]<0);A.ok(travel(45,0,270,16)[0]>0);
A.deepEqual(travel(56,1,90,520),[0,0]);
console.log('PASS | '+rounds+' complete games, 11 ordered cues, reflected targeting, cadence, reload, shield, health, timeout and mobile axes');

