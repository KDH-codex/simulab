(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let tt;const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2400)};

// 머리글: 내려가면 숨고 올라오면 다시 보인다
const top=$('.top'),nav=$('#nav'),burger=$('.burger');let ly=scrollY;
const onS=()=>{const y=scrollY,open=nav.classList.contains('open');top.classList.toggle('solid',y>30||open);top.classList.toggle('hide',!open&&y>480&&y>ly+2&&!top.contains(document.activeElement));if(Math.abs(y-ly)>2)ly=y};
addEventListener('scroll',onS,{passive:true});onS();
const menu=o=>{nav.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'메뉴 닫기':'메뉴 열기');document.body.style.overflow=o?'hidden':'';onS()};
burger.addEventListener('click',()=>menu(!nav.classList.contains('open')));nav.addEventListener('click',e=>e.target.closest('a')&&menu(false));
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);burger.focus()}});matchMedia('(min-width:761px)').addEventListener('change',()=>menu(false));

// 나타나기
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -7% 0px',threshold:.06});
$$('.rv,.row,.lh-track').forEach(e=>io.observe(e));

// 넘김판 글자
const flap=(el,to)=>{if(!el)return;el.setAttribute('aria-label',to);el.innerHTML=calm?esc(to):[...to].map((c,i)=>`<span class="ch" aria-hidden="true" style="--i:${i}">${c===' '?'&nbsp;':esc(c)}</span>`).join('')};
$$('.lhero .flap').forEach(f=>{const t=f.dataset.to;f.style.minWidth='';if(!calm)setTimeout(()=>flap($('.flap-t',f),t),350)});

// 내 노선
let mine=store.get('mine',[]);const paint=()=>{$$('[data-star]').forEach(b=>{const on=mine.includes(b.dataset.star);b.setAttribute('aria-pressed',on);if('label' in b.dataset)$('span',b).textContent=on?'내 노선에 담음':'내 노선에 담기'});$$('.row').forEach(r=>r.classList.toggle('mine',mine.includes(r.dataset.id)));order()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-star]');if(!b)return;const id=b.dataset.star,on=mine.includes(id);mine=on?mine.filter(x=>x!==id):[...mine,id];const ok=store.set('mine',mine);paint();toast(!ok?'이 브라우저에서는 저장할 수 없습니다':on?'내 노선에서 뺐습니다':'내 노선에 담았습니다. 첫 화면 맨 위에 보입니다')});

// 노선판 거르기와 정렬
const rows=$('#rows');let region='전체',sort='late';
function order(){if(!rows)return;const rs=$$('.row',rows);const pos=new Map(rs.map(r=>[r,r.getBoundingClientRect().top]));
 rs.forEach(r=>r.hidden=!(region==='전체'||r.dataset.region===region||(region==='수도권'&&r.dataset.region==='서울')));
 const m=r=>mine.includes(r.dataset.id)?0:1;rs.sort((a,b)=>m(a)-m(b)||(sort==='late'?b.dataset.late-a.dataset.late:a.dataset.open-b.dataset.open)).forEach(r=>rows.append(r));
 if(calm||!order.ready)return;rs.forEach(r=>{if(r.hidden)return;const d=pos.get(r)-r.getBoundingClientRect().top;if(Math.abs(d)>1&&Math.abs(d)<1600)r.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:460,easing:'cubic-bezier(.2,.75,.2,1)'})})}
$$('.seg button').forEach(b=>b.addEventListener('click',()=>{region=b.dataset.region;$$('.seg button').forEach(x=>x.setAttribute('aria-pressed',x===b));order()}));$('#sort')?.addEventListener('change',e=>{sort=e.target.value;order()});
paint();order.ready=true;

// 지난 방문 뒤 바뀐 것
const last=store.get('seen',null),chg=$$('.recent .chg,.chgp .chg');if(chg.length){const fresh=last?chg.filter(c=>c.dataset.d>last):[];fresh.forEach(c=>c.classList.add('fresh'));const s=$('#since');if(s&&fresh.length){s.hidden=false;s.innerHTML=`지난 방문 뒤 바뀐 소식이 <b>${fresh.length}${fresh.length>=6?'건 이상':'건'}</b> 있습니다. <a href="/changes/">확인하기</a>`}}
if(chg.length){const n=new Date(Date.now()+324e5).toISOString().slice(0,10);store.set('seen',n)}

