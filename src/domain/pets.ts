import type { CareAction, CareStats, GrowthStage, PetMood, PetRecord } from '../types';

export interface StageDef {
  id: GrowthStage;
  name: string;
  emoji: string;
  minXp: number;
  scale: number;
  tagline: string;
  rewardItemId?: string;
}

export const STAGES: StageDef[] = [
  { id: 'baby', name: '아기', emoji: '🍼', minXp: 0, scale: 0.8, tagline: '세상이 궁금한 아기 펫' },
  { id: 'child', name: '어린이', emoji: '🌱', minXp: 60, scale: 0.9, tagline: '말랑말랑 자라나는 어린이 펫', rewardItemId: 'leaf-sprout' },
  { id: 'teen', name: '청소년', emoji: '🌟', minXp: 160, scale: 1.0, tagline: '씩씩하고 호기심 많은 청소년 펫' },
  { id: 'adult', name: '어른', emoji: '👑', minXp: 320, scale: 1.08, tagline: '다정하고 멋진 어른 펫', rewardItemId: 'gold-crown' }
];

export function getStage(stage: GrowthStage): StageDef {
  return STAGES.find((s) => s.id === stage) ?? STAGES[0];
}

export function stageForXp(xp: number): GrowthStage {
  let result: GrowthStage = 'baby';
  for (const stage of STAGES) {
    if (xp >= stage.minXp) result = stage.id;
  }
  return result;
}

export function nextStageInfo(xp: number): { next: StageDef | null; progress: number; remaining: number } {
  const current = STAGES.find((s) => s.id === stageForXp(xp)) ?? STAGES[0];
  const next = STAGES.find((s) => s.minXp > xp) ?? null;
  if (!next) return { next: null, progress: 1, remaining: 0 };
  const span = next.minXp - current.minXp;
  const progress = Math.max(0, Math.min(1, (xp - current.minXp) / span));
  return { next, progress, remaining: next.minXp - xp };
}

export interface CareActionDef {
  id: CareAction;
  label: string;
  emoji: string;
  hint: string;
  /** 결과 애니메이션 무드 */
  mood: PetMood;
  xp: number;
  effects: Partial<CareStats>;
  bubble: string;
  /** 버튼 색상 */
  tint: string;
  ring: string;
}

export const CARE_ACTIONS: CareActionDef[] = [
  {
    id: 'feed',
    label: '밥 주기',
    emoji: '🍚',
    hint: '냠냠',
    mood: 'eat',
    xp: 8,
    effects: { fullness: 28, happiness: 4 },
    bubble: '냠냠! 정말 맛있어!',
    tint: 'bg-butter-soft text-ink',
    ring: 'ring-butter'
  },
  {
    id: 'water',
    label: '물 마시기',
    emoji: '💧',
    hint: '꿀꺽',
    mood: 'drink',
    xp: 5,
    effects: { fullness: 10, cleanliness: 3, happiness: 2 },
    bubble: '꿀꺽꿀꺽! 시원해!',
    tint: 'bg-sky-soft text-sky-deep',
    ring: 'ring-sky'
  },
  {
    id: 'bath',
    label: '씻겨주기',
    emoji: '🛁',
    hint: '보송보송',
    mood: 'bath',
    xp: 10,
    effects: { cleanliness: 38, happiness: 5 },
    bubble: '거품이 보송보송!',
    tint: 'bg-mint-soft text-mint-deep',
    ring: 'ring-mint'
  },
  {
    id: 'play',
    label: '놀아주기',
    emoji: '⚽',
    hint: '신나게',
    mood: 'play',
    xp: 12,
    effects: { happiness: 22, energy: -8, cleanliness: -4 },
    bubble: '같이 놀자, 신난다!',
    tint: 'bg-coral-soft text-coral-deep',
    ring: 'ring-coral'
  },
  {
    id: 'sleep',
    label: '잠재우기',
    emoji: '🌙',
    hint: '쿨쿨',
    mood: 'sleep',
    xp: 8,
    effects: { energy: 40, happiness: 2 },
    bubble: '쿨쿨... 좋은 꿈 꿔!',
    tint: 'bg-lilac-soft text-lilac-deep',
    ring: 'ring-lilac'
  },
  {
    id: 'pet',
    label: '쓰다듬기',
    emoji: '🤚',
    hint: '몽글몽글',
    mood: 'pet',
    xp: 6,
    effects: { happiness: 10 },
    bubble: '기분이 몽글몽글!',
    tint: 'bg-berry-soft text-berry-deep',
    ring: 'ring-berry'
  }
];

