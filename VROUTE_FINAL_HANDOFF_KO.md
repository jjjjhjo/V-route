# V.ROUTE GitHub 업데이트 프로젝트

이 패키지는 기존 V.ROUTE 저장소를 갱신하기 위한 전체 소스 프로젝트다. 압축 해제 후 최상위 프로젝트 파일을 기존 GitHub 저장소 루트에 복사해 사용한다.

## 디자인 적용

- 풀스크린 Departure 화면으로 랜딩 첫 화면 재구성
- 항공기·구름·비행 경로·포인터 반응형 장면 및 Day Sky / Night Window 전환
- Destination Atlas 데스크톱 2열 / 모바일 1열 레이아웃
- 기존 국가 지구본·평면 지도·국가 선택·검색 기능 유지
- 별도의 Night Window 야간 도시 및 창문형 장면 추가
- 탐색·장소 상세·일정·공유 화면에 시네마틱 다크 글라스 시각 체계 적용
- 필리핀 국가 진입·검색·개요 지도 연결 및 보홀 장소 ID 중복 수정

## GitHub 업데이트 방법

1. ZIP을 압축 해제한다.
2. 압축 내부의 모든 프로젝트 파일과 숨김 파일을 기존 저장소 폴더 최상위에 복사한다.
3. 기존 저장소의 `.git` 폴더는 유지한다.
4. `.env` 또는 실제 API 키 파일은 복사하지 않는다.
5. GitHub Desktop에서 변경 파일을 확인하고 Commit 후 Push 한다.

자세한 절차는 `GITHUB_UPLOAD_GUIDE_KO.md`를 참조한다.

## 로컬 실행

Node.js 20 이상 환경에서 프로젝트 루트에서 실행한다.

```bash
npm install
npm test
npm run lint
npm run build
npm run dev
```

## 환경 설정

`.env.example`을 `.env.local`로 복사하고 프로젝트에서 사용하는 실제 환경변수를 로컬 또는 Vercel Project Settings에 설정한다. `.env`, `.env.local`, API 키 및 인증정보는 GitHub에 올리지 않는다.

## 참고

이 실행 환경에서는 npm 패키지 저장소 접속이 시간 초과되어 의존성 설치 및 실제 Vite production build를 실행할 수 없었다. 소스 프로젝트, `package.json`, `bun.lock`, Vite 및 Vercel 설정은 패키지에 포함했다. 로컬에서 위 명령을 실행해 빌드 성공을 확인한 뒤 배포한다.
