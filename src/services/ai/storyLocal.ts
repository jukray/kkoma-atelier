import type { StoryChoice, StoryDraft, StoryPage, StoryScene, StoryThemeId, StoryWorldId } from '../../types';
import type { StoryGenerateInput, StoryProvider } from './types';

export const STORY_THEME_OPTIONS: {
  id: StoryThemeId;
  name: string;
  emoji: string;
  description: string;
  preview: string;
}[] = [
  { id: 'magical', name: '신비한 이야기', emoji: '✨', description: '반짝반짝 마법 같은 모험이 펼쳐져요', preview: 'from-lilac-soft to-sky-soft' },
  { id: 'warm', name: '포근한 이야기', emoji: '🧸', description: '햇살처럼 마음이 따뜻해지는 이야기', preview: 'from-butter-soft to-coral-soft' },
  { id: 'brave', name: '용감한 이야기', emoji: '🦸', description: '한 뼘 더 씩씩해지는 모험 이야기', preview: 'from-mint-soft to-sky-soft' },
  { id: 'silly', name: '웃음 가득 이야기', emoji: '🎉', description: '빵빵 터지는 웃음이 가득한 이야기', preview: 'from-coral-soft to-berry-soft' }
];

interface ThemeMeta {
  titleWord: string;
  opening: string;
  closing: string;
}

const THEME_META: Record<StoryThemeId, ThemeMeta> = {
  magical: {
    titleWord: '신비한',
    opening: '반짝반짝 별가루가 흩날리는 날,',
    closing: '꿈같이 신비로운 하루였어요.'
  },
  warm: {
    titleWord: '포근한',
    opening: '햇살이 몽글몽글 따뜻한 날,',
    closing: '마음이 포근포근해지는 하루였어요.'
  },
  brave: {
    titleWord: '용감한',
    opening: '가슴이 두근두근 콩닥콩닥 뛰는 날,',
    closing: '오늘 하루, 한 뼘 더 씩씩해졌어요.'
  },
  silly: {
    titleWord: '신나는',
    opening: '웃음이 빵빵 터지는 신나는 날,',
    closing: '배가 아플 만큼 즐거운 하루였어요.'
  }
};

interface WorldBlueprint {
  placeName: string;
  placeDir: string;
  placeShort: string;
  titleCore: string;
  coverEmoji: string;
  scene: StoryScene;
  introProps: string[];
  friend: { text: (name: string) => string; companions: string[]; props: string[] };
  play: { text: (name: string) => string; companions: string[]; props: string[] };
  discover: [
    { companions: string[]; props: string[] },
    { companions: string[]; props: string[] }
  ];
}

const BLUEPRINTS: Record<StoryWorldId, WorldBlueprint> = {
  coral: {
    placeName: '산호바다',
    placeDir: '산호바다로',
    placeShort: '바닷속',
    titleCore: '바닷속 여행',
    coverEmoji: '🐠',
    scene: 'sea',
    introProps: ['🫧', '🐚', '🌟'],
    friend: {
      text: (name) => `${name} 친구는 예쁜 물고기 루비를 만났어요. "같이 헤엄치자!" 루비가 꼬리를 살랑였어요.`,
      companions: ['🐠'],
      props: ['🫧', '🐚', '🪸']
    },
    play: {
      text: (name) => `${name} 친구는 친구들과 보글보글 거품 놀이를 하며 신나게 놀았어요.`,
      companions: ['🐠', '🐢'],
      props: ['🫧', '🫧', '🪸', '⭐']
    },
    discover: [
      { companions: [], props: ['🎁', '🪙', '✨', '🐚'] },
      { companions: ['🐠', '🐢'], props: ['🎵', '🎶', '🫧'] }
    ]
  },
  space: {
    placeName: '별빛 우주',
    placeDir: '별빛 우주로',
    placeShort: '별빛 우주',
    titleCore: '별빛 우주 대모험',
    coverEmoji: '🪐',
    scene: 'space',
    introProps: ['✨', '⭐', '🪐'],
    friend: {
      text: (name) => `${name} 친구는 반짝반짝 별을 모으다가 뿡뿡 외계인을 만났어요. "뿡뿡! 같이 놀자!"`,
      companions: ['👾'],
      props: ['⭐', '✨', '🪐']
    },
    play: {
      text: (name) => `${name} 친구는 무지개 행성에서 친구들과 별춤을 추며 신나게 놀았어요.`,
      companions: ['👾', '⭐'],
      props: ['🪐', '✨', '💫']
    },
    discover: [
      { companions: [], props: ['💎', '✨', '🪐'] },
      { companions: ['👾'], props: ['🎵', '⭐', '💫'] }
    ]
  },
  playground: {
    placeName: '신나는 놀이터',
    placeDir: '신나는 놀이터로',
    placeShort: '놀이터',
    titleCore: '놀이터 소풍',
    coverEmoji: '🛝',
    scene: 'playground',
    introProps: ['🎈', '☁️', '🌼'],
    friend: {
      text: (name) => `${name} 친구는 토리를 만나 사이좋게 인사를 했어요. "같이 놀자!" 토리가 방긋 웃었어요.`,
      companions: ['🐰'],
      props: ['🌈', '🎈', '🌼']
    },
    play: {
      text: (name) => `${name} 친구는 미끄럼틀도 타고 그네도 타며 하루 종일 신나게 놀았어요.`,
      companions: ['🐰'],
      props: ['🛝', '🎈', '🌈', '⚖️']
    },
    discover: [
      { companions: [], props: ['🎁', '✨', '🎈'] },
      { companions: ['🐰'], props: ['🎵', '🎶', '🌈'] }
    ]
  },
  home: {
    placeName: '우리 집',
    placeDir: '우리 집으로',
    placeShort: '우리 집',
    titleCore: '우리 집 이야기',
    coverEmoji: '🏠',
    scene: 'home',
    introProps: ['🏠', '🧸', '💛'],
    friend: {
      text: (name) => `${name} 친구는 폭신한 소파에 앉아 제일 좋아하는 장난감을 꺼냈어요.`,
      companions: ['🧸'],
      props: ['🛋️', '🧸', '📚']
    },
    play: {
      text: (name) => `${name} 친구는 좋아하는 간식을 먹고 포근한 이불 속에서 뒹굴뒹굴 놀았어요.`,
      companions: ['🧸'],
      props: ['🛏️', '🍪', '💛']
    },
    discover: [
      { companions: [], props: ['🎁', '🧸', '✨'] },
      { companions: ['🧸'], props: ['🎵', '🎶', '💛'] }
    ]
  }
};

