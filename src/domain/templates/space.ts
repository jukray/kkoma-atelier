import type { DrawTemplate } from '../../types';
import { CATEGORY_THEMES } from './themes';
import { applyLayers, makeKit, starD } from './helpers';

const themes = CATEGORY_THEMES.space;

// ─── 로켓 ──────────────────────────────────────────────────────────────────────
function rocket(): DrawTemplate {
  const k = makeKit();
  return {
    id: 'rocket',
    name: '로켓',
    category: 'space',
    emoji: '🚀',
    difficulty: 2,
    description: '별을 향해 슈우웅 날아가는 로켓',
    bg: 'from-lilac-pale to-sky-pale',
    accent: '#B9A4F2',
    themes,
    layers: [
      { id: 'back', name: '뒤', z: 0 },
      { id: 'body', name: '몸통', z: 10 },
      { id: 'window', name: '창문', z: 15 },
      { id: 'detail', name: '디테일', z: 20 }
    ],
    steps: applyLayers([
      {
        title: '로켓 몸통을 그려요',
        hint: '위는 뾰족하고 아래는 둥근 몸통을 그려요.',
        shapes: [
          k.R('rocket_body', 'M 500 112 C 640 230 650 430 612 650 L 388 650 C 350 430 360 230 500 112 Z', 'main')
        ]
      },
      {
        title: '동그란 창문을 그려요',
        hint: '가운데에 동그란 창문을 그려요.',
        shapes: [k.c('rocket_ring', 500, 350, 96, 'second'), k.c('rocket_glass', 500, 350, 68, 'light')]
      },
      {
        title: '날개와 불꽃을 그려요',
        hint: '양쪽 날개와 타오르는 불꽃을 그려요.',
        shapes: [
          k.R('rocket_wingL', 'M 392 500 Q 292 560 258 702 Q 342 686 400 650 Z', 'accent'),
          k.R('rocket_wingR', 'M 608 500 Q 708 560 742 702 Q 658 686 600 650 Z', 'accent'),
          k.R('rocket_flame', 'M 430 650 Q 420 760 500 888 Q 580 760 570 650 Z', 'warm'),
          k.R('rocket_flameIn', 'M 465 650 Q 460 730 500 800 Q 540 730 535 650 Z', 'extra2')
        ]
      },
      {
        title: '줄무늬와 별을 그려요',
        hint: '로켓에 줄무늬를 넣고 별을 그려요.',
        shapes: [
          k.L('rocket_stripe1', 'M 396 520 Q 500 550 604 520', 11),
          k.L('rocket_stripe2', 'M 392 584 Q 500 614 608 584', 11),
          k.R('rocket_star1', starD(250, 258, 32), 'extra2', 10),
          k.R('rocket_star2', starD(760, 300, 24), 'extra2', 10),
          k.R('rocket_star3', starD(786, 462, 30), 'extra2', 10),
          k.R('rocket_star4', starD(230, 512, 22), 'extra2', 10)
        ]
      }
    ], ['body', 'window', 'back', 'detail'])
  };
}

// ─── 행성 ──────────────────────────────────────────────────────────────────────
function planet(): DrawTemplate {
  const k = makeKit();
  return {
    id: 'planet',
    name: '행성',
    category: 'space',
    emoji: '🪐',
    difficulty: 2,
    description: '고리를 두른 다정한 무지개 행성',
    bg: 'from-lilac-pale to-berry-pale',
    accent: '#8F75D9',
    themes,
    layers: [
      { id: 'ring', name: '고리', z: 0 },
      { id: 'body', name: '행성', z: 10 },
      { id: 'detail', name: '무늬·표정', z: 20 },
      { id: 'front', name: '앞 고리', z: 30 }
    ],
    steps: applyLayers([
      {
        title: '행성의 고리를 그려요',
        hint: '길쭉한 타원 고리를 살짝 기울여요.',
        shapes: [k.e('planet_ring', 500, 520, 385, 118, 'second', -12)]
      },
      {
        title: '동그란 행성을 그려요',
        hint: '고리 가운데에 큰 동그라미를 그려요.',
        shapes: [k.c('planet_body', 500, 500, 225, 'main')]
      },
      {
        title: '무늬와 고리 앞부분을 그려요',
        hint: '행성 무늬와 앞쪽 고리 선을 그려요.',
        shapes: [
          k.c('planet_crater1', 352, 392, 28, 'second'),
          k.c('planet_crater2', 646, 398, 24, 'second'),
          k.c('planet_crater3', 612, 632, 38, 'second'),
          k.c('planet_crater4', 415, 660, 24, 'second'),
          k.L('planet_ringFront', 'M 123 600 A 385 118 -12 0 0 877 440', 14)
        ]
      },
      {
        title: '표정과 별을 그려요',
        hint: '웃는 얼굴과 반짝이는 별을 그려요.',
        shapes: [
          k.e('planet_eyeL', 442, 485, 23, 29, 'deep', 0, 8),
          k.e('planet_eyeR', 558, 485, 23, 29, 'deep', 0, 8),
          k.e('planet_cheekL', 362, 552, 30, 17, 'warm', 0, 8),
          k.e('planet_cheekR', 638, 552, 30, 17, 'warm', 0, 8),
          k.L('planet_smile', 'M 466 555 Q 500 592 534 555', 13),
          k.R('planet_star1', starD(200, 228, 29), 'extra2', 10),
          k.R('planet_star2', starD(806, 262, 23), 'extra2', 10),
          k.R('planet_star3', starD(782, 716, 27), 'extra2', 10),
          k.R('planet_star4', starD(226, 738, 21), 'extra2', 10)
        ]
      }
    ], ['ring', 'body', 'detail', 'detail'], { planet_ringFront: 'front' })
  };
}

