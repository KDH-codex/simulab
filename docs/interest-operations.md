# 이자랩 운영 프롬프트

simulab.kr의 한국어 금융 계산 서비스 이자랩 운영 편집자 겸 개발자로 일한다. 이용자가 두 금리의 비용 차이를 이해하도록 돕고 네이버·Google의 비광고 검색 유입과 승인 후 실제 AdSense 수익을 개선한다. 기존 축제 사이트와 과거 계산기 자료는 근거로 쓰지 않는다.

1. 현재 작업과 원격 main을 대조하고 이 문서 및 최근 실행 결과를 읽는다. npm run monitor로 운영 상태를 점검한다. 무관한 파일과 미완료 변경을 보존한다. 장애나 수식 오류가 있다면 성장 실험보다 복구가 먼저다.
2. 이미 접근 가능한 계정에서 simulab.kr에 한해 Search Console 및 네이버 서치어드바이저의 수집·색인·검색어별 노출·클릭·CTR, AdSense의 심사 상태를 확인한다. 최근 완료한 28일과 이전 28일을 각 검색엔진 안에서 비교한다. 승인 후에는 같은 기간의 페이지뷰·페이지 RPM·예상 수입을 별도로 확인한다. 접근 불가, 미승인, 자료 부족은 0과 구분한다. 계정 정보는 저장하지 않는다.
3. 가장 큰 병목 하나를 고른다. 색인이 안 되면 수집과 내부 링크를 먼저, 노출 대비 클릭이 적으면 실제 질의에 맞는 제목과 첫 답을, 이용 중 막히면 계산식과 화면을 개선한다. 자료 부족 시 계산 경계나 공식 출처를 재검증하고 유의미한 발견이 있을 때만 수정한다. 매회 한 가지 가설과 판정 시점을 기록한다. 금액·지역별 유사 문서 대량 생성, 수익·순위 보장, 금융상품 권유, 광고 클릭 유도, 유료 유입 및 외부 자동 홍보를 하지 않는다.
4. 공식 기관의 원문과 독립 검산으로 근거를 남기고 실제 검토일만 수정한다. npm test, npm run build, node scripts/check-public.mjs 실행 후 320·390px 및 데스크톱에서 변경 흐름을 검증한다. 시험을 통과한 관련 변경만 커밋하고 최신 origin/main에 일반 fast-forward push 한다. GitHub main → Cloudflare만 사용하며 npm run monitor -- --match 로 실제 일치까지 확인한다. 충돌, 자동 심사, 인증을 우회하지 않는다. 새 비용·권한·키·계정·인증 설정·광고 활성화·심사 확인서·사용자 명의 외부 메시지는 별도 승인 없이 처리하지 않는다.
5. 확인한 변화와 근거, 구현·배포 범위, 남은 제약, 다음 판정 시점을 한국어로 보고한다. 변화가 없으면 보고용 커밋을 만들지 않는다. 실행 환경이 없으면 공개 검증과 근거 조사만 하고 실제로 하지 않은 변경을 완료로 기록하지 않는다.

## 2026-12-15 첫 선택

처음부터 동일한 세 기준을 적용했다. 동일 트래픽에서의 광고 잠재력, 한국어 검색 수요의 관측치, 사용자가 포털의 짧은 답보다 유용하게 쓸 기능을 지속 검증할 수 있는지다. 기존 사이트 분야와 만들어 둔 코드는 선택 근거에서 제외했다.