export function storyWorldName(worldId: StoryWorldId): string {
  return BLUEPRINTS[worldId].placeName;
}

export function storyCoverEmoji(worldId: StoryWorldId): string {
  return BLUEPRINTS[worldId].coverEmoji;
}

export function storyWorldTitleCore(worldId: StoryWorldId): string {
  return BLUEPRINTS[worldId].titleCore;
}

export function suggestStoryTitles(input: Pick<StoryGenerateInput, 'petName' | 'worldId' | 'themeId'>): string[] {
  const meta = THEME_META[input.themeId];
  const bp = BLUEPRINTS[input.worldId];
  const name = input.petName.trim() || '내 친구';
  return [
    `${name}의 ${meta.titleWord} ${bp.titleCore}`,
    `${name}와 ${bp.titleCore}`,
    `${name}의 반짝반짝 ${bp.placeShort}`
  ];
}

export function buildStoryChoices(): StoryChoice[] {
  return [
    {
      id: 'how',
      prompt: '어떻게 모험을 떠날까요?',
      pageIndex: 1,
      options: [
        { label: '반짝 구름을 타고', emoji: '☁️', snippet: '반짝이는 구름을 타고' },
        { label: '친구와 손을 꼭 잡고', emoji: '🤝', snippet: '친구와 손을 꼭 잡고' }
      ]
    },
    {
      id: 'discover',
      prompt: '무엇을 발견할까요?',
      pageIndex: 3,
      options: [
        { label: '신비한 보물상자', emoji: '🎁', snippet: '커다란 보물상자를 발견하고' },
        { label: '노래하는 친구', emoji: '🎵', snippet: '신나는 노랫소리를 듣고' }
      ]
    }
  ];
}

export function generateLocalStory(input: StoryGenerateInput): StoryDraft {
  const bp = BLUEPRINTS[input.worldId];
  const meta = THEME_META[input.themeId];
  const choices = buildStoryChoices();
  const how = input.selections?.how === 1 ? 1 : 0;
  const discover = input.selections?.discover === 1 ? 1 : 0;
  const name = input.petName.trim() || '내 친구';
  const baseScene = bp.scene;
  const title = input.title?.trim() || suggestStoryTitles(input)[0];

  const pages: StoryPage[] = [
    {
      id: 'p1',
      scene: baseScene,
      variant: 'intro',
      text: `${meta.opening} ${name} 친구는 ${bp.placeDir} 모험을 떠났어요.`,
      companions: [],
      props: bp.introProps
    },
    {
      id: 'p2',
      scene: baseScene,
      variant: how === 0 ? 'journey-cloud' : 'journey-friends',
      text: `${name} 친구는 ${choices[0].options[how].snippet} 신나게 발걸음을 옮겼어요.`,
      companions: how === 1 ? ['💛', '👣'] : [],
      props: how === 0 ? ['☁️', '✨'] : ['🌈', '🌼']
    },
    {
      id: 'p3',
      scene: baseScene,
      variant: 'friend',
      text: bp.friend.text(name),
      companions: bp.friend.companions,
      props: bp.friend.props
    },
    {
      id: 'p4',
      scene: baseScene,
      variant: discover === 0 ? 'treasure' : 'song',
      text: `그때 ${choices[1].options[discover].snippet} ${name} 친구는 깜짝 놀랐어요.`,
      companions: bp.discover[discover].companions,
      props: bp.discover[discover].props
    },
    {
      id: 'p5',
      scene: baseScene,
      variant: 'play',
      text: bp.play.text(name),
      companions: bp.play.companions,
      props: bp.play.props
    },
    {
      id: 'p6',
      scene: 'home',
      variant: 'home',
      text: `${name} 친구는 오늘의 모험을 가슴에 담고 포근한 집으로 돌아왔어요. ${meta.closing}`,
      companions: [],
      props: ['🏠', '💛', '🌙']
    }
  ];

  return {
    title,
    petId: input.petId,
    petName: name,
    worldId: input.worldId,
    themeId: input.themeId,
    pages,
    choices
  };
}

/** 기본 로컬 동화 생성 프로바이더 — 외부 API 없이도 항상 동작한다. */
export const localStoryProvider: StoryProvider = {
  id: 'local-blueprint',
  suggestTitles: (input) => suggestStoryTitles(input),
  generate: async (input) => generateLocalStory(input)
};