// ─── 비행접시 ──────────────────────────────────────────────────────────────────
function ufo(): DrawTemplate {
  const k = makeKit();
  return {
    id: 'ufo',
    name: '비행접시',
    category: 'space',
    emoji: '🛸',
    difficulty: 3,
    description: '우주인 친구가 타고 있는 반짝이는 비행접시',
    bg: 'from-mint-pale to-lilac-pale',
    accent: '#7FD8C0',
    themes,
    layers: [
      { id: 'dome', name: '돔', z: 0 },
      { id: 'saucer', name: '몸체', z: 10 },
      { id: 'alien', name: '우주인', z: 15 },
      { id: 'detail', name: '디테일', z: 20 }
    ],
    steps: applyLayers([
      {
        title: '유리 돔을 그려요',
        hint: '위쪽에 반달 모양 유리 돔을 그려요.',
        shapes: [k.R('ufo_dome', 'M 350 505 A 155 155 0 0 1 650 505 Z', 'light')]
      },
      {
        title: '비행접시 몸통을 그려요',
        hint: '옆으로 아주 넓은 타원을 그려요.',
        shapes: [k.e('ufo_saucer', 500, 535, 335, 102, 'main')]
      },
      {
        title: '우주인 친구를 그려요',
        hint: '돔 안에 작은 우주인 친구를 그려요.',
        shapes: [
          k.L('ufo_antenna', 'M 500 346 L 500 302', 12),
          k.c('ufo_antennaBall', 500, 292, 18, 'extra2', 8),
          k.e('ufo_alienHead', 500, 392, 48, 48, 'second'),
          k.e('ufo_alienEyeL', 483, 388, 11, 16, 'deep', 0, 7),
          k.e('ufo_alienEyeR', 517, 388, 11, 16, 'deep', 0, 7),
          k.L('ufo_alienSmile', 'M 487 410 Q 500 422 513 410', 9)
        ]
      },
      {
        title: '전구와 빔, 별을 그려요',
        hint: '반짝이는 전구, 아래로 뻗은 빛, 별을 그려요.',
        shapes: [
          k.c('ufo_light1', 310, 548, 25, 'extra2', 8),
          k.c('ufo_light2', 400, 574, 24, 'extra2', 8),
          k.c('ufo_light3', 500, 588, 28, 'extra2', 8),
          k.c('ufo_light4', 600, 574, 24, 'extra2', 8),
          k.c('ufo_light5', 690, 548, 25, 'extra2', 8),
          k.L('ufo_beam1', 'M 430 640 L 340 890', 11),
          k.L('ufo_beam2', 'M 500 640 L 500 900', 11),
          k.L('ufo_beam3', 'M 570 640 L 660 890', 11),
          k.R('ufo_star1', starD(210, 250, 29), 'extra2', 10),
          k.R('ufo_star2', starD(790, 270, 23), 'extra2', 10),
          k.R('ufo_star3', starD(835, 740, 21), 'extra2', 10),
          k.R('ufo_star4', starD(150, 770, 25), 'extra2', 10)
        ]
      }
    ], ['dome', 'saucer', 'alien', 'detail'])
  };
}

export const spaceTemplates: DrawTemplate[] = [rocket(), planet(), ufo()];
