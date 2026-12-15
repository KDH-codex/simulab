import {tools} from './public/engine.js';
import {guides} from './guides.mjs';
import {icon,href,names,escape as e,starting,fields,evaluate,money} from './public/shared.js';
import {resultMarkup} from './public/results.js';
import '../assets/js/site-settings.js';
import {readFile} from 'node:fs/promises';

const {operatorName,contactEmail,adsEnabled,adsenseClient}=globalThis.SIMULAB_SITE_SETTINGS;
const contact=`<a href="mailto:${contactEmail}">${contactEmail}</a>`;
export const origin='https://simulab.kr';
export const pages=[];
const reviewed='2026-12-15';
const logo=`<a class="brand" href="/"><img alt="" src="/favicon.svg" width="34" height="34">이자랩</a>`;
const links=[['/','금리 비교'],['/calculators/','금융 계산기'],['/guides/','이자 가이드']];
const picture=`<img src="/lab/rate.webp" width="840" height="420" class="hero-art" alt="">`;
const legalLinks=[['about','소개·문의'],['editorial','검증 기준'],['privacy','개인정보처리방침'],['terms','이용약관'],['fonts','서체']];
function add(path,title,desc,body,{type='WebPage',headline=title,article='',hidden=false,extra={}}={}){
  const url=origin+path;
  const fullTitle=title+' | 이자랩';
  const section=links.find(([p])=>p!=='/'&&path.startsWith(p));
  const schema=[{'@type':type,name:title,url,description:desc,inLanguage:'ko-KR',...extra}];
  if(section&&section[0]!==path) schema.push({'@type':'BreadcrumbList',itemListElement:[['/','이자랩'],section,[path,headline]].map(([route,name],i)=>({'@type':'ListItem',position:i+1,name,item:origin+route}))});
  const json=JSON.stringify({'@context':'https://schema.org','@graph':schema}).replaceAll('<','\\u003c');
  const html=`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(fullTitle)}</title><meta name="description" content="${e(desc)}">
${hidden?'<meta name="robots" content="noindex,follow">':`<link rel="canonical" href="${url}"><script type="application/ld+json">${json}</script>`}
<meta name="naver-site-verification" content="1b81691131895febb71347b5ec654887d1660bec">
<meta name="google-adsense-account" content="${adsenseClient}">
<meta property="og:site_name" content="이자랩"><meta property="og:title" content="${e(fullTitle)}"><meta property="og:description" content="${e(desc)}">
<meta property="og:type" content="${article?'article':'website'}"><meta property="og:url" content="${url}"><meta property="og:image" content="${origin}/lab/share.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/lab/icon-192.png"><link rel="manifest" href="/manifest.json">
<link rel="alternate" type="application/rss+xml" title="이자랩 가이드" href="/rss.xml"><meta name="theme-color" content="#ffffff">
<link rel="stylesheet" href="/lab/font.css"><link rel="stylesheet" href="/lab/style.css"><script type="module" src="/lab/app.js"></script>
${article&&adsEnabled?`<script async crossorigin="anonymous" src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}"></script>`:''}
</head><body>
<a class="skip" href="#main">본문으로</a><header><div class="wrap header-inner">${logo}
<nav aria-label="주요 메뉴">${links.map(([p,label])=>`<a href="${p}" ${(p==='/'?path==='/':path.startsWith(p))?'aria-current="page"':''}>${label}</a>`).join('')}</nav>
<button id="saved">${icon('bookmark',18)}저장한 계산</button></div></header>
<main id="main" class="wrap">${body}</main>
<footer><div class="wrap"><div class="foot-nav">${logo}<div>${legalLinks.map(([p,label])=>`<a href="/legal/${p}">${label}</a>`).join('')}<button data-privacy>방문 통계 설정</button></div></div>
<p>이자랩의 계산 결과는 입력 조건을 바탕으로 한 예시입니다. 실제 약정과 세금 처리에 따라 달라질 수 있습니다.</p>
<p>© ${operatorName} · ${contact} ${path==='/'?'<span data-home-visits hidden></span>':''}</p></div></footer>
<dialog id="overlay" aria-labelledby="dialog-title"><div class="panel"><div class="row"><h2 id="dialog-title"></h2><button class="small-btn" data-close aria-label="닫기">${icon('close')}</button></div><div id="dialog-content"></div></div></dialog><div role="status" id="toast"></div>
</body></html>`;
  pages.push({path,html,title,desc,hidden,article});
}
const intro=(title,desc,art=false)=>`<div class="intro"><div><h1>${e(title)}</h1><p>${e(desc)}</p></div>${art?picture:''}</div>`;
function calculator(tool,compare=false){
  const initial=starting(tool,compare);
  const result=evaluate(tool,initial,compare);
  return `<div class="workspace">
    <form class="card inputs" id="calculator" data-tool="${compare?'compare':tool.id}" novalidate>
      <div class="row"><h2>계산 조건</h2><button type="button" data-reset>${icon('reset',16)}초기화</button></div>
      ${compare?`<div class="modes" role="group" aria-label="비교 종류">${['loan','deposit','saving'].map(id=>`<button type="button" data-mode="${id}" aria-pressed="${id===tool.id}">${names[id]}</button>`).join('')}</div>`:''}
      <fieldset id="fields" disabled>${fields(tool,compare)}</fieldset>
      <p id="error" tabindex="-1" role="alert"></p>
      <button type="submit" class="primary" disabled>${compare?'금리 비교하기':'계산하기'}${icon('arrow',19)}</button>
      <small class="privacy">${icon('lock',14)}입력한 금액은 서버에 전송되지 않아요.</small>
    </form>
    <section class="card results" id="result" aria-label="계산 결과" tabindex="-1">
      <div id="output">${resultMarkup(tool,initial,result)}</div>
      <button type="button" class="secondary" id="open-table">${icon('table',17)}월별 내역 보기${icon('next',16)}</button>
    </section></div>
    <noscript><p>표시된 예시는 기본 조건의 결과입니다. 값을 변경하거나 저장하려면 자바스크립트를 켜 주세요.</p></noscript>
    <p class="caption"><strong>계산 기준</strong> <span id="assumptions">${e(result.first.note)}</span> 금리와 금액은 예시입니다.</p>`;
}
function toolCards(list){
  return `<div class="tool-grid">${list.map(t=>`<a class="card tool" href="${href(t.id)}"><span class="symbol ${t.id}">${icon(t.id,23)}</span><div><h3>${e(t.title)}</h3><p>${e(t.description)}</p></div>${icon('next',18)}</a>`).join('')}</div>`;
}
function guideCards(list){
  return `<div class="guide-grid">${list.map(g=>`<a class="card guide" href="/guides/${g.id}/"><span>${e(g.category)} · ${g.readMinutes}분</span><h3>${e(g.title)}</h3><p>${e(g.description)}</p></a>`).join('')}</div>`;
}
function section(title,content,url){
  return `<section class="section"><div class="row"><h2>${title}</h2>${url?`<a href="${url}">전체 보기 ${icon('next',15)}</a>`:''}</div>${content}</section>`;
}
function sources(items){
  return `<div class="sources"><h2>참고 자료</h2>${items.map(s=>`<a href="${e(s.url)}" target="_blank" rel="noopener noreferrer">${e(s.title)} ↗</a>`).join('')}<p>${operatorName} · 검토일 <time>${reviewed}</time> · <a href="/legal/editorial">계산과 검증 기준</a></p></div>`;
}
const loan=tools[0];
const example=starting(loan,true);
const sample=evaluate(loan,example,true);
add('/','금리 비교 계산기 – 대출·예금·적금 이자 차이','같은 원금과 기간에 두 금리를 적용해 총이자 차이를 비교하세요. 월별 상환액, 세후 만기액과 누적 이자를 표와 그래프로 확인할 수 있습니다.',
  intro('금리 비교 계산기','두 금리의 차이가 실제로 얼마인지 비교해 보세요.',true)+calculator(loan,true)+
  section('목적별 금융 계산기',toolCards(tools),'/calculators/')+
  section('이자 가이드',guideCards(guides.slice(0,3)),'/guides/')+
  `<article class="text card home-example"><h2>1억 원을 10년간 빌리면 1%p 차이는 얼마일까요?</h2>
  <p>원리금균등상환으로 연 4.5%와 3.5%를 비교하면 총이자는 각각 ${money(sample.first.interest)}, ${money(sample.second.interest)}입니다. 두 조건의 차이는 <b>${money(sample.diff)}</b>입니다. 원금을 매월 갚기 때문에 1억 원에 1%와 10년을 곱한 금액보다 작습니다.</p>
  <p>같은 조건에서 상환 방식을 만기일시상환으로 바꿔 보세요. 원금이 마지막 달까지 그대로라 두 이자의 차이가 매달 같은 속도로 커집니다. 수수료나 별도 비용은 이 비교에 포함하지 않습니다.</p><a href="/guides/loan-repayment/">상환 방식별 계산 과정 보기 →</a></article>`,
  {type:'WebSite',extra:{name:'이자랩',alternateName:'IjaLab'}});
add('/calculators/','금융 계산기 모음','대출 상환부터 예금·적금 만기액과 목표 저축까지 상황에 맞는 계산기를 선택하세요.',
  intro('금융 계산기','계산하려는 금액에 맞는 도구를 선택하세요.',true)+toolCards(tools)+section('계산 전 알아두면 좋은 내용',guideCards(guides.slice(0,3)),'/guides/'),{type:'CollectionPage'});
for(const t of tools){
  const article=`<article class="text card"><h2>${e(t.title)} 사용법</h2><p>${e(t.intro)}</p>
    ${t.steps.map(s=>`<h3>${e(s.title)}</h3><p>${e(s.text)}</p>`).join('')}
    <div class="example"><h3>${e(t.example.title)}</h3><p>${e(t.example.text)}</p></div>
    <h2>자주 묻는 질문</h2>${t.faq.map(f=>`<details><summary>${e(f.q)}</summary><p>${e(f.a)}</p></details>`).join('')}
    ${sources(t.sources)}</article>`;
  add(href(t.id),t.title,t.description,intro(t.title,t.description,true)+calculator(t)+article+
    section('함께 읽는 가이드',guideCards(guides.filter(g=>g.related.includes(t.id)).slice(0,3)),'/guides/')+
    section('관련 계산기',toolCards(t.related.map(id=>tools.find(t=>t.id===id)))),{type:'WebApplication',extra:{applicationCategory:'FinanceApplication',operatingSystem:'Web'}});
}
add('/guides/','이자 가이드','상환 방식, 납입 시점, 세후 이자와 중도상환 수수료의 차이를 구체적인 예시로 살펴보세요.',
  intro('이자 가이드','같은 금리에서 결과가 달라지는 이유를 숫자로 풀었습니다.',true)+guideCards(guides),{type:'CollectionPage'});
function table([head,...rows]){
  return `<div class="scroll"><table><thead><tr>${head.map(s=>`<th>${e(s)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(s=>`<td>${e(s)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
for(const g of guides){
  const article=`<p class="lede">${e(g.description)}</p>${g.sections.map(s=>`<h2>${e(s.title)}</h2><p>${e(s.text)}</p>${s.table?table(s.table):''}${s.items?`<ul>${s.items.map(i=>`<li>${e(i)}</li>`).join('')}</ul>`:''}`).join('')}${sources(g.sources)}`;
  add('/guides/'+g.id+'/',g.title,g.description,
    `<article class="text card standalone"><a href="/guides/">이자 가이드</a> · ${e(g.category)} · ${g.readMinutes}분<h1>${e(g.title)}</h1>${article}</article>`+
    section('직접 계산해 보기',toolCards(g.related.map(id=>tools.find(t=>t.id===id))))+
    section('다른 가이드',guideCards(guides.filter(item=>item.id!==g.id).slice(0,3)),'/guides/'),
    {article,type:'Article',extra:{headline:g.title,author:{'@type':'Organization',name:operatorName,url:origin+'/legal/about'},datePublished:reviewed,image:origin+'/lab/share.jpg'}});
}
function documentPage(id,body){
  const title=legalLinks.find(([p])=>p===id)[1];
  add('/legal/'+id,title,'이자랩 '+title+' 안내. '+operatorName+'의 서비스 이용과 자료 관리 기준입니다.',`<article class="card text standalone"><h1>${title}</h1>${body}<p>${operatorName} · ${contact} · ${reviewed}</p></article>`,{hidden:id==='fonts'});
}
documentPage('about',`<p>이자랩은 두 금리가 만드는 원 단위 차이를 월별로 비교할 수 있는 무료 계산 서비스입니다. 대출의 첫 달 상환액, 예금의 세후 이자, 목표 저축에 필요한 월 납입액 등을 확인할 수 있습니다.</p><h2>운영과 문의</h2><p>금융기관과 제휴해 상품을 판매하거나 대출을 중개하지 않습니다. 입력한 조건으로 어떤 금융상품에 가입할 수 있는지 판단하지 않습니다. 회원가입은 필요 없습니다.</p><p>오류를 제보할 때는 페이지 주소와 재현 가능한 가상의 금액을 보내 주세요. 계좌번호나 계약서는 보내지 마세요.</p><a href="/legal/editorial">검증 기준 보기</a>`);
documentPage('editorial',`<h2>검산과 출처</h2><p>계산 원리와 적용 범위를 각 도구 아래에 설명합니다. 은행·공공기관이 공개한 자료와 계산 정의를 대조하고, 예시·무이자·마지막 회차·원 단위 반올림을 테스트합니다. 금리와 세율은 설명용 가정이며 현재 판매 중인 상품의 조건이나 실시간 금리가 아닙니다.</p><h2>이해관계와 정정</h2><p>자료 조사, 설명 초안과 삽화 제작에는 생성형 AI를 활용합니다. 외부 링크에 제휴 추적 코드를 붙이지 않습니다. 정정이 필요한 경우 아래 이메일로 알려 주세요. 원문과 계산 과정을 대조한 후 결과에 영향을 주는 오류는 해당 페이지에 변경 사항을 안내합니다.</p>`);
documentPage('terms',`<h2>결과의 적용 범위</h2><p>모든 수치는 가상의 고정금리와 월 단위 납입을 전제로 합니다. 실제 약정의 일수, 상환일, 원 단위 처리, 우대금리 및 과세 방식에 따라 금융기관의 청구액과 달라질 수 있습니다. 계약 전에는 해당 금융기관의 설명서와 약정 내역을 확인하세요.</p><h2>이용과 변경</h2><p>계산 결과는 비교·학습용입니다. 자료 오류나 환경 변경 시 기능이 수정될 수 있습니다. 브라우저 데이터를 지우면 저장한 조건은 복구할 수 없습니다. 외부 사이트의 서비스는 해당 운영자의 이용 조건을 따릅니다. 관련 법령에 따른 운영자의 책임은 제한하지 않습니다.</p>`);
documentPage('privacy',`<h2>계산과 저장</h2><p>금액·금리 등은 브라우저에서 계산하며 서버에 전송하지 않습니다. 북마크 버튼을 누르면 계산 종류와 입력한 숫자가 이 브라우저에 남습니다. 저장한 계산에서 개별 삭제하거나 브라우저의 사이트 데이터를 지워 삭제할 수 있습니다. 결과 복사와 CSV 저장 시 기기에 금액이 남으므로 공용 기기에서는 주의하세요.</p>
<h2 id="analytics">방문 통계</h2><p>홈을 연 마지막 날짜를 이 기기에 기록해 한국시간 기준 하루 한 번만 방문 수에 더합니다. Cloudflare 카운터에는 날짜별 합계만 저장합니다. 저장소가 차단됐거나 추적 거부 신호(GPC)가 켜져 있거나 집계를 거부한 경우에는 증가하지 않습니다. <button class="link" data-privacy>방문 통계 설정</button>에서 변경할 수 있습니다.</p>
<p>사이트 제공에는 <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare</a>를 사용합니다. 이전 서비스의 선택 통계는 허용 시 세션 ID, 도구 ID, 행동과 시각을 Supabase 인도 뭄바이 리전에 전송했습니다. 이자랩에서는 이 통계를 새로 전송하지 않습니다. 이전 기록의 보관 및 삭제 문의는 아래 이메일로 보내 주세요.</p>
<h2>광고 및 외부 서비스</h2><p>${adsEnabled?'일부 가이드에서 Google 광고를 사용합니다.':'현재 Google 광고 코드는 비활성화되어 있습니다.'} 광고 게재 시 Google과 제3자 광고 제공업체가 쿠키, 웹 비콘, IP 주소 등으로 이 사이트 및 다른 사이트 방문 기록을 바탕으로 맞춤 광고를 제공하거나 측정할 수 있습니다. 광고 동의는 방문 통계 선택과 별개입니다.</p><p><a href="https://policies.google.com/technologies/partner-sites?hl=ko">Google 데이터 사용 안내</a> · <a href="https://myadcenter.google.com/">맞춤 광고 설정</a></p><h2>열람·정정·삭제 요청</h2><p>아래 연락처로 요청 내용을 보내 주시면 확인 후 안내하겠습니다.</p>`);
documentPage('fonts',`<p><a href="https://github.com/orioncactus/pretendard">Pretendard Variable</a></p><pre>${e(await readFile(new URL('../data/fonts/pretendard-ofl.txt',import.meta.url),'utf8'))}</pre>`);
add('/404.html','페이지를 찾을 수 없습니다','요청한 주소의 콘텐츠가 없습니다.',`<div class="card standalone text"><h1>페이지를 찾을 수 없습니다</h1><p>주소가 잘못되었거나 더 이상 제공하지 않는 페이지입니다.</p><a href="/">이자랩 홈으로 →</a></div>`,{hidden:true});
