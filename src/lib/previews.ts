import type { DrawTemplate, ThemeId } from '../types';
import { renderSampleTemplate } from './artRenderer';

const cache = new Map<string, string>();

/** 템플릿 카드용 미리보기 이미지 (한 번 만든 뒤 캐시) */
export function getTemplatePreview(template: DrawTemplate, themeId: ThemeId = 'pastel', size = 360): string {
  const key = `${template.id}:${themeId}:${size}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const url = renderSampleTemplate(template, themeId, size);
  cache.set(key, url);
  return url;
}
