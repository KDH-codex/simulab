import {tools} from './engine.js';
import {fields,icon,parseInputs,evaluate,series,format,money,korean,names,escape as e,href} from './shared.js';
import {describe,resultMarkup,summaryRows,scheduleRows,csv} from './results.js';
import {setupHomeVisits} from './visits.js';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const form=$('#calculator');
const overlay=$('#overlay');
const key='ijalab.scenarios.v1';
const privacy='simulab_privacy_v3';
let timer;
function toast(message){
  $('#toast').textContent=message;
  clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3200);
}
function dialog(title,body,wide=false){
  overlay.classList.toggle('wide',wide);
  $('#dialog-title').textContent=title;
  $('#dialog-content').innerHTML=body;
  if(!overlay.open)overlay.showModal();
}
overlay.querySelector('[data-close]').onclick=()=>overlay.close();
overlay.addEventListener('click',evt=>{if(evt.target===overlay)overlay.close()});
overlay.addEventListener('close',()=>$('#dialog-content').replaceChildren());

function loadSaved(){
  try{
    const items=JSON.parse(localStorage.getItem(key));
    if(!Array.isArray(items))return [];
    return items.slice(0,20).flatMap(item=>{
      try{
        const t=tools.find(t=>t.id===item.id);
        const compare=item.compare===true;
        if(!t||(compare&&!['loan','saving','deposit'].includes(t.id)))return [];
        const v=parseInputs(t,item.values,compare);
        evaluate(t,v,compare);
        return [{id:t.id,compare,values:v}];
      }catch{return []}
    });
  }catch{return []}
}
function store(items){
  try{localStorage.setItem(key,JSON.stringify(items));return true}
  catch{return false}
}
function openSaved(){
  const saved=loadSaved();
  dialog('저장한 계산',`<p>이 브라우저에 직접 저장한 조건을 최대 20개까지 볼 수 있어요.</p>`+
    (saved.length?saved.map(({id,compare,values:v},i)=>`<div class="saved-row"><button data-load="${i}"><b>${names[id]} ${compare?'금리 비교':'계산'} · ${money(v.amount)}</b><span>${v.months}개월 · 연 ${v.rate}%${compare?' / '+v.rateB+'%':''}</span></button><button class="small-btn" data-remove="${i}" aria-label="${i+1}번 계산 삭제">${icon('close')}</button></div>`).join(''):'<div class="empty">저장한 계산이 없습니다.<br>결과 옆 북마크를 눌러 조건을 저장해 보세요.</div><a class="primary" href="/">금리 비교하러 가기</a>'));
  $$('[data-load]').forEach(b=>b.onclick=()=>{
    const item=saved[+b.dataset.load];
    const page=item.compare?'/':href(item.id);
    if(page===location.pathname){overlay.close();activate(item.id,item.values);form.scrollIntoView({block:'center'});return}
    try{sessionStorage.setItem(key,JSON.stringify(item));location.assign(page)}
    catch{$('#dialog-content p').textContent='저장소가 차단되어 조건을 불러올 수 없습니다.'}
  });
  $$('[data-remove]').forEach(b=>b.onclick=()=>{
    const next=saved.filter((_,i)=>i!==+b.dataset.remove);
    if(store(next))openSaved();
    else $('#dialog-content p').textContent='저장소가 차단되어 삭제하지 못했습니다.';
  });
}
$('#saved').onclick=openSaved;
$$('[data-privacy]').forEach(b=>b.onclick=()=>{
  let denied=false;
  try{denied=JSON.parse(localStorage.getItem(privacy))?.analytics===false}catch{}
  dialog('방문 통계 설정',`<p>${denied?'홈 방문 집계를 거부한 상태입니다.':'하루 한 번 홈 방문 수 집계에 참여합니다.'} 브라우저의 GPC 신호와 저장소 차단 설정을 우선합니다. 계산할 때 입력한 숫자는 전송하지 않습니다.</p><div class="actions"><button class="secondary" data-choice="no">집계 거부</button><button class="primary" data-choice="yes">집계 허용</button></div>`);
  $$('[data-choice]').forEach(button=>button.onclick=()=>{
    try{localStorage.setItem(privacy,JSON.stringify({version:3,analytics:button.dataset.choice==='yes'}));overlay.close();toast('설정을 저장했습니다.')}
    catch{$('#dialog-content p').textContent='저장소가 차단되어 집계하지 않습니다.'}
  });
});
if(location.pathname==='/')setupHomeVisits($('[data-home-visits]'),'ko',()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date()));
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('/sw.js').catch(()=>{});

