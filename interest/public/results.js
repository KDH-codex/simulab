import {escape as e, series, format, money, icon} from './shared.js';

function scale(maximum) {
  const rough=Math.max(1,maximum/3);
  const power=10**Math.floor(Math.log10(rough));
  const gap=[1,1.5,2,2.5,3,4,5,6,7,8,9,10].find(p=>p*power>=rough)*power;
  const [unit,label]=gap>=1e12?[1e12,'조']:gap>=1e8?[1e8,'억']:gap>=1e4?[1e4,'만']:[1,'원'];
  return {top:gap*3,ticks:Array.from({length:4},(_,i)=>i===3?'0':format((3-i)*gap/unit)+label)};
}

function chart(tool,values,{first,second}){
  const lines=[first,second].filter(Boolean).map(r=>series(tool,r));
  const n=values.months;
  const {top,ticks}=scale(Math.max(...lines.map(line=>line[n])));
  const cuts=Math.min(n,4);
  const xAxis=Array.from({length:cuts+1},(_,i)=>Math.round(n*i/cuts));
  return `<div class="chart-label"><strong>${['loan','prepay'].includes(tool.id)?'누적 이자':'누적 세전 이자'}</strong>
    <div class="legend"><span><i class="dot a"></i>${second?'A ':''}${values.rate}%</span>${second?`<span><i class="dot b"></i>B ${values.rateB}%</span>`:''}</div></div>
    <div class="chart" role="img" aria-label="${n}개월 누적 이자 ${lines.map((a,i)=>(i?'B ':'A ')+money(a[n])).join(', ')}">
      ${ticks.map((s,i)=>`<div class="gridline" style="top:${i*100/3}%"><span>${s}</span></div>`).join('')}
      <svg aria-hidden="true" viewBox="0 0 600 150" preserveAspectRatio="none">
      ${lines.map((arr,i)=>{
        const color=i?'#00AE92':'#3265FF';
        const path=arr.map((v,j)=>(j?'L':'M')+(600*j/n).toFixed(2)+' '+(150-150*v/top).toFixed(2)).join('');
        return `<defs><linearGradient id="area${i}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${color}" stop-opacity=".16"/><stop offset="1" stop-color="${color}" stop-opacity=".01"/></linearGradient></defs>
          <path d="${path}L600 150H0Z" fill="url(#area${i})"/>
          <path d="${path}" fill="none" stroke="${color}" stroke-linejoin="round" stroke-width="3" vector-effect="non-scaling-stroke"/>`;
      }).join('')}</svg>
      ${lines.map((arr,i)=>`<i class="end ${i?'b':'a'}" style="bottom:${100*arr[n]/top}%"></i>`).join('')}
      ${xAxis.map(t=>`<span class="xtick" style="left:${100*t/n}%">${t}${t?'개월':''}</span>`).join('')}
      <div class="probe" hidden></div>
    </div>`;
}
export function describe(tool,values,{first,second,diff,side}){
  if(!second)return [first.label,first.value,''];
  const debt=tool.id==='loan';
  return [debt?'총이자 차이':'세전 이자 차이',money(diff),side?
    side+'안의 이자가 더 '+(debt?'적어요':'많아요'):'이자가 같아요'];
}
export function summaryRows(tool,{first,second}){
  if(!second)return first.rows;
  const {id}=tool;
  const row=([name,index])=>[name,first.rows[index][1],second.rows[index][1]];
  const key=[first.label,first.value,second.value];
  return id==='loan'?[key,row(['총이자',1]),row(['총상환액',2])]:
    [row(['세전 이자',1]),row(['세후 이자',3]),key];
}
export function resultMarkup(tool,values,result){
  const [label,value,note]=describe(tool,values,result);
  return `<div class="summary"><div aria-live="polite"><div class="result-label">${e(label)}</div><div class="amount-line"><strong>${e(value)}</strong>${note?`<span class="tag ${result.side==='B'?'mint':''}">${e(note)}</span>`:''}</div></div>
    <div class="result-actions"><button type="button" class="small-btn" data-copy aria-label="결과 복사" title="결과 복사">${icon('copy',18)}</button><button class="small-btn" type="button" data-save aria-label="계산 저장" title="계산 저장">${icon('bookmark',18)}</button></div></div>
    ${chart(tool,values,result)}
    <table class="numbers">${result.second?`<thead><tr><th>비교 항목</th><th><i class="dot a"></i>A안 · ${values.rate}%</th><th><i class="dot b"></i>B안 · ${values.rateB}%</th></tr></thead>`:''}
    <tbody>${summaryRows(tool,result).map(([name,...amounts])=>`<tr><th scope="row">${e(name)}</th>${amounts.map(a=>`<td>${e(a)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
export function scheduleRows({first,second}){
  if(!second)return first.schedule;
  const [c,...columns]=first.schedule.columns;
  return {columns:[c,...['A','B'].flatMap(side=>columns.map(label=>side+' '+label))],
    data:first.schedule.data.map((left,i)=>[...left,...second.schedule.data[i].slice(1)])};
}
export function csv(schedule){
  return '\uFEFF'+[schedule.columns,...schedule.data].map(row=>row.join(',')).join('\r\n')+'\r\n';
}
