// OSM 추출본 + 영상 작업에서 정리한 가칭 역 위치 → site/data/geo.json
// 좌표: EPSG:32652를 수도권 위성 배경(20m/px)의 왼쪽 위 기준 m로 바꾼 값(x 동, y 남).
import fs from 'node:fs';
const W0=264060,N0=4195820;
const src=JSON.parse(fs.readFileSync('scratch/research/kr_rail.json'));
export function utm([lon,lat]){const a=6378137,f=1/298.257223563,k0=.9996,e2=f*(2-f),r=Math.PI/180,p=lat*r,l=(lon-129)*r,ep=e2/(1-e2),s=Math.sin(p),c=Math.cos(p),t=Math.tan(p)**2,C=ep*c*c,A=c*l,N=a/Math.sqrt(1-e2*s*s);
 const M=a*((1-e2/4-3*e2**2/64-5*e2**3/256)*p-(3*e2/8+3*e2**2/32+45*e2**3/1024)*Math.sin(2*p)+(15*e2**2/256+45*e2**3/1024)*Math.sin(4*p)-(35*e2**3/3072)*Math.sin(6*p));
 return[500000+k0*N*(A+(1-t+C)*A**3/6+(5-18*t+t*t+72*C-58*ep)*A**5/120)-W0,N0-k0*(M+N*Math.tan(p)*(A*A/2+(5-t+9*C+4*C*C)*A**4/24+(61-58*t+t*t+600*C-330*ep)*A**6/720))]}