let tool,state;
const compare=form?.dataset.tool==='compare';
const output=$('#output');
function activate(id,values){
  tool=tools.find(t=>t.id===id);
  $('#fields').innerHTML=fields(tool,compare);
  $$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===id)));
  if(values)for(const [k,v] of Object.entries(values)){
    const input=form.elements.namedItem(k);
    const moneyUnit=tool.fields.find(f=>f.key===k)?.unit==='원';
    if(input)input.value=moneyUnit?format(v):v;
  }
  render();
}
function render(){
  const raw=Object.fromEntries(new FormData(form));
  $('#korean').textContent=korean(Number(raw.amount.replaceAll(',','')));
  const error=$('#error');
  try{
    const values=parseInputs(tool,raw,compare);
    const result=evaluate(tool,values,compare);
    state={id:tool.id,values,compare,result};
    output.innerHTML=resultMarkup(tool,values,result);
    $('#assumptions').textContent=result.first.note;
    $('#open-table').disabled=false;
    error.textContent='';
    const lines=[result.first,result.second].filter(Boolean).map(r=>series(tool,r));
    const plot=$('.chart'),probe=$('.probe');
    plot.onpointermove=evt=>{
      const {width,left}=plot.getBoundingClientRect();
      const month=Math.max(0,Math.min(values.months,Math.round((evt.clientX-left)/width*values.months)));
      probe.style.left=100*month/values.months+'%';
      probe.classList.toggle('flip',month>values.months/2);
      probe.textContent=month+'개월\n'+lines.map((a,i)=>(i?'B ':compare?'A ':'')+money(a[month])).join('\n');
      probe.hidden=false;
    };
    plot.onpointerleave=()=>probe.hidden=true;
  }catch(ex){
    state=null;error.textContent=ex.message;
    output.innerHTML='<div class="empty">입력값을 확인하면 결과가 표시됩니다.</div>';
    $('#assumptions').textContent='';$('#open-table').disabled=true;
  }
}
function table(){
  if(!state)return;
  const schedule=scheduleRows(state.result);
  dialog('월별 계산 내역',`<div class="table-tools"><span>${state.values.months}개월 · 금액 단위 원</span><button class="secondary" id="export">${icon('download',17)}CSV 저장</button></div>
    <div class="scroll" tabindex="0"><table class="ledger"><thead><tr>${schedule.columns.map(s=>`<th>${e(s)}</th>`).join('')}</tr></thead><tbody>
    ${schedule.data.map(row=>`<tr>${row.map(v=>`<td>${format(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p>${e(state.result.first.note)}</p>`,true);
  $('#export').onclick=()=>{
    const url=URL.createObjectURL(new Blob([csv(schedule)],{type:'text/csv;charset=utf-8;'}));
    const a=document.createElement('a');a.href=url;a.download='이자랩-'+names[tool.id]+'-월별내역.csv';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  };
}
if(form){
  $('#fields').disabled=false;
  form.querySelector('[type="submit"]').disabled=false;
  let item;
  try{
    const request=JSON.parse(sessionStorage.getItem(key));sessionStorage.removeItem(key);
    if(request&&loadSaved().some(s=>JSON.stringify(s)===JSON.stringify(request))&&request.compare===compare&&(compare||request.id===form.dataset.tool))item=request;
  }catch{}
  activate(item?.id??(compare?'loan':form.dataset.tool),item?.values);
  form.oninput=evt=>{
    const input=evt.target;
    if(tool.fields.find(f=>f.key===input.name)?.unit==='원'&&/^[0-9,]+$/.test(input.value)){
      const pos=input.selectionStart;
      const suffix=input.value.slice(pos).replaceAll(',','').length;
      const clean=input.value.replaceAll(',','');
      if(clean.length<=12){
        input.value=clean?format(+clean):'';
        let p=input.value.length;
        for(let i=suffix;i>0&&p>0;p--)if(input.value[p-1]!==',')i--;
        input.setSelectionRange(p,p);
      }
    }
    render();
  };
  form.onclick=evt=>{
    const btn=evt.target.closest('button');
    if(!btn)return;
    if(btn.dataset.set){form.elements.amount.value=format(+btn.dataset.set);render()}
    if(btn.hasAttribute('data-reset')){activate(tool.id);toast('예시 조건으로 초기화했습니다.')}
    if(btn.dataset.mode)activate(btn.dataset.mode);
  };
  form.onsubmit=evt=>{
    evt.preventDefault();render();
    if(!state){$('#error').focus();return}
    $('#result').focus({preventScroll:true});
    $('#result').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      $('#result').animate([{boxShadow:'0 0 0 3px #285bf455'},{boxShadow:'0 0 0 0 #285bf400'}],{duration:600});
    }
  };
  $('#open-table').onclick=table;
  output.onclick=async evt=>{
    if(!state)return;
    const {id,values,result}=state;
    if(evt.target.closest('[data-save]')){
      const entry={id,compare,values};
      const list=loadSaved().filter(item=>JSON.stringify(item)!==JSON.stringify(entry));
      if(list.length>=20){toast('저장한 계산을 하나 삭제한 후 다시 시도해 주세요.');return}
      toast(store([entry,...list])?'이 기기에 계산 조건을 저장했습니다.':'저장소가 차단되어 저장하지 못했습니다.');
    }
    if(evt.target.closest('[data-copy]')){
      const conditions=tool.fields.map(f=>f.label+' '+(f.options?f.options.find(o=>o.value===values[f.key]).label:
        (compare&&f.key==='rate'?'A '+values.rate+'% / B '+values.rateB+'%':format(values[f.key])+f.unit)));
      const text=['이자랩 · '+tool.title,conditions.join(' · '),describe(tool,values,result).join(' '),...summaryRows(tool,result).map(r=>r.join('   ')),result.first.note,location.origin+location.pathname].join('\n');
      try{await navigator.clipboard.writeText(text);toast('계산 조건과 결과를 복사했습니다.')}
      catch{dialog('결과 복사',`<textarea readonly>${e(text)}</textarea>`);$('textarea').select()}
    }
  };
}
