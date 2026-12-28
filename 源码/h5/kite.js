// 桃花纸鸢：在局部三维骨架上转动两面桨翼，折线按纸骨分色。
// 顶点投影到短边坐标，与训练场原有的椭圆判定共用一个圆心。
const TAU=2*Math.PI, cos=Math.cos, sin=Math.sin;
export function path(c,list,fill,stroke,width=.019){
  c.beginPath();for(const [x,y]of list)c.lineTo(x,y);c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.stroke()}
}
export function line(c,pts,col,width=1,close=false){
  c.beginPath();for(const p of pts)c.lineTo(...p);if(close)c.closePath();
  c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.stroke()
}
export function disk(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
export function circle(c,x,y,r,col,l=1,a=0,b=TAU){
  c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=col;c.lineWidth=l;c.stroke()
}
export function halo(c,x,y,r,rgb,a=1){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  for(const [q,v]of [[0,1],[.24,.5],[.61,.16],[1,0]])g.addColorStop(q,'rgba('+rgb+','+a*v+')');
  disk(c,x,y,r,g)
}
function feather(c,side,a,t,paint){
  const w=t*6.31+a.phase*1.63;
  const flap=-.16+sin(w)*.91,bank=.083*cos(w*1.51);
  // Euler hinge and perspective
  function pt(x,y,z=.0){
    const u=(x-.17),X=.17+u*cos(flap)-z*sin(flap),Z=u*sin(flap)+z*cos(flap);
    const Y=y*cos(bank)-Z*sin(bank),D=1/(1+(y*sin(bank)+Z*cos(bank))*.18);
    return [side*X*D,Y*D-.13*(x-.18)*cos(w)]
  }
  const A=pt(.205,-.123),B=pt(.696,-.541,.083),C=pt(1.271,-.46),D=pt(.878,.048,-.203),E=pt(.719,.21),F=pt(.151,.13);
  const rim='#ffde96',ink='#053142';
  path(c,[A,B,C,D,E,F],ink,'rgba(5,30,37,.83)',.061);
  path(c,[A,B,C],paint[0],rim,.012);
  path(c,[C,D,A],paint[1],rim,.015);
  path(c,[D,E,F,A],paint[2],rim,.011);
  path(c,[pt(.414,-.177),pt(.77,-.356,.057),pt(1.069,-.389),pt(.821,-.182,-.04)],'#064052');
  path(c,[pt(.579,-.22),pt(1.11,-.409),pt(.759,-.196)],rim);
  path(c,[F,pt(.838,.156,.02),pt(1.016,.381,.143),pt(.644,.317),pt(.48,.215)],paint[1],rim,.017);
  path(c,[F,pt(1.016,.381,.143),pt(.496,.376)],paint[2],'#332c27',.013);
  path(c,[pt(.363,.146),pt(.678,.217),pt(.892,.32),pt(.57,.279)],rim);
  line(c,[A,B,C,D],rim,.025);
  const ox=pt(.741,-.279,.019);
  disk(c,...ox,.087,ink);disk(c,...ox,.059,rim);disk(c,...ox,.035,paint[2]);
  for(let i=0;i<3;i++){
    disk(c,...pt(.51+i*.087,.064-i*.032),.016,'#fdfbe6')
  }
}
function lantern(c,t,colors,hit){
  // An enameled lozenge around a three-petal, peach-shaped optical core
  const body=c.createLinearGradient(-.35,-.4,.44,.3);
  body.addColorStop(0,'#287077');body.addColorStop(.48,'#062436');body.addColorStop(.78,'#194856');body.addColorStop(1,'#010e1d');
  const gold='#ffdb83';
  path(c,[[0,-.692],[.167,-.479],[.37,-.34],[.481,-.034],[.386,.336],[0,.563],[-.386,.336],[-.481,-.034],[-.37,-.34],[-.167,-.479]],body,gold,.031);
  path(c,[[-.1,-.57],[0,-.824],[.1,-.57],[0,-.468]],gold,'#562f23',.012);
  path(c,[[0,-.57],[0,-.788],[.077,-.573],[0,-.497]],colors[1]);
  circle(c,0,0,.373,gold,.025);
  for(let i=0;i<6;i++)circle(c,0,0,.418,colors[0],.023,t*.804+i*TAU/6+.08,t*.804+i*TAU/6+.66);
  disk(c,0,0,.319,'#021322');disk(c,0,0,.276,colors[1]);
  halo(c,0,0,.67,colors[3],.53);
  c.save();c.scale(.875,.875);
  c.beginPath();
  c.moveTo(0,-.244);c.bezierCurveTo(.06,-.105,.263,-.143,.241,.048);
  c.bezierCurveTo(.219,.221,.088,.237,0,.201);
  c.bezierCurveTo(-.209,.25,-.251,.102,-.244,.036);
  c.bezierCurveTo(-.229,-.126,-.088,-.081,0,-.244);
  c.fillStyle=hit?'white':'#fffbd3';c.fill();c.restore();
  disk(c,0,0,.049,'#ffffff')
}
export function kite(c,a,x,y,r,t,{mirror=false,weak=false,air=false,now=0,cover=false}={}){
  const final=a.id===10;
  const colors=final?['#fff292','#ff9b24','#c74323','255,167,28']:['#a5f9e9','#13ddd9','#087d97','18,242,255'];
  const hit=now-a.flash<102&&now>=a.flash;
  c.save();c.translate(x,y);c.scale(r,r*(mirror?-.778:1));
  c.globalAlpha*=Math.max(.12,a.fade??1);
  if(air)c.globalAlpha*=.62;
  if(mirror&&!weak)c.globalAlpha*=.27;
  c.rotate(a.bank*Math.PI/180);
  const p=t*.911+a.phase;
  if(weak)halo(c,0,0,1.41,'255,161,42',.52);
  else if(!air)halo(c,0,0,1.49,'10,30,54',.73);
  if(!mirror||weak){
    halo(c,0,0,1.09,colors[3],.229);
  }
  for(const f of [-1,1]){
    const ps=[];
    for(let j=0;j<8;j++){
      const k=j/7,s=.073*Math.sin(6.16*t+3.56*k+a.phase*f)*k;
      ps.push([f*(.139+.094*k+.22*k*k+s),.346+.517*k+.101*s])
    }
    path(c,[...ps,...ps.map(([u,v],i)=>[u+f*(.036+.041*i/7),v-.051]).reverse()],'#ed542e','#ffe179',.012);
    disk(c,...ps[7],.043,'#ffdb91');
    feather(c,f,a,t,colors)
  }
  lantern(c,t+Math.cos(p),colors,hit);
  if(hit)halo(c,0,0,1.354,'255,253,205',.84);
  c.restore();
  if((!mirror||weak)&&!cover){
    c.save();c.translate(x,y);
    const risk=a.lifeLeft<.22;
    const yellow=weak||risk;
    const col=risk?'#ff633e':final?'#ffda79':'#8affff';
    if(!air){
      const R=r*.957;
      const alpha=risk?.69+.3*Math.sin(14*t):.89;
      c.globalAlpha=alpha*(a.fade??1);
      const angle=-Math.PI*.5;
      circle(c,0,0,R,'rgba(4,22,33,.72)',Math.max(2,r*.055),angle,angle+TAU);
      circle(c,0,0,R,col,Math.max(1.5,r*.031),angle,angle+TAU*Math.max(.003,a.lifeLeft));
      const ex=Math.max(1.5,r*.033);
      for(let sg of [-1,1])for(let vert of [-1,1]){
        const u=sg*r*1.087,v=vert*r*.616;
        line(c,[[u,v-vert*r*.202],[u,v],[u-sg*r*.176,v]],col,ex)
      }
      const W=r*.981,Y=-1.083*r;
      line(c,[[-.5*W,Y],[W*.5,Y]],'#0b2631',ex*3.5);
      line(c,[[-.5*W,Y],[W*(a.hp/a.life-.5),Y]],yellow?'#ffb949':'#c0fff1',ex*1.77)
    }else{
      circle(c,0,0,.533*r,'#fff6dd',.039*r);
      line(c,[[-.36*r,.36*r],[.36*r,-.36*r]],'#fff6dd',.056*r)
    }
    c.restore()
  }
}

