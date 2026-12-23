// ─── 그림 / 드로잉 ────────────────────────────────────────────────────────────
export type ToolId = 'pencil' | 'marker' | 'crayon' | 'brush' | 'eraser' | 'bucket';
export type StrokeTool = Exclude<ToolId, 'bucket'>;

export interface Point {
  x: number;
  y: number;
  /** 압력(0~1). 지원 기기에서 필압을 반영한다. */
  p?: number;
}

export interface Stroke {
  id: string;
  tool: StrokeTool;
  color: string;
  /** 캔버스 논리 좌표(1000 기준) 굵기 */
  size: number;
  opacity: number;
  points: Point[];
  /** ink: 따라 그리기 추적 선, color: 색칠 스트로크 */
  kind: 'ink' | 'color';
}

export type CategoryId =
  | 'animals'
  | 'vehicles'
  | 'food'
  | 'plants'
  | 'dinosaurs'
  | 'sea'
  | 'space'
  | 'objects';

export type ThemeId = 'natural' | 'rainbow' | 'pastel' | 'sparkle';

export type ThemeKey =
  | 'main'
  | 'second'
  | 'accent'
  | 'warm'
  | 'deep'
  | 'light'
  | 'bg'
  | 'extra1'
  | 'extra2';

export interface TemplateShape {
  id: string;
  /** SVG path data (1000 × 1000 좌표계) */
  d: string;
  /** 이 도형이 속한 레이어 id (DrawTemplate.layers 기준). 레이어는 그리기 순서만 정한다. */
  layer?: string;
  /** 닫힌 색칠 영역이면 true. 외곽선은 자동으로 그려진다. */
  region?: boolean;
  /** region의 구멍 경로들. 안쪽 영역을 별도 영역으로 칠할 수 있도록 비워 둔다. */
  holes?: string[];
  themeKey?: ThemeKey;
  /** 선 굵기(기본 14) */
  width?: number;
}

/** 그리기 레이어: 색칠 영역과 무관하게 앞뒤(그리는 순서)만 정한다. */
export interface TemplateLayer {
  id: string;
  name: string;
  /** 클수록 앞(위)에 그려진다. */
  z: number;
}

export interface TemplateStep {
  title: string;
  hint: string;
  shapes: TemplateShape[];
}

export interface PaletteTheme {
  id: ThemeId;
  name: string;
  emoji: string;
  description: string;
  colors: Record<ThemeKey, string>;
}

export interface DrawTemplate {
  id: string;
  name: string;
  category: CategoryId;
  emoji: string;
  difficulty: 1 | 2 | 3;
  description: string;
  /** 카드 배경 (tailwind gradient 클래스) */
  bg: string;
  /** 포인트 색 */
  accent: string;
  steps: TemplateStep[];
  /** 그리기 레이어(뒤→앞). 없으면 단계 순서를 그대로 쓴다. */
  layers?: TemplateLayer[];
  themes: PaletteTheme[];
}

export type DrawingOrigin = 'follow' | 'free' | 'template';

