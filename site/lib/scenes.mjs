// 직접 그린 단면 그림. 치수는 이해를 돕기 위한 모식이며 실제 도면이 아니다.
const W=800,H=600;
const r=(x,y,w,h,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const tx=(x,y,s,o='')=>`<text x="${x}" y="${y}" ${o}>${s}</text>`;
const frame=(id,label,body)=>`<svg class="scene" id="${id}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${body}</svg>`;
const soil=(y,id)=>`<defs><pattern id="${id}" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><circle cx="5" cy="6" r="1.3" fill="#7fa3ad" opacity=".28"/><circle cx="18" cy="17" r=".9" fill="#7fa3ad" opacity=".22"/></pattern></defs>${r(0,y,W,H-y,'#153d49')}${r(0,y,W,H-y,`url(#${id})`)}`;
const bld=(x,y,w,h,n=3)=>{let s=r(x,y-h,w,h,'#1d4b58');const cols=Math.max(1,Math.floor(w/16));for(let i=0;i<cols;i++)for(let j=0;j<Math.floor(h/18);j++)if((i*7+j*n)%5)s+=r(x+6+i*15,y-h+8+j*18,7,9,(i*3+j*5+n)%7===0?'#ffb61e':'#346b79',(i*3+j*5+n)%7===0?'opacity=".75"':'opacity=".7"');return s};
const train=(x,y,c,n=3,cls='')=>`<g class="${cls}">${Array.from({length:n},(_,i)=>`<g transform="translate(${x+i*74} ${y})"><rect width="71" height="27" rx="${i===n-1?9:3}" fill="#e9f1f0"/><rect y="18" width="71" height="4" fill="${c}"/>${[8,24,40,56].map(k=>`<rect x="${k}" y="6" width="10" height="8" rx="1.5" fill="#0b2a33"/>`).join('')}</g>`).join('')}</g>`;
const label=(x,y,a,b='',anchor='start')=>`<g class="lbl">${tx(x,y,a,`text-anchor="${anchor}" class="la"`)}${b?tx(x,y+25,b,`text-anchor="${anchor}" class="lb"`):''}</g>`;

export function samsung(){
 const floors=[250,300,350,400,455];
 let b=soil(200,'so1');
 b+=bld(20,200,70,130)+bld(100,200,54,86,2)+bld(560,200,84,160,4)+bld(655,200,60,108)+bld(725,200,60,74,2);
 b+=r(0,196,W,8,'#e9f1f0','opacity=".9"');
 b+=r(150,204,420,306,'#0b2a33')+`<rect x="150" y="204" width="420" height="306" fill="none" stroke="#7fa3ad" stroke-width="3"/>`;
 b+=floors.slice(0,4).map((y,i)=>r(150,y,420,5,'#7fa3ad')+tx(162,y-14,`지하 ${i+1}층`,'class="lb"')).join('')+tx(162,436,'지하 5층','class="lb hot"');
 b+=r(150,498,420,12,'#7fa3ad');
 for(const x of [235,335,435,520]){b+=r(x,204,12,200,'#4f7986');b+=`<g class="col">${r(x-2,405,16,93,'#c8d6d6')}<rect class="jacket" x="${x-9}" y="405" width="30" height="93" rx="2" fill="#1fa97a"/></g>`}
 b+=train(-230,466,'#7b4fd0',3,'pass');
 b+=`<g class="lens"><path d="M449 452 L560 380" stroke="#ffb61e" stroke-width="2" stroke-dasharray="4 4"/><circle cx="655" cy="395" r="118" fill="#0e333e" stroke="#ffb61e" stroke-width="3"/>`;
 b+=`<rect class="jbig" x="565" y="305" width="180" height="180" rx="10" fill="#1fa97a"/><rect x="590" y="330" width="130" height="130" rx="4" fill="#c8d6d6"/>`;
 const bars=[];for(let i=0;i<5;i++){bars.push([606+i*24.5,346],[606+i*24.5,444]);if(i&&i<4)bars.push([606,346+i*24.5],[704,346+i*24.5])}
 b+=bars.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="#e5484d" stroke-width="2" stroke-dasharray="3 2.5"/><circle class="${(Math.round((x-606)/24.5)+Math.round((y-346)/24.5))%2?'gone':''}" cx="${x}" cy="${y}" r="6.5" fill="#0b2a33"/>`).join('')+`</g>`;
 b+=label(655,538,'기둥을 가로로 자른 모습','빨간 점선이 빠진 주철근','middle');
 return frame('sc-samsung','삼성역 지하 5층 기둥 단면. 설계된 철근의 절반이 빠져 있고 바깥을 덧대 보강한다',b);
}
export function gwangmyeong(){
 let b=soil(190,'so2');
 b+=bld(30,190,90,120)+bld(135,190,60,80,2)+bld(610,190,90,140,4)+bld(712,190,64,90);
 b+=r(0,186,W,9,'#e9f1f0','opacity=".9"');
 b+=`<g class="roadfall"><path d="M300 186 L372 196 L384 262 L436 270 L446 198 L520 186 Z" fill="#0b2a33"/><path d="M318 188 L372 232 L366 242 L312 197Z M506 188 L452 236 L458 246 L512 197Z" fill="#e9f1f0" opacity=".9"/></g>`;
 b+=`<path d="M0 372 H800 V470 H0Z" fill="#0b2a33"/><path d="M0 370 H800" stroke="#7fa3ad" stroke-width="6"/><path d="M0 472 H800" stroke="#7fa3ad" stroke-width="6"/>`;
 for(let x=20;x<800;x+=52)b+=`<path d="M${x} 373 V470" stroke="#24535f" stroke-width="3"/>`;
 b+=`<g class="rubble"><path d="M300 372 L330 262 H480 L516 372Z" fill="#1d4b58"/><path d="M270 470 L318 410 L352 432 L398 384 L446 428 L486 402 L548 470Z" fill="#4f7986"/><path d="M352 432 l22 -8 l10 20 l-26 8z M446 428 l20 -14 l16 18 l-22 10z M398 398 l14 -10 l12 16 l-18 8z" fill="#c8d6d6"/></g>`;
 b+=`<g class="redzone"><rect x="262" y="180" width="292" height="298" rx="8" fill="none" stroke="#e5484d" stroke-width="3" stroke-dasharray="10 7"/></g>`;
 b+=train(20,430,'#d9480f',3)+label(24,350,'열차가 들어올 터널');
 const x0=70,w=660;b+=`<g class="gap">${r(x0,552,w,4,'#4f7986')}<rect class="gapbar" x="${x0}" y="549" width="${w}" height="10" rx="5" fill="#e5484d"/><circle cx="${x0}" cy="554" r="9" fill="#e5484d"/><circle cx="${x0+w}" cy="554" r="9" fill="#ffb61e"/>${tx(x0,538,'2025.04.11 붕괴','class="la"')}${tx(x0+w,538,'2026.09.01 준비공사 재개','class="la" text-anchor="end"')}</g>`;
 return frame('sc-gm','광명 신안산선 공사 현장 단면. 지하 구조물과 위쪽 도로가 함께 무너졌다',b);
}
export function gtxc(){
 let b='';const m=['24.01'];const cw=66,ch=62,x0=100,y0=118;let i=0;
 // 2024.01 ~ 2026.09 = 33칸
 for(let row=0;row<4;row++)for(let c=0;c<9;c++){const k=row*9+c;if(k>32)break;const y=2024+Math.floor(k/12),mo=k%12+1;const first=k===0,last=k===32;
  b+=`<g class="mo ${first?'first':last?'last':'blank'}" style="--i:${k}"><rect x="${x0+c*cw}" y="${y0+row*(ch+22)}" width="${cw-8}" height="${ch}" rx="5"/><text x="${x0+c*cw+(cw-8)/2}" y="${y0+row*(ch+22)+ch/2+5}" text-anchor="middle">${mo===1||first?`${y%100}.${mo}`:mo}</text></g>`}
 const fx=x0+25,fy=y0;b+=`<g class="flag"><path d="M${fx} ${fy-4} V${fy-52}" stroke="#e9f1f0" stroke-width="3"/><path d="M${fx+1} ${fy-52} h40 l-9 11 l9 11 h-40z" fill="#ffb61e"/></g>${tx(fx+54,fy-30,'착공 기념식','class="la"')}`;
 const lx=x0+5*cw,ly=y0+3*(ch+22);
 b+=`<g class="digger" transform="translate(${lx+78} ${ly-4})"><rect x="6" y="50" width="66" height="14" rx="7" fill="#7fa3ad"/><rect x="18" y="22" width="40" height="28" rx="4" fill="#1fa97a"/><rect x="24" y="27" width="15" height="13" rx="2" fill="#0b2a33"/><g class="arm"><path d="M56 34 L92 4 L112 40" fill="none" stroke="#1fa97a" stroke-width="8" stroke-linejoin="round"/><path d="M100 38 h24 l-6 18 h-14z" fill="#e9f1f0"/></g></g>${tx(lx+78,ly+86,'실제 공사 시작','class="la"')}`;
 b+=`<g class="count">${tx(100,548,'2년 8개월','class="huge"')}${tx(372,546,'행사와 첫 삽 사이의 빈칸','class="lb big"')}</g>`;
 return frame('sc-gtxc','GTX-C 착공식이 열린 2024년 1월부터 실제 공사가 시작된 2026년 9월까지 비어 있는 달력',b);
}
export function wirye(){
 let b=r(0,0,W,H,'#0e333e');
 b+=bld(0,300,120,190)+bld(130,300,96,130,2)+bld(580,300,100,210,4)+bld(690,300,110,150);
 for(const x of [250,300,520,560])b+=`<circle cx="${x}" cy="262" r="24" fill="#1f7f63"/><path d="M${x} 262 V300" stroke="#4f7986" stroke-width="4"/>`;
 b+=r(0,300,W,300,'#24535f')+r(0,300,W,56,'#c8d6d6')+r(0,356,W,110,'#2f6271')+r(0,466,W,134,'#1b4652');
 for(let x=0;x<800;x+=24)b+=r(x,392,5,46,'#4f7986');b+=r(0,396,W,4,'#e9f1f0')+r(0,428,W,4,'#e9f1f0');
 for(let x=10;x<800;x+=90)b+=r(x,528,46,5,'#ffb61e','opacity=".7"');
 b+=`<path d="M0 252 H800" stroke="#7fa3ad" stroke-width="2"/>`;
 b+=`<g class="tram"><path d="M300 258 l16 24 l16 -24" fill="none" stroke="#e9f1f0" stroke-width="3"/><rect x="180" y="282" width="306" height="132" rx="22" fill="#e9f1f0"/><rect x="196" y="300" width="274" height="50" rx="8" fill="#0b2a33"/><path d="M282 284 V412 M384 284 V412" stroke="#9db5b8" stroke-width="4"/><rect x="180" y="368" width="306" height="12" fill="#c2255c"/><rect x="232" y="412" width="60" height="14" rx="7" fill="#0b2a33"/><rect x="376" y="412" width="60" height="14" rx="7" fill="#0b2a33"/></g>`;
 b+=`<g class="walker"><circle cx="92" cy="292" r="11" fill="#ffb61e"/><path d="M92 304 v30 M92 312 l-13 12 M92 312 l13 10 M92 334 l-11 24 M92 334 l12 24" stroke="#ffb61e" stroke-width="7" stroke-linecap="round" fill="none"/></g>`;
 b+=`<g class="car" transform="translate(560 484)"><path d="M0 34 q4 -16 26 -18 l18 -18 h50 l20 18 q24 2 24 18 v12 h-138z" fill="#7fa3ad"/><path d="M50 2 h20 v13 h-34z M76 2 h16 l12 13 h-28z" fill="#0b2a33"/><circle cx="30" cy="48" r="13" fill="#0b2a33"/><circle cx="108" cy="48" r="13" fill="#0b2a33"/></g>`;
 b+=`<g class="sign"><path d="M640 130 V300" stroke="#c8d6d6" stroke-width="6"/><g class="face a"><rect x="560" y="52" width="160" height="84" rx="10" fill="#2f7fd1"/>${tx(640,108,'도로?','text-anchor="middle" class="sg"')}</g><g class="face b"><rect x="560" y="52" width="160" height="84" rx="10" fill="#1fa97a"/>${tx(640,108,'철도?','text-anchor="middle" class="sg"')}</g></g>`;
 b+=label(24,582,'사람과 나눠 쓰는 길 약 1.2km')+label(776,582,'자동차와 만나는 교차로 13곳','','end');
 return frame('sc-wirye','위례선 트램이 보행자, 자동차와 길을 나눠 쓰는 모습. 표지판이 도로와 철도 사이에서 바뀐다',b);
}
