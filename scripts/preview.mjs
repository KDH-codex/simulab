// dist/ 를 배포 때와 같은 규칙으로 보여 주는 로컬 서버
import http from 'node:http';import {readFile} from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../dist/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.json':'application/json','.webmanifest':'application/manifest+json','.xml':'application/xml','.txt':'text/plain; charset=utf-8','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.ico':'image/x-icon'};
export function serve(port=4180){return new Promise(ok=>{const s=http.createServer(async(q,r)=>{let p;try{p=decodeURIComponent(new URL(q.url,'http://x').pathname)}catch{r.writeHead(400);return r.end()}
 const f=path.resolve(root,'.'+p+(p.endsWith('/')?'index.html':''));if(path.relative(root,f).startsWith('..')){r.writeHead(403);return r.end()}
 try{const b=await readFile(f);r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});r.end(b)}catch{r.writeHead(404,{'Content-Type':types['.html']});r.end(await readFile(path.join(root,'404.html')))}}).listen(port,'127.0.0.1',()=>ok(s))})}
if(process.argv[1]&&import.meta.url.endsWith(path.basename(process.argv[1]))){const port=Number(process.argv.find(a=>a.startsWith('--port='))?.slice(7)||4180);await serve(port);console.log(`http://127.0.0.1:${port}`)}
