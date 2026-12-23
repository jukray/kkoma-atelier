# 꼬마 아틀리에 (kkoma-atelier)

아이(3~7세)가 그린 그림이 살아 움직이는 창작·성장·모험 플랫폼입니다.

## 실행하기

```bash
npm install
npm run dev      # 개발 서버 (http://localhost:5199)
npm run build    # 프로덕션 빌드 → dist/
npm run preview  # 빌드 결과 미리보기
npm run typecheck
npm run icons    # PWA 아이콘 재생성
```

## 배포 (GitHub Pages)

이 저장소는 GitHub Actions 워크플로우(`.github/workflows/deploy.yml`)를 통해
GitHub Pages에 자동 배포됩니다. 기본 브랜치가 `main`이고, 저장소 이름이
`kkoma-atelier`이므로 `vite.config.ts`의 `base`가 `/kkoma-atelier/`로 설정돼 있습니다.

배포 후 저장소 **Settings → Pages**에서 Source를 **GitHub Actions**로 선택하면 됩니다.

- 사이트 URL: `https://jukray.github.io/kkoma-atelier/`
- PWA로 설치하려면 사파리에서 해당 URL 열고 "공유 → 홈 화면에 추가"를 하면 됩니다.
- 모든 데이터(그림·펫·동화책)는 기기의 IndexedDB에 저장되므로, 오프라인에서도 동작합니다.
- 백업은 부모님 메뉴(부모 확인 후)에서 JSON 파일로 내보낼 수 있습니다.

## 문서

설계 문서는 `docs/ARCHITECTURE.md`를 참고하세요.
# kkoma-atelier
# kkoma-atelier
# kkoma-atelier
# kkoma-atelier
# kkoma-atelier
# kkoma-atelier
# kkoma-atelier
