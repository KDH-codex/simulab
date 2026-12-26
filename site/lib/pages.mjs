import {lines,byId,slip,slipped,src,srcList,lineKeys,kindLabel,when,changes,checked,koDate,dot,esc,stages,sources,pct,today} from './util.mjs';
import {page,site,ico,lamp,stageTone,track,axis,flap,video,starBtn,crumbs,crumbLd,adSlot,plans,fmt} from './ui.mjs';
import {planChanges} from '../data/plans.mjs';
import {lineMap} from './map.mjs';
import * as sc from './scenes.mjs';
const all=changes(planChanges);
const lit=(n,c)=>`<b class="${c}">${n}</b>`;
const sub=t=>`${site.yt}${t?'?sub_confirmation=1':''}`;
const H=(t,p='',id='')=>`<div class="sec-h"${id?` id="${id}"`:''}><h2 class="rv">${t}</h2>${p?`<p class="rv">${p}</p>`:''}</div>`;

function changeItem(c){return `<li class="chg rv${c.bad?' bad':''}" data-d="${c.d}" style="--c:${c.color}"><time datetime="${c.d}">${dot(c.d)}</time><div><a class="tag" href="${c.href}">${esc(c.tag)}</a>${c.to?`<p class="mv">${c.from?`<s>${esc(c.from)}</s>${ico.arrow}`:''}<b>${esc(c.to)}</b>${c.early?'<em class="early">앞당김</em>':''}</p>`:''}<p>${esc(c.t)}</p>${src(c.src)}</div></li>`}

