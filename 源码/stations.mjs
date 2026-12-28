// 只把固定识别字串编码为局内道具，绝不复用真实入房二维码。
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
import QRCode from 'qrcode';
const base=dirname(fileURLToPath(import.meta.url)),root=resolve(base,'..');
const get=f=>readFileSync(resolve(base,f));
const text=f=>get(f).toString('utf8').replace(/^\uFEFF/,'');
const routes=[['A','南长街','西岸','夜色从米行的招牌底下亮起。'],['B','清名桥','桥心','等河水把另一半圆画好。'],['C','南下塘','东岸','回头望一眼，桥灯还跟着船。']];
const cards=[];
for (let i=0;i<routes.length;i++){
 const [id,name,side,caption]=routes[i];
 const svg=await QRCode.toString('LB14-'+id,{type:'svg',version:1,errorCorrectionLevel:'M',margin:0});
 cards.push(`<article id="card-${id}" class="pass ${i?'':'chosen'}" data-name="${id}">
 <header><div><span>损友快跑　 /　 无锡 · ${side}</span><h2>${name}</h2></div><strong>${id}</strong></header>
 <div class="code">${svg}</div>
 <footer><b>${id} 点　·　场地补给</b><em>${caption}</em><p>游戏内识别　 /　 黑码宽 16 厘米　 /　 AI 辅助创作</p></footer>
 </article>`)
}
const source=text('web/stations.html').replace('<!--CARDS-->',()=>cards.join('')).replace('/*FONT*/',()=>get('assets/canal.ttf').toString('base64')).replace('/*SHORE*/',()=>get('assets/shore.webp').toString('base64'));
writeFileSync(resolve(root,'现场补给牌.html'),source);