// 찾기 창
const dlg=$('#finder'),fq=$('#fq'),fr=$('#fr');let idx,sel=-1;
const norm=s=>s.toLowerCase().replace(/[\s·\-_()]/g,'').replace(/역$/,'');
const draw=()=>{const q=norm(fq.value);sel=-1;if(!idx){fr.innerHTML='<p>목록을 불러오는 중입니다.</p>';return}
 const by=Object.fromEntries(idx.lines.map(l=>[l.id,l]));const item=(l,s)=>`<a href="/lines/${l.id}/" style="--c:${l.color}"><i></i><span><b>${esc(s||l.name)}</b></span><strong>${esc(l.now)}</strong><small>${s?esc(l.name)+' · ':''}${esc(l.route)}</small></a>`;
 if(!q){fr.innerHTML='<p>역 이름이나 노선 이름을 적으세요. 많이 찾는 노선입니다.</p>'+['gtx-a','sinansan','wirye-tram','goyang-eunpyeong'].map(k=>item(by[k])).join('');return}
 const L=idx.lines.filter(l=>norm(l.name+l.full).includes(q)).map(l=>item(l)),S=idx.stations.filter(([n])=>norm(n).includes(q)).sort((a,b)=>norm(a[0]).indexOf(q)-norm(b[0]).indexOf(q)).slice(0,14).flatMap(([n,ids])=>ids.map(i=>item(by[i],n)));
 fr.innerHTML=[...L,...S].join('')||`<p>“${esc(fq.value)}”은 추적 중인 ${idx.lines.length}개 노선에 없습니다. 이미 개통한 역이나 다른 노선일 수 있습니다.</p>`};
const open=async()=>{menu(false);dlg.showModal();fq.value='';draw();fq.focus();if(!idx){try{idx=await(await fetch('/data/find.json')).json()}catch{fr.innerHTML='<p>목록을 불러오지 못했습니다. 연결을 확인한 뒤 다시 열어 주세요.</p>';return}draw()}};
$$('[data-find]').forEach(b=>b.addEventListener('click',open));fq.addEventListener('input',draw);dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
fq.addEventListener('keydown',e=>{const a=$$('a',fr);if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel=(sel+(e.key==='ArrowDown'?1:-1)+a.length)%a.length;a.forEach((x,i)=>x.classList.toggle('sel',i===sel));a[sel]?.scrollIntoView({block:'nearest'})}if(e.key==='Enter'){e.preventDefault();(a[sel]||a[0])?.click()}});
addEventListener('keydown',e=>{if(e.key==='/'&&!/input|select|textarea/i.test(document.activeElement.tagName)&&!dlg.open){e.preventDefault();open()}});

// 공유·복사
const copy=async(t,m)=>{try{await navigator.clipboard.writeText(t);toast(m)}catch{toast('복사하지 못했습니다. 주소창에서 복사해 주세요')}};
document.addEventListener('click',async e=>{const s=e.target.closest('[data-share]'),c=e.target.closest('[data-copy]');if(c)copy(c.dataset.copy,'주소를 복사했습니다');if(s){const d={title:document.title,text:s.dataset.share,url:location.href.split('#')[0]};if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share(d)}catch{}}else copy(`${d.text}\n${d.url}`,'링크를 복사했습니다')}});