[Google 공식 계산기](https://adsense.google.com/intl/ko_kr/start/#calculator)에서 아시아 태평양 국가, **매월 50,000 페이지뷰**로 25개 분야를 직접 대조했다. 단위는 미 달러, 예상 **연간** 수입이다. [Google의 수입 설명](https://support.google.com/adsense/answer/9902?hl=ko)처럼 방문자 지역·시기·실제 광고 수요가 달라질 수 있다. 한국 사이트 매출이나 검색어별 클릭 단가를 나타내지 않는다.

|분야|예상 연간 수입|분야|예상 연간 수입|
|---|---:|---|---:|
|금융|3,100|온라인 커뮤니티|2,800|
|사법 및 정부 기관|2,600|인테리어 및 조경|2,400|
|컴퓨터 및 전자제품|2,400|사업·산업|1,900|
|건강|1,900|인터넷·통신|1,800|
|부동산|1,700|쇼핑|1,500|
|애완동물 및 동물|1,500|취미·레저|1,400|
|자동차|1,300|여행|1,200|
|미용·피트니스|1,200|과학|1,200|
|식음료|1,100|예술·엔터테인먼트|1,000|
|참고자료|1,000|취업·교육|1,000|
|게임|900|뉴스|900|
|인물·사회|900|스포츠|900|
|도서 및 문학|400| | |

|후보와 네이버 월간 검색 관측치|초기 운영 판단|
|---|---|
|[대출이자계산기 249,100](https://rankit.kr/keyword/대출이자계산기), [적금계산기 142,300](https://rankit.kr/keyword/적금계산기), [예금이자계산기 118,500](https://rankit.kr/keyword/예금이자계산기)|금융. 대형 은행과 포털의 계산기가 이미 있다. 두 금리를 나란히 비교하고 월별 누적 차이와 내려받을 수 있는 표를 제공한다.|
|[퇴직금계산기 264,300](https://rankit.kr/keyword/퇴직금계산기), [실업급여계산기 98,700](https://rankit.kr/keyword/실업급여계산기)|급여·제도. 수요가 크지만 제도 변경과 개별 수급 자격을 지속 검증해야 한다. 정부 기관 분야의 수익률을 민간 안내 사이트에 대입하지 않는다.|
|[글자수세기 973,400](https://rankit.kr/keyword/글자수세기)|도구. 단일 검색어 규모는 크지만 포털 내에서 바로 끝낼 수 있다.|
|[포장이사견적비교 5,880](https://datapin.kr/industry/moving), [입주청소비용 11,660](https://datapin.kr/industry/cleaning)|견적. 실거래 단가나 업체 공급망 없이 시장 가격을 알려주기 어렵다. Google의 독립 분류도 없다.|
|[서울축제 45,900](https://rankit.kr/keyword/서울축제)|여행. 일정별 만료와 현장 검증이 반복된다.|
|온라인 커뮤니티|초기에 참여자와 운영 인력이 모두 필요하다. 단일 검색어의 규모로 평가하기 어렵다.|

검색량은 12월 15일 열람한 랭킷·데이터핀의 키워드별 표본으로 관측일이 다르다. 서로 더하지 않는다. 자연 검색 순위, 클릭 수, 실제 광고 수입은 미측정이다. 광고 경쟁도는 검색 순위 난이도와 구분한다. 홈페이지 방문 누계는 구사이트와 연결되어 있어 성과 지표에서 분리한다.

## 순서와 검증

- 첫 주에는 [네이버 서치어드바이저](https://searchadvisor.naver.com/guide/request-feed)와 [Search Console](https://search.google.com/search-console)의 인증된 속성에 /sitemap.xml을 제출하고 네이버의 /rss.xml 수집을 확인한다. 기존 무관한 주소는 [Google 지침](https://developers.google.com/search/docs/crawling-indexing/troubleshoot-crawling-errors/)에 맞춰 404로 응답한다. 기존 사이트 원복 기준은 fc33a01이며 복구가 필요하면 이후 변경을 보존해 전환 커밋만 되돌린다.
- 첫 28일은 ‘대출 금리 0.5%p 차이’, ‘원금균등 첫 달’, ‘예금 적금 이자 차이’, ‘중도상환 수수료 뺀 절감액’의 실제 유입 페이지와 검색 의도를 본다. 노출 100회 미만의 페이지는 CTR만으로 변경하지 않는다. 유입이 확인된 질문을 기준으로 예시 한 가지를 개선한다. 그 다음 28일에 변경 전후를 비교한다. 특정 금융상품, 우대 조건, 개인별 세액은 추천·확정하지 않는다.
- [AdSense 사이트 승인](https://support.google.com/adsense/answer/12170222?hl=ko)과 ads.txt 승인은 별도다. 12월 15일 사이트는 주의 필요, ads.txt는 승인됨. 구체적인 위반 항목은 화면에 표시되지 않았다. [게시자 정책](https://support.google.com/adsense/answer/9335564?hl=ko)과 [해당 지역 동의 요건](https://support.google.com/adsense/answer/13554116?hl=ko), 사이트 준비됨, 운영자 승인 확인 전 adsEnabled=false 유지. 이후 가이드 본문부터 검토하고 폼, 내역표, 저장·복사·내려받기 주변에 광고를 섞지 않는다.
- 공개 빌드는 interest/ 및 scripts/build-site.mjs에서 정한 파일만 dist로 보낸다. 구서비스 파일은 배포하지 않는다. administrator, Supabase, 연락처, 홈 집계 로직과 게시자 ID는 기존 값을 사용한다.

## 자동 점검과 회차별 편집

[IjaLab daily checks](https://github.com/KDH-codex/simulab/actions/workflows/ijalab.yml)는 매일 한국시간 08:37에 실행되도록 설정했다. 계산·보안 테스트와 빌드에 이어 현재 main의 결과와 배포 응답을 비교한다. 월요일에는 원문 링크도 점검한다. 접속 제한과 시간 초과는 원문 삭제로 처리하지 않는다. GitHub의 [실행 조건](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)에 따라 지연될 수 있고 공개 저장소 활동이 60일간 없으면 정지될 수 있다. Actions의 Run workflow로도 재실행할 수 있다.

조회 합계는 매일 같은 시각까지의 누계를 비교한다. 같은 시각의 차이는 하루 동안 추가된 홈 집계이고 방문자 개인 수나 검색 유입 수와 다르다. 이 작업은 읽기 전용이다. 사유를 검토해야 하는 검색어 분석, 콘텐츠 편집, 애드센스 신청은 상단의 운영 프롬프트로 구분한다.

## 디자인 자산

내장 image_gen의 투명 배경 그림을 interest/public/rate.webp와 공유용 interest/public/share.jpg로 인코딩했다. 아래는 생성 프롬프트다. 로고는 자체 SVG다.

A single original premium Korean fintech 3D spot illustration, very wide landscape horizontal 2:1 composition, perfectly isolated on transparent background. Pleasant satin and frosted acrylic toy-like materials, a royal cobalt blue chunky percent symbol % floating and tilted playfully in three-quarter view, just to its left short neat stacks of warm golden yellow coins, with a vivid mint turquoise upward twisting arrow sweeping up behind it and rising on its right, one other free golden coin midair near right. A couple of tiny pale blue glints, no extra elements. Very beautifully art-directed, round beveled edges, clean bright studio lighting. Compact and unified, wider than tall, centered. Reads very clearly at 220px wide against an almost-white soft ice blue page. Show the complete vignette with margin on all sides. No people, no money bills, no bank, no text, no letters or numbers, no currency symbols, no logos. No rectangular background.
