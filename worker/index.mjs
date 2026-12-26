// 정적 파일은 Cloudflare 가 바로 보낸다. 여기는 네이버 소유 확인 파일과 /api 만 거친다.
export default{async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname.startsWith('/api/'))return new Response('Not found',{status:404,headers:{'X-Robots-Tag':'noindex'}});
 if(/^\/naver[a-f0-9]+\.html$/.test(url.pathname)){url.pathname=url.pathname.slice(0,-5);return env.ASSETS.fetch(new Request(url,request))}
 return env.ASSETS.fetch(request);
}};
// 예전 방문자 수 저장소. 지금은 쓰지 않지만 이름을 없애면 배포가 거절되므로 남긴다.
export class HomeVisitCounter{fetch(){return new Response(null,{status:410})}}