// 영상은 누를 때만 불러온다
document.addEventListener('click',e=>{const b=e.target.closest('.vthumb');if(!b)return;const f=document.createElement('iframe');f.className='vframe';f.src=`https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0&start=${b.dataset.t}`;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';f.title=b.getAttribute('aria-label');b.replaceWith(f);f.focus()});

// 단면 이야기
const steps=$$('.step');if(steps.length){const scs=$$('.sc'),dots=$$('.dots i');const go=i=>{steps.forEach((s,k)=>s.classList.toggle('on',k===i));dots.forEach((d,k)=>d.classList.toggle('on',k<=i));scs.forEach((s,k)=>{s.classList.toggle('on',k===i);s.classList.toggle('play',k===i)})};
 const so=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&go(+e.target.dataset.step)),{rootMargin:'-48% 0px -48% 0px'});steps.forEach(s=>so.observe(s));
 const sp=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('play')),{threshold:.45});$$('.inline').forEach(s=>sp.observe(s));
 const first=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){if(!$('.step.on'))go(0);first.disconnect()}}),{threshold:.3});first.observe($('.scenes'))}

// 차례 표시
const toc=$$('.toc a');if(toc.length){const to=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)toc.forEach(a=>a.classList.toggle('on',a.hash==='#'+e.target.id))}),{rootMargin:'-25% 0px -65% 0px'});toc.forEach(a=>{const s=$(a.hash);s&&to.observe(s)})}

// 첫 화면
const hero=$('#hero');if(hero){const chips=$$('.chip'),pp=$('#pp'),ro=$('#readout');let cur=0,auto=!calm,timer,api,vis=true,held=false;
 const show=(i,user)=>{cur=(i+chips.length)%chips.length;const c=chips[cur],d=c.dataset;chips.forEach((x,k)=>{x.setAttribute('aria-selected',k===cur);x.tabIndex=k===cur?0:-1});const box=c.parentElement;box.scrollTo({left:c.offsetLeft-box.offsetLeft-90,behavior:calm?'auto':'smooth'});
  ro.style.setProperty('--c',c.style.getPropertyValue('--c'));$('#ro-name').textContent=c.textContent;$('#ro-route').textContent=d.route;flap($('#ro-from .flap-t'),d.from);flap($('#ro-to .flap-t'),d.to);const s=$('#ro-slip');s.textContent=d.slip;s.className=d.kind;$('#ro-lede').textContent=d.lede;$('#ro-link').href=`/lines/${d.line}/`;$('#ro-link span').textContent=d.cta;api?.select(d.line);if(user)setAuto(false);else run()};
 const run=()=>{clearTimeout(timer);const on=auto&&vis&&!held&&!document.hidden;hero.classList.remove('auto');if(on){void hero.offsetWidth;hero.classList.add('auto');timer=setTimeout(()=>show(cur+1),6500)}};
 const setAuto=v=>{auto=v;pp.dataset.on=v?1:0;pp.setAttribute('aria-label',v?'자동 넘기기 멈추기':'자동으로 넘기기');run()};
 chips.forEach((c,i)=>{c.addEventListener('click',()=>show(i,true));c.tabIndex=i?-1:0;c.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k){e.preventDefault();show(cur+k,true);chips[cur].focus()}})});pp.addEventListener('click',()=>setAuto(!auto));
 ro.addEventListener('pointerenter',()=>{held=true;run()});ro.addEventListener('pointerleave',()=>{held=false;run()});document.addEventListener('visibilitychange',run);
 new IntersectionObserver(([e])=>{vis=e.isIntersecting;api?.visible(vis);run()},{threshold:.15}).observe(hero);setAuto(auto);
 const gl=()=>{try{const c=document.createElement('canvas');return !!c.getContext('webgl2')}catch{return false}};
 const boot=async()=>{if(!gl()||navigator.connection?.saveData)return;try{const m=await import(window.HERO);api=await m.start({canvas:$('#map3d'),pins:$('#pins'),stage:$('#stage'),data:window.HD,calm});api.select(chips[cur].dataset.line,true);api.visible(vis)}catch(e){console.warn('3D 지도를 열지 못했습니다',e)}};
 const later=window.requestIdleCallback||(f=>setTimeout(f,250));if(document.readyState==='complete')later(boot);else addEventListener('load',()=>later(boot))}
if('serviceWorker' in navigator)navigator.serviceWorker.getRegistrations().then(r=>r.forEach(x=>x.unregister())).catch(()=>{});
})();
