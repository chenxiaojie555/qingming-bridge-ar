// 把所有媒体打进单个 HTML，直接双击即可试玩，不需要 HTTP 服务或运行时依赖。
import {readFileSync as read,writeFileSync as write,existsSync as exists} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {dirname,join} from 'node:path';
const base=dirname(fileURLToPath(import.meta.url));
const get=name=>read(join(base,name));
const b64=name=>get('assets/'+name).toString('base64');
const android=process.argv.includes('--android');
const test=process.argv.includes('--test');
const txt=name=>get(name).toString('utf8').replace(/^\uFEFF/,'');
const media={};
for(const id of ['before','shore','high','pen']){
 const ext=id==='pen'?'png':'webp';
 media[id]='data:image/'+ext+';base64,'+b64(id+'.'+ext)
}
const hasFilm=exists(join(base,'assets/sail.mp4'));
if(!test&&!hasFilm)throw Error('需要完整过桥短片');
media.film=hasFilm?b64('sail.mp4'):'';
const result=await build({absWorkingDir:dirname(base),entryPoints:[join(base,'h5/main.js')],platform:'browser',target:'es2020',format:'iife',bundle:true,charset:'utf8',minify:false,write:false,legalComments:'inline'});
if(android){
  for(const name of Object.keys(media))media[name]=name==='film'?'native':name+(name==='pen'?'.png':'.webp');
}
const code='const MEDIA='+JSON.stringify(media)+';\n'+result.outputFiles[0].text;
const css=txt('web/style.css').replace('FONTFILE',b64('canal.ttf'));
let html=txt('index.html').replace('/*CSS*/',()=>css).replace('/*GAME*/',()=>code.replace(/<\/script/ig,'<\\/script'));
if(android)html=html.replace("img-src data:", "img-src 'self' data:").replace("connect-src 'none'", "connect-src 'self'");
// 安卓版直接进原生大厅。桌面版在同一处提供本地安装包和现场组织物料。
if(!android){
 const marker='网页版可直接练习陀螺仪瞄准。';
 if(!html.includes(marker))throw Error('缺网页说明');
 html=html.replace(marker,'网页版可先练习，支持陀螺仪的手机可在安全连接下启用体感。<span id=fieldKit><a href=南长街约战.apk download>安卓安装包 ↓</a><a href=现场补给牌.html target=_blank rel=noopener>现场补给牌 ↗</a></span>');
 html=html.replace('</style>','#fieldKit{display:flex;gap:.6em;flex-wrap:wrap;margin:.85rem 0}#fieldKit a{border:1px solid #c1dfca66;background:#1b4b4c;padding:.52em .9em;border-radius:4px;text-decoration:none;color:#f8e9bc;font:500 max(13px,.93rem)/1.42 system-ui}#fieldKit a:hover,#fieldKit a:focus-visible{color:white;border-color:#ebcc8e}</style>');
}
const name=android?join(base,'android','canal.html'):join(base,'..',test?'工作/验证/试看.html':'开始游戏.html');
write(name,html);
console.log('Built',name,'bytes',Buffer.byteLength(html),'motion',hasFilm)

