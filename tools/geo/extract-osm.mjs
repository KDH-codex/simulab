import fs from 'fs';import zlib from 'zlib';
const F='C:/project/3dyoutube/data/osm/csa/kr.osm.pbf';
const fd=fs.openSync(F,'r');const size=fs.fstatSync(fd).size;
class R{constructor(b,p=0,e=b.length){this.b=b;this.p=p;this.e=e}
 v(){let r=0,m=1,c;do{c=this.b[this.p++];r+=(c&127)*m;m*=128}while(c>127);return r}
 z(){let lo=0n,sh=0n,c;const s=this.p;let n=0;for(let i=this.p;;i++){n++;if(this.b[i]<128)break}
  if(n<=7){const x=this.v();return x%2?-(x+1)/2:x/2}
  do{c=this.b[this.p++];lo|=BigInt(c&127)<<sh;sh+=7n}while(c>127);return Number((lo>>1n)^-(lo&1n))}
 tag(){const t=this.v();return[t>>>3,t&7]}
 len(){const l=this.v();const s=this.p;this.p+=l;return[s,this.p]}
 skip(w){if(w===0)this.v();else if(w===2)this.len();else if(w===1)this.p+=8;else if(w===5)this.p+=4}}
const blocks=[];{let p=0;const h=Buffer.alloc(4);while(p<size){fs.readSync(fd,h,0,4,p);const hl=h.readUInt32BE();const hb=Buffer.alloc(hl);fs.readSync(fd,hb,0,hl,p+4);const r=new R(hb);let type='',ds=0;while(r.p<r.e){const[f,w]=r.tag();if(f===1){const[s,e]=r.len();type=hb.toString('utf8',s,e)}else if(f===3)ds=r.v();else r.skip(w)}blocks.push([type,p+4+hl,ds]);p+=4+hl+ds}}
function load([,o,n]){const b=Buffer.alloc(n);fs.readSync(fd,b,0,n,o);const r=new R(b);while(r.p<r.e){const[f,w]=r.tag();if(f===3){const[s,e]=r.len();return zlib.inflateSync(b.subarray(s,e))}if(f===1){const[s,e]=r.len();return b.subarray(s,e)}r.skip(w)}}
function prim(b){const r=new R(b);let st=null;const g=[];let gran=100,la=0,lo=0;while(r.p<r.e){const[f,w]=r.tag();if(f===1)st=r.len();else if(f===2)g.push(r.len());else if(f===17)gran=r.v();else if(f===19)la=r.v();else if(f===20)lo=r.v();else r.skip(w)}
 const S=[];const q=new R(b,...st);while(q.p<q.e){const[f,w]=q.tag();if(f===1)S.push(q.len());else q.skip(w)}
 const cache=[];return{b,g,gran,s:i=>cache[i]??=b.toString('utf8',S[i][0],S[i][1])}}
