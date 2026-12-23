import type { StoryScene, WorldDef, WorldId, WorldProgress } from '../types';

export const WORLDS: WorldDef[] = [
  {
    id: 'coral',
    name: '산호바다',
    subtitle: '보글보글 바닷속 탐험',
    emoji: '🐠',
    description: '산호초 사이를 헤엄치며 물고기 친구와 조개를 찾아요.',
    gradient: 'from-[#9CE8F7] via-[#4FBEEA] to-[#2277B8]',
    accent: '#38B6E6',
    discoveries: [
      { id: 'coral-shell', name: '반짝 조개', emoji: '🐚', x: 0.2, y: 0.7, kind: 'item', line: '반짝반짝! 예쁜 조개를 찾았어!' },
      { id: 'coral-fish', name: '루비 물고기', emoji: '🐠', x: 0.72, y: 0.4, kind: 'friend', line: '안녕! 나는 루비야. 같이 헤엄치자!' },
      { id: 'coral-turtle', name: '몽실 거북', emoji: '🐢', x: 0.38, y: 0.55, kind: 'friend', line: '천천히 가도 괜찮아. 내가 기다릴게!' },
      { id: 'coral-chest', name: '보물상자', emoji: '🎁', x: 0.83, y: 0.75, kind: 'item', line: '와! 숨겨진 보물상자를 발견했어!' },
      { id: 'coral-flower', name: '춤추는 산호', emoji: '🪸', x: 0.5, y: 0.3, kind: 'place', line: '산호초가 살랑살랑 춤을 춰요!' },
      { id: 'coral-pearl', name: '숨은 진주', emoji: '🫧', x: 0.31, y: 0.86, kind: 'item', line: '어디 있지? 찾았다, 반짝이는 진주!' , hidden: true }
    ],
    miniGame: {
      title: '거품 팡팡',
      emoji: '🫧',
      boardEmoji: ['🫧', '🫧', '🔵', '⚪', '🫧'],
      instruction: '동그란 거품을 콕콕 터뜨려요',
      targetCount: 8,
      rewardItemId: 'coral-crown',
      rewardLabel: '산호 왕관'
    },
    completionItemId: 'shell-necklace',
    completionLabel: '조개 목걸이',
    storyScene: 'sea',
    petStart: { x: 0.5, y: 0.64 }
  },
  {
    id: 'space',
    name: '별빛 우주',
    subtitle: '반짝반짝 우주 대모험',
    emoji: '🪐',
    description: '행성을 산책하고 별을 모으며 외계인 친구를 만나요.',
    gradient: 'from-[#342C7C] via-[#5A49B8] to-[#8B6FE0]',
    accent: '#8F75D9',
    discoveries: [
      { id: 'space-star1', name: '반짝 별', emoji: '⭐', x: 0.26, y: 0.32, kind: 'item', line: '별을 콕! 손에 반짝이가 묻었어!' },
      { id: 'space-alien', name: '뿡뿡 외계인', emoji: '👾', x: 0.72, y: 0.38, kind: 'friend', line: '뿡뿡! 안녕 지구 친구!' },
      { id: 'space-planet', name: '무지개 행성', emoji: '🪐', x: 0.76, y: 0.68, kind: 'place', line: '무지개 행성에 발을 딛었어! 신기해!' },
      { id: 'space-rocket', name: '반짝 우주선', emoji: '🚀', x: 0.2, y: 0.68, kind: 'place', line: '우주선에 타니 별이 더 가까워 보여!' },
      { id: 'space-star2', name: '별가루 별', emoji: '✨', x: 0.48, y: 0.78, kind: 'item', line: '반짝반짝 별가루를 모았어!' },
      { id: 'space-comet', name: '숨은 혜성', emoji: '☄️', x: 0.53, y: 0.2, kind: 'item', line: '슈우웅! 숨은 혜성을 만났어!', hidden: true }
    ],
    miniGame: {
      title: '별 따기',
      emoji: '🌟',
      boardEmoji: ['🌟', '⭐', '✨', '💫'],
      instruction: '반짝이는 별을 콕콕 모아요',
      targetCount: 8,
      rewardItemId: 'galaxy-wings',
      rewardLabel: '은하수 날개'
    },
    completionItemId: 'moon-goggles',
    completionLabel: '별빛 고글',
    storyScene: 'space',
    petStart: { x: 0.5, y: 0.66 }
  },
  {
    id: 'playground',
    name: '신나는 놀이터',
    subtitle: '폴짝폴짝 야외 놀이터',
    emoji: '🛝',
    description: '미끄럼틀, 그네, 시소, 모래놀이를 친구와 함께 즐겨요.',
    gradient: 'from-[#B6E9FF] via-[#E9F8FF] to-[#CFF0D5]',
    accent: '#63C9AE',
    discoveries: [
      { id: 'play-slide', name: '미끄럼틀', emoji: '🛝', x: 0.64, y: 0.44, kind: 'place', line: '슈우웅! 미끄럼틀을 타고 내려왔어!' },
      { id: 'play-swing', name: '그네', emoji: '🌈', x: 0.35, y: 0.36, kind: 'place', line: '높이높이! 바람이 솔솔 불어와!' },
      { id: 'play-seesaw', name: '시소', emoji: '⚖️', x: 0.25, y: 0.68, kind: 'place', line: '위로 아래로! 시소는 정말 재미있어!' },
      { id: 'play-sand', name: '모래놀이', emoji: '🏖️', x: 0.47, y: 0.8, kind: 'place', line: '모래로 멋진 성을 만들었어!' },
      { id: 'play-friend', name: '토리', emoji: '🐰', x: 0.82, y: 0.69, kind: 'friend', line: '안녕! 나는 토리야. 같이 놀자!' },
      { id: 'play-balloon', name: '숨은 풍선', emoji: '🎈', x: 0.17, y: 0.34, kind: 'item', line: '빨간 풍선을 발견했어! 둥실둥실!' , hidden: true }
    ],
    miniGame: {
      title: '풍선 팡팡',
      emoji: '🎈',
      boardEmoji: ['🎈', '🎈', '🎊', '🎈'],
      instruction: '알록달록 풍선을 콕콕 터뜨려요',
      targetCount: 8,
      rewardItemId: 'yellow-boots',
      rewardLabel: '노란 장화'
    },
    completionItemId: 'raincoat',
    completionLabel: '무지개 우비',
    storyScene: 'playground',
    petStart: { x: 0.5, y: 0.76 }
  }
];

