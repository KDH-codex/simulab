import {sources} from '../data/sources.mjs';
import {lines,checked,stages} from '../data/lines.mjs';
export const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const byId=Object.fromEntries(lines.map(l=>[l.id,l]));
export const dot=d=>d.replaceAll('-','.');
export const koDate=d=>{const[y,m,x]=d.split('-').map(Number);return `${y}년 ${m}월 ${x}일`};
const mi=t=>Math.floor(t+1e-6)*12+Math.floor((t%1)*12+1e-6);
const nowT=(()=>{const[y,m,d]=checked.split('-').map(Number);return y+(m-1)/12+d/365})();
export const today=nowT;
const dur=m=>{const y=Math.floor(m/12),r=m%12;return [y?`${y}년`:'',r?`${r}개월`:''].filter(Boolean).join(' ')};
/** 처음 확인된 목표와 지금 목표의 차이. months 는 정렬용. */
export function slip(l){
 const a=l.goals[0],z=l.goals.at(-1);
 if(z.void)return{kind:'none',months:900,big:'미정',label:'새 날짜 없음',long:'새 개통 연도가 아직 없습니다'};
 if(l.now.big==='미정'){const m=mi(nowT)-mi(a.t);return{kind:'none',months:m,big:'미정',label:`${dur(m)}째 미뤄짐`,long:`처음 목표에서 ${dur(m)}이 지났고 새 날짜는 아직 없습니다`}}
 const m=mi(z.atleast??z.t)-mi(a.t);
 if(m<=0)return{kind:'same',months:0,big:'변경 없음',label:'목표 그대로',long:'처음 확인한 목표에서 바뀌지 않았습니다'};
 const soft=a.y||z.y||z.kind==='outlook';
 const big=`${soft?'약 ':''}${dur(m)}${z.open&&z.atleast||/이후/.test(l.now.big)?' 이상':''}`;
 return{kind:'late',months:m,big,label:`${big} 늦어짐`,long:`처음 목표보다 ${big} 늦어졌습니다`};
}
export const AX0=2021,AX1=2035;
export const pct=t=>+((Math.max(AX0,Math.min(AX1,t))-AX0)/(AX1-AX0)*100).toFixed(2);
export const slipped=lines.filter(l=>slip(l).kind!=='same').length;
export const used=new Set();
export function src(key,cls=''){
 if(!key)return'';const s=sources[key];if(!s)throw new Error('출처 없음: '+key);used.add(key);
 return `<a class="src ${s.type} ${cls}" href="${esc(s.url)}" target="_blank" rel="noopener" title="${esc(s.title)}"><i></i>${esc(s.org)} ${dot(s.date)}</a>`;
}
export function srcList(keys){
 const k=[...new Set(keys.filter(Boolean))].map(k=>{if(!sources[k])throw new Error('출처 없음: '+k);return sources[k]}).sort((a,b)=>b.date.localeCompare(a.date));
 return `<ol class="srclist">${k.map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener"><span class="badge ${s.type}">${s.type==='gov'?'정부·지자체':'언론'}</span><b>${esc(s.title)}</b><small>${esc(s.org)} · ${dot(s.date)}</small></a></li>`).join('')}</ol>`;
}
export const kindLabel={official:'기관 발표',report:'보도로 확인',outlook:'전망'};
export const lineKeys=l=>[...l.goals.map(g=>g.src),...l.opened.map(o=>o.src),...l.why.map(w=>w[2]),...l.facts.map(f=>f[2])];
export const when=(d,yearOnly,approx)=>approx||(yearOnly?d.slice(0,4)+'년':dot(d));
/** 노선 데이터에서 변경 기록을 만든다. 손으로 두 번 적지 않아야 서로 어긋나지 않는다. */
export function changes(planChanges){
 const out=[];
 for(const l of lines){
  l.goals.forEach((g,i)=>{if(!i||g.approx||g.said<'2025-01-01')return;const p=l.goals[i-1],diff=mi(g.atleast??g.t)-mi(p.t);
   if(!g.open&&diff===0)return; // 목표가 그대로인 발표는 변경이 아니다
   out.push({d:g.said,tag:l.name,color:l.color,id:l.id,from:p.txt,to:g.txt,early:diff<0&&!g.open,t:g.what,src:g.src,href:`/lines/${l.id}/`})});
  l.opened.forEach(o=>{if(o.year||o.d<'2025-01-01'||/^\d{4}-01-01$/.test(o.d))return;out.push({d:o.d,tag:l.name,color:l.color,id:l.id,t:o.t,bad:o.bad,src:o.src,href:`/lines/${l.id}/`})});
 }
 for(const p of planChanges)out.push({...p,color:'#0b2a33',plan:1});
 return out.sort((a,b)=>b.d.localeCompare(a.d));
}
export {lines,checked,stages,sources};
