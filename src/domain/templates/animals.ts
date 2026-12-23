import type { DrawTemplate, TemplateShape } from '../../types';
import { CATEGORY_THEMES } from './themes';
import { applyLayers, circleD, ellipseD, makeKit } from './helpers';

const themes = CATEGORY_THEMES.animals;

// ─── 고양이 ────────────────────────────────────────────────────────────────────
function cat(): DrawTemplate {
  const k = makeKit();
  /** 레이어는 '그리기 순서'만 정한다. 색칠 영역(region)과는 별개다. */
  const on = (layer: string) => <T extends TemplateShape>(shape: T): T => ({ ...shape, layer });
  const ears = on('ears');
  const head = on('head');
  const face = on('face');
  const body = on('body');
  // 귀 안쪽은 바깥쪽과 독립된 색칠 영역이다. 바깥 영역은 안쪽을 구멍으로 비워 둔다.
  const catInL = 'M 365 262 L 351 186 Q 386 197 411 245 Z';
  const catInR = 'M 635 262 L 649 186 Q 614 197 589 245 Z';
  return {
    id: 'cat',
    name: '고양이',
    category: 'animals',
    emoji: '🐱',
    difficulty: 1,
    description: '동그란 얼굴에 수염이 멋진 아기 고양이',
    bg: 'from-coral-pale to-butter-pale',
    accent: '#FF8B73',
    themes,
    layers: [
      { id: 'body', name: '몸', z: 0 },
      { id: 'ears', name: '귀', z: 10 },
      { id: 'head', name: '머리', z: 20 },
      { id: 'face', name: '얼굴', z: 30 }
    ],
    steps: [
      {
        title: '양쪽 귀를 그려요',
        hint: '뾰족한 귀를 두 개 만들어요.',
        shapes: [
          { ...ears(k.R('cat_earL', 'M 350 285 L 325 135 Q 402 152 447 238 Z', 'main')), holes: [catInL] },
          { ...ears(k.R('cat_earR', 'M 650 285 L 675 135 Q 598 152 553 238 Z', 'main')), holes: [catInR] },
          ears(k.R('cat_inL', catInL, 'warm', 10)),
          ears(k.R('cat_inR', catInR, 'warm', 10))
        ]
      },
      {
        title: '동그란 얼굴을 그려요',
        hint: '귀 아래에 크게 동그라미를 그려요.',
        shapes: [head(k.c('cat_head', 500, 390, 190, 'main'))]
      },
      {
        title: '눈과 코를 그려요',
        hint: '반짝이는 눈과 분홍 코를 그려요.',
        shapes: [
          face(k.e('cat_eyeL', 430, 382, 26, 33, 'deep', 0, 8)),
          face(k.e('cat_eyeR', 570, 382, 26, 33, 'deep', 0, 8)),
          face(k.e('cat_cheekL', 375, 452, 36, 21, 'warm', 0, 8)),
          face(k.e('cat_cheekR', 625, 452, 36, 21, 'warm', 0, 8)),
          face(k.R('cat_nose', 'M 480 438 Q 500 427 520 438 Q 512 459 500 461 Q 488 459 480 438 Z', 'accent', 10))
        ]
      },
      {
        title: '입과 수염을 그려요',
        hint: '웃는 입과 긴 수염을 그려요.',
        shapes: [
          face(k.L('cat_mouthL', 'M 500 461 Q 500 483 478 487 Q 462 485 456 473', 12)),
          face(k.L('cat_mouthR', 'M 500 461 Q 500 483 522 487 Q 538 485 544 473', 12)),
          face(k.L('cat_whiskerL1', 'M 346 428 L 246 408', 11)),
          face(k.L('cat_whiskerL2', 'M 346 452 L 240 456', 11)),
          face(k.L('cat_whiskerL3', 'M 350 474 L 255 502', 11)),
          face(k.L('cat_whiskerR1', 'M 654 428 L 754 408', 11)),
          face(k.L('cat_whiskerR2', 'M 654 452 L 760 456', 11)),
          face(k.L('cat_whiskerR3', 'M 650 474 L 745 502', 11))
        ]
      },
      {
        title: '몸과 꼬리를 그려요',
        hint: '통통한 몸과 살랑이는 꼬리를 그려요.',
        shapes: [
          body(k.R('cat_tail', 'M 635 740 C 760 790 850 710 808 630 C 876 684 886 808 790 862 C 716 900 636 860 635 740 Z', 'second')),
          body(k.e('cat_body', 500, 735, 165, 155, 'main')),
          body(k.e('cat_belly', 500, 772, 98, 92, 'light', 0, 10)),
          body(k.e('cat_pawL', 440, 862, 54, 32, 'main')),
          body(k.e('cat_pawR', 560, 862, 54, 32, 'main'))
        ]
      }
    ]
  };
}

