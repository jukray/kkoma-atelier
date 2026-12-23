import type { CategoryId, DrawTemplate, TemplateShape, ThemeId, ThemeKey } from '../../types';
import { animalTemplates } from './animals';
import { vehicleTemplates } from './vehicles';
import { foodTemplates } from './food';
import { plantTemplates } from './plants';
import { dinosaurTemplates } from './dinosaurs';
import { seaTemplates } from './sea';
import { spaceTemplates } from './space';
import { objectTemplates } from './objects';

export interface CategoryDef {
  id: CategoryId;
  name: string;
  emoji: string;
  tint: string;
  chip: string;
}

export const CATEGORIES: CategoryDef[] = [
  { id: 'animals', name: '동물', emoji: '🐱', tint: 'from-coral-pale to-butter-pale', chip: 'bg-coral-soft text-coral-deep' },
  { id: 'sea', name: '바다 친구', emoji: '🐠', tint: 'from-sky-pale to-mint-pale', chip: 'bg-sky-soft text-sky-deep' },
  { id: 'dinosaurs', name: '공룡', emoji: '🦕', tint: 'from-mint-pale to-butter-pale', chip: 'bg-mint-soft text-mint-deep' },
  { id: 'space', name: '우주', emoji: '🚀', tint: 'from-lilac-pale to-sky-pale', chip: 'bg-lilac-soft text-lilac-deep' },
  { id: 'vehicles', name: '탈것', emoji: '🚗', tint: 'from-butter-pale to-sky-pale', chip: 'bg-butter-soft text-ink' },
  { id: 'food', name: '음식', emoji: '🍓', tint: 'from-berry-pale to-coral-pale', chip: 'bg-berry-soft text-berry-deep' },
  { id: 'plants', name: '식물', emoji: '🌻', tint: 'from-butter-pale to-mint-pale', chip: 'bg-mint-soft text-mint-deep' },
  { id: 'objects', name: '생활', emoji: '🏠', tint: 'from-mint-pale to-coral-pale', chip: 'bg-lilac-soft text-lilac-deep' }
];

export const TEMPLATES: DrawTemplate[] = [
  ...animalTemplates,
  ...seaTemplates,
  ...dinosaurTemplates,
  ...spaceTemplates,
  ...vehicleTemplates,
  ...foodTemplates,
  ...plantTemplates,
  ...objectTemplates
];

export function getTemplate(id?: string | null): DrawTemplate | undefined {
  if (!id) return undefined;
  return TEMPLATES.find((t) => t.id === id);
}

export function getCategory(id: CategoryId): CategoryDef {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

/** 모든 단계의 도형을 순서대로 펼친다 */
export function allShapes(template: DrawTemplate): TemplateShape[] {
  return template.steps.flatMap((s) => s.shapes);
}

/** 도형의 레이어 z값. 레이어가 없으면 0. */
export function shapeLayerZ(template: DrawTemplate, shape: TemplateShape): number {
  if (!shape.layer) return 0;
  return template.layers?.find((l) => l.id === shape.layer)?.z ?? 0;
}

/**
 * 레이어 순서(뒤→앞)로 정렬한 전체 도형.
 * 레이어는 '그리기 순서'만 정하고, 색칠 영역(region)과는 별개다.
 * 같은 레이어 안에서는 템플릿에 적힌 순서를 지킨다.
 */
export function orderedShapes(template: DrawTemplate): TemplateShape[] {
  const shapes = allShapes(template);
  if (!template.layers?.length) return shapes;
  return shapes
    .map((shape, index) => ({ shape, index, z: shapeLayerZ(template, shape) }))
    .sort((a, b) => a.z - b.z || a.index - b.index)
    .map((entry) => entry.shape);
}

/** 색칠 가능한 닫힌 영역 목록 (뒤→앞 순서) */
export function templateRegions(template: DrawTemplate): TemplateShape[] {
  return orderedShapes(template).filter((s) => s.region);
}

/** 테마 ID로 영역별 색상 맵 생성 */
export function themeFills(template: DrawTemplate, themeId: ThemeId): Record<string, string> {
  const theme = template.themes.find((t) => t.id === themeId) ?? template.themes[0];
  const fills: Record<string, string> = {};
  for (const region of templateRegions(template)) {
    const key: ThemeKey = region.themeKey ?? 'main';
    fills[region.id] = theme.colors[key];
  }
  return fills;
}

/** 템플릿의 기본(테마 없는) 색칠: main 색만 살짝 채워 미리보기용 */
export function previewFills(template: DrawTemplate): Record<string, string> {
  return themeFills(template, 'natural');
}

export { CATEGORY_THEMES } from './themes';
export { makeKit, circleD, ellipseD, roundRectD, starD } from './helpers';
