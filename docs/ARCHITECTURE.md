# 꼬마 아틀리에 — 아키텍처 & 화면 설계

> **한 문장 정의**: 아이가 직접 그린 그림이 펫이 되고, 함께 성장하고 모험하며, 마침내 자기만의 동화책의 주인공이 되는 창작·성장·모험 플랫폼.

---

## 1. 설계 원칙

1. **그림이 중심(Artwork-centric)**: 모든 경험은 `DrawingRecord`에서 출발한다. 그림 → 색칠 → 펫 → 돌봄/성장 → 꾸미기 → 모험 → 동화책이 같은 ID 체인으로 이어진다.
2. **아이 중심 UX**: 읽지 못하는 아이도 아이콘·색·큰 터치 영역(최소 52px)으로 이해한다. 파괴적 동작은 확인 단계를 두거나 부모 영역으로 분리한다.
3. **부정적 피드백 없음**: 펫은 방치해도 아프거나 죽거나 슬퍼하지 않는다. 상태 수치는 돌봄을 통해 즐겁게 채워지는 값이며, 오프라인 동안 감소하지 않는다.
4. **로컬 우선(Local-first) + 오프라인**: 그림 원본과 상태는 IndexedDB에 저장한다. PWA 서비스 워커가 앱 셸과 폰트를 캐시해 오프라인에서도 그리기·저장·감상이 가능하다.
5. **AI는 선택, 교체 가능**: AI 배색·동화 생성·삽화는 `src/services/ai/`의 인터페이스 뒤에 숨긴다. 기본은 결정적 로컬 프로바이더이며, 환경변수 설정 시 원격 프로바이더로 교체된다.
6. **안전한 기본값**: 광고·결제·채팅·커뮤니티·외부 링크 없음. 외부 공유는 부모 메뉴에서만 명시적으로 수행한다.

---

## 2. 시스템 아키텍처

```
┌──────────────────────────── iOS Safari / PWA (standalone) ────────────────────────────┐
│  React 19 + TypeScript + Vite + Tailwind CSS                                          │
│                                                                                       │
│  app/            라우터, 전역 Provider(AppProvider), 화면 가드(보호자 확인/이용시간)       │
│  pages/          Home, DrawHub, FollowDrawing, ColoringStudio, FreeDrawing,            │
│                  ArtworkComplete, Gallery, Pets, PetCreate, PetRoom, House,            │
│                  AdventureMap, AdventureWorld, StoryLibrary, StoryWizard, StoryReader, │
│                  ParentDashboard                                                       │
│  components/     ArtStage(Canvas 엔진), PetSprite, AccessoryLayer, RoomScene,           │
│                  AdventureScene, StoryIllustration, UI 프리미티브                          │
│  domain/         템플릿(24종), 펫 성장 규칙, 아이템, 가구, 모험 세계, 이야기 블루프린트        │
│  lib/            artRenderer(Canvas 2D), raster(flood fill), audio, speech, backup      │
│  services/ai/    ColoringProvider · StoryProvider · IllustrationProvider (Local/Remote) │
│  store/          IndexedDB 저장소 + AppContext (그림/펫/방/모험/동화/설정)                 │
└───────────────────────────────────────────────────────────────────────────────────────┘
                 │ (선택) 원격 어댑터: VITE_AI_*_ENDPOINT / Supabase 어댑터
                 ▼
        Supabase(PostgreSQL + Storage) · OpenAI/이미지 생성 API (Phase 4 확장)
```

### 2.1 데이터 저장

| 저장소 | 내용 | 이유 |
|---|---|---|
| IndexedDB `kkoma-atelier` | `drawings`, `pets`, `books`, `meta(room, progress, inventory, profile, settings)` | 큰 PNG dataURL·스트로크 배열을 오프라인에서도 안정적으로 보관 |
| `localStorage` | 온보딩/사용 시간 카운터(당일), 설치 안내 닫기 | 가볍고 동기적인 설정값 |
| 서비스 워커 캐시 | 앱 셸, 폰트, 아이콘 | 오프라인 실행 |

### 2.2 그림 데이터 모델

```ts
interface DrawingRecord {
  id: string;
  title: string;
  origin: 'follow' | 'free' | 'template';   // 따라 그리기 / 자유 그리기 / 색칠공부에서 시작
  templateId?: string;                       // 템플릿 기반일 때
  themeId?: string;                          // AI 자동 배색 테마
  fills: Record<string, string>;             // 색칠 영역 ID → 색상 (영역 정보)
  strokes: Stroke[];                         // 아이가 직접 그린 벡터 스트로크(따라 그리기 + 색칠)
  strokeLog?: Stroke[];                      // 자유 그리기의 원본 스트로크 아카이브
  sparkle: boolean;                          // 반짝이는 테마 효과
  rendered: string;                          // 투명 배경 고화질 PNG (1400px)
  colorsUsed: string[];                      // 사용한 색상 목록
  petId?: string;                            // 펫으로 변환된 정보
  createdAt: string; updatedAt: string;
}
```

