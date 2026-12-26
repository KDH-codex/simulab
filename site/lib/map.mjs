import fs from 'node:fs';import {lines,byId,esc} from './util.mjs';
export const geo=JSON.parse(fs.readFileSync(new URL('../data/geo.json',import.meta.url),'utf8'));
const box=a=>{let b=[1e9,1e9,-1e9,-1e9];for(const p of a)for(let i=0;i<p.length;i+=2){b[0]=Math.min(b[0],p[i]);b[1]=Math.min(b[1],p[i+1]);b[2]=Math.max(b[2],p[i]);b[3]=Math.max(b[3],p[i+1])}return b};
const VW=720,VH=760;
export function lineMap(id,{mini=false}={}){
 const g=geo.lines[id],l=byId[id];const bb=box(g.paths);let w=Math.max(bb[2]-bb[0],1500),h=Math.max(bb[3]-bb[1],1500);
 const pad=.13;const cx=(bb[0]+bb[2])/2,cy=(bb[1]+bb[3])/2;const s=Math.min(VW*(1-2*pad)/w,VH*(1-2*pad)/h);
 const P=(x,y)=>[(x-cx)*s+VW/2,(y-cy)*s+VH/2];
 const path=(p,close,min=1.6)=>{let d='',lx=1e9,ly=1e9,n=p.length;for(let i=0;i<n;i+=2){const[x,y]=P(p[i],p[i+1]);if(i&&i<n-2&&Math.hypot(x-lx,y-ly)<min)continue;d+=(i?'L':'M')+x.toFixed(min>2?0:1)+' '+y.toFixed(min>2?0:1);lx=x;ly=y}return d+(close?'Z':'')};
 const inV=(p,m=0)=>{const b=box([p]),a=P(b[0],b[1]),c=P(b[2],b[3]);return c[0]>-m&&a[0]<VW+m&&c[1]>-m&&a[1]<VH+m};
 const big=p=>{const b=box([p]);return Math.max(b[2]-b[0],b[3]-b[1])*s};
 let o='';
 o+=`<path class="m-sido" d="${geo.sido.flatMap(a=>a.r).filter(p=>inV(p)&&big(p)>30).map(p=>path(p,true,3)).join('')}"/>`;
 o+=`<path class="m-water" d="${geo.water.filter(p=>inV(p)&&big(p)>5).map(p=>path(p,true,2.5)).join('')}"/>`;
 o+=`<path class="m-rail" d="${geo.rail.filter(p=>inV(p)&&big(p)>7).map(p=>path(p,false,3.5)).join('')}"/>`;
 for(const k in geo.lines)if(k!==id)for(const p of geo.lines[k].paths)if(inV(p))o+=`<path class="m-other" style="stroke:${byId[k].color}" d="${path(p,false,3)}"/>`;
 g.paths.forEach((p,i)=>{const d=path(p,false,.8);o+=`<path class="m-glow" style="stroke:${l.color}" d="${d}"/><path class="m-line" pathLength="1" style="stroke:${l.color}" d="${d}"/>`});
 // 역 이름은 서로 겹치지 않는 자리에만 쓴다
 const pts=g.stations.map(([n,x,y])=>[n,...P(x,y)]);const placed=pts.map(p=>[p[1]-6,p[2]-6,p[1]+6,p[2]+6]);const ov=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
 const ends=new Set([0,pts.length-1]);const hub=n=>/삼성|서울역|판교|인덕원|홍대입구|창릉|왕십리|여의도|광명|서울대입구|복정/.test(n);
 const order=pts.map((p,i)=>i).sort((a,b)=>(ends.has(b)*2+hub(pts[b][0]))-(ends.has(a)*2+hub(pts[a][0]))||a-b);
 let lab='',dots='';
 for(const i of order){const[n,x,y]=pts[i],w=n.length*14.5+4,H=18;const c=[[x+12,y-9],[x-12-w,y-9],[x-w/2,y-29],[x-w/2,y+11],[x+9,y-26],[x+9,y+8],[x-9-w,y-26],[x-9-w,y+8]];
  const f=c.find(([a,b])=>{const q=[a,b,a+w,b+H];return a>4&&b>4&&a+w<VW-4&&b+H<VH-4&&!placed.some((r,j)=>j!==i&&ov(q,r))});
  dots+=`<circle class="m-st" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${ends.has(i)?6:4.2}"/>`;
  if(f){placed.push([f[0],f[1],f[0]+w,f[1]+H]);lab+=`<text x="${(f[0]+2).toFixed(1)}" y="${(f[1]+14).toFixed(1)}"${ends.has(i)?' class="end"':''}>${esc(n)}</text>`}}
 const nice=[1,2,5,10,20].find(k=>k*1000*s>70)||20,sw=nice*1000*s;
 return `<svg class="linemap" viewBox="0 0 ${VW} ${VH}" role="img" aria-label="${esc(l.name)} 노선도. ${esc(l.route)}">${o}${dots}<g class="m-lab">${lab}</g><g class="m-scale"><path d="M24 ${VH-26} h${sw.toFixed(0)}"/><text x="24" y="${VH-36}">${nice}km</text></g></svg>`;
}
/** 첫 화면 3D 지도용 좌표. 위성사진 자른 범위를 0..1 로 둔다. */
export function heroData(slip){
 const X=14000,Y=11200,S=84000;const n=(v,o)=>+((v-o)/S).toFixed(5);
 const simp=p=>{const o=[];let lx=1e9,ly=1e9;for(let i=0;i<p.length;i+=2){if(i&&i<p.length-2&&Math.hypot(p[i]-lx,p[i+1]-ly)<140)continue;lx=p[i];ly=p[i+1];o.push(n(lx,X),n(ly,Y))}return o};
 return lines.filter(l=>['수도권','서울'].includes(l.region)).map(l=>({id:l.id,name:l.name,color:l.color,paths:geo.lines[l.id].paths.map(simp),st:geo.lines[l.id].stations.map(([a,x,y])=>[a,n(x,X),n(y,Y)])}));
}
export function stationIndex(){const m=new Map();for(const l of lines)for(const[n]of geo.lines[l.id].stations){if(/정거장$/.test(n))continue;if(!m.has(n))m.set(n,[]);if(!m.get(n).includes(l.id))m.get(n).push(l.id)}
 if(!m.has('운정'))m.set('운정',['gtx-a']);return [...m]}