const pk=(b,[s,e])=>{const r=new R(b,s,e),a=[];while(r.p<r.e)a.push(r.v());return a};
const dz=(b,[s,e])=>{const r=new R(b,s,e),a=[];let x=0;while(r.p<r.e){x+=r.z();a.push(x)}return a};
const ways=new Map(),rels=[],stations=[],need=new Set();
const RW=new Set(['construction','proposed','rail','subway','light_rail','tram','monorail']);
const wantW=t=>RW.has(t.railway)||t['construction:railway']||t['proposed:railway']||t.natural==='coastline'||(t.natural==='water'&&/한강|낙동강|영산강/.test(t.name||''))||(t.waterway==='river'&&/^(한강|낙동강|영산강)$/.test(t.name||''));
const wantR=t=>(t.type==='route'&&/train|subway|light_rail|tram|railway|monorail|construction/.test(t.route||''))||(t.boundary==='administrative'&&(t.admin_level==='4'))||(t.natural==='water'&&/한강|낙동강/.test(t.name||''))||/GTX|신안산|대장홍대|동북선|위례선|서부선/.test(t.name||'');
const t0=Date.now();const relWays=new Set();const D=blocks.filter(b=>b[0]==='OSMData');
const kinds=[];
for(const bl of D){const P=prim(load(bl));let kind='';for(const[gs,ge]of P.g){const r=new R(P.b,gs,ge);while(r.p<r.e){const[f,w]=r.tag();const sp=r.len();if(f===2||f===1){kind='n';break}kind=f===3?'w':'r';
 const m=new R(P.b,...sp);let id,k=[],v=[],x,roles,mem,ty;while(m.p<m.e){const[a,c]=m.tag();if(a===1)id=m.v();else if(a===2)k=pk(P.b,m.len());else if(a===3)v=pk(P.b,m.len());else if(a===8){const l=m.len();if(f===3)x=l;else roles=l}else if(a===9)mem=m.len();else if(a===10)ty=m.len();else m.skip(c)}
 if(!k.length&&f===3)continue;const t={};for(let i=0;i<k.length;i++)t[P.s(k[i])]=P.s(v[i]);
 if(f===3){if(wantW(t)){const refs=dz(P.b,x);ways.set(id,{t,refs});for(const n of refs)need.add(n)}else if(!globalThis.sm)0}
 else if(wantR(t)){const ids=mem?dz(P.b,mem):[],tt=ty?pk(P.b,ty):[],ro=roles?pk(P.b,roles):[];rels.push({id,t,m:ids.map((i,j)=>[tt[j],i,P.s(ro[j])])})}}if(kind==='n')break}kinds.push(kind)}
console.error('pass1',ways.size,rels.length,Date.now()-t0);
for(const r of rels)for(const[t,i]of r.m){if(t===1&&!ways.has(i))relWays.add(i);if(t===0)need.add(i)}
D.forEach((bl,n)=>{if(kinds[n]!=='w'||!relWays.size)return;const P=prim(load(bl));for(const[gs,ge]of P.g){const r=new R(P.b,gs,ge);while(r.p<r.e){const[f]=r.tag();const sp=r.len();if(f!==3)continue;const m=new R(P.b,...sp);let id,x;while(m.p<m.e){const[a,c]=m.tag();if(a===1)id=m.v();else if(a===8)x=m.len();else m.skip(c)}if(relWays.has(id)){const refs=dz(P.b,x);ways.set(id,{t:{},refs});for(const n of refs)need.add(n)}}}});
console.error('pass2',ways.size,need.size,Date.now()-t0);
const C=new Map();
D.forEach((bl,n)=>{if(kinds[n]!=='n')return;const P=prim(load(bl));for(const[gs,ge]of P.g){const r=new R(P.b,gs,ge);while(r.p<r.e){const[f]=r.tag();const sp=r.len();if(f!==2)continue;const m=new R(P.b,...sp);let I,A,O,K;while(m.p<m.e){const[a,c]=m.tag();if(a===1)I=dz(P.b,m.len());else if(a===8)A=dz(P.b,m.len());else if(a===9)O=dz(P.b,m.len());else if(a===10)K=pk(P.b,m.len());else m.skip(c)}
 let q=0;for(let i=0;i<I.length;i++){let t=null;if(K){while(K[q]){(t??={})[P.s(K[q])]=P.s(K[q+1]);q+=2}q++}
 const la=A[i]*P.gran/1e9,lo=O[i]*P.gran/1e9;if(need.has(I[i]))C.set(I[i],[+lo.toFixed(5),+la.toFixed(5)]);
 if(t&&(['station','halt','construction','proposed','tram_stop'].includes(t.railway)||t.station||t['construction:railway']||t['proposed:railway'])&&t.name)stations.push({n:t.name,r:t.railway,c:t.construction||t.proposed||t['construction:railway']||'',l:t.line||t['name:line']||t.network||'',p:[+lo.toFixed(5),+la.toFixed(5)]})}}}});
const W={};for(const[i,w]of ways)W[i]={t:w.t,c:w.refs.map(n=>C.get(n)).filter(Boolean)};
fs.writeFileSync('scratch/research/kr_rail.json',JSON.stringify({ways:W,rels,stations}));console.error('done',stations.length,Date.now()-t0);
