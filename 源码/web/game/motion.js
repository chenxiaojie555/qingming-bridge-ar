// 可选体感。只看设备刚刚转了多快，和这一帧相机画面相比，估计镜头已经转了多少。
// 不需要定位、绝对朝向或加速度。只在内存保留最近半秒的转速，不通过网络发出。
import {clamp} from './rules.js';

export class Motion {
  constructor(){
    this.cancel=0;
    this.enabled=false;
    this.reset();
    this.read=e=>{
      if(document.hidden || !e.rotationRate)return;
      this.accept(e.rotationRate,performance.now(),screen.orientation?.angle ?? window.orientation ?? 0);
    };
  }
  reset(){
    this.data=[];
    this.x=this.y=0;
  }
  accept(rate,time,angle=0){
    const {beta,gamma}=rate;
    if(!Number.isFinite(beta)||!Number.isFinite(gamma))return;
    const r=angle*Math.PI/180;
    // 先转到当前的横屏或竖屏方向。纯粹围绕光轴旋转不移动中心准星。
    const pitch=beta*Math.cos(r)-gamma*Math.sin(r);
    const yaw=beta*Math.sin(r)+gamma*Math.cos(r);
    const speed=Math.min(650,Math.hypot(pitch,yaw));
    this.data.push({time,speed,pitch,yaw});
    while(this.data.length>1 && this.data[0].time<time-500)this.data.shift();
  }
  turnSince(frameAt,now){
    if(!this.enabled || !Number.isFinite(frameAt) || !this.data.length)return 0;
    let degrees=0;
    for(let i=this.data.length-1;i>=0;i--){
      const sample=this.data[i],end=Math.min(now,this.data[i+1]?.time??now,sample.time+65);
      if(end<=frameAt)break;
      degrees+=sample.speed*Math.max(0,end-Math.max(sample.time,frameAt))/1000;
    }
    return degrees;
  }
  shift(time,dt,aim){
    const sample=this.data.at(-1);
    const use=this.enabled && sample && time-sample.time<100;
    const mix=1-Math.exp(-dt/74);
    this.x+=((use?clamp(-sample.yaw/175,-1,1):0)-this.x)*mix;
    this.y+=((use?clamp(sample.pitch/175,-1,1):0)-this.y)*mix;
    return {x:this.x*(1-aim),y:this.y*(1-aim)};
  }
  async start(){
    const api=window.DeviceMotionEvent;
    if(!api)return false;
    const id=++this.cancel;
    if(typeof api.requestPermission==='function'){
      try{if(await api.requestPermission()!=='granted')return false}catch{return false}
    }
    if(id!==this.cancel)return false;
    this.reset();
    this.enabled=true;
    window.addEventListener('devicemotion',this.read,{passive:true});
    return true;
  }
  stop(){
    this.cancel++;
    if(this.enabled)window.removeEventListener('devicemotion',this.read);
    this.enabled=false;
    this.reset();
  }
}
