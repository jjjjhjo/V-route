# V.ROUTE 점검 보완 내역

이 문서는 Claude가 2026-12-02에 정리한 코드 점검 사항과 이번 수정본의 처리 결과를 구분해 기록합니다.

## 코드에 반영한 항목

- TourAPI 서비스 키를 브라우저 코드에서 제거했습니다. 장소 사진 검색은 같은 도메인의 `/api/tour` 서버 프록시를 사용하며, 프록시만 서버 환경변수 `TOUR_API_KEY`를 읽습니다.
- 기존에 클라이언트 번들에 포함됐던 TourAPI 키는 폐기하고 새 키를 발급해야 합니다. 이전 키가 Git 기록이나 과거 배포 번들에 남아 있더라도 새 키는 노출되지 않습니다.
- AI 일정 요청에서 Pollinations 호출을 제거했습니다. `GEMINI_API_KEY`가 서버에 있을 때만 Google Gemini Interactions API를 호출하고 `store: false`를 설정합니다. 키가 없으면 프롬프트를 외부로 보내지 않고 내장 오프라인 플래너를 실행합니다.
- 앱의 6개 언어 개인정보 안내를 실제 데이터 흐름에 맞게 수정했습니다.
- IP 제한 저장소에 주소 수 상한(5,000개)과 만료 정리를 넣었습니다. Express 자체 서버에서는 신뢰할 프록시 수를 `TRUST_PROXY_HOPS`로 명시하고 `req.ip`를 사용합니다.
- Vercel의 `X-Forwarded-For`는 Vercel 엣지가 전달 값을 덮어쓰므로, Claude 보고서의 “Vercel에서 임의 헤더 변경만으로 IP 제한 우회” 주장은 그대로 적용되지 않습니다. 다만 서버리스 인스턴스별 메모리 제한은 전역 공유 한도가 아닙니다.
- `/\evil...` 형태의 역슬래시 URL 우회와 프로토콜 상대 URL을 `sanitizeMediaUrl`에서 거부합니다.
- Vercel 및 Express 응답 보안 헤더와 CSP를 정리했습니다.
- OpenStreetMap 타일 요청에 `strict-origin-when-cross-origin` Referer 정책을 사용하도록 변경했습니다.
- canonical, Open Graph, robots, sitemap 도메인을 실제 운영 주소 `https://vroute.ai.studio/`로 통일했습니다.
- `user-scalable=no`를 제거해 모바일 핀치 줌을 허용했습니다.
- 국가 메타데이터를 `src/data/countryRegistry.ts`로 중앙화하고, 일본은 준비 중 상태에서 빈 데이터셋을 반환하도록 해 한국 관광지가 잘못 노출되지 않게 했습니다.
- 사용하지 않는 `api/geo-search.ts`는 프로젝트에 포함하지 않았습니다.
- 지도, 일정, 상세 화면 등 무거운 React 화면에 코드 분할을 적용했습니다.
- `.gitignore`에 환경변수 파일, 의존성 폴더, 빌드 결과 및 Vercel 로컬 설정 제외를 추가했습니다.
- `npm test`가 `api/` 테스트도 실행하도록 수정했습니다.

## 계정에서 직접 해야 하는 항목

1. **TourAPI 키 재발급:** 기존에 프런트엔드 코드에 들어 있던 키는 노출된 것으로 간주하고 한국관광공사/공공데이터포털에서 폐기 또는 재발급하세요.
2. **Vercel 환경변수:** Vercel 프로젝트의 Settings → Environment Variables에 새 키를 `TOUR_API_KEY` 이름으로 등록하세요. `VITE_` 접두사는 붙이지 마세요. Production 및 Preview 환경을 선택하고 저장한 뒤 재배포해야 적용됩니다.
3. **선택 사항 - Gemini:** AI 일정 생성을 Gemini로 사용하려면 `GEMINI_API_KEY`를 같은 위치에 등록하고 재배포하세요. 설정하지 않으면 오프라인 플래너를 사용하며, 프롬프트는 AI 제공자에게 전송되지 않습니다.
4. **선택 사항 - Vercel Firewall:** 현재 메모리 기반 제한은 각 서버리스 인스턴스 안에서만 동작합니다. 여러 인스턴스를 아우르는 전역 한도를 원하면 Vercel 대시보드의 Firewall/Rate Limiting 규칙 또는 공유 Redis 제한기를 추가해야 합니다.

## 일부러 이번 범위에서 완료 처리하지 않은 항목