const J=(c)=>{const p=utm(c);return[Math.round(p[0]),Math.round(p[1])]};
const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const ways=Object.values(src.ways).filter(w=>w.c.length>1&&(w.t.railway||w.t['construction:railway'])).map(w=>({n:w.t.name||'',r:w.t.railway,c:w.c.map(J),svc:w.t.service}));
const st=src.stations.map(s=>({n:s.n,p:J(s.p)}));
const rel=(W,S)=>([x,y])=>[Math.round(W+x-W0),Math.round(N0-(S+y))];
const GY=rel(287730,4147530),GM=rel(296090,4127590),HN=rel(318620,4143840),BC=rel(292990,4145640);
const SB=([x,y])=>J([126.93+x/(111320*Math.cos(37.536*Math.PI/180)),37.536+y/110980]);
const WS=([x,y])=>J([127.085+x/(111320*Math.cos(37.495*Math.PI/180)),37.495+y/110980]);
const EC=([x,y])=>J([126.90892+x/(111320*Math.cos(37.25012*Math.PI/180))*1000,37.25012+y/110.95]);
// 역: '이름' | ['표시이름','OSM이름'] | ['이름',좌표] , '!' 접두어 = 선만 지나고 표시하지 않음
const L={
'gtx-a':{m:/에이선|수도권고속|수서평택/,s:['운정중앙','킨텍스','대곡','창릉','연신내','서울역','삼성','수서','성남','구성','동탄']},
'gtx-b':{m:/비선|경춘선/,s:['인천대입구','인천시청','부평','부천종합운동장','신도림','여의도','용산','서울역','청량리','상봉','별내',['왕숙',J([127.176,37.647])],'평내호평','마석']},
'gtx-c':{m:/씨선|경원선|과천선|경부선|안산선/,s:['덕정','의정부','창동','광운대','청량리','왕십리','삼성','양재','정부과천청사','인덕원','금정','의왕','수원'],b:[['금정',['!산본',J([126.9331,37.35807])],['!수리산',J([126.92556,37.35042])],['!대야미',J([126.91686,37.32793])],['!반월',J([126.90384,37.31242])],'상록수']]},
'sinansan':{m:/신안산/,s:[['여의도',GM([20485.8,27173.2])],['영등포',GM([18890.3,26610.9])],['도림사거리',GM([18420.3,25602.9])],['신풍',GM([18851.1,24730.9])],['대림삼거리',GM([19061.5,24184.9])],['구로디지털단지',GM([18509,23099.2])],['신독산',GM([18026,21319.8])],['시흥사거리',GM([18276.2,19588.5])],['석수',GM([18287.5,17660.9])],['광명',GM([16551.4,15650.1])],['목감',GM([14596.7,11658.9])],['장하',GM([14741.6,8747])],['성포',GM([13026.8,5165.6])],['중앙',GM([12382,4582.5])],['호수',GM([11524.9,3278.2])],['한양대',GM([11329.8,2042.5])]],b:[[['광명',GM([16335.5,15172])],['학온',GM([14715,14810.1])],['매화',GM([11435.8,14705])],['시흥시청',GM([9658.3,11932.5])]]]},
'daejang-hongdae':{m:/대장홍대/,s:[['대장',BC([11601.4,10798.3])],['원종',BC([13030.9,9610.8])],['신월',BC([15510.8,11294.5])],['화곡',BC([16216.9,11516.2])],['가양',BC([17565.3,13646.9])],['덕은',BC([18646.7,15473.4])],['상암',BC([20703,15499.4])],['성산',BC([22218.5,14331.8])],['홍대입구',BC([23867.5,13117.7])]]},
'wolgot-pangyo':{m:/경강선|월곶/,s:['월곶','장곡','시흥시청','매화','광명','만안','안양','안양운동장','인덕원','청계','서판교','판교']},
'indeogwon-dongtan':{m:/동탄인덕원/,s:['인덕원','안양도매시장','호계','오전','고천','파장','장안구청','수원월드컵경기장','아주대입구','원천','영통','흥덕','서천','나노시티','능동','메타폴리스','솔빛나루','동탄']},
'dongbuk':{m:/동북선/,s:['상계','하계','월계','우이천','북서울꿈의숲','미아사거리','종암경찰서','종암','고려대','제기동','마장시장','왕십리']},
'line7-cheongna':{m:/서울 지하철 7호선$/,s:['석남',['001 정거장','001'],['002 정거장','002'],['002-1 정거장','002-1'],['003 정거장','003'],['004 정거장','004'],['005 정거장','005'],['005-1 정거장','005-1'],'청라국제도시']},
'wirye-sinsa':{m:/^$/,direct:1,s:[['위례중앙',WS([5052.1,-2306.5])],['!0',WS([4886.1,-2297.7])],['!0',WS([4604.4,-2278.6])],['!0',WS([4249.0,-2227.0])],['!0',WS([3983.5,-2180.0])],['!0',WS([3712.4,-2127.2])],['!0',WS([3445.0,-2076.6])],['!0',WS([3373.1,-1812.6])],['!0',WS([3264.5,-1574.5])],['법조타운',WS([3215.3,-1415.4])],['!1',WS([3185.1,-1272.0])],['!1',WS([3059.6,-961.9])],['!1',WS([2939.3,-674.9])],['가락시장',WS([2851.4,-381.3])],['!2',WS([2822.7,-251.1])],['!2',WS([2726.0,6.6])],['!2',WS([2504.8,172.5])],['!2',WS([2234.3,134.8])],['!2',WS([1979.2,49.8])],['헬리오시티 앞',WS([1851.3,7.6])],['!3',WS([1694.6,-42.6])],['!3',WS([1449.3,19.2])],['!3',WS([1222.2,160.1])],['!3',WS([979.1,270.4])],['!3',WS([717.3,403.9])],['!3',WS([475.1,535.8])],['!3',WS([212.8,632.0])],['!3',WS([-63.9,633.6])],['!3',WS([-473.2,508.9])],['!3',WS([-736.0,419.7])],['!3',WS([-999.8,326.5])],['학여울',WS([-1228.6,243.8])],['!4',WS([-1349.7,242.6])],['!4',WS([-1490.1,495.8])],['!4',WS([-1859.9,1370.2])],['삼성',WS([-1982.3,1656.7])],['!5',WS([-2115.4,1963.8])],['봉은사',WS([-2180.7,2115.4])],['!6',WS([-2255.9,2295.3])],['!6',WS([-2390.1,2618.7])],['청담',WS([-2509.5,2888.5])],['!7',WS([-2611.3,3098.1])],['!7',WS([-2766.2,3298.7])],['!7',WS([-3047.8,3283.4])],['!7',WS([-3429.0,3226.6])],['!7',WS([-3703.2,3184.2])],['!7',WS([-3962.7,3141.2])],['학동사거리',WS([-4206.1,3079.7])],['!8',WS([-4329.5,3041.2])],['!8',WS([-4583.4,2945.7])],['!8',WS([-4864.3,2809.0])],['을지병원 앞',WS([-5012.5,2736.5])],['!9',WS([-5183.6,2652.5])],['!9',WS([-5427.4,2532.4])],['신사',WS([-5623.6,2433.7])]]},
'wirye-tram':{m:/위례선/,s:['마천','복정'],b:[['위례스마트시티','남위례']],pts:['북위례','위례솔','덕수고등학교','위례호수공원','위례별','위례중앙광장','위례역사공원','위례트램스퀘어']},
'seobu':{m:/^$/,direct:1,s:[['새절',SB([-1376.2,6195.2])],['응암초 근처',SB([-761.9,5616.5])],['명지대',SB([-477.7,4886.5])],['연희동',SB([137.3,3501])],['연세대 앞',SB([447.2,2698.2])],['신촌',SB([594.6,2145.4])],['광흥창',SB([107.3,1220])],['서강대교 남단',SB([-680.1,-569.8])],['한국거래소',SB([-144.1,-1272.9])],['성모병원',SB([381.3,-1938.7])],['노량진',SB([894.5,-2507])],['장승배기',SB([829.5,-3406.7])],['상도동',SB([1211.2,-4116])],['봉천동',SB([1440.1,-5186])],['은천삼거리',SB([2180.1,-5431.7])],['서울대입구',SB([2023.8,-6040.5])]]},
'goyang-eunpyeong':{m:/^$/,direct:1,s:[['새절',GY([28085,15025.3])],['향동',GY([26452.7,16266.4])],['화전',GY([25062.8,17296.9])],['창릉',GY([24976.4,18553.3])],['행신중앙',GY([21330.3,18214.7])],['화정',GY([21024.1,19958.9])],['고양시청',GY([21014.2,22496.5])]]},
'gangdong-hanam-namyangju':{m:/강동하남남양주|^9호선$/,s:[['고덕강일',J([127.169,37.5605])],['신미사',HN([20733.5,16429.8])],['다산',J([127.1500,37.6235])],['왕숙',J([127.176,37.647])],['풍양','풍양']],free:1},
'songpa-hanam':{m:/송파하남/,s:[['오금',HN([15923.9,8366.9])],['감일',HN([18608.6,8802.4])],['교산',HN([22019.4,9991.4])],['신덕풍',HN([22650.2,11842.1])],['하남시청',HN([22952,12646.9])]]},
'bujeon-masan':{m:/부전.?마산|경전선/,s:['부전','사상','강서금호','부경경마공원','장유','신월','창원중앙','창원','마산']},
'incheon-ktx':{m:/^$/,direct:1,s:[['송도',EC([-22.52,19.95])],['!',EC([-22.04,19.68])],['!',EC([-21.67,19.64])],['!',EC([-21.47,19.55])],['!',EC([-21.20,19.37])],['!',EC([-20.80,18.92])],['!',EC([-18.87,17.44])],['!',EC([-17.41,16.62])],['!',EC([-17.26,16.58])],['!',EC([-17.08,16.58])],['!',EC([-15.90,16.83])],['!',EC([-15.68,16.79])],['!',EC([-15.49,16.68])],['!',EC([-14.45,15.34])],['!',EC([-14.38,15.18])],['!',EC([-14.32,14.89])],['!',EC([-14.37,14.64])],['!',EC([-14.81,13.88])],['!',EC([-14.87,13.71])],['!',EC([-14.88,13.08])],['!',EC([-15.26,11.90])],['!',EC([-15.24,11.67])],['!',EC([-15.12,11.49])],['!',EC([-14.95,11.37])],['!',EC([-13.65,10.88])],['!',EC([-13.51,10.74])],['!',EC([-13.21,10.20])],['!',EC([-13.09,10.06])],['!',EC([-11.72,9.14])],['!',EC([-10.13,8.24])],['초지',EC([-9.48,8.03])],['!',EC([-8.55,7.51])],['!',EC([-8.29,7.45])],['!',EC([-5.71,7.28])],['!',EC([-5.51,7.23])],['!',EC([-5.35,7.15])],['!',EC([-4.48,6.08])],['!',EC([-4.42,5.94])],['!',EC([-4.44,5.15])],['!',EC([-4.78,3.70])],['!',EC([-4.80,3.48])],['!',EC([-4.71,3.09])],['!',EC([-4.22,2.33])],['!',EC([-4.05,2.15])],['!',EC([-3.86,2.05])],['!',EC([-3.05,1.83])],['!',EC([-2.87,1.76])],['!',EC([-1.54,0.71])],['어천',EC([0.01,-0.00])],['!',EC([0.52,-0.25])],['!',EC([0.62,-0.29])],['!',EC([0.93,-0.39])],['!',EC([1.09,-0.47])],['!',EC([1.17,-0.54])],['!',EC([1.42,-0.78])],['!',EC([1.48,-0.87])],['!',EC([1.73,-1.28])],['!',EC([1.83,-1.43])],['!',EC([1.91,-1.55])],['!',EC([2.00,-1.69])]]},
'gwangju-line2':{m:/광주 도시철도 2호선$/,s:['시청','유덕','금호','월드컵경기장','풍암호수공원','백운광장','남광주','조선대','교대','중흥삼거리',['광주역',J([126.9093,35.1651])],'전남대(북구청)','일곡','본촌산단','양산','지스트','첨단사거리','수완','운남','신가'],free:1,loop:1},
};
// 그래프
const key=p=>p[0]+','+p[1];
function graph(m,box){const G=new Map(),P=new Map();const add=(a,b,w)=>{const ka=key(a),kb=key(b);P.set(ka,a);P.set(kb,b);(G.get(ka)??G.set(ka,[]).get(ka)).push([kb,w]);(G.get(kb)??G.set(kb,[]).get(kb)).push([ka,w])};
 for(const w of ways){if(w.svc)continue;if(!w.c.some(p=>p[0]>box[0]&&p[0]<box[2]&&p[1]>box[1]&&p[1]<box[3]))continue;const own=m.test(w.n);const f=own?1:4;for(let i=1;i<w.c.length;i++)add(w.c[i-1],w.c[i],D(w.c[i-1],w.c[i])*f)}
 // 끊긴 끝점 잇기(400m 이내)
 return{G,P}}