`Stroke`는 `tool(pencil|marker|crayon|brush|eraser)`, `color`, `size`, `opacity`, `points[{x,y}]`, `kind('ink'|'color')`를 가진다. 템플릿은 닫힌 `region` 도형과 `line` 도형을 단계별로 정의하므로, 같은 데이터로 (1) 단계별 가이드 애니메이션, (2) 영역 기반 페인트통, (3) 영역 보호 클리핑, (4) 고화질 렌더링이 모두 가능하다.

템플릿 도형은 **레이어**와 **색칠 영역**을 분리해서 다룬다.

- **레이어(`layer`)**: 그리기 순서(앞/뒤)만 정한다. `DrawTemplate.layers`에 z 순서가 선언되고, 가이드와 합성 렌더링은 레이어 순서대로 그려서 앞 레이어가 뒤 레이어의 선을 자연스럽게 가린다. 레이어는 색칠 영역과 무관하다.
- **색칠 영역(`region`)**: 색칠 가능한 닫힌 영역. 한 레이어 안에 여러 영역이 있을 수 있다(예: 고양이 귀 바깥/안쪽). 바깥 영역에 `holes`로 안쪽 경로를 비워 두면(evenodd) 안쪽과 바깥쪽을 각각 독립된 영역으로 칠할 수 있다.

### 2.3 렌더링 파이프라인 (`lib/artRenderer.ts`)

1. 영역 채움(region fills) → 2. 외곽선(line art) → 3. 아이 스트로크(색칠 스트로크는 실루엣 Path2D로 클립) → 4. 반짝임 장식.
- 캔버스 논리 좌표계 1000×1000, 출력 1400px.
- 페인트통: 위상 순서 역방향으로 `ctx.isPointInPath(Path2D)` 히트 테스트 → 해당 영역 색 변경.
- 지우개: 템플릿에서는 영역 탭 시 채움 제거, 드래그 시 아이 스트로크 레이어에 `destination-out`.
- 자유 그리기: 단일 래스터 캔버스 + 스캔라인 flood fill + 스냅샷 기반 undo/redo, 원본 스트로크 로그 별도 보관.
- 펫 컷아웃: 투명 PNG 가장자리에 흰색 스티커 테두리를 합성하고 바운딩 박스로 크롭 → 어떤 배경에서도 "아이 그림 그대로" 살아 움직인다.

### 2.4 AI 어댑터 (`services/ai/`)

| 인터페이스 | 로컬 구현(기본) | 원격 확장 |
|---|---|---|
| `ColoringProvider.suggest(template)` | 템플릿별 4테마(자연/알록달록/파스텔/반짝이) 팔레트 | `VITE_AI_COLOR_ENDPOINT` |
| `StoryProvider.generate(input)` | 세계×테마 블루프린트 + 아이 선택지 조합 | `VITE_AI_STORY_ENDPOINT` (실패 시 로컬 폴백) |
| `IllustrationProvider.plan(story)` | 장면 설명 + 펫 컷아웃 합성 일러스트 | 장면 이미지 생성 엔드포인트 |

원격 프로바이더는 부적절 콘텐츠 필터와 타임아웃을 갖추고, 실패해도 로컬 결과로 자연스럽게 폴백한다.

---

## 3. 화면 구조 (Information Architecture)

