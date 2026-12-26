// 사이트 전체를 dist/ 로 만든다. 외부 패키지가 없어도 돌아간다. (3D 묶음은 npm run hero 로 미리 만든다)
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url)),S=path.join(root,'site'),D=path.join(root,'dist');
const rd=p=>fs.readFileSync(path.join(S,p),'utf8').replace(/\r\n/g,'\n'),h=(...s)=>crypto.createHash('sha256').update(s.join('')).digest('hex').slice(0,10);
const wr=(p,s)=>{const f=path.join(D,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s)};
const u=await import('../site/lib/util.mjs'),m=await import('../site/lib/map.mjs'),pg=await import('../site/lib/pages.mjs'),{plans}=await import('../site/data/plans.mjs'),{site}=await import('../site/lib/ui.mjs');
fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D,{recursive:true});fs.cpSync(path.join(S,'static'),D,{recursive:true});
const css=(rd('src/pretendard.css')+rd('src/style.css')).replace(/\/\*[^*]*\*\//g,'').replace(/\n+/g,'\n'),app=rd('src/app.js'),hero=rd('static/js/hero.js'),hd=JSON.stringify(m.heroData());
wr('css/style.css',css);wr('js/app.js',app);wr('data/hero.json',hd);
wr('data/find.json',JSON.stringify({lines:u.lines.map(l=>({id:l.id,name:l.name,full:l.full,color:l.color,route:l.route,now:l.now.big})),stations:m.stationIndex()}));
const ver={css:h(css),app:h(app),hero:h(hero),data:h(hd)};
const pages={'/':pg.home(ver),'/changes/':pg.changesPage(ver),...pg.docs(ver)};for(const l of u.lines)pages[`/lines/${l.id}/`]=pg.line(l,ver);for(const k in plans)pages[plans[k].path]=pg.plan(k,ver);
for(const p in pages)wr(p+'index.html',pages[p]);wr('404.html',pg.notFound(ver));wr('feed.xml',pg.feed());
const stable=new Set(['/about/','/method/','/contact/','/privacy/']);
wr('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(pages).map(p=>`<url><loc>${site.origin}${p}</loc>${stable.has(p)?'':`<lastmod>${u.checked}</lastmod>`}</url>`).join('')}</urlset>\n`);
wr('robots.txt',`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${site.origin}/sitemap.xml\n`);
for(const f of ['ads.txt','naver600f1685b4bb1a22e32ec0f968c5989b.html'])fs.copyFileSync(path.join(root,f),path.join(D,f));
console.log(`페이지 ${Object.keys(pages).length}개, 출처 ${u.used.size}개, 추적 노선 ${u.lines.length}개`);