function path({G,P},a,b){const src=[];for(const[k,p]of P){const d=D(p,a);if(d<700)src.push([k,d*6])}const dst=new Map();for(const[k,p]of P){const d=D(p,b);if(d<700)dst.set(k,d*6)}
 const dist=new Map(),prev=new Map(),H=[];const push=(d,k)=>{H.push([d,k]);let i=H.length-1;while(i){const j=(i-1)>>1;if(H[j][0]<=H[i][0])break;[H[i],H[j]]=[H[j],H[i]];i=j}};const pop=()=>{const r=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[i][0]<=H[c][0])break;[H[i],H[c]]=[H[c],H[i]];i=c}}return r};
 for(const[k,d]of src){dist.set(k,d);push(d,k)}let best=Infinity,bk=null;while(H.length){const[d,k]=pop();if(d>dist.get(k))continue;if(d>=best)break;if(dst.has(k)&&d+dst.get(k)<best){best=d+dst.get(k);bk=k}for(const[n,w]of G.get(k)){const nd=d+w;if(nd<(dist.get(n)??Infinity)){dist.set(n,nd);prev.set(n,k);push(nd,n)}}}
 if(!bk||best>D(a,b)*7+12000)return null;const r=[];for(let k=bk;k;k=prev.get(k))r.unshift(P.get(k));return r}