export interface DrawingRecord {
  id: string;
  title: string;
  origin: DrawingOrigin;
  templateId?: string;
  themeId?: ThemeId;
  fills: Record<string, string>;
  strokes: Stroke[];
  strokeLog?: Stroke[];
  sparkle: boolean;
  /** 투명 배경 고화질 PNG dataURL */
  rendered: string;
  colorsUsed: string[];
  petId?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── 펫 ───────────────────────────────────────────────────────────────────────
export type GrowthStage = 'baby' | 'child' | 'teen' | 'adult';
export type PetMood = 'idle' | 'walk' | 'happy' | 'eat' | 'drink' | 'bath' | 'play' | 'sleep' | 'pet' | 'celebrate';
export type CareAction = 'feed' | 'water' | 'bath' | 'play' | 'sleep' | 'pet';

export interface CareStats {
  fullness: number;
  cleanliness: number;
  happiness: number;
  energy: number;
}

export type AccessorySlot = 'hat' | 'glasses' | 'necklace' | 'outfit' | 'shoes' | 'wings' | 'ornament';

export interface ItemDef {
  id: string;
  name: string;
  slot: AccessorySlot;
  emoji: string;
  description: string;
  source: '기본' | '모험' | '성장' | '창작';
  bg: string;
}

export interface PetRecord {
  id: string;
  name: string;
  drawingId: string;
  /** 스티커 컷아웃(투명 PNG dataURL) — 아이 그림 원형 유지 */
  image: string;
  createdAt: string;
  xp: number;
  stage: GrowthStage;
  stats: CareStats;
  equipped: Partial<Record<AccessorySlot, string>>;
  careCount: number;
  lastCareAt?: string;
  visitedWorlds: WorldId[];
}

// ─── 집 꾸미기 ────────────────────────────────────────────────────────────────
export type RoomThemeId = 'cream' | 'mint' | 'starry' | 'sunset';
export type LightingId = 'day' | 'cozy' | 'night';

export interface FurnitureDef {
  id: string;
  name: string;
  emoji: string;
  description: string;
  /** 방(100×100) 기준 점유 크기(%) */
  w: number;
  h: number;
  /** 펫이 사용할 때 서는 위치(%) */
  anchor: { x: number; y: number };
  /** 처음부터 보유 */
  unlocked: boolean;
  action: 'sleep' | 'sit' | 'play' | 'light' | 'none';
}

export interface PlacedFurniture {
  instanceId: string;
  furnitureId: string;
  x: number;
  y: number;
  flip?: boolean;
}

export interface RoomState {
  themeId: RoomThemeId;
  lighting: LightingId;
  items: PlacedFurniture[];
}

// ─── 모험 ─────────────────────────────────────────────────────────────────────
export type WorldId = 'coral' | 'space' | 'playground';

export interface DiscoveryDef {
  id: string;
  name: string;
  emoji: string;
  x: number;
  y: number;
  kind: 'friend' | 'item' | 'place';
  /** 발견 시 보여줄 한마디 */
  line: string;
  /** 최초 발견 보상 아이템 */
  rewardItemId?: string;
  /** 모든 장소를 발견하면 주는 선물 */
  hidden?: boolean;
}

export interface WorldDef {
  id: WorldId;
  name: string;
  subtitle: string;
  emoji: string;
  description: string;
  gradient: string;
  accent: string;
  discoveries: DiscoveryDef[];
  miniGame: {
    title: string;
    emoji: string;
    boardEmoji: string[];
    instruction: string;
    targetCount: number;
    rewardItemId: string;
    rewardLabel: string;
  };
  completionItemId: string;
  completionLabel: string;
  storyScene: StoryScene;
  /** 펫이 처음 서 있는 위치 (0~1) */
  petStart: { x: number; y: number };
}

export interface WorldProgress {
  visited: boolean;
  visits: number;
  discoveries: string[];
  minigameDone: boolean;
  completedOnce: boolean;
  collectedBonus: boolean;
}

// ─── 동화책 ───────────────────────────────────────────────────────────────────
export type StoryThemeId = 'magical' | 'warm' | 'brave' | 'silly';
export type StoryWorldId = WorldId | 'home';
export type StoryScene = 'sea' | 'space' | 'playground' | 'home';

export interface StoryPage {
  id: string;
  scene: StoryScene;
  /** 삽화 변형 키 (예: meet-fish, treasure) */
  variant: string;
  text: string;
  companions: string[];
  props: string[];
  /** 선택지 페이지인 경우 선택지 ID */
  choiceId?: string;
}

export interface StoryChoiceOption {
  label: string;
  emoji: string;
  snippet: string;
}

export interface StoryChoice {
  id: string;
  prompt: string;
  pageIndex: number;
  options: [StoryChoiceOption, StoryChoiceOption];
}

export interface StoryDraft {
  title: string;
  petId: string;
  petName: string;
  worldId: StoryWorldId;
  themeId: StoryThemeId;
  pages: StoryPage[];
  choices: StoryChoice[];
}

export interface BookRecord extends StoryDraft {
  id: string;
  createdAt: string;
  /** 선택지 ID → 선택한 옵션 인덱스 */
  selections: Record<string, number>;
}

// ─── 프로필 / 설정 / 메타 ─────────────────────────────────────────────────────
export interface Profile {
  name: string;
  age: number;
  avatar: string;
}

export interface Settings {
  sound: boolean;
  narration: boolean;
  /** 읽어주기 속도 (0.7 ~ 1.3) */
  voiceRate: number;
  /** 하루 이용 시간(분). 0 = 제한 없음 */
  limitMinutes: number;
}

export interface MetaState {
  profile: Profile;
  settings: Settings;
  activePetId: string | null;
  inventory: string[];
  adventure: Record<WorldId, WorldProgress>;
  room: RoomState;
  seeded: boolean;
  onboarded: boolean;
}
