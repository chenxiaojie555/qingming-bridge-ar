import {Water,bridge} from './water.js';
import {mirrorY} from './canal.js';
import {kite,path,line,circle,disk,halo} from './kite.js';
import {clamp} from './rules.js';
const {PI,sin,cos}=Math,TAU=2*PI,AR=16/9;
const lerp=(a,b,t)=>a+(b-a)*t;
const sat=t=>clamp(t,0,1);
const eta=t=>t*t*(3-2*t);
const gold='#ffdf93',sea='#64fcee',chalk='#fff7db';
export const asset=id=>document.getElementById(id);
const colors=['255,181,62','239,93,55','79,249,228','241,190,122'];
const warm=(a)=>'rgba(255,207,110,'+sat(a)+')';
export class Paint {
  constructor(art){
    this.water=new Water(asset('base'),art.before,art.shore);
    this.fg=asset('fx');this.ctx=this.fg.getContext('2d');
    this.art=art;this.reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
    this.w=1;this.h=1;this.fx=[];this.lights=[];this.voyage=false;this.at=0;
    this.zoom=1;this.qx=this.qy=0;
    this.spores=Array.from({length:48},(_,i)=>({seed:Math.sin(i*21)*4,x:(i*.618034)%1,y:.08+((i*.7132)%1)*.82,r:.49+.82*(i%6)/5}));
    this.sizing();this.setView('menu');
    this.clear();
  }
  clear(){
    this.fx=[];this.lights=[];this.shot=-4;this.hurt=-5;this.last=-8;this.explode=-8;
    this.focus=false;this.zoom=1;this.qx=this.qy=0;this.combo=0;this.wave=-10;this.wavetext='';
    this.finale=0;this.warn=-4;this.scopePoint=null;this.stem=-8
  }
  sizing(){
    const W=this.w=innerWidth,H=this.h=innerHeight;
    this.r=W/H;this.tall=this.r<=1.2;
    this.S=Math.min(Math.max(H,W/AR),H*1.138,W/.96);
    this.dpr=Math.min(2.3,devicePixelRatio||1,2304/W,1640/H);
    this.u=Math.max(Math.min(13,W/37),Math.min(26,H*.0227,W*.03));
    for(const c of [this.water.canvas,this.fg]){
      c.width=Math.round(W*this.dpr);c.height=Math.round(H*this.dpr)
    }
    this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0);
  }
  setView(mode){
    const {w,h,S,zoom,tall}=this;
    const home=mode==='menu'||mode==='end';
    let span=S*zoom,cx=w*.5-this.qx*S*(zoom-1),cy=h*.50-this.qy*S*(zoom-1);
    if(home){
      if(tall){
        span=Math.max(h*.613,w/AR);cx=w*.5;cy=h*(this.r<.7?.327:.278)
      }else{
        span=Math.max(h*1.022,Math.min(h*1.115,w*.616));
        cx=w*.656;cy=h*.506;
      }
    }else if(mode==='tour'){
      cx=w*.5;cy=tall?h*.428:h*.45;
      span=tall?Math.min(h*.89,w*.978):Math.max(h*1.126,w/AR);
    }
    Object.assign(this,{cx,cy,span})
  }
  focusOn(value,game){
    this.focus=value;
    if(value){this.qx=clamp(game.x,-.704,.704);this.qy=clamp(game.y,-.348,.348)}
  }
  project(x,y){return [this.cx+x*this.span,this.cy+y*this.span]}
  unproject(x,y){return [(x-this.cx)/this.span,(y-this.cy)/this.span]}
  px(u,v){return this.project((u-.5)*AR,v-.5)}
  effect(kind,data={}){this.fx.push({kind,...data,b:this.at})}
  signal(e,model){
    const now=this.at;
    if(e.kind==='fire'){
      this.shot=now;this.bullet=[e.x,e.y];
      if(e.y>.12)this.water.touch(e.x,e.y);
    }else if(e.kind==='wave'){
      this.wave=now;this.key=e.key;
      this.wavetext=({4:'贰   南下塘',7:'叁   运河之眼',10:'第十一盏'})[e.key]||'';
    }else if(e.kind==='hit'){
      this.last=now;this.crit=e.critical;this.combo=model.p.streak;
      this.effect('score',e);this.spray(e.x,e.y,e.down?20:7,e.surface||e.critical?0:2)
    }else if(e.kind==='light'){
      this.lights.push({n:e.number,b:now,from:e.from});
      this.explode=now;
    }else if(e.kind==='hurt')this.hurt=now;
    else if(e.kind==='danger')this.warn=now;
    else if(e.kind==='shield'||e.kind==='block')this.effect('defend',{ok:e.kind==='block'})
  }
  spray(x,y,num,palette){
    for(let j=0;j<num;j++){
      const a=j*2.4271+Math.random()*.64;
      const v=.072+.274*Math.random();
      this.effect('star',{x,y,vx:v*cos(a),vy:v*sin(a)-.07,r:.0012+.0029*Math.random(),palette,life:.23+.39*Math.random()})
    }
  }
  backdrop(dt,mode,model,scenic){
    const iso=mode==='tour',action=mode==='play'||mode==='finish';
    const goal=this.focus&&action?1.69:1;
    this.zoom=lerp(this.zoom,goal,1-Math.exp(-dt*19));
    if(Math.abs(goal-this.zoom)<.001)this.zoom=goal;
    this.setView(mode);
    let level=iso?(scenic.lit?11:0):action?0:11;
    if(action)for(const k of this.lights){
      const f=(this.at-k.b-.426)/.294;
      if(f>0)level+=eta(sat(f))
    }
    const still=this.reduced||iso&&scenic.air;
    this.water.draw(this,dt,this.at,level,still);
    const ctx=this.ctx;
    ctx.clearRect(0,0,this.w,this.h);
    if(iso&&scenic.air){
      const s=Math.max(this.w/AR,this.h*(this.tall?.71:1.016));
      ctx.fillStyle='#061722';ctx.fillRect(0,0,this.w,this.h);
      const a=(this.w-s*AR)/2,b=(this.tall?.409:.5)*this.h-s*.5;
      ctx.drawImage(this.art.high,a,b,s*AR,s);
      const g=ctx.createLinearGradient(0,.542*this.h,0,this.h);
      g.addColorStop(0,'#02142100');g.addColorStop(1,'#021421f0');ctx.fillStyle=g;ctx.fillRect(0,0,this.w,this.h);
    }
    if(!this.reduced&&!(iso&&scenic.air))this.dust(mode);
    if(action)this.battle(model,mode==='finish')
  }
  dust(mode){
    const c=this.ctx,{w,h,u,at:t}=this;
    c.save();
    for(const a of this.spores){
      const v=a.seed;
      const x=(a.x+.043*sin(t*.43+v)+1)%1*w;
      const y=(a.y+.058*sin(t*.315+v)+1)%1*h;
      const k=.11+.51*(.5+.5*cos(v*2+t*1.8));
      c.globalAlpha=(mode==='play'?.58:1)*k;
      if(mode==='menu'&&x<w*.44)continue;
      const r=a.r*u*.077;
      halo(c,x,y,r*4,'255,196,84',.72);disk(c,x,y,r,'#ffdfa4')
    }
    c.restore()
  }
  battle(g,finished){
    if(!g)return;
    const c=this.ctx,t=this.at,tt=g.time,s=this.span;
    const {w,h,u}=this;
    const [ax,ay]=this.project(g.aimX,g.y);
    if(!finished){
      if(this.wavetext&&t-this.wave<1.669&&g.go){
        const f=(t-this.wave)/1.66;
        c.save();
        c.globalAlpha=sat(f*4)*sat(4*(1-f));
        const y=this.cy-.063*s,a=this.cx;
        const gradient=c.createRadialGradient(a,y,0,a,y,s*.465);
        gradient.addColorStop(0,'rgba(4,28,35,.86)');gradient.addColorStop(1,'rgba(6,22,29,0)');
        c.fillStyle=gradient;c.fillRect(a-s*.53,y-s*.5,s*1.06,s);
        c.textAlign='center';c.textBaseline='middle';c.fillStyle=chalk;
        c.font=(u*2.21)+'px Canal,serif';
        c.shadowBlur=8;c.shadowColor='#041626';c.fillText(this.wavetext,a,y);
        if(g.final){
          c.fillStyle=gold;c.font='500 '+u*1.03+'px system-ui,sans-serif';
          c.fillText('看水里',a,y+u*2.35);
        }
        c.restore()
      }
      for(const a of g.targets)if(a.active){
        const [x,y]=this.project(a.x,a.y);
        const [sx,sy]=this.project(a.x,mirrorY(a.y));
        const r=a.r*s;
        if(a.id===10){
          const co=sin(t*4.);
          c.save();
          c.globalAlpha=.76;
          c.beginPath();c.setLineDash([u*.16,u*.28]);c.lineDashOffset=-t*22;
          line(c,[[x,y+.81*r],[sx,sy-1.31*r]],gold,1.7);c.setLineDash([]);
          const v=(y+sy)*.5+u*.5;
          for(let i=-1;i<=1;i++){
            const H=v+i*.56*u+co*.15*u;
            line(c,[[x-.43*u,H-.26*u],[x,H],[x+.43*u,H-.26*u]],'#fffcca',u*.14)
          }
          c.restore();
          for(let i=0;i<3;i++){
            const f=(i*.33+t*.73)%1;
            c.beginPath();c.ellipse(sx,sy+r*.41,r*(.3+f*1.89),r*(.23+f*.331),0,0,TAU);
            c.lineWidth=u*.111;c.strokeStyle=warm(1.-f);c.stroke()
          }
        }
        if(Math.abs(a.x)<.551&&mirrorY(a.y)<.408)kite(c,a,sx,sy,r,t,{mirror:true,weak:a.id===10,now:tt});
        kite(c,a,x,y,r,t,{air:a.id===10,now:tt});
        if(!g.go){
          const f=(t*.683)%1;
          circle(c,x,y,r*(1.036+.4*f),warm(.87-f),u*.128);
          const hh=y-r*1.38;
          path(c,[[x-u*.38,hh-6],[x+u*.38,hh-6],[x,hh+u*.115]],gold)
        }
      }
      if(g.p.shieldTo>g.time){
        const r=Math.hypot(w*.5,h*.5);
        const shade=c.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,r);
        shade.addColorStop(0,'#1bb9b300');shade.addColorStop(.39,'#42e7e517');shade.addColorStop(1,'#06dfd2ad');
        c.fillStyle=shade;c.fillRect(0,0,w,h);
      }
      if(t-this.hurt<.48){
        const k=1-(t-this.hurt)/.48;
        const shade=c.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,Math.hypot(w*.5,h*.5));
        shade.addColorStop(0,'#ba120000');shade.addColorStop(1,'rgba(237,43,14,'+k*.83+')');c.fillStyle=shade;c.fillRect(0,0,w,h)
      }
      this.pen(g);
    }
    this.traces(g);
    if(!finished)this.crosshair(ax,ay,g);
  }
  pen(g){
    const {w,h,at:t,S,u}=this,c=this.ctx;
    const a=t-this.shot,P=g.p;
    const recoil=a>=0?Math.exp(-24*a):0;
    const qi=1-sat((this.zoom-1)*2.6);
    if(qi<=.006)return;
    const lower=P.reloadAt>g.time?Math.sin(Math.PI*(P.reloadAt-g.time)/P.reloadDelay):0;
    const px=(this.tall?w*.569:w*.565)+S*(g.x*.066+.027*recoil);
    const py=(this.tall?Math.min(h*.823,h*.5+S*.455):h*.738)+S*(g.y*.066+.023*recoil+.164*lower+.004*sin(t*2.5));
    const W=(this.tall?.713:.653)*S,H=W*.813;
    const spin=(g.y*.269-g.x*.101+recoil*.069+lower*.29);
    const ix=-.322*W,iy=-.385*H;
    c.save();c.globalAlpha=qi;
    if(a<.109&&this.bullet){
      const point=this.project(...this.bullet);
      c.save();c.globalCompositeOperation='lighter';
      c.globalAlpha*=1-a/.109;
      line(c,[[px,py],point],'rgba(41,230,242,.49)',.44*u);
      line(c,[[px,py],point],'#f6ffaa',.093*u);c.restore()
    }
    c.translate(px,py);c.rotate(spin);
    c.drawImage(this.art.pen,ix,iy,W,H);
    // Eleven notches on the rear dial. A dark lens lets new amber dots show up in order.
    c.save();
    const sx=ix+W*.731,sy=iy+H*.748;
    c.translate(sx,sy);c.rotate(.49);c.scale(W*.083,H*.135);
    for(let i=0;i<11;i++){
      const a=(bridge.arch[i].index+.5)/11*PI;
      const x=.73*cos(a),y=-.69*sin(a);
      if(i<this.lights.length)halo(c,x,y,.163,'255,247,157',.74)
    }
    c.restore();
    if(recoil>.012){
      c.save();c.globalCompositeOperation='lighter';
      halo(c,0,0,u*4.29*Math.pow(recoil,.42),'30,246,255',1);
      disk(c,0,0,u*.82*recoil,'#fff4bf');c.restore();
    }
    c.restore()
  }
  crosshair(x,y,g){
    const c=this.ctx,{w,h,u,at:t}=this;
    c.save();
    const scoped=this.zoom>1.02;
    if(scoped){
      const r=Math.min(this.S*.322,h*.365);
      c.globalAlpha=sat((this.zoom-1)*2);
      const glass=c.createRadialGradient(x,y,r*.13,x,y,r*1.04);
      glass.addColorStop(0,'#11253900');glass.addColorStop(.879,'#10394226');glass.addColorStop(.983,'#13273851');glass.addColorStop(1,'#040e18b9');
      c.fillStyle=glass;c.fillRect(0,0,w,h);
      circle(c,x,y,r,'#d4ecc898',1.5);
      for(let i=0;i<24;i++){
        const a=i*TAU/24,q=r*(i%3?.966:.914);
        line(c,[[x+cos(a)*r,y+sin(a)*r],[x+cos(a)*q,y+sin(a)*q]],'#a3ffe5aa',i%3?1:2)
      }
    }
    const ok=!!g.pick(),loaded=g.p.reloadAt<=g.time;
    const color=!loaded?gold:ok?sea:'#fff9e5';
    c.globalAlpha=1;
    const k=u*(.86+Math.exp(-Math.max(0,t-this.shot)*32)*.352);
    c.shadowBlur=3;c.shadowColor='#082634';
    if(!loaded)circle(c,x,y,1.37*u,gold,u*.157,-PI/2,TAU*(1-(g.p.reloadAt-g.time)/g.p.reloadDelay)-PI/2);
    for(let i=0;i<4;i++){
      c.save();c.translate(x,y);c.rotate(PI*.5*i);
      line(c,[[k*.43,0],[k*1.11,0]],'#031a28',u*.251);
      line(c,[[k*.43,0],[k*1.11,0]],color,u*.111);
      if(t-this.last<.14){
        line(c,[[k*.411,k*.411],[k*.86,k*.866]],this.crit?gold:'#fcfcfc',u*.118)
      }
      c.restore()
    }
    disk(c,x,y,u*.165,'#082133');disk(c,x,y,u*.11,ok?gold:'#fff');
    c.restore()
  }

  traces(g){
    const c=this.ctx,{span:s,u,at:t}=this;
    for(const a of this.lights){
      const f=t-a.b;
      if(f>1.34)continue;
      const anchor=bridge.arch[a.n];
      const [p,q]=this.project(...a.from);
      const [x,y]=this.px(...anchor.lit);
      const [x2,y2]=this.px(...anchor.water);
      c.save();c.globalCompositeOperation='lighter';
      if(f<.653){
        for(let i=0;i<16;i++){
          const k=(f-i*.012)/.465;
          if(k<0||k>1)continue;
          const d=1-i/16,X=lerp(p,x,k),Y=lerp(q,y,k)-4*k*(1-k)*s*.14;
          disk(c,X,Y,u*(.026+d*d*.242),warm(d));
          if(!i)halo(c,X,Y,u*2.096,'255,173,33',.8)
        }
      }
      if(f>=.404){
        const m=(f-.404)/.93;
        halo(c,x,y,s*.101,'255,147,28',1-m);
        halo(c,x2,y2,s*.079,'255,172,53',.74*(1-m));
        circle(c,x,y,s*(.005+.083*m),warm(1-m),u*.086);
        const pts=anchor.curve.map(pt=>this.px(...pt));
        line(c,pts,warm(sat(1-m)),u*.237)
      }
      c.restore()
    }
    this.fx=this.fx.filter(f=>{
      const q=t-f.b;
      if(f.kind==='star'){
        if(q>f.life)return false;
        const [x,y]=this.project(f.x+f.vx*q,f.y+f.vy*q+q*q*.37);
        const r=s*f.r*(1-q/f.life);
        halo(c,x,y,r*3,colors[f.palette],.844);disk(c,x,y,r,'rgba('+colors[f.palette]+',.96)')
      }else if(f.kind==='score'){
        if(q>.48)return false;
        const [x,y]=this.project(f.x,f.y-.055-.147*q);
        c.save();c.shadowColor='#081929';c.shadowBlur=4;c.textAlign='center';
        c.globalAlpha=sat(1.57-q*3.53);c.font='700 '+u*(f.critical?1.22:1.)+'px system-ui';
        c.fillStyle=f.critical?gold:chalk;
        c.fillText(f.down?'+'+(100+f.combo+10*f.critical+(f.surface?15:0)):String(f.damage),x+u*1.376,y);
        c.restore()
      }else if(f.kind==='defend'){
        if(q>.81)return false;
        circle(c,this.cx,this.cy,s*(.075+q*.63),'rgba(105,251,241,'+sat(1-q*1.38)+')',u*.13)
      }
      return true
    })
  }
}

