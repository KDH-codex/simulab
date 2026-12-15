// GET-only live deployment probe. No admin data, no writes and no visit POST.
import {readFile} from 'node:fs/promises';
import {pages,origin} from '../interest/pages.mjs';
import {guides} from '../interest/guides.mjs';
import {tools} from '../interest/public/engine.js';
import {createHash} from 'node:crypto';
const match=process.argv.includes('--match');
const normalize=buf=>buf.toString('utf8').replace(/\r\n/g,'\n').trim();
const failures=[];
async function verify(route,expected=200){
  try{
    const response=await fetch(origin+route,{redirect:'manual',cache:'no-cache',signal:AbortSignal.timeout(15000)});
    if(response.status!==expected)throw Error('HTTP '+response.status);
    const data=Buffer.from(await response.arrayBuffer());
    const text=normalize(data);
    if(expected===404){
      if(!text.includes('페이지를 찾을 수 없습니다')||!text.includes('noindex,follow')||!text.includes('href="/"'))throw Error('Missing retired-page guidance');
      return;
    }
    if(route==='/api/home-visits'){
      const {date,visits,totalVisits}=JSON.parse(text);
      if(!Number.isInteger(visits)||!(totalVisits>=visits))throw Error('Invalid count');
      console.log({date,visits,totalVisits});
      return;
    }
    if(route==='/'&&!text.includes('금리 비교 계산기'))throw Error('Unexpected home');
    if(route.endsWith('/')||route.startsWith('/legal/')){
      if(!text.includes('rel="canonical" href="'+origin+route+'"')||!text.includes('이자랩'))throw Error('Metadata');
    }
    if(match||['/sitemap.xml','/ads.txt','/robots.txt'].includes(route)){
      const file=route.endsWith('/')?route+'index.html':route.startsWith('/legal/')?route+'.html':route;
      const local=await readFile(new URL('../dist'+file,import.meta.url));
      const digest=buf=>createHash('sha256').update(buf).digest('hex').slice(0,12);
      const binary=/\.(png|webp|jpg|ico)$/.test(route);
      if(binary?!data.equals(local):text!==normalize(local))throw Error('content mismatch '+digest(data)+' vs '+digest(local));
    }
  }catch(error){failures.push(route+' '+error.message+' '+(error.cause?.code||''))}
}
const queue=[...pages.filter(p=>!p.hidden).map(p=>[p.path]),...['/sitemap.xml','/robots.txt','/rss.xml','/ads.txt','/api/home-visits','/naver600f1685b4bb1a22e32ec0f968c5989b.html','/lab/rate.webp','/lab/app.js','/lab/engine.js','/lab/results.js','/lab/shared.js','/lab/style.css','/favicon.svg'].map(s=>[s]),...['/calendar/','/events/namsan-night-2026/','/sales/','/tools/kids-outing-calendar/','/removed-content-check/'].map(s=>[s,404])];
for(let i=0;i<queue.length;i+=4)await Promise.all(queue.slice(i,i+4).map(args=>verify(...args)));
if(process.argv.includes('--sources')){
  const links=new Set([...tools,...guides].flatMap(item=>item.sources.map(s=>s.url)));
  for(const url of links){
    try{
      const response=await fetch(url,{signal:AbortSignal.timeout(12000)});
      if(response.status===404||response.status===410)failures.push('Source removed '+url);
      else if(!response.ok)console.warn('Review manually: '+response.status+' '+url);
      await response.body?.cancel();
    }catch{console.warn('Source connection inconclusive: '+url)}
  }
}
console.log('Live probes: '+queue.length+' · discrepancies: '+failures.length);
if(failures.length){console.error(failures.join('\n'));process.exitCode=1}
