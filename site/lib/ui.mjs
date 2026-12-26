import {esc,checked,koDate,lines,byId,slip,pct,AX0,AX1,today,src,stages,dot} from './util.mjs';
import {plans} from '../data/plans.mjs';
export const site={origin:'https://simulab.kr',name:'시뮬랩 개통 추적',yt:'https://www.youtube.com/channel/UCwLxb4Og8A9fBYFX-BgsxHw',mail:'simulcalcall@gmail.com',adsClient:'ca-pub-9815778998394475',adsEnabled:false};
export const ico={
 arrow:'<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M10.5 5l5 5-5 5"/></svg>',
 search:'<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.5"/><path d="M13.2 13.2 17 17"/></svg>',
 star:'<svg class="i st" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.6l2.3 4.7 5.1.7-3.7 3.6.9 5.1L10 14.3l-4.6 2.4.9-5.1L2.6 8l5.1-.7z"/></svg>',
 share:'<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 12.5V3M6.5 6 10 2.6 13.5 6M4 10.5V17h12v-6.5"/></svg>',
 play:'<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.8v12.4L16 10z" fill="currentColor" stroke="none"/></svg>',
 pause:'<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4v12M13 4v12" stroke-width="3"/></svg>',
 close:'<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15"/></svg>'};
const mark='<svg class="mark" viewBox="0 0 34 34" aria-hidden="true"><path d="M4 27.5h26M4 27.5h26" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M17 27V6" stroke="currentColor" stroke-width="3"/><rect x="10.5" y="2" width="13" height="19" rx="6.5" fill="currentColor"/><circle cx="17" cy="7.8" r="3.1" fill="#ffb61e"/><circle cx="17" cy="15.2" r="3.1" fill="#1fa97a"/></svg>';
const nav=[['/#board',`노선 ${lines.length}개`],['/plans/rail5/','철도 계획'],['/regions/goyang/','고양'],['/changes/','바뀐 것'],['/method/','확인 방법']];
export function page({path,title,desc,body,dark=false,ld=[],head='',noindex=false,cls='',ver,og}){
 const full=path==='/'?title:`${title} | ${site.name}`;const url=site.origin+path;const img=`${site.origin}/og/${og||'home'}.jpg`;
 return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(full)}</title><meta name="description" content="${esc(desc)}">
