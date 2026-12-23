import type { FurnitureDef, LightingId, PlacedFurniture, RoomState, RoomThemeId, WorldId, WorldProgress } from '../types';

export interface RoomThemeDef {
  id: RoomThemeId;
  name: string;
  emoji: string;
  wall: string;
  wallAlt: string;
  floor: string;
  accent: string;
  windowSky: string;
  pattern: 'dots' | 'leaves' | 'stars' | 'arches';
  preview: string;
}

export const ROOM_THEMES: RoomThemeDef[] = [
  {
    id: 'cream',
    name: '크림 하우스',
    emoji: '🏡',
    wall: '#FFF1DE',
    wallAlt: '#FFE7CC',
    floor: '#F1CFA8',
    accent: '#FFB38E',
    windowSky: '#BFE8FF',
    pattern: 'dots',
    preview: 'from-butter-pale to-coral-pale'
  },
  {
    id: 'mint',
    name: '민트 가든',
    emoji: '🌿',
    wall: '#E3F7EF',
    wallAlt: '#D2F0E5',
    floor: '#CBE7D8',
    accent: '#7FD8C0',
    windowSky: '#D6F4FF',
    pattern: 'leaves',
    preview: 'from-mint-pale to-sky-pale'
  },
  {
    id: 'starry',
    name: '별빛 다락방',
    emoji: '🌙',
    wall: '#E9E3FF',
    wallAlt: '#DDD4FB',
    floor: '#CBC2EC',
    accent: '#B49DF0',
    windowSky: '#3C3884',
    pattern: 'stars',
    preview: 'from-lilac-pale to-sky-pale'
  },
  {
    id: 'sunset',
    name: '노을 아틀리에',
    emoji: '🌅',
    wall: '#FFE8DD',
    wallAlt: '#FFD7C8',
    floor: '#F4C3AC',
    accent: '#FF9C82',
    windowSky: '#FFD48A',
    pattern: 'arches',
    preview: 'from-coral-pale to-berry-pale'
  }
];

export const LIGHTINGS: { id: LightingId; name: string; emoji: string; overlay: string; tint: string }[] = [
  { id: 'day', name: '환한 낮', emoji: '☀️', overlay: 'rgba(255,255,255,0)', tint: '#FFF6DA' },
  { id: 'cozy', name: '포근한 오후', emoji: '🌤️', overlay: 'rgba(255,172,96,0.16)', tint: '#FFD59E' },
  { id: 'night', name: '별빛 밤', emoji: '🌙', overlay: 'rgba(38,32,92,0.42)', tint: '#FFE08A' }
];

export interface FurnitureUnlockContext {
  adventure: Record<WorldId, WorldProgress>;
}

export interface FurnitureDefExt extends FurnitureDef {
  /** 특정 모험을 완료해야 해금 */
  requiresWorld?: WorldId;
  unlockHint?: string;
  /** 방 안에서의 시각 크기(가로 %). h는 참고용 */
  visualSize: number;
}

