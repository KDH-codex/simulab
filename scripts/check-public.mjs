import {readdir,readFile,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {origin,pages} from '../interest/pages.mjs';
import {guides} from '../interest/guides.mjs';

const root=fileURLToPath(new URL('../dist/',import.meta.url));
const read=file=>readFile(path.join(root,file),'utf8');
const config=JSON.parse(await readFile(new URL('../wrangler.json',import.meta.url),'utf8'));
assert.equal(config.assets.not_found_handling,'404-page');
assert.ok((await read('404.html')).includes('이자랩 홈으로'));
const fileFor=route=>route.endsWith('/')?route+'index.html':path.extname(route)?route:route+'.html';
const files=(await readdir(root,{recursive:true,withFileTypes:true})).filter(ent=>ent.isFile()).map(ent=>path.relative(root,path.join(ent.parentPath,ent.name)).replaceAll('\\','/'));
const parse=async file=>new JSDOM(await read(file),{contentType:'application/xml'}).window.document;
const map=await parse('sitemap.xml'),rss=await parse('rss.xml');
const urls=[...map.querySelectorAll('loc')].map(el=>el.textContent);
assert.deepEqual(urls,pages.filter(p=>!p.hidden).map(p=>origin+p.path));
assert.equal(new Set(urls).size,urls.length);
assert.equal(rss.querySelectorAll('item').length,guides.length);
for(const row of rss.querySelectorAll('item')){
  assert.ok(urls.includes(row.querySelector('link').textContent));
  assert.ok(row.querySelector('description').textContent.length>600);
}
const {adsenseClient,adsEnabled}=globalThis.SIMULAB_SITE_SETTINGS;
assert.ok((await read('ads.txt')).trim().split(/\r?\n/).includes('google.com, '+adsenseClient.slice(3)+', DIRECT, f08c47fec0942fa0'));
assert.ok((await read('robots.txt')).includes('Sitemap: '+origin+'/sitemap.xml'));
const verification=files.find(name=>/^naver[a-f0-9]+\.html$/.test(name));
assert.equal((await read(verification)).trim(),'naver-site-verification: '+verification);
const expectedHTML=new Set([...pages.map(p=>fileFor(p.path).slice(1)),verification,'admin/index.html','tools/admin-dashboard/index.html']);
const banned=/^(?:events|region|calendar|sales|curation|map|debates|library|feeds|data|docs|tests|scripts|supabase|archive|scratch|tools\/(?!admin-dashboard\/))\/?|(?:\.env|\.backup\.|\.(md|mjs|sql|map)$)/i;
for(const file of files){
  assert.ok(!banned.test(file),'Unexpected file '+file);
  if(file.endsWith('.html'))assert.ok(expectedHTML.has(file),'Unexpected HTML '+file);
}
const titles=new Set(),descriptions=new Set(),linked=new Set(['/']);
for(const p of pages){
  const html=await read(fileFor(p.path));
  const dom=new JSDOM(html,{url:origin+p.path});
  const doc=dom.window.document;
  assert.equal(doc.querySelectorAll('h1').length,1,p.path);
  assert.ok(!/이번주 축제|이사노트|광고 게재 준비 중|NaN|undefined|Infinity|user-scalable=no/.test(html),p.path);
  assert.equal(doc.querySelector('meta[name="google-adsense-account"]').content,adsenseClient);
  assert.equal(doc.querySelector('meta[name="naver-site-verification"]').content,'1b81691131895febb71347b5ec654887d1660bec');
  assert.equal(doc.querySelectorAll('script[src*="pagead2"]').length,p.article&&adsEnabled?1:0);
  assert.equal(doc.querySelectorAll('link[rel=canonical]').length,p.hidden?0:1,p.path);
  if(p.hidden)assert.match(doc.querySelector('meta[name=robots]').content,/noindex/);
  else{
    assert.equal(doc.querySelector('link[rel=canonical]').href,origin+p.path);
    assert.ok(!html.includes('noindex'),p.path);
    const graph=JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent)['@graph'];
    assert.equal(graph[0].url,origin+p.path);
    const desc=doc.querySelector('meta[name=description]').content;
    assert.ok(!titles.has(doc.title)&&!descriptions.has(desc)&&desc.length>12,p.path);
    titles.add(doc.title);descriptions.add(desc);
  }
  for(const node of doc.querySelectorAll('[href],[src],meta[property="og:image"]')){
    const target=new URL(node.href||node.src||node.content,origin+p.path);
    if(target.origin!==origin){assert.ok(['https:','mailto:'].includes(target.protocol));continue}
    assert.ok(files.includes(fileFor(target.pathname).slice(1)),p.path+' broken '+target.href);
    if(node.tagName==='A'&&!p.hidden)linked.add(target.pathname);
  }
  dom.window.close();
}
for(const url of urls)assert.ok(linked.has(new URL(url).pathname),'Orphan '+url);
for(const [,src] of (await read('lab/font.css')).matchAll(/url\(([^)]+)\)/g))assert.ok(files.includes(src.slice(1)),src);
for(const icon of JSON.parse(await read('manifest.json')).icons)assert.ok((await stat(path.join(root,icon.src))).isFile());
for(const file of ['admin/index.html','tools/admin-dashboard/index.html'])assert.match(await read(file),/noindex/);
console.log('Checked '+files.length+' public files, '+urls.length+' canonical URLs, '+guides.length+' full RSS items, navigation, schema, fonts, ownership and ads.');