```
/ (온보딩: 첫 실행 시 프로필 설정, 건너뛰기 가능)
└─ 홈 (중앙: 살아 움직이는 펫 / 2×2 큰 그림 메뉴 / 하단 4 도크)
   ├─ /draw                  그림 그리기 허브 (카테고리 8종 × 템플릿 24종 + 자유 그리기)
   │   ├─ /draw/follow/:id   따라 그리기 (단계 애니메이션, 일시정지/반복, 가이드 투명도, 진행도)
   │   ├─ /draw/color/draft  색칠공부 (6가지 도구, 브러시/투명도, 팔레트, AI 배색, undo/redo, zoom)
   │   │   └─ /draw/complete/:id  완성 축하 · 이름 짓기 · 저장 · 펫 만들기
   │   ├─ /draw/free         자유 그리기 (같은 도구 + 페인트통 + 지우개 + 저장)
   │   └─ /draw/edit/:id     저장한 그림 이어서 꾸미기
   ├─ /gallery               나의 그림 (검색/필터/이어 꾸미기/펫 만들기/부모 삭제)
   ├─ /pets                  나의 펫 (목록, 대표 펫 변경)
   │   └─ /pets/new/:drawingId  그림 → 펫 탄생 연출 · 이름 짓기
   │       └─ /pets/:petId   펫 키우기 (돌봄 6종, 상태, 성장 단계, 액세서리)
   ├─ /house                 나의 집 (테마/조명/벽지, 가구 추가·이동·치우기, 가구 사용 연출)
   ├─ /adventure             모험 지도 (산호바다 / 별빛 우주 / 신나는 놀이터)
   │   └─ /adventure/:worldId  탐험(터치 이동), 숨은 친구·물건, 미니게임, 보상 아이템
   ├─ /stories               동화책 보관함 (내 도서관)
   │   ├─ /stories/new       동화책 만들기 (주인공→장소→테마→제목→선택지→완성)
   │   └─ /stories/read/:id  동화책 읽기 (페이지 넘김, 읽어주기, 선택지)
   └─ /parent                부모 메뉴 (보호자 수학 관문 → 프로필/관리/백업/소리·음성/개인정보/이용 시간)
```

### 3.1 홈
- 상단: 아이 아바타·인사, 소리 토글, 보호자 열쇠 버튼.
- 중앙: 활성 펫이 방 안을 자유롭게 돌아다니며 탭에 하트로 반응. 현재 성장 단계·착용 아이템 표시.
- 메뉴: 그림 그리기 / 펫 키우기 / 모험 떠나기 / 나의 동화책 — 큰 일러스트 타일.
- 도크: 나의 그림 / 나의 펫 / 나의 집 / 동화책 보관함.

### 3.2 핵심 화면 흐름
- **따라 그리기 → 색칠 → 완성 → 펫**: 가이드 펜으로 추적한 `ink` 스트로크가 색칠 화면으로 이어지고, AI 배색(선택) 또는 직접 색칠 후 투명 PNG 저장 → 펫 탄생 연출에서 스티커 컷아웃으로 변환 → 이름 짓기 → 성장 시작.
- **돌봄 루프**: 밥/물/씻기/놀기/잠/쓰다듬기 각각 전용 모션·효과음·상태 변화·경험치. 경험치는 상호작용으로만 얻고, 단계(아기→어린이→청소년→어른) 달성 시 축하 및 아이템 보상.
- **모험 루프**: 장소를 산책하며 숨은 친구/물건 발견, 미니게임 완료 → 아이템 해금 → 꾸미기와 동화책에 반영.
- **동화 루프**: 방문한 모험 장소만 선택 가능, 아이의 선택지가 문장에 반영, 펫 원본 컷아웃이 모든 페이지 삽화에 등장.

---

## 4. Phase 계획과 구현 상태

| Phase | 내용 | 상태 |
|---|---|---|
| **Phase 1** | 모바일 홈, 따라 그리기, 자유 드로잉, 색칠공부, 저장·이름 짓기, 펫 등록, 기본 애니메이션, 밥·씻기·잠자기 | ✅ 구현 |
| **Phase 2** | 성장 시스템, 옷·액세서리, 펫의 집, 가구 배치·사용, 아이템 획득 | ✅ 구현 |
| **Phase 3** | 산호바다·별빛 우주·놀이터, 인터랙션, 미니게임, 보상 | ✅ 구현 |
| **Phase 4** | 동화 생성, 펫 외형 유지 삽화, 읽어주기, 보관함 | ✅ 구현 (로컬 AI 어댑터) |
| **확장** | Supabase 동기화, 원격 LLM/이미지 생성, 다중 아이 프로필, iPad/PC 레이아웃 최적화 | 🔜 어댑터/반응형 구조 준비됨 |

---

## 5. 품질·안전 체크리스트

- [x] 모든 버튼이 실제 상태/화면/기능에 연결됨
- [x] iPhone Safari: `viewport-fit=cover`, `safe-area`, `touch-action: none`, 포인터 이벤트 우선, 100dvh
- [x] PWA: manifest, 아이콘, 오프라인 서비스 워커, 홈 화면 추가 메타 태그
- [x] IndexedDB 저장 + JSON 백업/복원
- [x] 광고·결제·채팅·외부 링크·커뮤니티 없음
- [x] 보호자 관문(수학 문제) 없는 부모 메뉴/삭제 접근 차단
- [x] 이용 시간 제한 및 부드러운 종료 안내
- [x] 펫 방치 페널티 없음
- [x] 샘플 그림 24종 + 샘플 펫/그림/동화/모험 기록 시드
