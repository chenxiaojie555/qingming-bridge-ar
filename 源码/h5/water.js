// Two matched Cycles light states, mixed by the boat camera and its projected voussoirs.
// The continuous field moves the specular texture only where there is water.
import bridge from '../assets/bridge.json';
export {bridge};
const AR=16/9,TAU=Math.PI*2;
const vs='attribute vec2 p; varying vec2 pixel; void main(){gl_Position=vec4(p,0.,1.);pixel=vec2((p.x+1.)*.5,(1.-p.y)*.5);}';
const fs='precision highp float;\n'+String.raw`
varying vec2 pixel;
uniform sampler2D dark;
uniform sampler2D bright;
uniform vec4 region;
uniform float t;
uniform float lamps;
uniform vec2 arc;
uniform vec3 ripple[4];
uniform float still;
float hash21(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float cue(float j){
  j=clamp(j,0.,10.);
  float ix=min(10.-j,j)*2.+step(j,4.01);
  return smoothstep(ix,ix+.955,lamps);
}
float wave(vec2 p){
  vec2 id=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash21(id),hash21(id+vec2(1.,0.)),f.x),
             mix(hash21(id+vec2(0.,1.)),hash21(id+1.),f.x),f.y);
}
void main(){
  vec2 uv=(pixel-region.xy)*region.zw+vec2(.5);
  vec2 orig=uv;
  float x=abs(uv.x-.5);
  // The three silhouettes are the quays, the moored boats and the bridge.
  float bank=.599+.062*smoothstep(.154,.244,x)+.042*smoothstep(.395,.457,x);
  float boat=.040*(1.-smoothstep(.060,.124,abs(uv.x-.192)))+.009*(1.-smoothstep(.065,.136,abs(uv.x-.716)));
  float water=smoothstep(bank+boat-.025,bank+boat+.024,uv.y);
  vec2 ratio=vec2(1.77778,1.);
  vec2 p=(uv-arc)*ratio;
  float depth=smoothstep(.541,.979,uv.y);
  float wt=0.;
  vec2 q=uv;
  if(water>.001&&still<.99){
    vec2 d=vec2(uv.x*38.,uv.y*197.);
    float n=wave(d+vec2(t*.86,t*1.03))-.5;
    float g=wave(d*vec2(.31,.48)+vec2(t*-.68,t*.816))-.5;
    vec2 off=(.34+depth)*vec2(n*.0015, .006*g+.0046*n+.00075*sin(uv.y*277.+t*2.83+uv.x*42.));
    for(int i=0;i<4;i++){
      vec3 impulse=ripple[i];
      vec2 v=(uv-impulse.xy)*vec2(1.77778,2.34);
      float r=length(v);
      float a=impulse.z;
      float intensity=smoothstep(.0,.045,a)*(1.-smoothstep(.08,.87,a))*(1.-smoothstep(.003,.048+a*.028,abs(r-.238*a)));
      float k=sin(r*248.-a*62.)*intensity;
      off.y+=k*.009;
      off.x+=k*.001;
      wt+=.135*max(k,0.);
    }
    q+=off*water*(1.-still);
  }
  float theta=atan(abs(p.y)+.00001,p.x);
  // Reflect the light in ribbons. A seam follows the stone only above the waterline.
  float bin=theta*3.501408748+water*(.092*sin(uv.y*218.4+t*1.2)+.058*sin(uv.y*434.-t*1.1))*(1.-still);
  bin=clamp(bin,0.,10.9999);
  float j=floor(bin);
  float radius=length(p);
  float stone=smoothstep(.242,.266,radius)*(1.-smoothstep(.306,.329,radius));
  float blur=mix(mix(.45,.022,stone),.47,water);
  float k=cue(j);
  float b=fract(bin);
  k=mix(cue(j-1.),k,smoothstep(-blur,blur,b));
  k=mix(k,cue(j+1.),smoothstep(1.-blur,1.+blur,b));
  float rim=smoothstep(.083,.23,radius)*(1.-smoothstep(.324,.43,radius));
  float pct=mix(clamp(lamps/11.,0.,1.),k,rim);
  vec3 bg=mix(texture2D(dark,q).rgb,texture2D(bright,q).rgb,pct);
  bg+=wt*vec3(.63,.98,1.);
  float edge=max(abs(uv.x-.5),abs(uv.y-.5));
  float band=1.-smoothstep(.5,.566,edge);
  if(region.w>1.05)band=1.-smoothstep(.42,.506,edge);
  float vignette=1.-.23*smoothstep(.42,.8,length((orig-.5)*vec2(1.17,1.)));
  vec3 ink=mix(vec3(.015,.049,.087),vec3(.041,.119,.142),max(0.,1.-2.*abs(pixel.y-.45)));
  gl_FragColor=vec4(mix(ink,bg*vignette,band),1.);
}
`;
function makeGL(canvas,off,on){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,premultipliedAlpha:false,preserveDrawingBuffer:false});
  if(!gl)return null;
  function attach(program,s,mode){
    const sh=gl.createShader(mode);gl.shaderSource(sh,s);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program,sh)
  }
  const prog=gl.createProgram();
  attach(prog,vs,gl.VERTEX_SHADER);attach(prog,fs,gl.FRAGMENT_SHADER);
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const pos=gl.getAttribLocation(prog,'p');
  const uv=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,uv);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(pos);
  const loc=k=>gl.getUniformLocation(prog,k);
  function tex(k,pic){
    gl.activeTexture(gl.TEXTURE0+k);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
    for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
    let source=pic;
    if(pic.width>gl.getParameter(gl.MAX_TEXTURE_SIZE)){
      source=document.createElement('canvas');source.width=1920;source.height=1080;
      source.getContext('2d').drawImage(pic,0,0,1920,1080)
    }
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
    gl.uniform1i(loc(k?'bright':'dark'),k);
  }
  tex(0,off);tex(1,on);
  const reg=loc('region'),time=loc('t'),a=loc('lamps'),r=loc('ripple[0]'),st=loc('still');
  gl.uniform2fv(loc('arc'),bridge.center);
  return {
    kind:'WebGL',
    draw(frame,t,count,waves,frozen){
      gl.viewport(0,0,canvas.width,canvas.height);
      const {cx,cy,span,w,h}=frame;
      gl.uniform4f(reg,cx/w,cy/h,w/(span*AR),h/span);
      gl.uniform1f(time,t);gl.uniform1f(a,count);gl.uniform3fv(r,waves);gl.uniform1f(st,frozen?1:0);
      gl.drawArrays(gl.TRIANGLES,0,3)
    }
  }
}
// Canvas fallback is also used for the offline postcard. No shader or network is required.
export function paintSteps(ctx,off,on,x,y,w,h,count){
  ctx.drawImage(count===11?on:off,x,y,w,h);
  if(count<=0||count>=11)return;
  const [U,V]=bridge.center;
  const cx=x+U*w,cy=y+V*h;
  if(ctx.createConicGradient){
    const mask=plain.mask||(plain.mask=document.createElement('canvas'));
    mask.width=w;mask.height=h;
    const m=mask.getContext('2d');
    const gradient=m.createConicGradient(0,cx,cy);
    for(let j=0;j<22;j++){
      const slot=j<=10?j:21-j;
      const v='rgba(0,0,0,'+Math.max(0,Math.min(1,count-bridge.arch.findIndex(a=>a.index===slot)))+')';
      const fade=j<=10?.39:.049;
      gradient.addColorStop((j+fade)/22,v);
      gradient.addColorStop((1+j-fade)/22,v);
    }
    m.fillStyle=gradient;m.fillRect(0,0,w,h);m.globalCompositeOperation='source-in';m.drawImage(on,0,0,w,h);
    ctx.drawImage(mask,x,y);return
  }
  for(let j=0;j<Math.ceil(count)&&j<11;j++){
    const ref=bridge.arch[j];
    const l=ref.index*Math.PI/11,r=l+Math.PI/11;
    ctx.save();ctx.beginPath();
    for(const k of [-1,1]){
      ctx.moveTo(cx,cy);ctx.arc(cx,cy,h*.404,k*l,k*r,k<0);ctx.closePath()
    }
    ctx.clip();ctx.globalAlpha=Math.min(1,count-j);
    ctx.drawImage(on,x,y,w,h);ctx.restore()
  }
}
function plain(canvas,off,on){
  const ctx=canvas.getContext('2d',{alpha:false});
  const stage=document.createElement('canvas');
  const d=stage.getContext('2d',{alpha:false});let last=-5;
  return {kind:'Canvas',draw(frame,t,count,_waves,frozen){
    const {w,h,span,cx,cy}=frame;
    const width=span*AR,x=cx-width/2,y=cy-span/2;
    const W=Math.min(2048,Math.ceil(width*canvas.width/w)),H=Math.round(W/AR);
    if(last!==count||stage.width!==W){
      stage.width=W;stage.height=H;paintSteps(d,off,on,0,0,W,H,count);last=count;
    }
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    ctx.fillStyle='#06141e';ctx.fillRect(0,0,w,h);
    ctx.drawImage(stage,x,y,width,span);
    if(!frozen){
      const first=Math.ceil(H*.682);
      for(let j=first;j<H;j+=4){
        const delta=(j-first)/H*Math.sin(j*.24+t*2.7)*3.9;
        ctx.drawImage(stage,0,j,W,4,x+delta,y+j/H*span,width,4.7/H*span);
      }
    }
    if(span<h*.96){
      const shade=ctx.createLinearGradient(0,y,0,y+span);
      for(const [i,col]of [[0,'#06141e'],[.09,'rgba(6,20,30,0)'],[.89,'rgba(6,20,30,0)'],[1,'#06141e']])shade.addColorStop(i,col);
      ctx.fillStyle=shade;ctx.fillRect(0,y-1,w,span+2)
    }
  }}
}
export class Water {
  constructor(canvas,off,on){
    this.canvas=canvas;this.off=off;this.on=on;
    this.waves=new Float32Array(12);
    for(let i=2;i<12;i+=3)this.waves[i]=2;
    this.i=0;
    const safe=()=>{ if(this.painter?.kind!=='Canvas')this.fallback() };
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();safe()});
    try{this.painter=makeGL(canvas,off,on)}catch(e){console.warn('使用基础水面',e)}
    if(!this.painter)this.fallback()
  }
  fallback(){
    const copy=this.canvas.cloneNode(false);this.canvas.replaceWith(copy);
    this.canvas=copy;this.painter=plain(copy,this.off,this.on)
  }
  touch(x,y){
    const i=this.i;this.waves[i]=x/AR+.5;this.waves[i+1]=y+.5;this.waves[i+2]=0;
    this.i=(i+3)%12;
  }
  draw(view,dt,t,count,still=false){
    for(let i=2;i<12;i+=3)this.waves[i]=Math.min(this.waves[i]+dt,5);
    this.painter.draw(view,t,count,this.waves,still)
  }
}