function simp(c,e){if(c.length<3)return c;const[a,b]=[c[0],c.at(-1)];let m=0,mi=0;const l=D(a,b)||1;for(let i=1;i<c.length-1;i++){const d=D(a,b)<1?D(a,c[i]):Math.abs((b[0]-a[0])*(a[1]-c[i][1])-(a[0]-c[i][0])*(b[1]-a[1]))/l;if(d>m){m=d;mi=i}}return m<=e?[a,b]:[...simp(c.slice(0,mi+1),e).slice(0,-1),...simp(c.slice(mi),e)]}
const smooth=c=>{for(let k=0;k<2;k++){const r=[c[0]];for(let i=0;i<c.length-1;i++){const[a,b]=[c[i],c[i+1]];r.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}r.push(c.at(-1));c=r}return c.map(p=>p.map(Math.round))};
const out={origin:{crs:'EPSG:32652',W:W0,N:N0},lines:{}};
for(const[id,l]of Object.entries(L)){
 const own=ways.filter(w=>l.m.source!=='^$'&&l.m.test(w.n)).flatMap(w=>w.c);
 let last=null;const find=(s,pv)=>{if(Array.isArray(s)&&Array.isArray(s[1]))return{n:s[0],p:s[1]};if(Array.isArray(s)&&s[1]===null){s=s[0]}
  const[nm,q]=Array.isArray(s)?s:[s,s];const c=st.filter(x=>x.n===q||x.n===q+'역');if(!c.length){console.log(id,'역 없음',nm);return null}
  const score=x=>(own.length?Math.min(...own.map(o=>D(o,x.p))):0)+(pv?D(pv,x.p)*.15:0);c.sort((a,b)=>score(a)-score(b));return{n:nm,p:c[0].p}};
 const S=[];for(const s of l.s){const r=find(s,last);if(r){S.push(r);last=r.p}}
 const xs=S.map(s=>s.p[0]),ys=S.map(s=>s.p[1]),box=[Math.min(...xs)-4e3,Math.min(...ys)-4e3,Math.max(...xs)+4e3,Math.max(...ys)+4e3];
 const g=l.direct?null:graph(l.m,box);
 const run=T=>{let c=[];for(let i=1;i<T.length;i++){let p=g&&path(g,T[i-1].p,T[i].p);if(!p){if(!l.direct)console.log(id,'직선',T[i-1].n,T[i].n,Math.round(D(T[i-1].p,T[i].p)));p=[T[i-1].p,T[i].p]}c.push(...p)}return c.filter((p,i)=>!i||D(p,c[i-1])>1)};
 const T=l.loop?[...S,S[0]]:S;const segs=[run(T)];const br=[];
 for(const b of l.b||[]){const R=b.map(s=>S.find(x=>x.n===s)||find(s,last)).filter(Boolean);for(const r of R)if(!S.some(x=>x.n===r.n)&&!br.some(x=>x.n===r.n))br.push(r);segs.push(run(R))}
 for(const q of l.pts||[]){const r=find(q,null);if(r)br.push(r)}
 out.lines[id]={paths:segs.map(c=>{const r=simp(c,l.direct?1:18);return(l.direct?smooth(r):r).flat()}),stations:[...S,...br].filter(s=>s.n[0]!=='!').map(s=>[s.n,...s.p])};
 const len=segs.map(c=>c.reduce((a,p,i)=>i?a+D(p,c[i-1]):0,0)/1e3);console.log(id,'km',len.map(x=>x.toFixed(1)).join('+'),'pts',out.lines[id].paths.map(p=>p.length/2).join('+'),'역',S.length+br.length)}
