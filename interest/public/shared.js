export const format=n=>n.toLocaleString('ko-KR',{maximumFractionDigits:6});
export const money=n=>format(n)+'원';
export const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
  logo:'M4 17 10 11 14 15 21 7M15 7H21V13',
  bookmark:'M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z',
  reset:'M4 5v5h5M4 10a8 8 0 1 1 1.8 7.2',
  copy:'M9 9h11v12H9zM15 6V3H4v12h2',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  next:'m9 6 6 6-6 6', close:'m6 6 12 12M6 18 18 6',
  loan:'M2 9 12 3 22 9H2M5 12v6m5-6v6m4-6v6m5-6v6M3 21h18',
  deposit:'M4 7a8 3.5 0 1 0 16 0 8 3.5 0 1 0-16 0M4 7v10c0 4.5 16 4.5 16 0V7M4 12c0 4.5 16 4.5 16 0',
  saving:'M6 16c-4-2-4-10 3-11h4l4-2v4l2 2 2 1v4l-3 1-1 5h-3l-1-2H9l-1 2H5zM10 8h3m2 3h.1M3 11H1',
  prepay:'m7 5-4 4 4 4M4 9h10a6 6 0 1 1 0 12H9',
  target:'M20 12a8 8 0 1 1-8-8m4 8a4 4 0 1 1-4-4m0 4 8-8M16 4v4h4',
  table:'M3 4h18v16H3zM3 10h18M3 15h18M10 10v10',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  down:'m6 9 6 6 6-6',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
  sliders:'M4 7h6m4 0h6M4 17h10m4 0h2M10 5h4v4h-4zM14 15h4v4h-4z',
  check:'m4 12 5 5 11-11'
};
export const icon=(name,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
export const names={loan:'대출',deposit:'예금',saving:'적금',prepay:'중도상환',target:'목표 저축'};
export const valuesOf=tool=>Object.fromEntries(tool.fields.map(f=>[f.key,f.value]));
export const href=id=>'/calculators/'+id+'/';
export function starting(tool,compare){
  const values=valuesOf(tool);
  if(compare){
    values.rate=tool.id==='loan'?4.5:3;
    values.rateB=tool.id==='loan'?3.5:4;
  }
  return values;
}
const presets={
  loan:[1000,5000,10000,30000],deposit:[100,500,1000,5000],saving:[10,30,50,100],
  prepay:[3000,5000,10000,30000],target:[500,1000,3000,10000]
};
export function fields(tool,compare){
  const initial=starting(tool,compare);
  function control(f){
    const {key,unit,options}=f;
    const value=initial[key];
    const label=compare&&key.startsWith('rate')?
      `<i class="dot ${key==='rate'?'a':'b'}"></i>${key==='rate'?'A':'B'} 금리 (연)`:escape(f.label);
    const text=options?`<select name="${key}">${options.map(o=>`<option value="${o.value}" ${value===o.value?'selected':''}>${escape(o.label)}</option>`).join('')}</select>${icon('down',16)}`:
      `<input required type="text" name="${key}" inputmode="${f.step<1?'decimal':'numeric'}" autocomplete="off" maxlength="21" value="${unit==='원'?format(value):value}"><span>${unit}</span>`;
    return `<div class="field f-${key}"><label><b>${label}${key==='amount'?'<small id="korean"></small>':''}</b><span class="box">${text}</span></label>
      ${key==='amount'?`<div class="presets">${presets[tool.id].map(n=>`<button type="button" data-set="${n*10000}">${n>=10000?n/10000+'억':format(n)+'만'}</button>`).join('')}</div>`:''}
      ${!compare&&f.hint?`<small class="hint">${escape(f.hint)}</small>`:''}</div>`;
  }
  const byKey=Object.fromEntries(tool.fields.map(f=>[f.key,f]));
  if(!compare)return tool.fields.map(control).join('');
  return ['amount','months','method','rate','rateB','tax'].map(k=>k==='rateB'?control({...byKey.rate,key:k}):byKey[k]?control(byKey[k]):'').join('');
}

export function korean(n){
  if(!Number.isSafeInteger(n)||n<=0||n>=1e16)return '';
  return ['조','억','만',''].map((unit,i)=>{
    const part=Math.floor(n/10000**(3-i))%10000;
    return part?format(part)+unit:'';
  }).filter(Boolean).join(' ')+'원';
}

export function parseInputs(tool,entries,compare) {
  const values={};
  const fields=compare?[...tool.fields,{...tool.fields.find(f=>f.key==='rate'),key:'rateB'}]:tool.fields;
  for(const f of fields){
    const raw=String(entries[f.key]??'').trim();
    if(f.options){values[f.key]=raw;continue;}
    const label=compare&&f.key.startsWith('rate')?(f.key==='rate'?'A':'B')+' 금리':f.label;
    if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(raw))throw Error(label+'에 숫자를 입력해 주세요.');
    const n=Number(raw.replaceAll(',',''));
    if(!Number.isFinite(n)||n<f.min||n>f.max)throw Error(label+' 입력 범위는 '+format(f.min)+f.unit+'부터 '+format(f.max)+f.unit+'까지입니다.');
    values[f.key]=n;
  }
  return values;
}

export function evaluate(tool,input,compare){
  const {rateB,...values}=input;
  const first=tool.calculate(values);
  if(!compare)return {first};
  const second=tool.calculate({...values,rate:rateB});
  const diff=Math.abs(first.interest-second.interest);
  const side=first.interest===second.interest?'':(first.interest<second.interest)===(tool.id==='loan')?'A':'B';
  return {first,second,diff,side};
}

export function series(tool,result){
  const isDebt=tool.id==='loan'||tool.id==='prepay';
  let sum=0;
  const data=result.schedule.data.map(row=>isDebt?(sum+=row[2]):row[3]);
  data[data.length-1]=result.interest;
  return [0,...data];
}
