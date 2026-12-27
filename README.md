# 시뮬랩 개통 추적 (simulab.kr)

철도 노선의 처음 개통 목표와 지금 목표, 밀린 이유를 출처와 함께 기록하는 사이트입니다. 유튜브 채널 3D로보는세상의 자료 사이트를 겸합니다.

## 구조

| 위치 | 내용 |
|---|---|
| `site/data/lines.mjs` | 노선 18개의 목표, 사건, 이유, 다음 일정 |
| `site/data/sources.mjs` | 모든 출처. 본문은 출처 이름표(키)로 연결 |
| `site/data/plans.mjs` | 국가철도망, 광역교통, 철도지하화, 고양 페이지 |
| `site/data/geo.json` | 노선 좌표. `tools/geo/` 로 만듦 |
| `site/lib/` | 화면 틀, 지도, 단면 그림 |
| `site/src/` | CSS, 동작, 첫 화면 3D 지도 원본 |
| `site/static/` | 글꼴, 그림, 3D 묶음(`js/hero.js`) |
| `worker/index.mjs` | 네이버 확인 파일, `/api`, 짧은 주소 `/go/<이름>`과 클릭 수 처리. 주소 목록은 `site/data/go.mjs`, 보는 화면은 `/go/stats` |

## 개통일이 바뀌었을 때

1. `sources.mjs` 에 출처를 추가한다.
2. `lines.mjs` 에서 해당 노선 `goals` 끝에 새 목표를 **추가**한다. 이전 목표는 지우지 않는다.
3. 같은 노선의 `now`, `why`, `next` 와 맨 아래 `checked` 날짜를 고친다.
4. `npm test` 를 돌리고, 공유 그림까지 바꾸려면 `npm run images` 를 돌린다.

변경 기록, RSS, 밀린 시간, 사이트맵은 이 데이터에서 자동으로 만들어진다. 출처 이름표가 없으면 빌드가 멈춘다.

## 명령

- `npm run build` : `dist/` 생성 (설치할 패키지 없음)
- `npm test`, `npm run test:screen` : 데이터·링크 검사, 화면 검사(Chrome 필요)
- `npm run preview` : http://127.0.0.1:4180
- `npm run hero` : `site/src/hero.js` 를 고친 뒤 3D 묶음 다시 만들기 (`npm install` 필요)
- `npm run monitor` : 공개 사이트 확인. `-- --sources` 는 출처 링크 확인

`main` 에 올리면 Cloudflare 가 빌드해 배포한다.

## 광고

`site/lib/ui.mjs` 의 `adsEnabled` 가 `false` 인 동안에는 광고 코드가 나가지 않는다. 애드센스 승인 뒤 광고 단위를 만들고 켠다. 켤 때 개인정보처리방침의 광고 문단과 `tests/site.test.mjs` 의 광고 검사도 함께 고친다. 광고를 버튼이나 지도 옆에 붙이지 않는다.

## 이전 사이트

축제·계산기·이자 비교 사이트는 태그 `before-rail-tracker` 에 남아 있다.

지도 © OpenStreetMap 기여자. 위성사진 Contains modified Copernicus Sentinel data 2026. 글꼴 Pretendard, Paperlogy (OFL, `site/licenses/`).