export function home(ver){
 const metro=lines.filter(l=>['수도권','서울'].includes(l.region));
 const first=byId['gtx-a'];const sorted=[...lines].sort((a,b)=>slip(b).months-slip(a).months);
 const pick=metro.map((l,i)=>{const s=slip(l);return `<button type="button" class="chip" role="tab" aria-selected="${!i}" data-line="${l.id}" data-from="${esc(l.goals[0].txt)}" data-to="${esc(l.now.big)}" data-slip="${esc(s.label)}" data-kind="${s.kind}" data-cta="${s.kind==='same'?'남은 문제 보기':'왜 밀렸나 보기'}" data-route="${esc(l.route)}" data-lede="${esc(l.why[0][0])}" style="--c:${l.color}">${l.name}</button>`}).join('');
 const row=l=>{const s=slip(l),g=['수도권','서울'].includes(l.region)?l.region:'지방';return `<li class="row" data-id="${l.id}" data-region="${g}" data-late="${s.months}" data-open="${l.now.big==='미정'?9999:l.goals.at(-1).t}" style="--c:${l.color}"><a href="/lines/${l.id}/"><span class="rn"><b>${l.name}</b><small>${l.route}</small></span><span class="rt">${track(l)}<span class="rt-t"><span>${esc(l.goals[0].txt)}</span><span>${esc(l.now.big)}</span></span></span><span class="rs ${s.kind}"><b>${s.big}</b><small>${stages[l.stage]}</small></span></a>${starBtn(l)}</li>`};
 const story=[
  ['samsung','gtx-a','기둥 80개에서 철근이 절반만 나왔습니다','GTX-A 삼성역','공사가 거의 끝난 줄 알았던 지하 5층에서 문제가 나왔습니다. 정부는 기둥을 부수지 않고 바깥을 두껍게 덧대기로 했습니다. 열차는 보강이 끝난 뒤 삼성역에 서지 않고 지나가게 됩니다.','gA26'],
  ['gwangmyeong','sinansan','터널이 무너지고 1년 5개월이 멈췄습니다','신안산선 광명 구간','2025년 4월 지하 구조물과 위쪽 도로가 함께 무너져 작업자가 숨졌습니다. 이 구간이 비어 있으면 양쪽이 완성돼도 열차가 이어 달릴 수 없습니다.','sa26'],
  ['gtxc','gtx-c','착공식은 했는데 공사는 시작하지 않았습니다','GTX-C','기념식 뒤 공사비가 올라 사업자와 정부가 금액을 다시 정해야 했습니다. 공사 기간 60개월은 그대로여서 늦은 만큼 끝나는 날도 뒤로 갔습니다.','gC26'],
  ['wirye','wirye-tram','다 지었는데 길의 종류를 정하지 못했습니다','위례선 트램','공사는 97% 끝났습니다. 그런데 트램이 다니는 길을 도로로 볼지 철도로 볼지 기관마다 답이 달랐습니다. 두 가지로 함께 지정하기로 한 뒤에야 안전 심의가 다시 움직였습니다.','wt26b']];
 const vids=[['jlGe5XDbwGE',0,'제5차 국가철도망 계획안을 한 번에'],['6H7K7HqekSM',0,'고양에 들어오는 철도 전체'],['p9eJO-LEMMM',0,'왜 다 부천 대장으로 모일까'],['K0UDPC0nWa8',0,'철도지하화 12곳, 어디가 덮일까']];
 const body=`
<section class="hero" id="hero"><div class="stage" id="stage" aria-hidden="true"><picture><source media="(max-width:760px)" srcset="/img/hero-m.webp"><img class="poster" src="/img/hero.webp" alt="" fetchpriority="high"></picture><canvas id="map3d"></canvas><div class="pins" id="pins"></div></div>
<div class="wrap hero-in"><div class="hero-t"><h1>그 노선, 원래<br>언제 열리기로<br>했나요?</h1><p>전국 ${lines.length}개 철도 노선의 처음 목표와 지금 목표를 나란히 놓고, 밀린 이유를 출처와 함께 적습니다.</p></div>
<div class="readout" id="readout" style="--c:${first.color}"><div class="ro-h"><b id="ro-name">${first.name}</b><span id="ro-route">${first.route}</span></div>
<dl><div><dt>처음 목표</dt><dd id="ro-from">${flap('',first.goals[0].txt,'dim')}</dd></div><div><dt>지금 목표</dt><dd id="ro-to">${flap(first.goals[0].txt,first.now.big)}</dd></div></dl>
<p class="ro-s"><strong id="ro-slip" class="late">${slip(first).label}</strong><span id="ro-lede">${first.why[0][0]}</span></p>
<a class="btn amber" id="ro-link" href="/lines/gtx-a/"><span>왜 밀렸나 보기</span>${ico.arrow}</a></div></div>
<div class="picker"><button type="button" class="pp" id="pp" aria-label="자동 넘기기 멈추기" data-on="1">${ico.pause}${ico.play}</button><div class="chips" role="tablist" aria-label="지도에서 볼 노선">${pick}</div></div>
<p class="hero-note">빛이 움직이는 곳은 지금 열차가 다니는 GTX-A 두 구간입니다.</p></section>

<section class="board sec" id="board"><div class="wrap">${H(`${lines.length}개 가운데 ${slipped}개가<br>처음 목표를 지키지 못했습니다`,'빈 동그라미가 처음 목표, 채운 동그라미가 지금 목표입니다. 그 사이의 주황색 길이가 밀린 시간입니다.')}
<div class="tools rv"><div class="seg" role="group" aria-label="지역 고르기">${['전체','수도권','서울','지방'].map((t,i)=>`<button type="button" data-region="${t}" aria-pressed="${!i}">${t}</button>`).join('')}</div><label class="sel"><span>정렬</span><select id="sort"><option value="late">많이 밀린 순</option><option value="soon">빨리 열리는 순</option></select></label><button type="button" class="btn ghost" data-find>${ico.search}<span>역 이름으로 찾기</span></button></div>
<div class="since" id="since" hidden></div>
<div class="tboard"><div class="thead"><span></span><span class="axisbox">${axis()}</span><span></span></div><ol class="rows" id="rows">${sorted.map(row).join('')}</ol></div>
<p class="fine">“처음 목표”는 이 사이트가 자료로 확인한 가장 이른 목표입니다. 연도만 발표된 목표는 그해 말로 놓았습니다. ${ico.star.replace('i st','i st inl')} 를 누르면 내 노선이 맨 위로 올라옵니다. 이 기기에만 저장됩니다.</p></div></section>

<section class="story" id="story"><div class="wrap"><div class="sec-h light"><h2 class="rv">땅을 잘라서 보면<br>멈춘 이유가 보입니다</h2><p class="rv">공사가 밀렸다는 한 줄 뒤에는 저마다 다른 일이 있었습니다. 네 곳의 단면을 직접 그렸습니다.</p></div>
<div class="story-g"><div class="stick"><div class="scenes">${story.map(([k],i)=>`<div class="sc${i?'':' on'}" data-sc="${i}">${sc[k]()}</div>`).join('')}</div><div class="dots" aria-hidden="true">${story.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div><p class="cap">이해를 돕기 위한 모식 그림이며 실제 도면과 크기가 다릅니다.</p></div>
<div class="steps">${story.map(([k,id,t,w,p,s],i)=>`<article class="step" data-step="${i}" style="--c:${byId[id].color}"><div class="inline">${sc[k]().replaceAll('id="so1"','id="so1m"').replaceAll('#so1)','#so1m)').replaceAll('id="so2"','id="so2m"').replaceAll('#so2)','#so2m)').replace(/id="sc-(\w+)"/,'id="scm-$1"')}</div><p class="who"><i></i>${w}</p><h3>${t}</h3><p>${p}</p><div class="step-f">${src(s,'light')}<a class="tl" href="/lines/${id}/">${byId[id].name} 기록 보기${ico.arrow}</a></div></article>`).join('')}</div></div></div></section>

<section class="sec recent"><div class="wrap two"><div class="side">${H('최근 바뀐<br>개통일','확인한 날짜 순서로 쌓습니다. 새 목표가 나오면 이전 목표를 지우지 않고 옆에 남깁니다.')}<a class="btn line" href="/changes/"><span>전체 기록 보기</span>${ico.arrow}</a></div><ol class="changes">${all.slice(0,6).map(changeItem).join('')}</ol></div></section>

<section class="sec plans-s"><div class="wrap">${H('다음 노선은<br>계획표에서 시작합니다','이름이 올랐다는 소식과 공사가 시작된다는 소식은 다릅니다. 지금 어느 단계인지부터 확인하세요.')}
<div class="plans">${['rail5','metro5','underground'].map((k,i)=>{const p=plans[k];return `<a class="plan p${i} rv" href="${p.path}">${lamp(p.status.tone||p.status.lamp,p.status.label)}<h3>${p.nav}</h3><strong>${p.stats[0][0]}</strong><small>${p.stats[0][1]}</small><strong>${(k==='underground'?p.stats[2]:p.stats[1])[0]}</strong><small>${(k==='underground'?p.stats[2]:p.stats[1])[1]}</small><span class="go">${ico.arrow}</span></a>`}).join('')}</div></div></section>

<section class="sec films"><div class="wrap">${H('지도 위를 날아가며 보기','같은 자료로 만든 3D 해설 영상입니다. 누르면 이 자리에서 재생됩니다.')}<div class="film-g">${vids.map((v,i)=>video(v,!i)).join('')}</div>
<div class="cta rv"><p><b>3D로보는세상</b> 바뀐 개통일을 3D 지도로 풀어 드립니다.</p><a class="btn amber" href="${sub(1)}" target="_blank" rel="noopener"><span>유튜브 구독하기</span>${ico.arrow}</a></div></div></section>

<section class="sec trust"><div class="wrap two"><div class="side">${H('숫자마다<br>출처를 붙입니다')}</div><div class="rules"><div class="rv"><h3>먼저 기관 자료를 찾습니다</h3><p>국토교통부, 서울시, 국가철도공단이 낸 자료를 우선합니다. 언론 보도로만 확인한 목표에는 “보도로 확인”이라고 적습니다.</p></div><div class="rv"><h3>전망과 목표를 섞지 않습니다</h3><p>기관이 약속한 날짜와 “그쯤 될 것”이라는 설명을 따로 표시합니다. 날짜가 없으면 “미정”으로 둡니다.</p></div><div class="rv"><h3>지난 목표를 지우지 않습니다</h3><p>틀린 내용을 고칠 때도 언제 무엇을 바꿨는지 남깁니다. 잘못된 곳을 보시면 알려 주세요.</p></div><p class="rv"><a class="tl" href="/method/">확인 방법 자세히${ico.arrow}</a> <a class="tl" href="/contact/">오류 제보${ico.arrow}</a></p></div></div></section>`;
 return page({path:'/',title:'철도 개통, 원래 언제였나 | 시뮬랩 개통 추적',desc:`GTX-A·B·C, 신안산선, 위례선 트램 등 ${lines.length}개 노선의 처음 개통 목표와 지금 목표, 밀린 이유를 출처와 함께 비교합니다. ${koDate(checked)} 점검.`,body,dark:true,cls:'home',ver,og:'home',
  ld:[{'@context':'https://schema.org','@type':'WebSite',name:site.name,url:site.origin+'/',inLanguage:'ko'},{'@context':'https://schema.org','@type':'Organization',name:'3D로보는세상',url:site.origin+'/about/',sameAs:[site.yt]}],
  head:`<link rel="modulepreload" href="/js/hero.js?v=${ver.hero}"><script>window.HERO='/js/hero.js?v=${ver.hero}';window.HD='/data/hero.json?v=${ver.data}'</script>`.replace(/<link rel="modulepreload"[^>]+>/,'')})}

