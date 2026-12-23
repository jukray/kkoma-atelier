import type { DrawTemplate, StoryDraft, StoryPage, StoryScene, ThemeId } from '../../types';
import { generateLocalStory, localStoryProvider, suggestStoryTitles } from './storyLocal';
import type {
  ColoringProvider,
  ColoringSuggestion,
  IllustrationProvider,
  StoryGenerateInput,
  StoryProvider
} from './types';

const COLOR_THEME_IDS: ThemeId[] = ['natural', 'rainbow', 'pastel', 'sparkle'];
const ALLOWED_SCENES: StoryScene[] = ['sea', 'space', 'playground', 'home'];

const localColoringProvider: ColoringProvider = {
  id: 'local-palette',
  async suggest(template: DrawTemplate): Promise<ColoringSuggestion[]> {
    return template.themes.map((t) => ({
      themeId: t.id,
      name: t.name,
      emoji: t.emoji,
      description: t.description,
      colors: t.colors
    }));
  }
};

async function fetchJsonWithTimeout(url: string, body: unknown, timeoutMs = 7000): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    if (!res.ok) throw new Error(`AI endpoint error ${res.status}`);
    return (await res.json()) as unknown;
  } finally {
    clearTimeout(timer);
  }
}

/** 원격 동화 결과의 형식을 검증하고 부적절/과도한 텍스트를 정리한다. */
function sanitizeStoryDraft(raw: unknown, input: StoryGenerateInput): StoryDraft {
  const data = raw as Partial<StoryDraft> | null;
  if (!data || !Array.isArray(data.pages) || data.pages.length === 0) {
    return generateLocalStory(input);
  }
  const pages: StoryPage[] = data.pages.slice(0, 8).map((p, i) => ({
    id: typeof p?.id === 'string' ? p.id : `p${i + 1}`,
    scene: ALLOWED_SCENES.includes(p?.scene as StoryScene) ? (p.scene as StoryScene) : 'home',
    variant: typeof p?.variant === 'string' ? p.variant : 'intro',
    text: String(p?.text ?? '').replace(/\s+/g, ' ').trim().slice(0, 220),
    companions: Array.isArray(p?.companions) ? p.companions.slice(0, 4).map(String) : [],
    props: Array.isArray(p?.props) ? p.props.slice(0, 6).map(String) : []
  }));
  if (pages.some((p) => p.text.length === 0)) return generateLocalStory(input);
  return {
    title: String(data.title ?? '').trim().slice(0, 40) || suggestStoryTitles(input)[0],
    petId: input.petId,
    petName: input.petName,
    worldId: input.worldId,
    themeId: input.themeId,
    pages,
    choices: []
  };
}

const remoteStoryUrl = (import.meta.env.VITE_AI_STORY_ENDPOINT as string | undefined)?.trim();
const remoteColorUrl = (import.meta.env.VITE_AI_COLOR_ENDPOINT as string | undefined)?.trim();

const remoteStoryProvider: StoryProvider = {
  id: 'remote-story',
  suggestTitles: (input) => suggestStoryTitles(input),
  async generate(input) {
    if (!remoteStoryUrl) return generateLocalStory(input);
    try {
      const raw = await fetchJsonWithTimeout(remoteStoryUrl, {
        mode: 'children-storybook',
        language: 'ko',
        ...input,
        safety: { audience: 'ages 3-7', blockUnsafe: true }
      });
      return sanitizeStoryDraft(raw, input);
    } catch {
      // 네트워크/서버 오류 시에도 아이는 항상 이야기를 만들 수 있어야 한다.
      return generateLocalStory(input);
    }
  }
};

const remoteColoringProvider: ColoringProvider = {
  id: 'remote-coloring',
  async suggest(template) {
    if (!remoteColorUrl) return localColoringProvider.suggest(template);
    try {
      const raw = (await fetchJsonWithTimeout(remoteColorUrl, {
        templateId: template.id,
        palette: template.themes
      })) as { suggestions?: ColoringSuggestion[] } | null;
      const valid = (raw?.suggestions ?? []).filter((s) => COLOR_THEME_IDS.includes(s.themeId));
      return valid.length > 0 ? valid : localColoringProvider.suggest(template);
    } catch {
      return localColoringProvider.suggest(template);
    }
  }
};

const localIllustrationProvider: IllustrationProvider = {
  id: 'local-composite',
  async plan(draft) {
    return draft.pages;
  }
};

export const coloringProvider: ColoringProvider = remoteColorUrl
  ? remoteColoringProvider
  : localColoringProvider;
export const storyProvider: StoryProvider = remoteStoryUrl ? remoteStoryProvider : localStoryProvider;
export const illustrationProvider: IllustrationProvider = localIllustrationProvider;

export const aiMode = {
  story: storyProvider.id,
  coloring: coloringProvider.id,
  illustration: illustrationProvider.id,
  usesRemote: Boolean(remoteStoryUrl || remoteColorUrl)
};
