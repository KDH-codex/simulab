// 정적 파일은 Cloudflare 가 바로 보낸다. 여기는 네이버 소유 확인 파일, /api, /go 만 거친다.
import {go,statsHash} from '../site/data/go.mjs';import {statsPage} from './stats.mjs';
const N={'X-Robots-Tag':'noindex, nofollow','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const BOT=/bot|crawl|spider|slurp|yeti|scrap|preview|externalhit|google-|inspectiontool|headless|lighthouse|monitor|curl|wget|python|okhttp|go-http|java\//i;
export const isPerson=r=>{const u=r.headers.get('User-Agent')||'';return r.method==='GET'&&u.length>10&&!BOT.test(u)&&!/prefetch|prerender/i.test((r.headers.get('Sec-Purpose')||'')+(r.headers.get('Purpose')||''))};
export const kstDay=t=>new Date(t+9*36e5).toISOString().slice(0,10);
const store=env=>env.HOME_VISITS.get(env.HOME_VISITS.idFromName('go-clicks'));
const hash=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
async function short(request,env,ctx,url){
 const name=url.pathname.slice(4).replace(/\/$/,'').toLowerCase();
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{...N,Allow:'GET, HEAD'}});
 if(name==='stats')return new Response(statsPage,{headers:{...N,'Content-Type':'text/html; charset=utf-8','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'"}});
 if(name==='stats.json'){
  if(await hash(request.headers.get('X-Stats-Key')||'')!==statsHash)return Response.json({error:'key'},{status:403,headers:N});
  try{const r=await store(env).fetch('https://go/read');if(!r.ok)throw 0;return Response.json({today:kstDay(Date.now()),links:Object.entries(go).map(([name,v])=>({name,...v})),...await r.json()},{headers:N})}catch{return Response.json({error:'store'},{status:503,headers:N})}}
 const hit=Object.hasOwn(go,name)?go[name]:null;
 // 세는 일이 실패해도 이동은 막지 않는다.
 if(hit&&isPerson(request))ctx.waitUntil((async()=>{try{const r=await store(env).fetch('https://go/hit?name='+name,{method:'POST'});if(!r.ok)console.error('go count',r.status)}catch(e){console.error('go count',String(e))}})());
 return new Response(null,{status:302,headers:{...N,Location:'https://simulab.kr'+(hit?hit.to:'/')}});
}
export default{async fetch(request,env,ctx){
 const url=new URL(request.url);
 if(url.pathname.startsWith('/go/'))return short(request,env,ctx,url);
 if(url.pathname.startsWith('/api/'))return new Response('Not found',{status:404,headers:{'X-Robots-Tag':'noindex'}});
 if(/^\/naver[a-f0-9]+\.html$/.test(url.pathname)){url.pathname=url.pathname.slice(0,-5);return env.ASSETS.fetch(new Request(url,request))}
 return env.ASSETS.fetch(request);
}};
// 짧은 주소의 날짜별 횟수만 저장한다. IP, 브라우저, 쿠키는 저장하지 않는다.
// 이름은 예전 방문자 수 저장소에서 왔다. 바꾸면 배포가 거절된다.
export class HomeVisitCounter{
 constructor(state){this.sql=state.storage.sql;this.sql.exec('CREATE TABLE IF NOT EXISTS go_clicks(day TEXT NOT NULL,name TEXT NOT NULL,n INTEGER NOT NULL,PRIMARY KEY(day,name))')}
 async fetch(request){const url=new URL(request.url);
  if(url.pathname==='/hit'&&request.method==='POST'){const name=url.searchParams.get('name');if(!Object.hasOwn(go,name))return new Response(null,{status:400});this.sql.exec('INSERT INTO go_clicks VALUES(?,?,1) ON CONFLICT(day,name) DO UPDATE SET n=n+1',kstDay(Date.now()),name);return new Response(null,{status:204})}
  if(url.pathname==='/read')return Response.json({rows:this.sql.exec('SELECT day,name,n FROM go_clicks ORDER BY day').toArray()});
  return new Response(null,{status:404})}
}
