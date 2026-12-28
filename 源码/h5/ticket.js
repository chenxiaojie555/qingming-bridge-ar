import {path,line,circle,disk} from './kite.js';
import {KITS} from './canal.js';
// Single-player souvenirs are created only in this browser. No upload, no permission prompt.
export function ticket(art,report,scenic,notify){
  const party=report?.seats;
  const paper=document.createElement('canvas');
  const W=paper.width=2160,H=paper.height=report?1500:1215;
  const c=paper.getContext('2d',{alpha:false});
  const col='#ffdda2',ink='#061f29',cream='#fff0cd',back=report?art.shore:scenic.air?art.high:scenic.lit?art.shore:art.before;
  c.drawImage(back,0,0,W,1215);
  const text=(str,x,y,s,color=cream,align='left',face='Canal, serif')=>{
    c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.font=s+'px '+face;c.fillText(str,x,y)
  };
  if(report){
    c.fillStyle=ink;c.fillRect(0,1215,W,H-1215);
    c.lineWidth=2;c.strokeStyle='#b69761';c.strokeRect(23,1238,W-46,239);
    c.save();c.translate(165,1369);
    circle(c,0,0,74,col,4,Math.PI,Math.PI*2);
    circle(c,0,0,59,col,2,Math.PI,Math.PI*2);
    for(let i=0;i<11;i++){
      const a=(i+.5)*Math.PI/11;
      disk(c,Math.cos(a)*66,-Math.sin(a)*66,4,col)
    }
    for(let j=0;j<4;j++)line(c,[[-88+j*15,j*13],[88-j*15,j*13]],col,3);c.restore();
    text(party?'我们一起点亮的桥':'第十一盏灯',292,1320,71);
    text(party?'南长街　·　清名桥　｜　同游票':'无锡 · 清名桥　｜　'+(report.hard?'追月':'夜航')+'纪念票',294,1408,36,col,'left','sans-serif');
    c.setLineDash([9,8]);line(c,[[906,1237],[906,1477]],'#b69761',2);c.setLineDash([]);
    const stats=party?party.map((v,i)=>['P'+(i+1)+'  命中',v+' 次']):[['归灯','11 / 11'],['得分',report.score],['命中率',report.accuracy+'%'],['用时',report.seconds.toFixed(1)+'s']];
    for(const [i,[label,value]]of stats.entries()){
      text(label,927+(i+.5)*1190/stats.length,1313,32,col,'center','sans-serif');
      text(String(value),927+(i+.5)*1190/stats.length,1399,61,cream,'center','sans-serif')
    }
  }
  const wash=c.createLinearGradient(0,1052,0,1215);wash.addColorStop(0,'#00192900');wash.addColorStop(1,'#001929df');
  c.fillStyle=wash;c.fillRect(0,1052,W,163);
  text(party?'损友快跑　·　好友 AR 对战　/　十一盏全亮':report?'损友快跑　·　'+KITS[report.gun].name:'无锡　·　清名桥',58,1160,report?34:53);
  text('AI 辅助创作　·　Blender 渲染',W-57,1163,28,'#f6e8d2','right','sans-serif');
  if(window.CanalAndroid){
    const jpeg=paper.toDataURL('image/jpeg',.94).split(',')[1];
    if(jpeg)window.CanalAndroid.save(jpeg,Boolean(report));
    else notify('图片生成失败。');
    return
  }
  paper.toBlob(blob=>{
    if(!blob)return notify('图片生成失败，请换桌面浏览器重试。');
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);
    a.download='无锡清名桥·'+(report?'夜航票-'+report.score:scenic.air?'水弄堂':scenic.lit?'水月成圆':'候灯')+'.jpg';
    document.body.append(a);a.click();a.remove();notify('已生成图片，可在浏览器下载记录里查看。');
    setTimeout(()=>URL.revokeObjectURL(a.href),35000)
  },'image/jpeg',.963)
}