${noindex?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${url}"><meta name="robots" content="max-image-preview:large">`}
<meta property="og:type" content="${path.startsWith('/lines/')?'article':'website'}"><meta property="og:site_name" content="${site.name}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="ko_KR"><meta name="twitter:card" content="summary_large_image">
<meta name="google-adsense-account" content="${site.adsClient}">
<meta name="theme-color" content="#0b2a33"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/icon-180.png"><link rel="manifest" href="/manifest.webmanifest">
<link rel="alternate" type="application/rss+xml" title="바뀐 개통일" href="/feed.xml">
<link rel="preload" href="/fonts/paperlogy-extrabold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/style.css?v=${ver.css}">${head}
${ld.map(x=>`<script type="application/ld+json">${JSON.stringify(x).replace(/</g,'\\u003c')}</script>`).join('')}
${site.adsEnabled?`<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.adsClient}" crossorigin="anonymous"></script>`:''}
<script>document.documentElement.classList.add('js')</script></head>
<body class="${dark?'on-dark ':''}${cls}"><a class="skip" href="#main">본문으로 건너뛰기</a>
<header class="top"><div class="wrap top-in"><a class="logo" href="/" aria-label="${site.name} 첫 화면">${mark}<span><b>시뮬랩</b><i>개통 추적</i></span></a>
<nav class="nav" id="nav" aria-label="주요 메뉴">${nav.map(([h,t])=>`<a href="${h}"${path===h?' aria-current="page"':''}>${t}</a>`).join('')}</nav>
<button class="find" type="button" data-find>${ico.search}<span>역·노선 찾기</span></button>
<button class="burger" type="button" aria-expanded="false" aria-controls="nav" aria-label="메뉴 열기"><i></i><i></i></button></div></header>
<main id="main">${body}</main>
<footer class="foot"><div class="wrap"><div class="foot-g"><div><a class="logo" href="/">${mark}<span><b>시뮬랩</b><i>개통 추적</i></span></a><p>철도 개통 목표가 언제였고, 언제로 바뀌었는지 출처와 함께 기록합니다. 정부나 지자체, 철도 운영사와 관계없는 독립 사이트입니다.</p></div>
<div><h2>노선</h2>${lines.slice(0,8).map(l=>`<a href="/lines/${l.id}/">${l.name}</a>`).join('')}</div><div><h2 class="blank" aria-hidden="true">&nbsp;</h2>${lines.slice(8).map(l=>`<a href="/lines/${l.id}/">${l.name}</a>`).join('')}</div>
<div><h2>계획과 지역</h2>${Object.values(plans).map(p=>`<a href="${p.path}">${p.nav}</a>`).join('')}<a href="/changes/">바뀐 개통일</a><a href="/feed.xml">RSS 구독</a></div>
<div><h2>사이트</h2><a href="/about/">누가 만드나</a><a href="/method/">확인 방법</a><a href="/contact/">오류 제보·문의</a><a href="/privacy/">개인정보처리방침</a></div></div>
<p class="credit">지도 데이터 <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap 기여자</a> · 위성사진 Contains modified Copernicus Sentinel data 2026 · 마지막 전체 점검 ${koDate(checked)}</p></div></footer>
<dialog class="finder" id="finder" aria-label="역과 노선 찾기"><form method="dialog"><label for="fq">${ico.search}<input id="fq" type="search" placeholder="예: 창릉, 인덕원, GTX-C" autocomplete="off" enterkeyhint="search"></label><button aria-label="닫기">${ico.close}</button></form><div class="fr" id="fr" aria-live="polite"></div></dialog>
<div class="toast" id="toast" role="status"></div>
<script src="/js/app.js?v=${ver.app}" defer></script></body></html>`}
export const lamp=(tone,t)=>`<span class="lamp ${tone}"><i></i>${t}</span>`;
export const stageTone={open:'green',test:'amber',build:'amber',ready:'blue',bid:'red'};
/** 밀림 트랙. 처음 목표에서 지금 목표까지를 연도 축 위에 그린다. */
export function track(l,{ticks=false}={}){
 const s=slip(l),a=l.goals[0],z=l.goals.at(-1),A=pct(a.t),unknown=s.kind==='none',Z=unknown?100:pct(z.t);
 return `<div class="track ${s.kind}" style="--a:${A}%;--z:${Z}%;--c:${l.color}">${ticks?axis():''}<span class="rail"></span><span class="now" style="left:${pct(today)}%"></span><span class="slipbar"></span>${l.goals.slice(1,-1).map(g=>`<span class="gst" style="left:${pct(g.t)}%"></span>`).join('')}<span class="pin first"></span><span class="pin last"></span></div>`}
export const axis=()=>`<div class="axis" aria-hidden="true">${Array.from({length:Math.floor((AX1-AX0)/2)+1},(_,i)=>AX0+i*2).map(y=>`<span style="left:${pct(y)}%">${y}</span>`).join('')}<b style="left:${pct(today)}%">오늘</b></div>`;
export const flap=(from,to,cls='')=>`<span class="flap ${cls}" data-from="${esc(from)}" data-to="${esc(to)}"><span class="flap-t">${esc(to)}</span></span>`;
export const fmt=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
export const video=([id,sec,label],big=false)=>`<div class="vid${big?' big':''}"><button type="button" class="vthumb" data-yt="${id}" data-t="${sec}" aria-label="${esc(label)} 영상 재생"><img src="/img/v/${id}-${sec}.webp" alt="" width="1120" height="630" loading="lazy"><span class="vplay">${ico.play}${sec?`${fmt(sec)}부터`:'재생'}</span></button><p>${esc(label)}</p></div>`;
export const starBtn=l=>`<button type="button" class="star" data-star="${l.id}" aria-pressed="false" aria-label="${l.name} 내 노선에 담기">${ico.star}</button>`;
export const crumbs=a=>`<nav class="crumbs" aria-label="현재 위치">${a.map(([h,t])=>h?`<a href="${h}">${t}</a>`:`<span>${t}</span>`).join('')}</nav>`;
export const crumbLd=a=>({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:a.map(([h,t],i)=>({'@type':'ListItem',position:i+1,name:t,...(h?{item:site.origin+h}:{})}))});
export const adSlot=()=>site.adsEnabled?'<aside class="ad" aria-label="광고"><small>광고</small><ins class="adsbygoogle" data-ad-client="'+site.adsClient+'"></ins></aside>':'';
export {plans,src,stages,byId,dot};