// ─── 곰돌이 ────────────────────────────────────────────────────────────────────
function bear(): DrawTemplate {
  const k = makeKit();
  return {
    id: 'bear',
    name: '곰돌이',
    category: 'animals',
    emoji: '🐻',
    difficulty: 1,
    description: '동글동글 귀가 사랑스러운 곰돌이',
    bg: 'from-butter-pale to-coral-pale',
    accent: '#E8AD6B',
    themes,
    layers: [
      { id: 'body', name: '몸', z: 0 },
      { id: 'ears', name: '귀', z: 10 },
      { id: 'head', name: '머리', z: 20 },
      { id: 'face', name: '얼굴', z: 30 }
    ],
    steps: applyLayers([
      {
        title: '동그란 귀를 그려요',
        hint: '양쪽에 동그란 귀를 먼저 붙여요.',
        shapes: [
          { ...k.c('bear_earL', 345, 230, 78, 'main'), holes: [circleD(345, 232, 44)] },
          { ...k.c('bear_earR', 655, 230, 78, 'main'), holes: [circleD(655, 232, 44)] },
          k.c('bear_inL', 345, 232, 44, 'warm', 10),
          k.c('bear_inR', 655, 232, 44, 'warm', 10)
        ]
      },
      {
        title: '동그란 얼굴을 그려요',
        hint: '귀 아래에 큰 얼굴을 그려요.',
        shapes: [k.c('bear_head', 500, 405, 200, 'main')]
      },
      {
        title: '눈, 코, 입을 그려요',
        hint: '웃는 얼굴을 만들어요.',
        shapes: [
          k.e('bear_eyeL', 425, 385, 24, 29, 'deep', 0, 8),
          k.e('bear_eyeR', 575, 385, 24, 29, 'deep', 0, 8),
          k.e('bear_cheekL', 368, 452, 34, 20, 'warm', 0, 8),
          k.e('bear_cheekR', 632, 452, 34, 20, 'warm', 0, 8),
          k.e('bear_muzzle', 500, 478, 108, 84, 'light'),
          k.e('bear_nose', 500, 452, 35, 26, 'deep', 0, 8),
          k.L('bear_mouthL', 'M 500 476 Q 500 498 480 502 Q 466 500 460 488', 12),
          k.L('bear_mouthR', 'M 500 476 Q 500 498 520 502 Q 534 500 540 488', 12)
        ]
      },
      {
        title: '몸과 발을 그려요',
        hint: '통통한 몸과 발을 그려요.',
        shapes: [
          k.e('bear_body', 500, 752, 175, 150, 'main'),
          k.e('bear_belly', 500, 790, 102, 88, 'light', 0, 10),
          k.c('bear_armL', 338, 718, 55, 'main'),
          k.c('bear_armR', 662, 718, 55, 'main'),
          k.e('bear_footL', 432, 880, 58, 34, 'main'),
          k.e('bear_footR', 568, 880, 58, 34, 'main')
        ]
      }
    ], ['ears', 'head', 'face', 'body'])
  };
}

// ─── 토끼 ──────────────────────────────────────────────────────────────────────
function bunny(): DrawTemplate {
  const k = makeKit();
  return {
    id: 'bunny',
    name: '토끼',
    category: 'animals',
    emoji: '🐰',
    difficulty: 2,
    description: '길쭉한 귀가 쫑긋한 하얀 토끼',
    bg: 'from-berry-pale to-mint-pale',
    accent: '#F27FA5',
    themes,
    layers: [
      { id: 'body', name: '몸', z: 0 },
      { id: 'ears', name: '귀', z: 10 },
      { id: 'head', name: '머리', z: 20 },
      { id: 'face', name: '얼굴', z: 30 }
    ],
    steps: applyLayers([
      {
        title: '길쭉한 귀를 그려요',
        hint: '길쭉한 귀 두 개를 그려요.',
        shapes: [
          { ...k.e('bunny_earL', 415, 190, 62, 152, 'main'), holes: [ellipseD(415, 196, 30, 104)] },
          { ...k.e('bunny_earR', 585, 190, 62, 152, 'main'), holes: [ellipseD(585, 196, 30, 104)] },
          k.e('bunny_inL', 415, 196, 30, 104, 'warm', 0, 10),
          k.e('bunny_inR', 585, 196, 30, 104, 'warm', 0, 10)
        ]
      },
      {
        title: '동그란 얼굴을 그려요',
        hint: '귀 아래에 얼굴을 그려요.',
        shapes: [k.c('bunny_head', 500, 480, 175, 'main')]
      },
      {
        title: '눈과 볼, 코를 그려요',
        hint: '토끼의 귀여운 얼굴을 만들어요.',
        shapes: [
          k.e('bunny_eyeL', 440, 468, 24, 30, 'deep', 0, 8),
          k.e('bunny_eyeR', 560, 468, 24, 30, 'deep', 0, 8),
          k.e('bunny_cheekL', 390, 535, 34, 20, 'warm', 0, 8),
          k.e('bunny_cheekR', 610, 535, 34, 20, 'warm', 0, 8),
          k.R('bunny_nose', 'M 482 518 Q 500 508 518 518 Q 510 536 500 538 Q 490 536 482 518 Z', 'accent', 10)
        ]
      },
      {
        title: '입과 수염을 그려요',
        hint: '작은 입과 수염을 그려요.',
        shapes: [
          k.L('bunny_mouth', 'M 500 538 Q 500 562 476 562 Q 462 560 458 548 M 500 538 Q 500 562 524 562 Q 538 560 542 548', 12),
          k.L('bunny_whiskerL1', 'M 368 522 L 282 506', 10),
          k.L('bunny_whiskerL2', 'M 368 544 L 278 552', 10),
          k.L('bunny_whiskerR1', 'M 632 522 L 718 506', 10),
          k.L('bunny_whiskerR2', 'M 632 544 L 722 552', 10)
        ]
      },
      {
        title: '몸과 꼬리를 그려요',
        hint: '동그란 몸, 발, 복슬꼬리를 그려요.',
        shapes: [
          k.e('bunny_body', 500, 768, 138, 120, 'main'),
          k.e('bunny_belly', 500, 790, 82, 72, 'light', 0, 10),
          k.c('bunny_tail', 668, 790, 48, 'light', 12),
          k.e('bunny_footL', 430, 880, 52, 30, 'main'),
          k.e('bunny_footR', 570, 880, 52, 30, 'main')
        ]
      }
    ], ['ears', 'head', 'face', 'face', 'body'])
  };
}

export const animalTemplates: DrawTemplate[] = [cat(), bear(), bunny()];
