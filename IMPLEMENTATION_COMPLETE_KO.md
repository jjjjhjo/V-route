# V-Route Sterna / Night Window 추가 구현

## 이번 반영

### Sterna 진입 장면
- `SternaScene.tsx`를 추가하고 WebGL fragment shader로 절차적 3D 구름 볼륨과 동체·주익·미익·엔진으로 구성한 항공기 SDF 메시를 ray-marching 렌더링합니다.
- 포인터 이동에 따른 카메라 시차, 스크롤 진행도에 따른 구름/카메라 이동을 연결했습니다.
- 항공기를 SVG 장식이 아닌 WebGL 3D SDF 메시로 렌더링하고, 포인터/시간에 따른 자세 변화를 적용했습니다.
- WebGL 미지원 환경에서는 기존 CSS 배경과 구름 레이어가 대체 표시됩니다.
- `prefers-reduced-motion`을 존중합니다.

### Night Window 인터랙션
- 기존 합성 그라데이션 풍경만 보여주던 화면을 실제 장소 사진 우선으로 바꿨습니다.
- 기존 `fetchPlacePhoto`를 사용해 장소별 사진을 가져오고, 사진 크레딧을 표시합니다.
- 시간 슬라이더와 5개 시간대 퀵 선택을 연결했습니다.
- 포인터 이동으로 창밖 사진에 미세한 시차를 적용합니다.
- 선택 장소 좌표/이름으로 Google Maps를 여는 기능을 추가했습니다.
- 기존 일정 추가 콜백을 유지하고 Escape 키 닫기를 지원합니다.
- 사진이 없거나 로딩에 실패하면 기존 생성형 풍경 레이어가 대체 표시됩니다.

## 변경 파일
- `src/components/SternaScene.tsx` (신규)
- `src/components/LandingPortal.tsx`
- `src/components/NightWindowExperience.tsx`
- `src/index.css`

## 검증 한계
- 156개 TS/TSX/JS 파일을 TypeScript `transpileModule`로 파싱했으며 구문 오류는 없습니다.
- ZIP 무결성은 별도로 검사합니다.
- 업로드된 원본 프로젝트의 `src/types/kroute.ts`는 `TravelGuideItem`, `CountryTravelGuide`만 export하지만, 프로젝트 다수 파일은 `CountryCode`, `PlaceItem`, `ProvinceItem`, `RouteDay` 등 추가 타입을 import합니다. 이 누락은 원본 ZIP에도 존재합니다.
- 실행 의존성(`react`, `vite`, `tsx`, `vite-plugin-pwa` 등)과 브라우저 테스트 도구가 현재 작업 환경에 설치되어 있지 않아 전체 TypeScript 타입 검사, Vite 프로덕션 빌드, 브라우저/WebGL 실기기 검증은 완료할 수 없습니다.
- Sterna는 Scrolltide의 원본 소스/프롬프트를 복제한 것이 아니라, 공개된 설명을 바탕으로 독립 구현한 WebGL 구름 장면과 3D 원근 항공기 연출입니다.