- **국가별 데이터 완전 지연 로딩:** 국가 레지스트리는 중앙화했지만 현재 한국·러시아 활성 카탈로그는 동기식으로 로드됩니다. 전역 검색, 저장된 일정의 장소 ID 해석, 공유 링크 진입이 동기식 `getPlace()`와 `ALL_PLACES`에 의존하기 때문입니다. 이 부분을 무리하게 비동기화하면 기존 공유 링크와 저장 일정이 깨질 수 있어 후속 구조 변경으로 남겼습니다.
- **일본 관광지 데이터 추가:** 일본은 현재 Coming Soon 상태입니다. 검증된 일본 관광지 데이터, 좌표, 다국어 설명, 사진 출처를 확보하지 않은 상태에서 임의로 장소를 만들지 않았습니다.
- **전역 분산 Rate Limiting:** 서버 메모리 저장소는 크기 제한을 갖지만 Vercel 서버리스 인스턴스 간 공유되지 않습니다. Firewall/Redis 설정은 계정 권한과 배포 대시보드 조작이 필요합니다.
- **실기기·실서비스 검증:** 이 환경에서는 의존성 설치가 완료되지 않아 Vite 프로덕션 빌드와 iPhone Safari 실기기 확인을 하지 못했습니다.

## 검증 결과

- 이번 변경과 직접 관련된 API GeoJSON·Liquid Glass 단위 테스트: 9개 통과
- TypeScript/TSX 구문 파싱: src/ 및 api/의 71개 파일, 문법 오류 없음
- 신규 지도 API 및 지도 컴포넌트 타깃 타입 검사: 통과(React 선언은 검사 환경에서 임시 스텁 사용)
- CSS 파싱 및 `package.json`, `vercel.json`, `tsconfig.json` JSON 파싱: 통과
- 전체 테스트 스위트는 의존성(`tsx`)이 설치되지 않아 기본 Node 실행으로 완주하지 못했습니다. Node 기본 실행은 기존 확장자 없는 import 4개에서만 모듈 해석 오류가 발생했습니다.
- Vite 프로덕션 빌드, PiSpace 원본 데이터 실호출, Vercel 배포, iPhone Safari 실기기 렌더링: 미검증

따라서 소스 문법 및 변경 관련 단위 테스트는 통과했지만, 실제 서비스에서의 지도 로드와 시각적 결과는 배포 후 확인이 필요합니다.

## 2026-12-02 video-reference UI and Russia vector-map alignment

- Refined the landing ambient background and card into a warmer, layered clear-glass surface while retaining V.ROUTE's sky/indigo brand accents.
- Added the spatial dashboard treatment to exploration screens: translucent floating atlas panels, high-legibility content surfaces, a pale neutral cartographic stage, and compact dark map controls.
- Removed the Russia-only Leaflet/OSM tile branch from `ExploreOverview` and `ExploreCityStage`.
- Added `RussiaVectorMap.tsx`, which draws the Russia country outline, selected administrative-region shape, supported city pins, and curated place pins with SVG. The same map canvas dimensions, pin treatment, hover/focus selection, and pale fill/blue boundary/grid conventions are used by the Korea custom map screens.
- Added `/api/russia-geometry`, a same-origin cached server proxy for Natural Earth country outline and admin-1 GeoJSON via PiSpace. The data source lists WGS84 coordinates, 86 admin areas, and public-domain Natural Earth data. Geometry is validated before returning it to the browser. No OSM tile fallback is used for Russia overview/region maps.
- Shared route and place-detail mini-maps still use the common street-map component for both countries; this is intentional and not a Russia-only difference. The selected map pin now drives the same animated connector bridge to the active place card in both countries.
- Added 4 tests for GeoJSON validation, cache behavior, and incomplete data handling.
- Note: upstream GeoJSON download and live Vercel/browser rendering still require deployment-time verification; this environment could test the proxy with mocked fetch responses but could not reach the external data host directly.


## 2026-12-02 영상 레퍼런스 UI 및 한국·러시아 지도 UX 통일

