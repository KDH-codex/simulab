// 공개 사이트가 이번 빌드와 같은지 본다.  --sources 를 붙이면 출처 링크도 확인한다.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {sources} from '../site/data/sources.mjs';
const D=fileURLToPath(new URL('../dist/',import.meta.url)),O='https://simulab.kr',H={'User-Agent':'Mozilla/5.0 (compatible; site-monitor/1.0)'};let bad=0;const fail=m=>{bad++;console.log('✖',m)};
const get=(u,o={})=>fetch(u,{headers:H,signal:AbortSignal.timeout(20000),...o});
if(process.argv.includes('--sources')){const L=Object.entries(sources);let warn=0;await Promise.all(Array.from({length:12},async()=>{while(L.length){const[k,s]=L.shift();try{const r=await get(s.url);await r.body?.cancel();if([404,410].includes(r.status))fail(`${k} ${r.status} ${s.url}`);else if(!r.ok){warn++;console.log('?',k,r.status)}}catch(e){warn++;console.log('?',k,e.cause?.code||e.name)}}}));console.log(`출처 ${Object.keys(sources).length}개 확인, 자동 확인이 안 되는 곳 ${warn}개`)}
else{const pages=[...fs.readFileSync(D+'sitemap.xml','utf8').matchAll(/simulab\.kr(\/[^<]*)</g)].map(m=>m[1]);
 await Promise.all(pages.map(async p=>{const r=await get(O+p),t=await r.text();if(r.status!==200)return fail(`${p} ${r.status}`);const want=fs.readFileSync(path.join(D,p,'index.html'),'utf8');const n=x=>x.match(/<title>.*?<\/title>/)?.[0]+x.match(/style\.css\?v=\w+/)?.[0]+x.match(/app\.js\?v=\w+/)?.[0];if(n(t)!==n(want))fail(`${p} 이 빌드와 다름`)}));
 for(const f of ['/ads.txt','/robots.txt','/feed.xml','/sitemap.xml','/data/hero.json','/naver600f1685b4bb1a22e32ec0f968c5989b.html']){const r=await get(O+f,{redirect:'manual'}),t=await r.text();if(r.status!==200)fail(`${f} ${r.status}`);else if(!/sitemap|feed/.test(f)&&!t.replace(/\r/g,'').includes(fs.readFileSync(D+f.slice(1),'utf8').replace(/\r/g,'').trim()))fail(`${f} 내용이 다름`)}
 const r=await get(O+'/tools/lotto-draw-sim/');if(r.status!==404)fail('옛 주소가 404 가 아님 '+r.status);console.log(`공개 페이지 ${pages.length}개 확인`)}
process.exitCode=bad?1:0;
