# V.ROUTE 최종 소스 전달 및 검증 보고서

## 전달 범위

이 압축 파일은 기존 V.ROUTE 전체 소스 프로젝트에 2026-12-06 UI/UX 개편과 필리핀 국가 연결 수정을 반영한 소스 전달본이다. 기존 데이터 구조와 여행 기능을 새로 구현하거나 제거하지 않고, 프레젠테이션 계층을 중심으로 변경했다.

## UI/UX 적용

- 랜딩: Day Sky / Night Window 전환, 항공기·구름·비행 경로 시각 요소, 인터랙티브 지구본 및 6개 언어 선택 유지, 국가 검색과 국가 선택 유지
- 국가/지역 탐색: 지도·지역 선택의 기존 핸들러를 유지하면서 Destination Atlas / Night Window 장면 프레임과 다크 글라스 스타일 적용
- 일정: 기존 AI 일정 요청, 날짜 선택, 장소 추가·삭제·이동, 코스 최적화 관련 UI를 유지하고 Journey Log / Boarding Pass 시각 언어 적용
- 공유: 기존 코스·공유 코드 동작을 유지하면서 Ticket형 표면 적용
- 데스크톱: 기존 3열 워크스페이스 유지
- 모바일: 기존 탐색·일정·공유 탭 구조 유지
- 접근성: 포커스 표시와 reduced-motion 대응 추가

참고한 디자인을 그대로 복제한 것은 아니다. 현재 애니메이션은 CSS와 Motion 기반이며, Sterna의 Three.js/WebGL 볼류메트릭 구름·실시간 카메라 시퀀스를 똑같이 구현한 버전은 아니다.

## 필리핀 수정

- 보홀 데이터 18개의 세부 ID 충돌을 `ph-boh-*` 네임스페이스로 수정
- 필리핀 5개 지역·100개 장소의 데이터 연결 및 중복 검사 테스트 추가
- 국가 개요/지역 지도에 필리핀 지형 geometry 연결
- 랜딩 지구본·평면 지도·국가 선택·헤더·전역 검색의 필리핀 진입 경로 연결
- 데스크톱 가이드 및 일정 추천 영역에 필리핀 연결
- 필리핀의 6개 언어 표기 연결

## 변경된 주요 파일

- `src/App.tsx`
- `src/index.css`
- `src/components/LandingPortal.tsx`
- `src/components/ExploreOverview.tsx`
- `src/components/ExploreCityStage.tsx`
- `src/components/DesktopWorkspace.tsx`
- `src/components/GlobalSearchBar.tsx`
- `src/components/Header.tsx`
- `src/components/RoutePlanner.tsx`
- `src/components/RouteShareView.tsx`
- 필리핀 데이터 및 국가/검색/추천 코스 테스트 파일

## 검증 결과 및 한계

- 163개 TypeScript/TSX 파일의 구문 transpile 검사: 오류 0건
- CSS parser: `src/index.css` 파싱 오류 0건
- 임시 React import shim을 사용한 fallback Node 테스트: 98개 중 88개 통과
- 남은 10개 실패 내역:
  - 8개: 대만·태국·베트남·마카오·싱가포르·홍콩·러시아·일본 가이드 테스트 중 일부가 실제 가이드 항목 수(2개)와 테스트 기대값(4개 또는 5개)이 달라 실패. 가이드 내용을 임의로 추가하거나 테스트 기대값만 낮추지는 않았다.
  - 2개: `calendarExport.test.ts`, `deepLink.test.ts`가 fallback Node/ts-node ESM 실행기에서 확장자 없는 프로젝트 내부 import를 해석하지 못함. 프로젝트 정식 테스트 스크립트는 `tsx`를 사용한다.
- npm registry DNS에 접근할 수 없어 의존성 설치가 완료되지 않았으며, 따라서 정식 `npm test`, `npm run lint`, Vite production build, 브라우저 런타임/스크린샷 검증은 수행하지 못했다.

## 로컬 실행 순서

Node.js 22 이상 및 네트워크 연결이 가능한 개발 환경에서 압축을 풀고 프로젝트 폴더에서 실행한다.

```bash
npm install
npm test
npm run lint
npm run build
npm run dev
```

`.env.example`을 참고해 필요한 서버 환경변수를 `.env.local`에 설정한다. 실제 API 키는 소스코드나 `VITE_*` 공개 변수에 넣지 않는다.

이 보고서는 실행하지 못한 빌드나 브라우저 검증을 통과했다고 주장하지 않는다.
