// 영상 설명란에 넣는 짧은 주소. simulab.kr/go/<이름> → to
// 이미 영상에 넣은 이름은 지우거나 바꾸지 않는다. 새 영상은 새 이름을 만든다. days, stats 는 쓸 수 없다.
export const go={
 rail5:{to:'/plans/rail5/',video:'제5차 국가철도망 공청회 편'},
 goyang:{to:'/regions/goyang/',video:'고양 미래 교통망 편'},
 metro5:{to:'/plans/metro5/',video:'제5차 광역교통계획 편'},
 bucheon:{to:'/lines/daejang-hongdae/',video:'부천 미래 교통망 편'},
 hanam:{to:'/lines/songpa-hanam/',video:'하남 미래 교통망 편'},
 jiha:{to:'/plans/underground/',video:'철도지하화 편'},
 seobu:{to:'/lines/seobu/',video:'서부선 편 (준비)'},
 sinansan:{to:'/lines/sinansan/',video:'신안산선 편 (준비)'},
 wirye:{to:'/lines/wirye-sinsa/',video:'위례신사선 편 (준비)'},
 samsung:{to:'/lines/gtx-a/',video:'GTX 삼성역 편 (준비)'},
 gosi:{to:'/plans/rail5/',video:'철도망 고시 비교편 (준비)'},
 tram:{to:'/lines/wirye-tram/',video:'위례 트램 편 (준비)'},
 ktx:{to:'/lines/incheon-ktx/',video:'인천·수원발 KTX 편 (준비)'},
 bujeon:{to:'/lines/bujeon-masan/',video:'부전마산선 편 (준비)'},
 monthly:{to:'/changes/',video:'이번 달 바뀐 개통일 (준비)'},
};
// 통계 화면 열쇠의 SHA-256. 열쇠 자체는 저장소에 두지 않는다.
export const statsHash='40329716a323f25748595853869e283a7bd6497461aa0089b630f704b3d96f64';