export function line(l,ver){
 const s=slip(l),cr=[['/','첫 화면'],['/#board','노선'],[null,l.name]];
 const ev=[...l.goals.map((g,i)=>({k:'g',d:g.said,i,...g})),...l.opened.map(o=>({k:'o',...o}))].sort((a,b)=>a.d.localeCompare(b.d)||(a.k==='o'?-1:1));
 const tl=ev.map(e=>e.k==='o'?`<li class="ev rv${e.bad?' bad':''}"><time>${when(e.d,e.year||/-01-01$/.test(e.d)&&e.year)}</time><div><p>${esc(e.t)}</p>${src(e.src)}</div></li>`
  :`<li class="goal rv${e.i===l.goals.length-1?' cur':''}"><time>${when(e.said,false,e.approx)}</time><div><p class="gl">${e.i?(e.i===l.goals.length-1?'지금':`${e.i+1}번째`):'처음 확인한 목표'}</p><p class="gt">${esc(e.txt)}</p><p>${esc(e.what)}</p><span class="kind ${e.kind}">${kindLabel[e.kind]}</span>${src(e.src)}</div></li>`).join('');
 const title=l.now.big==='미정'?`${l.name} 개통 언제? 처음 목표 ${l.goals[0].txt}, 지금은 미정`:s.kind==='same'?`${l.name} 개통 언제? 목표 ${l.goals[0].txt}, 착공은 늦어지는 중`:`${l.name} 개통 언제? ${l.goals[0].txt}에서 ${l.now.big}로`;
 const fix=title.replace(/(후|기|년|월|말)로$/,(m,a)=>({후:'후로',기:'기로',년:'년으로',월:'월로',말:'말로'}[a]));
 const desc=`${l.full}(${l.route})의 개통 목표는 ${l.goals[0].txt}에서 ${l.now.big}${l.now.big==='미정'?' 상태':'까지'} 바뀌었습니다. 밀린 이유와 다음에 확인할 일정을 출처와 함께 정리했습니다.`;
 const ds=s.kind==='same'?`${l.full}(${l.route})의 개통 목표는 ${l.goals[0].txt}으로 유지되고 있습니다. 착공이 늦어지는 이유와 다음에 확인할 일정을 출처와 함께 정리했습니다.`:desc;
 const body=`
<section class="lhero" style="--c:${l.color}"><div class="wrap">${crumbs(cr)}<div class="lh-g"><div class="lh-t"><h1><i class="ln"></i>${l.name}</h1><p class="route">${l.route} <span>${l.km}km</span></p>
<dl class="big"><div><dt>처음 목표</dt><dd class="was">${esc(l.goals[0].txt)}</dd></div><div><dt>지금 목표</dt><dd class="is">${flap(l.goals[0].txt,l.now.big)}</dd><dd class="sub">${esc(l.now.txt)}. ${esc(l.now.sub)}</dd></div></dl>
<div class="lh-s">${lamp(stageTone[l.stage],stages[l.stage])}<strong class="${s.kind}">${s.label}</strong></div>
<div class="acts"><button type="button" class="btn ghost" data-star="${l.id}" data-label aria-pressed="false">${ico.star}<span>내 노선에 담기</span></button><button type="button" class="btn ghost" data-share="${esc(l.name)} 개통 목표: ${esc(l.goals[0].txt)} → ${esc(l.now.big)}">${ico.share}<span>공유</span></button></div></div>
<figure class="lh-m">${lineMap(l.id)}<figcaption>공사 전이거나 공사 중인 역은 이름과 위치가 바뀔 수 있습니다. © OpenStreetMap 기여자</figcaption></figure></div>
<div class="lh-track">${track(l,{ticks:true})}</div></div></section>
<div class="wrap art"><aside class="toc"><nav aria-label="이 글의 차례"><a href="#why">왜 밀렸나</a><a href="#log">목표가 바뀐 기록</a><a href="#next">다음에 볼 것</a><a href="#facts">노선 정보</a>${l.videos.length?'<a href="#video">3D 영상</a>':''}<a href="#src">출처</a></nav></aside><article class="body">
<p class="lede rv">${l.lede}</p>
<section id="why"><h2>${s.kind==='same'?'착공이 늦어지는 이유':'왜 밀렸나'}</h2>${l.why.map(([h,p,k])=>`<div class="why rv"><h3>${h}</h3><p>${p}</p>${src(k)}</div>`).join('')}</section>${adSlot()}
<section id="log"><h2>목표가 바뀐 기록</h2><p class="p">날짜는 발표되거나 보도된 때입니다. ${s.long}.</p><ol class="tl-list" style="--c:${l.color}">${tl}</ol></section>
<section id="next"><h2>다음에 볼 것</h2><p class="p">이 일들이 풀려야 개통 날짜가 더 분명해집니다.</p><ol class="next">${l.next.map(n=>`<li class="rv">${esc(n)}</li>`).join('')}</ol></section>
<section id="facts"><h2>노선 정보</h2><dl class="facts"><div><dt>구간</dt><dd>${l.route}</dd></div><div><dt>길이</dt><dd>${l.km}km</dd></div>${l.facts.map(([k,v,f])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}${f?src(f):''}</dd></div>`).join('')}</dl></section>
${l.videos.length?`<section id="video"><h2>3D 영상에서 이 노선 보기</h2><div class="vids">${l.videos.map(v=>video(v)).join('')}</div><p class="p"><a class="tl" href="${sub(1)}" target="_blank" rel="noopener">3D로보는세상 구독하기${ico.arrow}</a></p></section>`:''}
<section id="src"><h2>출처</h2>${srcList(lineKeys(l))}<p class="fine">${koDate(checked)}에 다시 확인했습니다. 다른 내용을 아시면 <a href="/contact/">알려 주세요</a>.</p></section></article></div>
<section class="sec rel"><div class="wrap"><h2>함께 보면 좋은 노선</h2><div class="rel-g">${l.related.map(k=>{const r=byId[k],q=slip(r);return `<a class="relc" href="/lines/${k}/" style="--c:${r.color}"><i class="ln"></i><b>${r.name}</b><small>${r.route}</small><span class="relv"><s>${esc(r.goals[0].txt)}</s>${ico.arrow}<strong>${esc(r.now.big)}</strong></span><em class="${q.kind}">${q.label}</em></a>`}).join('')}</div></div></section>`;
 return page({path:`/lines/${l.id}/`,title:fix,desc:ds,body,dark:true,cls:'linep',ver,og:l.id,ld:[crumbLd(cr.map(([h,t])=>[h,t])),{'@context':'https://schema.org','@type':'Article',headline:fix,description:ds,dateModified:checked,datePublished:'2026-12-26',inLanguage:'ko',image:`${site.origin}/og/${l.id}.jpg`,author:{'@type':'Organization',name:'3D로보는세상',url:site.origin+'/about/'},publisher:{'@type':'Organization',name:site.name},mainEntityOfPage:`${site.origin}/lines/${l.id}/`}]})}

export function plan(k,ver){
 const p=plans[k];const cr=[['/','첫 화면'],[null,p.nav]];const keys=[p.status.src,p.ledeSrc,...p.stats.map(s=>s[2]),p.split?.src,...(p.compare?.src||[]),p.bars?.src,...p.groups.flatMap(g=>g.rows.map(r=>r[3])),...p.notes.flatMap(n=>n[2])];
 const mx=p.bars?Math.max(...p.bars.rows.map(r=>r[2])):1,my=p.bars?Math.max(...p.bars.rows.map(r=>r[3])):1;const tot=p.split?p.split.items.reduce((a,b)=>a+b[1],0):1;
 const body=`<section class="phero"><div class="wrap">${crumbs(cr)}<h1>${p.title}</h1><div class="pst">${lamp(p.status.lamp,p.status.label)}<p>${p.status.txt} ${p.status.src?src(p.status.src,'light'):''}</p></div>
