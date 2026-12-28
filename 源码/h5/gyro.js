import {Motion} from '../web/game/motion.js';
import {clamp} from './rules.js';

export const SENSITIVITY=[.65,1,1.45];
export const SENSE_LABELS=['慢','标准','快'];
const rad=Math.PI/180;
// 对应安卓版 1.6.1 SoloArena.steerGyro。浏览器给的是度/秒，安卓给的是弧度/秒。
// devicemotion 的 rotationRate 与 deviceorientation 的欧拉角字段含义不同。
// W3C rotationRate 的 alpha、beta、gamma 依次是设备 X、Y、Z 转速。只用前两个。
// https://www.w3.org/TR/orientation-event/#devicemotion-rotationrate
export function travel(wx,wy,angle,elapsed,level=1){
  if(![wx,wy,angle,elapsed].every(Number.isFinite)||elapsed<=0||elapsed>150)return [0,0];
  const dt=Math.min(elapsed,55)*.001*.84*(SENSITIVITY[level]||1);
  const component=v=>(Math.abs(v)<.10?0:clamp(v,-720,720))*rad*dt;
  const x=component(wx),y=component(wy);
  switch(((Math.round(angle/90)%4)+4)%4){
    case 1:return [-x,y];
    case 3:return [x,-y];
    case 2:return [y,x];
    default:return [-y,-x];
  }
}

export class AimMotion extends Motion{
  constructor(){
    super();
    this.read=event=>{
      if(!this.enabled||document.hidden||!event.rotationRate)return;
      const time=Number.isFinite(event.timeStamp)?event.timeStamp:performance.now();
      this.integrate(event.rotationRate,time,screen.orientation?.angle??window.orientation??0,performance.now());
    };
  }
  reset(){
    super.reset();this.stamp=null;this.received=-Infinity;this.angle=null;
  }
  integrate(rate,stamp,angle,now){
    const {alpha:wx,beta:wy}=rate;
    if(!this.enabled||![wx,wy,angle,stamp,now].every(Number.isFinite))return;
    // 共享 Motion 的旧接口把 X、Y 两个分量命名为 beta、gamma，这里传入实测轴。
    this.accept({beta:wx,gamma:wy},now,angle);
    this.received=now;
    if(this.stamp!==null&&this.angle===angle){
      const [x,y]=travel(wx,wy,angle,stamp-this.stamp,this.sensitivity);
      if(x||y)this.move?.(x,y);
    }
    this.stamp=stamp;this.angle=angle;
  }
  get live(){return this.enabled&&performance.now()-this.received<520}
  // 必须直接从用户按下「开始训练」或「启用体感」的事件调用，兼容需要手势授权的浏览器。
  async steerWith(level,move){
    this.move=move;this.sensitivity=level;
    if(this.enabled){this.reset();return true}
    if(window.CanalAndroid){
      if(!window.CanalAndroid.hasGyro())return false;
      this.reset();this.enabled=true;
      window.canalTurn=(x,y,t,r)=>{if(this.enabled&&!document.hidden)this.integrate({alpha:x,beta:y},t,r,performance.now())};
      window.CanalAndroid.motion(true);return true
    }
    return super.start();
  }
  stop(){
    if(window.CanalAndroid&&this.enabled){window.CanalAndroid.motion(false);delete window.canalTurn}
    super.stop();this.move=null
  }
}
