# V.ROUTE GitHub 업데이트용 전체 프로젝트

이번 패키지는 기존 V.ROUTE 코드베이스에 시네마틱 랜딩/탐색 UI 개편과 필리핀 연결 수정을 포함한다.

## 디자인 반영

- 기존 랜딩 시작 위치가 이전 스크롤 위치에 고정되던 문제를 방지하고 첫 진입을 Departure 첫 장면으로 초기화
- 신규 항공기·구름 WebP 비주얼을 사용하는 풀스크린 Departure 화면
- 좌측 스토리·검색과 우측 대형 지구본/평면 지도·국가 패널로 재구성한 Destination Atlas
- 어두운 구형 지도와 밝은 국가 핀/라벨, 모바일 1열 레이아웃
- 별도 풀스크린 Night Window 창가/도시 장면
- 기존 Explore·장소 상세·일정·공유 화면에 네이비 글라스 시각 체계
- PWA 테마 색상 및 WebP asset precache 반영

## 기능 보존

국가별 데이터, 국가 레지스트리, 장소 상세, 검색, 지도/핀 선택, 일정 저장·편집, 경로 최적화, 캘린더 내보내기, 공유 및 기존 예약 링크/외부 링크 처리 로직은 기존 컴포넌트를 재사용한다. 필리핀 5개 지역·100개 장소 및 보홀 ID 충돌 수정본을 포함한다.

## GitHub 반영

1. ZIP 압축을 해제한다.
2. 내부 프로젝트 파일과 숨김 파일을 기존 저장소 루트에 복사한다.
3. 기존 저장소의 `.git` 폴더를 유지한다.
4. `.env`, `.env.local`, `node_modules`, `dist`, `dev-dist`, `.aistudio`는 올리지 않는다.
5. GitHub Desktop에서 변경 파일을 확인하고 Commit 후 Push 한다.

## 로컬 검증

Node.js 20 이상에서 다음을 실행한다.

```bash
npm install
npm test
npm run lint
npm run build
npm run dev
```

현재 실행 환경에서는 npm 의존성 설치가 시간 초과되어 전체 React 테스트와 Vite production build를 완료하지 못했다. 정적 구문/CSS 검사와 API 보안·지형 테스트 결과는 `VROUTE_DESIGN_UPDATE_KO.md`에 기록했다. 따라서 이 프로젝트를 실제 운영 배포 전 검증 없이 프로덕션에 바로 교체하는 것은 권장하지 않는다.