// 배경: 기존 철도망(가볍게), 한강, 시도 경계
const bg=(box,e)=>({rail:ways.filter(w=>['rail','subway','light_rail'].includes(w.r)&&!w.svc&&w.c.some(p=>p[0]>box[0]&&p[0]<box[2]&&p[1]>box[1]&&p[1]<box[3])),e});
const seen=new Set();const rail=[];for(const w of ways){if(!['rail','subway','light_rail'].includes(w.r)||w.svc)continue;const c=simp(w.c,60);if(c.length<2)continue;const k=c.map(p=>Math.round(p[0]/150)+','+Math.round(p[1]/150));if(k.every(x=>seen.has(x)))continue;k.forEach(x=>seen.add(x));rail.push(c.flat())}
const byId=src.ways;const ring=(r,pred,e)=>{const segs=r.m.filter(m=>m[0]===1&&pred(m[2])&&byId[m[1]]?.c.length).map(m=>byId[m[1]].c.map(J));const res=[];while(segs.length){let c=segs.shift();for(let f=1;f;){f=0;for(let i=0;i<segs.length;i++){const s=segs[i];if(D(c.at(-1),s[0])<2){c=c.concat(s.slice(1))}else if(D(c.at(-1),s.at(-1))<2){c=c.concat([...s].reverse().slice(1))}else continue;segs.splice(i,1);f=1;break}}res.push(simp2(c,e).flat())}return res.filter(x=>x.length>6)};
function simp2(c,e){if(D(c[0],c.at(-1))>2)return simp(c,e);const h=c.length>>1;return[...simp(c.slice(0,h+1),e).slice(0,-1),...simp(c.slice(h),e)]}
out.rail=rail;
out.water=[];for(const r of src.rels)if(r.t.natural==='water')out.water.push(...ring(r,x=>x!=='inner',45));for(const w of Object.values(src.ways))if(w.t.natural==='water'&&w.c.length>4)out.water.push(simp2(w.c.map(J),45).flat());
out.sido=src.rels.filter(r=>r.t.boundary&&/서울|경기|인천|부산|경상남|광주/.test(r.t.name)).map(r=>({n:r.t.name,r:ring(r,x=>x!=='inner'||true,140)}));
fs.writeFileSync('site/data/geo.json',JSON.stringify(out));
console.log('size',fs.statSync('site/data/geo.json').size,'rail',rail.length,'water',out.water.length,'sido',out.sido.map(s=>s.n+s.r.length).join(' '));
