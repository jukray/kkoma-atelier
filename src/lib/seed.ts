import type { BookRecord, DrawingRecord, MetaState, PetRecord, ThemeId } from '../types';
import { getTemplate, themeFills } from '../domain/templates';
import { renderTemplateDataURL } from './artRenderer';
import { makePetCutout } from './cutout';
import { stageForXp } from '../domain/pets';
import { DEFAULT_UNLOCKED } from '../domain/items';
import { DEFAULT_ROOM } from '../domain/furniture';
import { defaultAdventureProgress, WORLDS } from '../domain/adventures';
import { generateLocalStory } from '../services/ai/storyLocal';

export interface SeedData {
  drawings: DrawingRecord[];
  pets: PetRecord[];
  books: BookRecord[];
  meta: MetaState;
}

const DAY = 24 * 60 * 60 * 1000;

function daysAgo(days: number): string {
  return new Date(Date.now() - days * DAY).toISOString();
}

function buildSampleDrawing(
  id: string,
  templateId: string,
  themeId: ThemeId,
  title: string,
  origin: DrawingRecord['origin'],
  createdDaysAgo: number
): DrawingRecord {
  const template = getTemplate(templateId);
  if (!template) throw new Error(`샘플 템플릿을 찾을 수 없어요: ${templateId}`);
  const fills = themeFills(template, themeId);
  const sparkle = themeId === 'sparkle';
  const rendered = renderTemplateDataURL(template, { fills, strokes: [], sparkle, themeId }, 1400, null);
  const createdAt = daysAgo(createdDaysAgo);
  return {
    id,
    title,
    origin,
    templateId,
    themeId,
    fills,
    strokes: [],
    sparkle,
    rendered,
    colorsUsed: Object.values(fills),
    createdAt,
    updatedAt: createdAt
  };
}

/** 첫 실행 시 아이가 바로 놀아볼 수 있도록 샘플 그림·펫·동화책·모험 기록을 만든다. */
export async function createSeedData(): Promise<SeedData> {
  const cat = buildSampleDrawing('draw_seed_cat', 'cat', 'pastel', '나의 첫 번째 고양이', 'follow', 6);
  const rocket = buildSampleDrawing('draw_seed_rocket', 'rocket', 'sparkle', '별을 향한 로켓', 'follow', 3);
  const fish = buildSampleDrawing('draw_seed_fish', 'fish', 'natural', '바다 친구', 'template', 2);
  const sunflower = buildSampleDrawing('draw_seed_sunflower', 'sunflower', 'rainbow', '해님 닮은 해바라기', 'template', 1.2);
  const icecream = buildSampleDrawing('draw_seed_icecream', 'icecream', 'pastel', '세 가지 맛 아이스크림', 'template', 0.5);
  const bronto = buildSampleDrawing('draw_seed_bronto', 'bronto', 'natural', '아기 공룡 용용이', 'template', 0.2);

  const [catCutout, rocketCutout] = await Promise.all([
    makePetCutout(cat.rendered, 720),
    makePetCutout(rocket.rendered, 720)
  ]);

  const petMongleul: PetRecord = {
    id: 'pet_mongleul',
    name: '몽글이',
    drawingId: cat.id,
    image: catCutout,
    createdAt: daysAgo(5),
    xp: 96,
    stage: stageForXp(96),
    stats: { fullness: 74, cleanliness: 81, happiness: 92, energy: 68 },
    equipped: { hat: 'ribbon', wings: 'butterfly-wings' },
    careCount: 14,
    visitedWorlds: ['coral', 'space']
  };
  const petByeol: PetRecord = {
    id: 'pet_byeol',
    name: '별이',
    drawingId: rocket.id,
    image: rocketCutout,
    createdAt: daysAgo(2),
    xp: 24,
    stage: stageForXp(24),
    stats: { fullness: 84, cleanliness: 88, happiness: 78, energy: 86 },
    equipped: { hat: 'party-hat' },
    careCount: 3,
    visitedWorlds: ['coral']
  };
  cat.petId = petMongleul.id;
  rocket.petId = petByeol.id;

  const coralWorld = WORLDS.find((w) => w.id === 'coral');
  const spaceWorld = WORLDS.find((w) => w.id === 'space');
  const adventure = defaultAdventureProgress();
  if (coralWorld) {
    adventure.coral = {
      visited: true,
      visits: 2,
      discoveries: coralWorld.discoveries.map((d) => d.id),
      minigameDone: true,
      completedOnce: true,
      collectedBonus: true
    };
  }
  if (spaceWorld) {
    adventure.space = {
      visited: true,
      visits: 1,
      discoveries: ['space-star1'],
      minigameDone: false,
      completedOnce: false,
      collectedBonus: false
    };
  }

  const draft = generateLocalStory({
    petId: petMongleul.id,
    petName: petMongleul.name,
    worldId: 'coral',
    themeId: 'magical',
    selections: { how: 0, discover: 0 }
  });
  const book: BookRecord = {
    ...draft,
    id: 'book_seed_coral',
    createdAt: daysAgo(1.5),
    selections: { how: 0, discover: 0 }
  };

  const meta: MetaState = {
    profile: { name: '하은', age: 5, avatar: '🐰' },
    settings: { sound: true, narration: true, voiceRate: 0.9, limitMinutes: 30 },
    activePetId: petMongleul.id,
    inventory: [...DEFAULT_UNLOCKED, 'artist-beret', 'coral-crown', 'shell-necklace'],
    adventure,
    room: {
      themeId: DEFAULT_ROOM.themeId,
      lighting: DEFAULT_ROOM.lighting,
      items: DEFAULT_ROOM.items.map((i) => ({ ...i }))
    },
    seeded: true,
    onboarded: false
  };

  return {
    drawings: [bronto, icecream, sunflower, fish, rocket, cat],
    pets: [petMongleul, petByeol],
    books: [book],
    meta
  };
}

export function freshMeta(): MetaState {
  return {
    profile: { name: '친구', age: 5, avatar: '🐻' },
    settings: { sound: true, narration: true, voiceRate: 0.9, limitMinutes: 30 },
    activePetId: null,
    inventory: [...DEFAULT_UNLOCKED],
    adventure: defaultAdventureProgress(),
    room: {
      themeId: DEFAULT_ROOM.themeId,
      lighting: DEFAULT_ROOM.lighting,
      items: DEFAULT_ROOM.items.map((i) => ({ ...i }))
    },
    seeded: false,
    onboarded: false
  };
}