- 영상의 웜 아이보리 대시보드, 투명한 레이어 패널, 어두운 알약형 컨트롤, 절제된 코랄 경로 강조색을 탐색 화면에 반영했습니다.
- 지도 배경과 대시보드 패널에 포인터 위치를 따라가는 유리 하이라이트를 연결했습니다.
- 러시아 국가 개요와 지역 상세 화면은 타일형 실제 지도 대신 SVG 벡터 경계 데이터를 사용합니다. 한국과 동일하게 국가 개요 → 지역 선택 → 지역 상세 지도 → 관광지 핀 → 활성 관광지 카드 흐름을 사용합니다.
- 러시아 지도도 한국의 지역 상세와 같은 360×250 SVG viewBox, 지도 높이, 핀 선택·hover 동작 및 활성 핀에서 상세 카드로 이어지는 커넥터를 사용합니다. 국가별 지역 선택 카드 그리드도 동일한 반응형 배열로 맞췄습니다.
- 러시아 경계선은 PiSpace가 제공하는 Natural Earth GeoJSON(국가 윤곽 1:50m, 행정구역 86개 1:10m, WGS84, Public Domain)을 서버에서 가져와 24시간 캐시합니다. 원본 데이터는 법적·측량용 경계가 아닌 일반화된 지도 데이터입니다.
- 원본 GeoJSON은 번들에 포함하지 않았습니다. 외부 데이터 공급처 장애 시 러시아 벡터 지도가 일시적으로 표시되지 않을 수 있으며, 재시도 UI를 제공합니다.

## 2026-12-02 추가 수정: 러시아 권역 정리 및 싱가포르 선택·검색·지역 탐색

- 러시아 `이르쿠츠크 · 바이칼` 권역명을 원복하고 `북극·타타르 거점` 확장 허브를 제거했습니다.
- 무르만스크·테리베르카 오로라와 카잔 크렘린을 이르쿠츠크 권역에서 제거했습니다. 중복된 130번 지구 및 바이칼 생태 박물관 항목도 제거했습니다.
- 앙가라강 제방, 체르스키 전망대, 이르쿠츠크 중앙시장, 리스트뱐카 성 니콜라스 교회 등 실제 지역 명소를 보강해 러시아 순수 권역 수를 모스크바 25, 상트페테르부르크 25, 이르쿠츠크·바이칼 15, 블라디보스토크 15로 맞췄습니다. 삭제된 장소 ID를 참조하던 추천 코스도 수정했습니다.
- 싱가포르를 선택했을 때 국가 상태가 KR로 되돌아가지 않도록 App 국가 코드 계산 및 초기 지역·장소 기본값을 SG에 연결했습니다. 상단 국가 드롭다운과 포털 탐색 버튼은 기존 `handleSelectCountry('SG')` 경로를 사용합니다.
- 랜딩 3D 지구본과 평면 지도에 싱가포르 좌표(1.3521, 103.8198) 핀 및 탐색 동작을 추가했습니다.
- 통합 검색은 싱가포르 검색 인덱스를 필요할 때 동적 import하고, 검색 결과의 장소·지역 선택은 SG 카탈로그를 로드한 뒤 이동하도록 연결했습니다.
- `지역 목록 펼쳐 보기`를 JP·RU·SG에도 노출하고 각 국가의 지역 칩을 선택하면 해당 권역으로 이동하도록 했습니다. 싱가포르 지역 순서는 마리나 베이, 차이나타운, 오차드·부기스, 센토사, 보타닉 가든, 동부·창이 순으로 정렬했습니다.
- 6개 국어 번역 체계, 한국(KR) 데이터·지도/후기 링크, 지역 파랑 및 카페 주황 시맨틱 컬러, `여행 팁` 제목, `독도 / Dokdo` 표준 표기는 유지했습니다.

### 추가 수정 검증

- Node 테스트 러너(이 환경의 TypeScript strip-types 및 상대경로 해석 로더 사용): 전체 84개 테스트 통과, 실패 0개.
- TypeScript/TSX 파일 구문 파싱: 79개 파일, 구문 오류 0개.
- 러시아 데이터: 4개 순수 권역·총 80곳·권역별 25/25/15/15 및 추천 코스 ID 참조 검증 통과.
- 싱가포르 데이터/검색: 6개 권역·총 100곳과 지연 검색 인덱스 테스트 통과.
- 앱 소스의 명시적 `console.warn`, `console.error`, `console.log` 호출은 검색 결과 확인되지 않았습니다. 다만 이것만으로 브라우저 런타임 경고가 없음을 증명하지는 않습니다.
- 이 실행 환경에 프로젝트 의존성이 없고 패키지 설치가 네트워크 시간 초과로 완료되지 않아 `vite build`, 전체 `tsc` 검사 및 브라우저 미리보기 콘솔은 검증하지 못했습니다. 따라서 미리보기 콘솔 `ⓘ 0` 상태를 보증하지 않습니다.