export const FURNITURE: FurnitureDefExt[] = [
  {
    id: 'bed',
    name: '아늑한 침대',
    emoji: '🛏️',
    description: '폭신폭신 이불이 덮인 침대. 누르면 펫이 낮잠을 자요.',
    w: 36,
    h: 24,
    visualSize: 34,
    anchor: { x: 30, y: 68 },
    unlocked: true,
    action: 'sleep'
  },
  {
    id: 'sofa',
    name: '폭신 소파',
    emoji: '🛋️',
    description: '보들보들 소파. 누르면 펫이 폴짝 앉아요.',
    w: 30,
    h: 20,
    visualSize: 28,
    anchor: { x: 69, y: 68 },
    unlocked: true,
    action: 'sit'
  },
  {
    id: 'toybox',
    name: '장난감 상자',
    emoji: '🧸',
    description: '좋아하는 장난감이 가득! 누르면 신나게 놀아요.',
    w: 16,
    h: 16,
    visualSize: 15,
    anchor: { x: 53, y: 75 },
    unlocked: true,
    action: 'play'
  },
  {
    id: 'lamp',
    name: '무드등',
    emoji: '💡',
    description: '방 분위기를 바꾸는 무드등. 누르면 낮과 밤이 바뀌어요.',
    w: 12,
    h: 20,
    visualSize: 12,
    anchor: { x: 77, y: 53 },
    unlocked: true,
    action: 'light'
  },
  {
    id: 'plant',
    name: '화분',
    emoji: '🪴',
    description: '초록초록 화분. 펫이 냄새를 맡아요.',
    w: 14,
    h: 18,
    visualSize: 14,
    anchor: { x: 21, y: 61 },
    unlocked: true,
    action: 'none'
  },
  {
    id: 'table',
    name: '작은 테이블',
    emoji: '🍰',
    description: '간식이 올라간 작은 테이블',
    w: 20,
    h: 16,
    visualSize: 18,
    anchor: { x: 50, y: 69 },
    unlocked: true,
    action: 'none'
  },
  {
    id: 'bookshelf',
    name: '동화 책장',
    emoji: '📚',
    description: '아이의 동화책이 꽂힌 책장',
    w: 18,
    h: 28,
    visualSize: 18,
    anchor: { x: 82, y: 62 },
    unlocked: true,
    action: 'none'
  },
  {
    id: 'shell-rug',
    name: '조개 러그',
    emoji: '🐚',
    description: '산호바다를 완료하면 받는 보들보들 러그',
    w: 24,
    h: 12,
    visualSize: 22,
    anchor: { x: 50, y: 72 },
    unlocked: false,
    requiresWorld: 'coral',
    unlockHint: '산호바다 모험을 완료하면 열려요',
    action: 'none'
  },
  {
    id: 'star-mobile',
    name: '달빛 모빌',
    emoji: '🌙',
    description: '별빛 우주를 완료하면 받는 반짝이는 모빌',
    w: 18,
    h: 22,
    visualSize: 16,
    anchor: { x: 50, y: 52 },
    unlocked: false,
    requiresWorld: 'space',
    unlockHint: '별빛 우주 모험을 완료하면 열려요',
    action: 'none'
  },
  {
    id: 'sandcastle',
    name: '모래성',
    emoji: '🏰',
    description: '놀이터를 완료하면 받는 멋진 모래성',
    w: 22,
    h: 22,
    visualSize: 20,
    anchor: { x: 38, y: 77 },
    unlocked: false,
    requiresWorld: 'playground',
    unlockHint: '신나는 놀이터 모험을 완료하면 열려요',
    action: 'none'
  }
];

export function getFurniture(id?: string | null): FurnitureDefExt | undefined {
  if (!id) return undefined;
  return FURNITURE.find((f) => f.id === id);
}

export function isFurnitureUnlocked(def: FurnitureDefExt, ctx: FurnitureUnlockContext): boolean {
  if (def.unlocked) return true;
  if (!def.requiresWorld) return false;
  return Boolean(ctx.adventure[def.requiresWorld]?.completedOnce);
}

export const DEFAULT_ROOM: RoomState = {
  themeId: 'cream',
  lighting: 'day',
  items: [
    { instanceId: 'f-bed', furnitureId: 'bed', x: 27, y: 68 },
    { instanceId: 'f-sofa', furnitureId: 'sofa', x: 71, y: 69 },
    { instanceId: 'f-lamp', furnitureId: 'lamp', x: 86, y: 44 },
    { instanceId: 'f-plant', furnitureId: 'plant', x: 12, y: 55 },
    { instanceId: 'f-toybox', furnitureId: 'toybox', x: 52, y: 83 }
  ]
};

export function placedFurnitureDefaults(): PlacedFurniture[] {
  return DEFAULT_ROOM.items.map((i) => ({ ...i }));
}

export function getRoomTheme(id: RoomThemeId): RoomThemeDef {
  return ROOM_THEMES.find((t) => t.id === id) ?? ROOM_THEMES[0];
}

export function getLighting(id: LightingId): { id: LightingId; name: string; emoji: string; overlay: string; tint: string } {
  return LIGHTINGS.find((l) => l.id === id) ?? LIGHTINGS[0];
}
