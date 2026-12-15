// Cloudflare deploys only this explicit publishing list. No legacy public trees.
import {cp,readFile,mkdir,writeFile,lstat,rm,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {pages,origin} from '../interest/pages.mjs';
import {escape as e} from '../interest/public/shared.js';
const root=fileURLToPath(new URL('../',import.meta.url));
const out=path.resolve(root,'dist');
if(path.relative(root,out)!=='dist')throw Error('Unsafe destination');
try{
  if((await lstat(out)).isSymbolicLink())throw Error('Refusing symbolic link');
  await rm(out,{recursive:true});
}catch(err){if(err.code!=='ENOENT')throw err}
async function emit(name,data){
  const dest=path.join(out,name);
  if(!dest.startsWith(out+path.sep))throw Error('Invalid path '+name);
  await mkdir(path.dirname(dest),{recursive:true});
  await writeFile(dest,data);
}
async function copy(source,dest=source){
  await cp(path.join(root,source),path.join(out,dest),{recursive:true});
}
for(const item of ['admin/index.html','ads.txt','robots.txt','sw.js','tools/admin-dashboard','assets/css/common.css','assets/css/refresh.css','assets/css/admin.css',
  ...['core-ui','site-settings','privacy','supabase-config','tracker'].map(s=>'assets/js/'+s+'.js'),
  ...(await readdir(root)).filter(f=>/^naver[a-f0-9]+\.html$/.test(f))]) await copy(item);
const base='interest/public/';
const hash=createHash('sha256');
for(const file of ['app.js','engine.js','shared.js','results.js','style.css','rate.webp','share.jpg','icon-192.png','icon-512.png','mark.svg','favicon.ico']){
  const data=await readFile(path.join(root,base,file));
  hash.update(data);
  await emit(({ 'mark.svg':'favicon.svg','favicon.ico':'favicon.ico' })[file]??'lab/'+file,data);
}
await copy('assets/js/festival-home-visits.js','lab/visits.js');
await copy('assets/fonts/festival/pretendard-1.3.9','lab/fonts');
const fontCSS=await readFile(path.join(root,'assets/css/festival-fonts.css'),'utf8');
await emit('lab/font.css',fontCSS.slice(fontCSS.indexOf('/*')).replaceAll('/assets/fonts/festival/pretendard-1.3.9/','/lab/fonts/').replaceAll('Festival Pretendard','Pretendard'));
await emit('manifest.json',JSON.stringify({name:'이자랩 금리 비교 계산기',short_name:'이자랩',lang:'ko',display:'standalone',start_url:'/',background_color:'#f6f8fc',theme_color:'#ffffff',icons:[192,512].map(n=>({src:'/lab/icon-'+n+'.png',sizes:n+'x'+n,type:'image/png'}))}));
const rev=hash.digest('hex').slice(0,12);
for(const {path:route,html} of pages){
  const target=route.endsWith('/')?route+'index.html':route.startsWith('/legal/')?route+'.html':route;
  await emit(target,html.replaceAll('/lab/app.js','/lab/app.js?v='+rev).replaceAll('/lab/style.css','/lab/style.css?v='+rev));
}
const index=pages.filter(p=>!p.hidden);
await emit('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${index.map(p=>'<url><loc>'+origin+p.path+'</loc></url>').join('\n')}
</urlset>\n`);
await emit('rss.xml',`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>이자랩 이자 가이드</title><link>${origin}/guides/</link><description>월별 예시로 검산하는 대출과 예적금 이자</description><language>ko-KR</language>
${index.filter(p=>p.article).map(p=>`<item><title>${e(p.title)}</title><link>${origin+p.path}</link><guid>${origin+p.path}</guid><description><![CDATA[${p.article.replaceAll('href="/','href="'+origin+'/')}]]></description></item>`).join('\n')}</channel></rss>`);
await emit('_headers','/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/lab/*.js\n  Cache-Control: no-cache\n/lab/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n');
console.log('이자랩 · '+index.length+' indexable URLs · '+rev);
