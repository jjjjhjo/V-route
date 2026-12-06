# GitHub 업로드 안내

이 ZIP은 기존 V.ROUTE 저장소를 업데이트하기 위한 전체 소스 프로젝트입니다.

1. ZIP을 압축 해제합니다.
2. 압축 해제된 프로젝트 폴더 안의 모든 파일과 숨김 파일을 기존 GitHub 저장소 폴더 최상위에 복사합니다.
3. 기존 저장소의 `.git` 폴더는 삭제하거나 교체하지 않습니다.
4. `.env`, `.env.local`, `node_modules`, `dist`는 업로드하지 않습니다. `.gitignore`에 제외 규칙이 포함되어 있습니다.
5. GitHub Desktop에서 변경 파일을 확인하고 Commit 후 Push 합니다.

기존 저장소를 새로 만들 필요가 없습니다. Private 저장소라면 Private 설정을 그대로 유지합니다.

## 업로드 후 실행 확인

```bash
npm install
npm test
npm run lint
npm run build
```

빌드가 성공한 다음 Vercel 배포를 진행합니다. 실제 배포 전에 Vercel 환경변수에 필요한 API 설정이 입력되어 있는지 확인합니다. `.env.example`은 변수명 안내용이며 실제 비밀키를 포함하지 않습니다.
