import {Canal,KITS,LEGS,mirrorY} from './canal.js';
import {clockText,clamp} from './rules.js';
import {AimMotion} from './gyro.js';
import {Bells} from '../audio/bells.js';
import {Paint,asset as $} from './stage.js';
import {ticket} from './ticket.js';

const stage=$('stage'),panel=$('modal'),booth=$('film'),touch=matchMedia('(pointer:coarse)').matches;
let art,draw,sound=new Bells(),motion=new AimMotion(),mode='load',game,last=performance.now(),stamp=0;
let paused=false,holding=false,press=-1,scopeMouse=false,dialog='',prevFocus=null;
let countdown=0,hintUntil=0,bonusUntil=0,tip='',trophy='',isBest=false,playFrom='',sailClock=0,clipStarted=false,clipBroken=false;
let config={gun:0,muted:false,records:[0,0]};
const scenic={lit:true,air:false};
let throttle=0;
const key='SYKP/qingmingqiao/1.0';
try{
  const s=JSON.parse(localStorage.getItem(key));
  if(s&&Array.isArray(s.records)&&s.records.length===2&&Number.isInteger(s.gun)&&KITS[s.gun]){
    config={gun:s.gun,muted:Boolean(s.muted),records:s.records.map(a=>Number.isFinite(a)&&a>=0?a:0)}
  }
}catch{}
const persist=()=>{try{localStorage.setItem(key,JSON.stringify(config))}catch{}};
const on=(id,fn)=>$(id).addEventListener('click',e=>{e.preventDefault();e.stopPropagation();sound.begin();fn(e);$(id).blur()});
const set=(id,v)=>{const b=$(id);if(b.textContent!==String(v))b.textContent=v};
const show=(id,flag)=>$(id).hidden=!flag;
function icon(id,name){$(id).querySelector('use').setAttribute('href','#g-'+name)}
let noticeId=0;
function notify(s,wait=2300){
  if(noticeId)clearTimeout(noticeId);set('notice',s);show('notice',true);
  noticeId=setTimeout(()=>show('notice',false),wait)
}
function setSound(enabled){
  sound.enabled=enabled;icon('audio',enabled?'audioon':'audiooff');
  $('audio').setAttribute('aria-label',enabled?'关闭声音':'开启声音');
  config.muted=!enabled
}
function flash(s,len=1.3){trophy=s;bonusUntil=stamp+len}
function hint(s,len=2){tip=s;hintUntil=stamp+len}
function release(){holding=false;press=-1}
function lens(active){draw.focusOn(active,game);$('optic').classList.toggle('on',active);$('optic').setAttribute('aria-label',active?'收镜':'开镜')}
function exitGyro(){
  motion.stop();stage.classList.remove('gyro');$('motion').classList.remove('on');
  $('motion').querySelector('span').textContent='陀螺仪';release()
}
function go(next){
  mode=stage.dataset.mode=next;release();set('prompt','');set('float','');
  if(mode!=='play'&&motion.enabled)exitGyro();
  if(next!=='play'&&draw)lens(false);
  if(draw)draw.setView(next);
  show('notice',false)
}
function menu(){
  closeDialog();booth.pause();if(draw)draw.clear();
  game=null;go('menu');refreshRecord()
}
function refreshRecord(){
  const [a,b]=config.records;
  set('record',[a?'夜航最高  '+a+' 分':'',b?'追月  '+b+' 分':''].filter(Boolean).join('　·　'))
}
function resize(){
  if(!draw)return;
  draw.sizing();draw.setView(mode);game?.setRatio(draw.w/draw.S)
}
function pressGun(e){
  if(mode!=='play'||paused||game.complete||press!==-1)return;
  e.preventDefault();
  if(e.button===2){
    steer(e);scopeMouse=true;lens(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);return
  }
  if(e.button!==0)return;
  if(e.currentTarget!==$('trigger'))steer(e);
  holding=true;press=e.pointerId;
  e.currentTarget.setPointerCapture?.(e.pointerId);action('fire')
}
function steer(e){
  if(mode!=='play'||paused||game.complete||e.target===$('trigger'))return;
  const [x,y]=draw.unproject(e.clientX,e.clientY);game.aim(x,y)
}
function lift(e){
  if(e.pointerId===press)release();
  if(e.button===2&&scopeMouse){scopeMouse=false;lens(false)}
}
function stageControls(){
  for(const id of ['fx','trigger']){
    $(id).addEventListener('pointerdown',pressGun);
    for(const k of ['pointerup','pointercancel','lostpointercapture'])$(id).addEventListener(k,lift)
  }
  $('fx').addEventListener('pointermove',e=>{
    if(press===e.pointerId||e.pointerType==='mouse'&&!motion.enabled)steer(e)
  });
  $('fx').addEventListener('click',e=>{
    if(mode!=='tour'||scenic.air||paused)return;
    const [x,y]=draw.unproject(e.clientX,e.clientY);
    if(y>.071){draw.water.touch(x,y);sound.play('water',0,x)}
  });
  document.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){pauseIfPlaying();if(mode==='sail')booth.pause()}
    else if(mode==='sail'&&clipStarted)booth.play().catch(()=>{})
    last=performance.now()
  });
  window.addEventListener('blur',pauseIfPlaying);
  window.addEventListener('keydown',e=>{
    if(e.repeat)return;
    if(e.key==='Escape'){
      if(dialog){closeDialog();return}
      if(mode==='play')pauseIfPlaying();
      else if(mode==='tour')menu();
      else if(mode==='sail')land();
      return
    }
    if(dialog){
      if(e.key==='Tab'){
        const f=[...panel.querySelectorAll('button:not([hidden])')].filter(q=>q.offsetParent);
        const idx=f.indexOf(document.activeElement);
        if(!idx&&e.shiftKey){e.preventDefault();f.at(-1)?.focus()}
        else if(idx===f.length-1&&!e.shiftKey){e.preventDefault();f[0].focus()}
      }
      return
    }
    if(e.code==='KeyM')$('audio').click();
    if(mode==='menu'&&e.key==='Enter'&&document.activeElement?.tagName!=='BUTTON'){$('begin').click();return}
    if(mode!=='play')return;
    if(e.code==='KeyR')action('reload');
    if(e.code==='KeyQ')action('shield');
    if(e.code==='KeyP')pauseIfPlaying();
    if(e.code==='KeyE')lens(!draw.focus);
    if(e.code==='Space'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();holding=true;action('fire')}
  });
  window.addEventListener('keyup',e=>{if(e.code==='Space')release()})
}
function start(hard=false){
  closeDialog();exitGyro();draw.clear();lens(false);
  sound.begin();sound.play('go');
  game=new Canal({gun:config.gun,hard,ratio:draw.w/draw.S});
  go('play');tip=trophy='';bonusUntil=hintUntil=-1;countdown=0;isBest=false;
  last=performance.now();signals();refreshHUD()
}
function action(a){
  if(!game||game.complete||paused||mode!=='play')return;
  if(a==='reload'&&game.p.ammo===game.weapon.mag){notify('弹匣已满',770);return}
  if(a==='shield'&&!game.go){notify('第一枪后可使用护盾',1250);return}
  game.action(a);signals()
}
function signals(){
  for(const e of game.events()){
    draw.signal(e,game);
    switch(e.kind){
      case 'fire':sound.play('fire',e.gun,e.x);break;
      case 'hit':sound.play('hit',e.critical,e.x);break;
      case 'light':
        sound.play('light',e.number,e.from[0]);
        if(!game.complete&&game.p.streak>=3)flash(game.p.streak+' 连中',.79);
        break;
      case 'miss':
        if(e.hint){hint('最后一束光藏在水中，瞄准金色倒影。',2.35)}
        break;
      case 'danger':sound.play('danger',0,e.x);break;
      case 'hurt':sound.play('hurt');flash('灯能 −'+e.cost);break;
      case 'block':sound.play('block');flash('护盾挡住了风');break;
      case 'reload':sound.play('reload');break;
      case 'shield':sound.play('shield');break;
      case 'surge':sound.play('surge');flash('五次正中 · 满弹快装',1.62);break;
      case 'wave':
        if(e.key===10)hint('瞄准水里的金色倒影',6.7);
        else if(e.key===1)hint('按住可连发，瞄准桃心有加成',3.7);
        else if(e.key===4)hint('外圈将尽时，开护盾能挡风',3.82);
        else if(e.key===7)hint('连中得分更高',3.04);
        break;
      case 'end':complete(e.why);break
    }
  }
}
function complete(why){
  release();lens(false);exitGyro();
  if(why==='clear'){
    const k=game.hard?1:0;
    isBest=game.score>config.records[k];config.records[k]=Math.max(game.score,config.records[k]);
    persist();countdown=stamp+2.43;
    sound.play('finish');go('finish')
  }else{sound.play('fail');result()}
}
function result(){
  go('end');
  const a=game.report(),ok=a.why==='clear';
  set('endcaption',ok?'无锡清名桥  /  '+(game.hard?'追月':'夜航')+' · '+(isBest?'新纪录':'已通关'):'今晚已点亮 '+a.lights+' / 11');
  set('endname',ok?'水月成圆':a.why==='dark'?'风吹暗了灯':'夜航到时');
  set('rank',ok?'十一盏桥灯，全都接回来了。':a.lights===10?'还差一盏。最后要击中水里的倒影。':'瞄准桃心，红圈将尽时开盾。');
  $('report').replaceChildren();
  for(const [key,val]of [['得分',a.score],['用时',a.seconds.toFixed(1)+'s'],['命中率',a.accuracy+'%'],['最高连中',a.best]]){
    const div=document.createElement('div'),b=document.createElement('b'),i=document.createElement('span');
    b.textContent=val;i.textContent=key;div.append(b,i);$('report').append(div)
  }
  show('lunar',ok);show('savecard',ok);show('replay',ok);
  set('lunar',game.hard?'返回夜航':'挑战追月 · 48 秒')
}
function refreshHUD(){
  const p=game.p,t=game.time;
  const numbers=$('ticks').children;
  for(let j=0;j<numbers.length;j++)numbers[j].classList.toggle('lit',j<game.solved);
  set('lights',game.solved);set('leg',LEGS[game.leg]);set('score',game.score+' 分');
  set('time',clockText(game.left));$('time').classList.toggle('risk',game.left<10000);
  const danger=game.targets.some(z=>z.active&&z.alert);
  const shield=p.shieldTo>t,charge=p.nextShield>t;
  const note=!game.go?'首发计时':shield?'护盾中 · 停火':danger?'风来了':p.surgeTo>t?'满弹快装':game.final?'倒影':'第'+('一二三'[game.leg])+'程'+(game.hard?' · 追月':'');
  set('event',note);$('event').classList.toggle('risk',danger&&!shield);
  const box=$('hpRow');box.querySelector('em').style.width=p.hp/1.5+'%';
  box.querySelector('em').style.background=p.hp<=50?'#ff7654':'';box.querySelector('b').textContent=p.hp;
  set('ammo',p.ammo);set('cap','/ '+game.weapon.mag);
  $('ammo').classList.toggle('risk',p.ammo<=3);
  const reload=p.reloadAt>t;
  set('reloadText',reload?((p.reloadAt-t)*.001).toFixed(1)+'s':(touch?'换弹':'换弹 R'));
  $('defend').querySelector('span').textContent=shield?'护盾中':charge?Math.ceil((p.nextShield-t)*.001)+' 秒':touch?'护盾':'护盾 Q';
  $('defend').classList.toggle('on',shield);
  $('optic').querySelector('span').textContent=draw.focus?'收镜':'开镜';
  let val='';
  if(!game.go)val=motion.enabled?'转动手机瞄准，按住开火':'点按发光的纸鸢 · 按住连发';
  else if(shield)val='护盾中，暂时无法开火';
  else if(danger&&p.nextShield<=t)val='风来了，击中纸鸢或开护盾';
  else if(game.final)val=stamp<hintUntil?tip:'第十一盏 · 击中水里的倒影';
  else if(reload)val='正在换弹';
  else if(stamp<hintUntil)val=tip;
  set('prompt',val);set('float',stamp<bonusUntil?trophy:'')
}
function pauseIfPlaying(){
  release();scopeMouse=false;
  if(mode==='play'&&!paused&&!game.complete){lens(false);openDialog('pause')}
}
function closeDialog(){
  if(!dialog)return;
  show('modal',false);dialog='';paused=false;last=performance.now();sound.pause(false);
  if(prevFocus&&prevFocus.isConnected)prevFocus.focus?.({preventScroll:true});
  if(mode==='play')document.activeElement?.blur()
}
function openDialog(which){
  release();prevFocus=document.activeElement;dialog=which;paused=true;sound.pause(true);
  const postcard=which==='postcard'&&shared,field=which==='field',how=which==='help',wait=which==='pause',info=which==='credits';
  set('sectionTag',postcard?'清名桥  /  同游票':field?'南长街  /  同场 2–4 人':info?'无锡 · 古运河':'清名桥  /  '+(game?.hard?'追月':'夜航'));
  set('modalTitle',postcard?'这一座桥，是我们点亮的':field?'好友 AR 对战':how?'怎么玩':wait?'船停一会儿':'制作手记');
  const text=postcard?[
    '分出胜负以前，你们已经一起点亮了清名桥的十一盏灯。',
    '<b>'+shared.map((v,i)=>'P'+(i+1)+' 命中 '+v+' 次').join('　·　')+'</b>',
    '每位朋友都可以保存同一张票。上面只有座位和命中数，没有昵称和照片。'
  ]:field?[
    window.CanalAndroid?'<b>胜负分开算，桥灯一起点。</b> 每次命中点亮一盏，合计十一盏可在结算后领同游票。训练得分只作展示。':'<b>用安卓手机加入</b>　每位朋友安装作品包里的「南长街约战.apk」，点首页「好友 AR 对战」。网页版可直接练习陀螺仪瞄准。',
    '<b>同一 Wi-Fi 或热点</b>　一人开房，朋友扫码。穿不同颜色上衣，按座位配对。镜头瞄准，陀螺仪感知转身。',
    '只在获准的开阔处原地玩。避开岸边、车道、台阶和人群，镜头只对准同意参加的朋友。相机画面留在本机。'
  ]:info?[
    '清名桥横跨无锡古运河。按无锡市档案史志馆的记载，桥孔跨度 <b>13.1 米</b>，东西两侧各有 <b>46、43 级</b>石阶，拱圈分为 <b>11 节</b>。',
    '让每一节接回一束光，是我们给桥编的夜游故事。桃鸢、灯光、街屋与月亮均为艺术化设计。训练瞄准虚拟纸鸢。实景对局仅限知情同意的朋友。',
    '<b>AI 辅助创作</b>　OpenAI Codex 辅助玩法、文案、程序建模、交互代码、声音合成和测试。清名桥由 Blender 实建并渲染。运行时不调用在线模型。',
    '沿用《损友快跑》的训练和安卓 AR 对战。实景识别由本机 LiteRT 和 MediaPipe 模型完成。字体为 Noto Serif SC 子集，遵循 SIL OFL 1.1。'
  ]:[
    '<b>击中纸鸢</b>　点按或按住连发。桃心伤害更高，连中 5 次桃心可满弹快装。第十一盏要在水里找。',
    '<b>留意外圈</b>　耗尽会损失灯能。开盾可挡风，持续 1.6 秒，期间不能开火。空匣自动换弹。',
    touch?'点「陀螺仪」后转动手机瞄准，按住开火键射击。横屏能看到完整两岸。':'鼠标点击射击，右键按住开镜，R 换弹，Q 护盾，Esc 暂停。'
  ];
  $('copy').innerHTML=text.map(p=>'<p>'+p+'</p>').join('');
  show('kitbox',how);
  set('proceed',postcard?'保存同游票':field?(window.CanalAndroid?'进入对战大厅':'知道了'):how?'登船挑战':info?'知道了':'继续夜航');
  const leave=panel.querySelector('.leave');leave.hidden=!wait;
  if(how){
    $('kits').replaceChildren();
    for(const [i,k]of KITS.entries()){
      const b=document.createElement('button');
      b.innerHTML=k.name+'<small>'+k.detail+'</small>';
      b.classList.toggle('on',i===config.gun);
      b.onclick=()=>{config.gun=i;persist();sound.play('click');
        for(const [j,v]of Array.from($('kits').children).entries())v.classList.toggle('on',i===j)};
      $('kits').appendChild(b)
    }
  }
  show('modal',true);panel.querySelector('.panel').scrollTop=0;$('proceed').focus({preventScroll:true})
}

