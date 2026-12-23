import type { PaletteTheme, StoryDraft, StoryThemeId, StoryWorldId, ThemeId } from '../../types';
import type { DrawTemplate } from '../../types';

export interface StoryGenerateInput {
  petId: string;
  petName: string;
  worldId: StoryWorldId;
  themeId: StoryThemeId;
  /** 선택지 ID → 옵션 인덱스(0 | 1). 없으면 0으로 구성한다. */
  selections?: Record<string, number>;
  /** 아이가 직접 정한 제목. 없으면 자동 제안 제목을 쓴다. */
  title?: string;
}

export interface ColoringSuggestion {
  themeId: ThemeId;
  name: string;
  emoji: string;
  description: string;
  colors?: PaletteTheme['colors'];
}

/** AI 자동 배색 어댑터 */
export interface ColoringProvider {
  id: string;
  suggest(template: DrawTemplate): Promise<ColoringSuggestion[]>;
}

/** AI 동화 생성 어댑터 */
export interface StoryProvider {
  id: string;
  suggestTitles(input: Pick<StoryGenerateInput, 'petName' | 'worldId' | 'themeId'>): string[];
  generate(input: StoryGenerateInput): Promise<StoryDraft>;
}

/** 삽화 생성 어댑터 — 기본은 펫 컷아웃 + 장면 합성, 원격에서는 장면별 이미지를 생성한다. */
export interface IllustrationProvider {
  id: string;
  /** 페이지 설명을 바탕으로 삽화 계획을 반환한다. */
  plan(draft: StoryDraft): Promise<StoryDraft['pages']>;
}
