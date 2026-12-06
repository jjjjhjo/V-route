# V.ROUTE — GitHub → Google AI Studio 적용 안내

## 업로드 순서
1. 이 ZIP을 압축 해제합니다.
2. 압축 해제한 프로젝트의 파일과 폴더 전체를 GitHub 저장소 루트에 업로드합니다. `src/`, `public/`, `api/`, `package.json`, `vite.config.ts`, `tsconfig.json`이 저장소 최상위에 있어야 합니다.
3. GitHub 저장소를 Google AI Studio의 Build 프로젝트에서 가져옵니다.
4. 아래의 `AI_STUDIO_BUILD_PROMPT_KO.txt` 내용을 Build 채팅에 그대로 붙여넣고 실행합니다.
5. Preview에서 최초 진입, 국가 선택, 장소 상세, 일정 추가, 필리핀 지역 진입을 직접 확인합니다.

## 주의
- `.env`와 실제 API 키는 GitHub에 올리지 않습니다. 필요한 경우 AI Studio의 Secrets/환경변수 설정에서 서버 측 변수로 등록합니다.
- `.env.example`은 변수 이름과 설명만 포함하는 템플릿입니다.
- 이 소스는 기존 Vite + React 프로젝트입니다. 단순 프롬프트 생성이 아니라 기존 저장소를 수정하는 방식으로 작업해야 합니다.
- 현재 전달본은 이 환경에서 패키지 설치 및 브라우저 Preview까지 검증하지 못했습니다. 따라서 빌드/미리보기 성공을 보증하는 완료본으로 오인하지 말고, 아래 지시문으로 AI Studio에서 실제 실행 검증을 마쳐야 합니다.