function viewTour(){
  go('tour');draw.clear();scenic.lit=true;scenic.air=false;caption()
}
function caption(){
  const air=scenic.air;
  set('capTitle',air?'高处看水弄堂':'运河之眼');
  set('capInfo',air?'西岸南长街，东岸南下塘。东侧石阶 46 级，西侧 43 级。':'石拱在岸上画了半个圆。另一半，得等水来画。轻点水面，或切换桥灯。');
  $('air').classList.toggle('on',air);$('eye').classList.toggle('on',!air);
  set('floatLamp',scenic.lit?'熄灯':'亮灯');show('floatLamp',!air)
}
let voyageId=0;
async function voyage(from){
  const current=++voyageId;
  playFrom=from;clipStarted=false;clipBroken=false;go('sail');
  sound.play('sail');set('sub','');sailClock=stamp;
  const clip=MEDIA.film;
  if(!clip){clipBroken=true;return}
  if(clip==='native'&&!booth.getAttribute('src')){
    try{
      const data=await (await fetch('sail.mp4')).blob();
      if(current!==voyageId||mode!=='sail')return;
      booth.src=URL.createObjectURL(data)
    }catch{if(current===voyageId)clipBroken=true;return}
  }else if(!booth.getAttribute('src')){
    const bin=atob(clip),buf=new Uint8Array(bin.length);
    for(let j=0;j<buf.length;j++)buf[j]=bin.charCodeAt(j);
    booth.src=URL.createObjectURL(new Blob([buf],{type:'video/mp4'}))
  }
  booth.currentTime=0;
  booth.play().then(()=>{clipStarted=true}).catch(()=>{clipBroken=true})
}
function land(){
  if(mode!=='sail')return;
  booth.pause();sound.play('finish');
  if(playFrom==='tour')viewTour();else result()
}
function sailTick(){
  const age=stamp-sailClock;
  if(clipBroken||age>14&&!clipStarted){
    land();notify('此浏览器不能播放过桥短片，可用桌面浏览器重试。',2600);return
  }
  if(clipStarted){
    const t=booth.currentTime;
    set('sub',t<1.22?'':t<3.91?'桥上十一盏':t<5.97?'水里，也有十一盏。':t<7.855?'无锡 · 清名桥':'');
    if(booth.ended||t>=7.99||age>18)land()
  }
}
function handleFrame(time){
  const dt=clamp((time-last)*.001,0,.11);last=time;
  if(!document.hidden&&!paused){
    stamp+=dt;draw.at=stamp;sound.tick(mode);
    if(mode==='play'){
      game.tick(dt*1000);signals();
      if(holding&&mode==='play')action('fire');
      if(mode==='play')refreshHUD();
    }
    if(mode==='finish'&&stamp>=countdown)voyage('end');
    if(mode==='sail')sailTick();
    else if(mode!=='load'){
      // Aim renders at full cadence. Menus are capped for mobile heat / battery.
      if(mode==='play'||mode==='finish'||time-throttle>=30||time===0){
        draw.backdrop(dt,mode,game,scenic);throttle=time
      }
    }
  }
  requestAnimationFrame(handleFrame)
}
function download(from){
  sound.play('click');
  try{ticket(art,from==='end'?game.report():null,scenic,notify)}
  catch{notify('未能导出图片，请检查浏览器的保存权限。')}
}
let shared=null;
function refreshStamp(){
  if(!window.CanalAndroid)return;
  const code=window.CanalAndroid.stamp(false);
  if(!/^[0-9]{1,5}(,[0-9]{1,5}){1,3}$/.test(code))return;
  const seats=code.split(',').map(Number);
  if(seats.reduce((x,y)=>x+y,0)<11)return;
  shared=seats;show('stamp',true);
  if((mode==='menu'||mode==='end')&&window.CanalAndroid.stamp(true))openDialog('postcard')
}
function boot(){
  setSound(!config.muted);refreshRecord();
  for(let i=0;i<11;i++)$('ticks').append(document.createElement('i'));
  stageControls();
  on('audio',()=>{const next=!sound.enabled;sound.mute(!next);setSound(next);persist();if(next)sound.play('click')});
  if(!document.fullscreenEnabled&&!stage.webkitRequestFullscreen)show('screen',false);
  on('screen',async()=>{
    try{
      if(document.fullscreenElement||document.webkitFullscreenElement){if(document.exitFullscreen)await document.exitFullscreen();else document.webkitExitFullscreen()}
      else if(stage.requestFullscreen)await stage.requestFullscreen({navigationUI:'hide'});else stage.webkitRequestFullscreen()
    }catch{notify('当前浏览器未能进入全屏。')}
  });
  on('stamp',()=>openDialog('postcard'));
  const ar=()=>openDialog('field');
  on('field',ar);on('meet',ar);
  if(window.CanalAndroid){
    show('screen',false);
    window.canalReturn=refreshStamp;
    window.canalPause=pauseIfPlaying;
    window.canalBack=()=>{
      if(dialog)closeDialog();
      else if(mode==='play')pauseIfPlaying();
      else if(mode==='sail')land();
      else if(mode==='tour'||mode==='end')menu();
      else if(mode==='menu'||mode==='load')return false;
      return true
    };
  }
  on('begin',()=>start());
  on('help',()=>openDialog('help'));on('credits',()=>openDialog('credits'));on('back',closeDialog);
  on('proceed',()=>{
    if(dialog==='help'){start();return}
    if(dialog==='postcard'&&shared){closeDialog();ticket(art,{seats:shared},scenic,notify);return}
    if(dialog==='field'&&window.CanalAndroid){
      closeDialog();window.CanalAndroid.meet(Math.max(...config.records));return
    }
    closeDialog()
  });
  on('pause',pauseIfPlaying);
  for(const el of document.querySelectorAll('.leave'))el.addEventListener('click',menu);
  panel.addEventListener('click',e=>{if(e.target===panel)closeDialog()});
  on('reload',()=>action('reload'));on('defend',()=>action('shield'));on('optic',()=>lens(!draw.focus));
  on('motion',async()=>{
    if(motion.enabled){exitGyro();notify('已恢复点按瞄准',1200);return}
    const which=game;
    const ok=await motion.steerWith(1,(x,y)=>{
      if(mode==='play'&&!paused&&game===which)game.aim(game.x+x/draw.zoom,game.y+y/draw.zoom)
    });
    if(!ok||which!==game||mode!=='play'){exitGyro();notify('体感不可用，请直接点按纸鸢');return}
    game.aim(0,0);stage.classList.add('gyro');$('motion').classList.add('on');
    $('motion').querySelector('span').textContent='点按';
    notify('转动手机瞄准，按住开火键射击。',1500);
    setTimeout(()=>{if(which===game&&motion.enabled&&motion.received===-Infinity){
      exitGyro();notify('没有收到传感器数据，已恢复点按。')
    }},2800)
  });
  on('again',()=>start(game.hard));on('lunar',()=>start(!game.hard));
  on('visit',viewTour);
  on('eye',()=>{scenic.air=false;caption()});on('air',()=>{scenic.air=true;caption()});
  on('floatLamp',()=>{scenic.lit=!scenic.lit;caption();sound.play('light',10)});
  on('board',()=>voyage('tour'));on('skip',land);on('replay',()=>voyage('end'));
  on('savecard',()=>download('end'));on('picture',()=>download('scenic'));
  booth.addEventListener('ended',land);
  booth.addEventListener('error',()=>{clipBroken=true});
  go('menu');refreshStamp();requestAnimationFrame(handleFrame)
}
async function init(){
  const imgs={};
  await Promise.all(['shore','before','high','pen'].map(async id=>{
    const im=new Image();
    im.src=MEDIA[id];await im.decode();
    imgs[id]=im
  }));
  try{await document.fonts.load('18px Canal','第十一盏灯')}catch{}
  art=imgs;draw=new Paint(imgs);
  boot()
}
init().catch(e=>{console.error(e);set('loadline','无法读取素材，请在完整的浏览器中打开游戏。')});