export function getCareAction(id: CareAction): CareActionDef {
  return CARE_ACTIONS.find((a) => a.id === id) ?? CARE_ACTIONS[0];
}

const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));

export const INITIAL_STATS: CareStats = { fullness: 72, cleanliness: 76, happiness: 80, energy: 82 };

export interface CareResult {
  pet: PetRecord;
  xpGained: number;
  leveledUp: boolean;
  newStage: GrowthStage;
  rewardItemId?: string;
}

/** 돌봄 행동 적용. 오프라인 방치로 수치가 내려가는 로직은 존재하지 않는다. */
export function applyCare(pet: PetRecord, actionId: CareAction): CareResult {
  const action = getCareAction(actionId);
  const stats: CareStats = {
    fullness: clamp(pet.stats.fullness + (action.effects.fullness ?? 0)),
    cleanliness: clamp(pet.stats.cleanliness + (action.effects.cleanliness ?? 0)),
    happiness: clamp(pet.stats.happiness + (action.effects.happiness ?? 0)),
    energy: clamp(pet.stats.energy + (action.effects.energy ?? 0))
  };
  // 이미 가득 찬 수치여도 쓰다듬은 정성만큼 절반의 경험치를 준다.
  const effective = Object.values(action.effects).some((delta) => {
    if (!delta) return false;
    if (delta > 0) {
      if (action.effects.fullness && action.id !== 'pet') return true;
      return true;
    }
    return true;
  });
  const xpGained = effective ? action.xp : Math.ceil(action.xp / 2);
  const xp = pet.xp + xpGained;
  const prevStage = pet.stage;
  const newStage = stageForXp(xp);
  const leveledUp = newStage !== prevStage;
  const rewardItemId = leveledUp ? STAGES.find((s) => s.id === newStage)?.rewardItemId : undefined;
  return {
    pet: {
      ...pet,
      stats,
      xp,
      stage: newStage,
      careCount: pet.careCount + 1,
      lastCareAt: new Date().toISOString()
    },
    xpGained,
    leveledUp,
    newStage,
    rewardItemId
  };
}

export function statLabel(key: keyof CareStats): { label: string; emoji: string; color: string } {
  switch (key) {
    case 'fullness':
      return { label: '배부름', emoji: '🍚', color: 'bg-butter' };
    case 'cleanliness':
      return { label: '깨끗함', emoji: '🫧', color: 'bg-sky' };
    case 'happiness':
      return { label: '행복', emoji: '💖', color: 'bg-berry' };
    case 'energy':
      return { label: '에너지', emoji: '⚡', color: 'bg-mint' };
  }
}

export function petSpeech(pet: PetRecord): string {
  if (pet.stats.energy < 28) return '하아암… 조금 졸려요';
  if (pet.stats.fullness < 35) return '배에서 꼬르륵 소리가 나요';
  if (pet.stats.cleanliness < 38) return '노는 게 제일 좋아요!';
  if (pet.stats.happiness > 88) return '오늘 정말 행복해요!';
  const lines = ['안녕! 나랑 놀자!', '오늘도 신나는 하루야!', '네가 그린 내가 제일 멋져!', '어디로 모험 갈까?'];
  return lines[pet.name.length % lines.length];
}