export function getWorld(id?: string | null): WorldDef | undefined {
  if (!id) return undefined;
  return WORLDS.find((w) => w.id === id);
}

export function storySceneForWorld(worldId: string): StoryScene {
  if (worldId === 'coral') return 'sea';
  if (worldId === 'space') return 'space';
  if (worldId === 'playground') return 'playground';
  return 'home';
}

export function getWorldByStoryScene(scene: StoryScene): WorldDef | undefined {
  return WORLDS.find((w) => w.storyScene === scene);
}

export function emptyProgress(): WorldProgress {
  return { visited: false, visits: 0, discoveries: [], minigameDone: false, completedOnce: false, collectedBonus: false };
}

export function defaultAdventureProgress(): Record<WorldId, WorldProgress> {
  return {
    coral: emptyProgress(),
    space: emptyProgress(),
    playground: emptyProgress()
  };
}

export function worldProgressPercent(world: WorldDef, progress?: WorldProgress): number {
  if (!progress) return 0;
  const found = world.discoveries.filter((d) => progress.discoveries.includes(d.id)).length;
  const total = world.discoveries.length + (world.miniGame ? 1 : 0);
  return Math.round(((found + (progress.minigameDone ? 1 : 0)) / total) * 100);
}

export const WORLD_IDS: WorldId[] = ['coral', 'space', 'playground'];