<dl class="pstats">${p.stats.map(([v,t])=>`<div class="rv"><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl></div></section>
<div class="wrap pbody"><p class="lede rv">${p.lede} ${p.ledeSrc?src(p.ledeSrc):''}</p>
${p.split?`<section><h2>${p.split.title}</h2><div class="split rv" role="img" aria-label="${p.split.items.map(i=>`${i[0]} ${i[1]}조 원`).join(', ')}">${p.split.items.map(([n,v,c])=>`<div style="flex:${v};--c:${c}"><b>${v}</b><span>${n}</span></div>`).join('')}</div><p class="fine">단위 조 원 ${src(p.split.src)}</p></section>`:''}
${p.compare?`<section><h2>${p.compare.title}</h2><div class="tw"><table class="cmp"><thead><tr>${p.compare.head.map(h=>`<th scope="col">${h}</th>`).join('')}<th scope="col">차이</th></tr></thead><tbody>${p.compare.rows.map(([n,a,b])=>`<tr${a!==b?' class="diff"':''}><th scope="row">${n}</th><td>${a}</td><td>${b}</td><td>${a===b?'같음':b-a}</td></tr>`).join('')}</tbody><tfoot><tr><th scope="row">합계</th><td>${p.compare.total[0]}</td><td>${p.compare.total[1]}</td><td>${p.compare.total[1]-p.compare.total[0]}</td></tr></tfoot></table></div><p class="fine">${p.compare.src.map(x=>src(x)).join(' ')}</p></section>`:''}
${p.bars?`<section><h2>${p.bars.title}</h2><div class="legend"><span class="l1">길이(km)</span><span class="l2">사업비(조 원)</span></div><ol class="bars">${p.bars.rows.map(([n,r,km,won,m,t])=>`<li class="rv"><div class="bn"><b>${n}</b><small>${r}</small><span class="m ${m==='데크'?'deck':''}">${m}</span>${t?`<span class="m t">${t}</span>`:''}</div><div class="bb"><span style="--w:${(km/mx*100).toFixed(1)}%"><i></i><em>${km}km</em></span><span class="won" style="--w:${(won/my*100).toFixed(1)}%"><i></i><em>${won}조</em></span></div></li>`).join('')}</ol><p class="fine">${src(p.bars.src)}</p></section>`:''}
${adSlot()}${p.groups.length?`<section><h2>${k==='goyang'?'단계별로 나눠 보기':'어느 칸에 들어갔나'}</h2>${p.groups.map(g=>`<div class="grp ${g.tone}"><div class="grp-h">${lamp(g.tone,g.name)}<p>${g.what}</p></div><ul>${g.rows.map(([n,r,m,s,h])=>`<li class="rv"><div><b>${h?`<a href="${h}">${n}</a>`:n}</b>${r?`<span>${r}</span>`:''}${m?`<p>${m}</p>`:''}</div>${src(s)}</li>`).join('')}</ul></div>`).join('')}</section>`:''}
${p.notes.length?`<section><h2>읽을 때 주의할 점</h2>${p.notes.map(([h,t,s])=>`<div class="why rv"><h3>${h}</h3><p>${t}</p>${s.map(x=>src(x)).join(' ')}</div>`).join('')}</section>`:''}
<section><h2>다음에 볼 것</h2><ol class="next">${p.next.map(n=>`<li class="rv">${n}</li>`).join('')}</ol></section>
<section><h2>3D 영상으로 보기</h2><div class="vids">${p.videos.map(v=>video(v)).join('')}</div></section>
${p.lines?`<section><h2>노선별 기록</h2><div class="rel-g">${p.lines.map(k=>{const r=byId[k];return `<a class="relc" href="/lines/${k}/" style="--c:${r.color}"><i class="ln"></i><b>${r.name}</b><small>${r.route}</small><span class="relv"><s>${r.goals[0].txt}</s>${ico.arrow}<strong>${r.now.big}</strong></span></a>`}).join('')}</div></section>`:''}
<section><h2>출처</h2>${srcList(keys)}<p class="fine">${koDate(checked)}에 다시 확인했습니다.</p></section></div>`;
 return page({path:p.path,title:p.title,desc:p.desc,body,dark:true,cls:'planp',ver,og:k,ld:[crumbLd(cr),{'@context':'https://schema.org','@type':'Article',headline:p.title,description:p.desc,dateModified:checked,datePublished:'2026-12-26',inLanguage:'ko',image:`${site.origin}/og/${k}.jpg`,author:{'@type':'Organization',name:'3D로보는세상',url:site.origin+'/about/'},publisher:{'@type':'Organization',name:site.name}}]})}

export function changesPage(ver){const m=new Map();for(const c of all){const k=c.d.slice(0,7);m.has(k)||m.set(k,[]);m.get(k).push(c)}
 const body=`<section class="phero slim"><div class="wrap"><h1>바뀐 개통일</h1><p class="ph-p">2025년부터 확인한 변경을 날짜순으로 모았습니다. <a href="/feed.xml">RSS로 받아 보기</a></p></div></section><div class="wrap chgp">${[...m].map(([k,v])=>`<section><h2>${k.slice(0,4)}년 ${+k.slice(5)}월</h2><ol class="changes">${v.map(changeItem).join('')}</ol></section>`).join('')}</div>`;
 return page({path:'/changes/',title:'철도 개통일이 바뀐 기록',desc:'GTX, 신안산선, 위례선 트램, 동북선 등 철도 개통 목표가 언제 어떻게 바뀌었는지 날짜순으로 기록합니다.',body,dark:true,cls:'planp',ver,og:'changes'})}
export function feed(){const g=d=>new Date(d+'T00:00:00+09:00').toUTCString();return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${site.name} - 바뀐 개통일</title><link>${site.origin}/changes/</link><description>철도 개통 목표가 바뀐 기록</description><language>ko</language>${all.slice(0,40).map(c=>`<item><title>${esc(c.tag)}: ${esc(c.to?`${c.from?c.from+' → ':''}${c.to}`:c.t)}</title><link>${site.origin}${c.href}</link><guid isPermaLink="false">${c.d}-${esc(c.id||c.tag)}-${esc(c.t.slice(0,20))}</guid><pubDate>${g(c.d)}</pubDate><description>${esc(c.t)}</description></item>`).join('')}</channel></rss>`}

const doc=(path,title,desc,html,ver)=>page({path,title,desc,dark:true,cls:'docp',ver,og:'home',body:`<section class="phero slim"><div class="wrap"><h1>${title}</h1></div></section><div class="wrap doc">${html}</div>`});
export function docs(ver){return{
'/about/':doc('/about/','누가 만드나','시뮬랩 개통 추적을 만드는 사람과 운영 원칙을 소개합니다.',`
<p class="lede">유튜브 채널 <a href="${site.yt}" target="_blank" rel="noopener">3D로보는세상</a>을 운영하는 개인이 만듭니다. 영상에서 다 담지 못한 날짜와 출처를 여기에 기록합니다.</p>
<h2>왜 만들었나</h2><p>철도 뉴스는 새 날짜만 알려 주고 이전 날짜는 잘 적지 않습니다. 이사와 출퇴근을 계획하는 사람에게는 “2031년 개통”이라는 말만큼 “원래는 언제였나”도 필요합니다. 그래서 한 노선의 목표가 바뀐 기록을 한 줄로 이어 두기로 했습니다.</p>
<h2>독립 운영</h2><p>국토교통부, 지방정부, 철도 운영사, 건설사와 관계가 없습니다. 특정 지역이나 부동산을 권하지 않으며 돈을 받고 내용을 싣지 않습니다.</p>
<h2>운영 비용</h2><p>광고를 실을 계획이 있습니다. 광고는 본문과 구분해 표시하고, 노선 선정이나 설명에 영향을 주지 않습니다.</p>
<h2>AI 사용</h2><p>자료를 모으고 초안을 쓰고 화면을 만드는 데 AI 도구를 씁니다. 날짜와 금액은 링크한 원문과 맞춰 봅니다. 첫 화면의 단면 그림은 직접 만든 모식도이며, 연결된 영상의 일부 풍경은 AI로 만든 예상 그림입니다.</p>
<h2>연락처</h2><p><a href="mailto:${site.mail}">${site.mail}</a></p>`,ver),
'/method/':doc('/method/','확인 방법','개통 목표를 어디서 찾고 어떻게 표시하는지 설명합니다.',`
<p class="lede">개통 날짜는 발표한 곳과 시점에 따라 달라집니다. 같은 기준으로 비교하려고 아래 순서를 지킵니다.</p>
<h2>자료를 고르는 순서</h2><ol><li>국토교통부, 대도시권광역교통위원회, 서울시, 국가철도공단 등 기관이 낸 자료</li><li>기관 자료를 직접 옮긴 정책브리핑과 의회 업무보고</li><li>날짜와 발언자가 분명한 언론 보도</li></ol><p>개인 블로그, 부동산 광고, 출처 없는 지도는 근거로 쓰지 않습니다.</p>
<h2>목표에 붙이는 표시</h2><dl class="facts"><div><dt>기관 발표</dt><dd>담당 기관이 밝힌 목표. 원문이 아니라 보도를 통해 확인했다면 출처에 언론사를 적습니다.</dd></div><div><dt>보도로 확인</dt><dd>기관 원문을 찾지 못하고 언론 보도로만 확인한 목표</dd></div><div><dt>전망</dt><dd>공사 기간을 더해 계산했거나 절차가 끝나지 않은 예상 시점</dd></div></dl>
<h2>“밀린 시간”을 세는 법</h2><p>이 사이트가 확인한 가장 이른 목표와 지금 목표의 차이입니다. 더 오래된 목표가 발견되면 숫자가 커질 수 있습니다. 연도만 발표된 목표는 그해 12월로 보고 “약”을 붙입니다. 새 날짜가 없으면 기간을 지어내지 않고 “미정”으로 적습니다.</p>
<h2>노선도</h2><p>OpenStreetMap에 기록된 선형을 씁니다. 공사 전이거나 공사 중인 노선은 실제와 다를 수 있고, 강동하남남양주선의 일부 구간처럼 역 사이를 곧게 이은 곳도 있습니다. 역 이름은 대부분 임시 이름입니다. 토지 거래나 측량에 쓰지 마세요.</p>
<h2>점검과 정정</h2><p>새 발표가 나오면 해당 노선을 고칩니다. 마지막 전체 점검일은 ${koDate(checked)}입니다. 숫자가 잘못된 곳을 고치면 아래에 날짜와 내용을 남깁니다.</p>
<h2>정정 기록</h2><p>아직 정정한 내용이 없습니다. (2026년 12월 26일 공개)</p>`,ver),
'/contact/':doc('/contact/','오류 제보와 문의','잘못된 날짜나 출처를 알려 주세요.',`
<p class="lede">잘못된 날짜를 보셨다면 노선 이름과 근거 자료 링크를 함께 보내 주세요. 확인한 뒤 고치고 정정 기록에 남깁니다.</p>
<p><a class="btn dark" href="mailto:${site.mail}?subject=${encodeURIComponent('[시뮬랩] 오류 제보')}"><span>메일 보내기</span>${ico.arrow}</a> <button type="button" class="btn line" data-copy="${site.mail}"><span>주소 복사</span></button></p><p>${site.mail}</p>
<h2>도움이 되는 자료</h2><ul><li>국토교통부나 지방정부의 보도자료, 고시문, 의회 회의록</li><li>발표 날짜가 보이는 언론 기사</li></ul><p>분양 상담이나 매수·매도 시점에 대한 질문에는 답하지 않습니다.</p>`,ver),
'/privacy/':doc('/privacy/','개인정보처리방침','시뮬랩 개통 추적이 다루는 정보를 설명합니다.',`
<p class="lede">회원 가입이 없고 이름, 전화번호, 주소를 입력받지 않습니다.</p>
<h2>이 기기에만 저장하는 정보</h2><p>“내 노선”과 마지막 방문 날짜를 브라우저 저장소에 둡니다. 서버로 보내지 않습니다. 브라우저에서 사이트 데이터를 지우면 사라집니다.</p>
<h2>접속 기록</h2><p>사이트는 Cloudflare를 통해 제공됩니다. 보안과 전송을 위해 IP 주소, 접속 시각, 브라우저 종류 같은 기술 정보가 처리될 수 있습니다. <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener">Cloudflare 개인정보처리방침</a></p>
<h2>영상 설명란의 짧은 주소</h2><p>simulab.kr/go/로 시작하는 주소를 누르면 어느 주소가 며칠에 몇 번 눌렸는지만 셉니다. 누른 사람의 IP 주소나 브라우저 정보는 이 기록에 남기지 않고, 쿠키도 쓰지 않습니다.</p>
<h2>유튜브 영상</h2><p>영상은 재생 버튼을 누른 뒤에만 YouTube에서 불러옵니다. 재생하면 Google이 쿠키와 시청 정보를 처리할 수 있습니다.</p>
<h2>광고</h2><p>지금은 광고 코드를 실행하지 않습니다. 앞으로 Google AdSense 광고를 실으면 Google을 포함한 제3자 광고 사업자가 쿠키를 사용해 이전 방문 기록에 따른 광고를 보여 줄 수 있습니다. <a href="https://adssettings.google.com/" target="_blank" rel="noopener">Google 광고 설정</a>에서 맞춤 광고를 끌 수 있고, <a href="https://policies.google.com/technologies/partner-sites?hl=ko" target="_blank" rel="noopener">Google이 정보를 사용하는 방식</a>에서 자세한 내용을 볼 수 있습니다. 광고를 시작하면 이 문서에 날짜를 적습니다.</p>
<h2>메일 문의</h2><p>보내신 메일 주소와 내용은 답변과 정정에만 쓰고, 처리가 끝나면 1년 안에 지웁니다.</p>
<h2>문의와 시행일</h2><p><a href="mailto:${site.mail}">${site.mail}</a> · 2026년 12월 26일부터 적용합니다.</p>`,ver)}}
export const notFound=ver=>page({path:'/404.html',title:'없는 페이지입니다',desc:'주소를 찾을 수 없습니다.',noindex:true,dark:true,cls:'docp',ver,body:`<section class="phero nf"><div class="wrap"><h1>이 역에는<br>열차가 서지 않습니다</h1><p class="ph-p">주소가 바뀌었거나 없어진 페이지입니다. 축제 정보와 세금 계산기는 운영을 마쳤습니다.</p><p><a class="btn amber" href="/"><span>첫 화면으로</span>${ico.arrow}</a> <button type="button" class="btn ghost" data-find>${ico.search}<span>역·노선 찾기</span></button></p></div></section>`});
export {all as changeList};
