// 原创的河声和五声音阶。只有振荡器和短噪声，没有录音、配音或采样素材。
const midi=m=>440*2**((m-69)/12);
const motif=[62,69,71,74,76,74,69,67,71,64,74];
const part=[50,57,62,64, 55,59,62,67, 52,59,64,67, 57,62,66,69];
const answer=[74,0,69,76,0,79,0,78,74,0,71,0,69,0,64,0,67,0,69,71,0,74,0,0,71,0,69,0,66,64,62,0];
export class Bells {
  constructor(){this.enabled=true;this.n=0;this.when=0;this.mode='intro';this.ctx=null}
  begin(){
    if(!this.enabled)return;
    if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});return}
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC){this.enabled=false;return}
    let ac;
    try{ac=this.ctx=new AC({latencyHint:'interactive'})}catch{this.enabled=false;return}
    const master=this.master=ac.createGain(),lim=ac.createDynamicsCompressor();
    master.gain.value=.73;lim.threshold.value=-17;lim.knee.value=12;lim.ratio.value=7;lim.attack.value=.006;lim.release.value=.18;
    master.connect(lim);lim.connect(ac.destination);
    const echo=ac.createDelay(.9),lp=ac.createBiquadFilter(),feed=ac.createGain();
    echo.delayTime.value=.267;feed.gain.value=.24;lp.frequency.value=2450;
    echo.connect(lp);lp.connect(feed);feed.connect(echo);feed.connect(master);this.echo=echo;
    let seed=160604;
    this.noise=ac.createBuffer(1,Math.floor(ac.sampleRate*2.7),ac.sampleRate);
    const z=this.noise.getChannelData(0);
    for(let i=0;i<z.length;i++){seed=Math.imul(seed,1664525)+1013904223|0;z[i]=seed/2147483648}
    const bed=ac.createBufferSource(),cut=ac.createBiquadFilter(),gain=ac.createGain(),wobble=ac.createOscillator(),depth=ac.createGain();
    bed.buffer=this.noise;bed.loop=true;cut.type='lowpass';cut.frequency.value=515;
    gain.gain.value=.085;depth.gain.value=181;wobble.frequency.value=.162;
    wobble.connect(depth);depth.connect(cut.frequency);wobble.start();
    bed.connect(cut);cut.connect(gain);gain.connect(master);bed.start();
    this.when=ac.currentTime+.032;
  }
  mute(flag){
    this.enabled=!flag;
    if(!flag)this.begin();
    if(this.ctx)this.master.gain.setTargetAtTime(flag?0:.73,this.ctx.currentTime,.028)
  }
  pause(paused){
    if(this.ctx)this.master.gain.setTargetAtTime(this.enabled?(paused?.18:.73):0,this.ctx.currentTime,.08)
  }
  out(g,pan=0,send=0){
    const ac=this.ctx;
    if(ac.createStereoPanner&&pan){
      const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(this.master)
    }else g.connect(this.master);
    if(send){let wet=ac.createGain();wet.gain.value=send;g.connect(wet);wet.connect(this.echo)}
  }
  tone(t,f,q,d,a=.009,w='sine',end=null,pan=0,wet=.1){
    const ac=this.ctx,osc=ac.createOscillator(),gain=ac.createGain();
    osc.type=w;osc.frequency.setValueAtTime(f,t);
    if(end)osc.frequency.exponentialRampToValueAtTime(end,t+d);
    gain.gain.setValueAtTime(.00005,t);
    gain.gain.linearRampToValueAtTime(q,t+a);
    gain.gain.exponentialRampToValueAtTime(.00004,t+d);
    osc.connect(gain);this.out(gain,pan,wet);osc.start(t);osc.stop(t+d+.013)
  }
  chime(t,m,q=.09,s=1,pan=0){
    const f=midi(m);
    for(const [k,a,b]of [[1,1,1.94],[2.002,.423,.856],[3.017,.21,.63],[4.923,.095,.387]]){
      this.tone(t,f*k,q*a,b*s,.004,'sine',f*k*.998,pan,.79)
    }
  }
  wash(t,hz,q,d,a=.013,pan=0,endHz=null){
    const ac=this.ctx,v=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();
    v.buffer=this.noise;b.type='bandpass';b.Q.value=1.18;b.frequency.setValueAtTime(hz,t);
    if(endHz)b.frequency.exponentialRampToValueAtTime(endHz,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(q,t+a);
    g.gain.exponentialRampToValueAtTime(.00008,t+d);
    v.connect(b);b.connect(g);this.out(g,pan,.083);v.start(t,.375*Math.abs(Math.sin(t)));v.stop(t+d+.025);
  }
  tick(mode){
    if(!this.ctx||!this.enabled)return;
    const now=this.ctx.currentTime;
    if(this.when<now-.3)this.when=now+.012;
    if(this.when>now+.118)return;
    const t=this.when,i=this.n++,p=i%32;
    const voyage=mode==='sail'||mode==='win',q=mode==='play'?.77:.98;
    const m=part[(i>>1)%16];
    if(i%2===0){
      this.tone(t,midi(m-12),.045*q,1.65,.032,'triangle',null,-.21,.37);
      if(i%8===0)this.tone(t,midi(m-24),.072*q,3.63,.21,'sine',null,0,.47)
    }
    if(i%4===3||i%8===2)this.chime(t,part[(i+4)%16],.033*q,.716,.42);
    if(answer[p]&&(voyage||mode!=='play'||p%3===0)){
      this.tone(t,midi(answer[p]),.042*q,1.76,.081,'sine',midi(answer[p])*.989,.16,.87);
      this.chime(t,answer[p],.024*q,.68,.1)
    }
    if(p%8===1){
      this.wash(t,960,.067,1.34,.33,p<12?-.52:.52,208);
      this.tone(t+.225,308,.017,.13,.02,'sine',741)
    }
    if(mode==='play'&&p%4===0)this.tone(t,137,.061,.31,.006,'sine',62);
    this.when+=voyage?.368:mode==='play'?.283:.387
  }
  play(kind,no=0,x=0){
    if(!this.ctx||!this.enabled)return;
    const t=this.ctx.currentTime+.009,pan=Math.max(-.89,Math.min(.89,x));
    if(kind==='fire'){
      this.wash(t,4100,.133,.09,.002,pan);
      this.tone(t,[442,237,562][no],.168,.117,.002,'triangle',91,pan,.01);
      this.tone(t,140,.17,.167,.004,'sine',48,0,0)
    }else if(kind==='hit'){
      this.tone(t,818,.058,.136,.005,'sine',1613,pan,.16);
      if(no)this.tone(t,1321,.052,.177,.003,'sine',null,pan,.3)
    }else if(kind==='light'){
      this.chime(t,motif[no],.17,1.15,pan);
      this.wash(t,420,.052,.54,.219,pan,2500);
      this.chime(t+.368,motif[no]+12,.054,.83,-pan)
    }else if(kind==='reload'){
      this.wash(t,1480,.169,.119);this.tone(t,435,.085,.077,.002,'triangle',332);
      this.wash(t+.296,2763,.147,.208);this.tone(t+.331,695,.078,.107,.002,'triangle',399)
    }else if(kind==='shield'||kind==='block'||kind==='surge'){
      this.tone(t,142,.148,.353,.046,'triangle',726);
      this.chime(t+.083,kind==='block'?81:79,.11)
    }else if(kind==='danger'){
      for(const o of [0,.188])this.tone(t+o,474,.083,.138,.014,'triangle',512,pan)
    }else if(kind==='hurt'||kind==='fail'){
      this.tone(t,189,.206,.718,.004,'triangle',42);
      this.wash(t,300,.38,.62,.017,pan,99)
    }else if(kind==='sail'){
      [62,69,74,76,79,81,86].forEach((m,j)=>this.chime(t+[0,.196,.427,.731,1.13,1.594,2.02][j],m,.11,1.59,j*.15-.45));
      this.wash(t,824,.117,2.12,.57,-.34,204)
    }else if(kind==='finish'){
      [50,57,62,69,74].forEach((m,j)=>this.chime(t+.11*j,m,.092,1.73,.07*j))
    }else if(kind==='water'){
      this.wash(t,1242,.17,.675,.083,pan,206);
      this.tone(t+.054,349,.121,.173,.006,'sine',1086,pan,.55)
    }else this.chime(t,kind==='go'?67:74,.075,.63)
  }
}

