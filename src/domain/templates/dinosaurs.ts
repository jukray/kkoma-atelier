import type { DrawTemplate } from '../../types';
import { CATEGORY_THEMES } from './themes';
import { applyLayers, makeKit } from './helpers';

const themes = CATEGORY_THEMES.dinosaurs;

// ─── 아기 공룡 (브론토사우루스) ────────────────────────────────────────────────
function bronto(): DrawTemplate {
  const k = makeKit();
  return {
    id: 'bronto',
    name: '아기 공룡',
    category: 'dinosaurs',
    emoji: '🦕',
    difficulty: 2,
    description: '목이 길쭉한 다정한 아기 공룡',
    bg: 'from-mint-pale to-butter-pale',
    accent: '#8BD17C',
    themes,
    layers: [
      { id: 'back', name: '뒤', z: 0 },
      { id: 'body', name: '몸통', z: 10 },
      { id: 'neck', name: '목', z: 15 },
      { id: 'head', name: '머리', z: 20 },
      { id: 'detail', name: '디테일', z: 30 }
    ],
    steps: applyLayers([
      {
        title: '몸통을 그려요',
        hint: '큰 타원 모양 몸통을 그려요.',
        shapes: [k.e('bronto_body', 450, 630, 220, 140, 'main')]
      },
      {
        title: '길쭉한 목을 그려요',
        hint: '몸통에서 위로 목을 길게 뻗어요.',
        shapes: [
          k.R('bronto_neck', 'M 540 560 C 560 460 610 360 625 300 L 740 325 C 710 410 700 520 690 630 Z', 'main')
        ]
      },
      {
        title: '머리와 꼬리를 그려요',
        hint: '동그란 머리와 길쭉한 꼬리를 그려요.',
        shapes: [
          k.R('bronto_tail', 'M 250 640 C 130 630 80 560 70 470 C 130 520 200 540 290 540 Z', 'main'),
          k.e('bronto_head', 705, 280, 125, 88, 'main')
        ]
      },
      {
        title: '얼굴과 다리를 그려요',
        hint: '웃는 얼굴, 배, 다리, 무늬를 그려요.',
        shapes: [
          k.e('bronto_footL', 360, 785, 70, 42, 'main'),
          k.e('bronto_footR', 535, 785, 70, 42, 'main'),
          k.e('bronto_belly', 450, 700, 130, 66, 'light', 0, 10),
          k.c('bronto_spot1', 345, 585, 34, 'second'),
          k.c('bronto_spot2', 500, 568, 27, 'second'),
          k.c('bronto_spot3', 605, 600, 23, 'second'),
          k.e('bronto_eye', 730, 258, 20, 25, 'deep', 0, 8),
          k.c('bronto_nostril', 792, 260, 9, 'deep', 7),
          k.e('bronto_cheek', 690, 310, 26, 15, 'warm', 0, 8),
          k.L('bronto_smile', 'M 735 318 Q 770 338 806 316', 12)
        ]
      }
    ], ['body', 'neck', 'body', 'detail'], { bronto_tail: 'back', bronto_head: 'head' })
  };
}

// ─── 티라노사우루스 ────────────────────────────────────────────────────────────
function trex(): DrawTemplate {
  const k = makeKit();
  return {
    id: 'trex',
    name: '티라노',
    category: 'dinosaurs',
    emoji: '🦖',
    difficulty: 3,
    description: '이빨이 반짝이는 용감한 티라노 친구',
    bg: 'from-coral-pale to-butter-pale',
    accent: '#FFB25C',
    themes,
    layers: [
      { id: 'back', name: '뒤', z: 0 },
      { id: 'body', name: '몸통', z: 10 },
      { id: 'head', name: '머리', z: 15 },
      { id: 'detail', name: '디테일', z: 20 }
    ],
    steps: applyLayers([
      {
        title: '몸통을 그려요',
        hint: '큼직한 타원 몸통을 그려요.',
        shapes: [k.e('trex_body', 480, 585, 195, 190, 'main')]
      },
      {
        title: '커다란 머리를 그려요',
        hint: '네모나게 둥근 머리를 그려요.',
        shapes: [k.rr('trex_head', 385, 185, 420, 238, 92, 'main')]
      },
      {
        title: '꼬리와 다리를 그려요',
        hint: '길쭉한 꼬리와 튼튼한 두 다리를 그려요.',
        shapes: [
          k.R('trex_tail', 'M 330 610 C 190 640 110 720 70 805 C 180 805 300 760 390 690 Z', 'main'),
          k.rr('trex_legL', 335, 690, 112, 165, 48, 'main'),
          k.rr('trex_legR', 520, 700, 112, 155, 48, 'main')
        ]
      },
      {
        title: '얼굴과 등 가시를 그려요',
        hint: '눈, 이빨, 등 가시를 그려요.',
        shapes: [
          k.e('trex_belly', 450, 650, 112, 112, 'light', 0, 10),
          k.R('trex_spike1', 'M 452 192 L 492 126 L 532 192 Z', 'accent'),
          k.R('trex_spike2', 'M 548 188 L 588 118 L 628 188 Z', 'accent'),
          k.R('trex_spike3', 'M 644 188 L 684 128 L 724 190 Z', 'accent'),
          k.e('trex_eye', 640, 266, 24, 30, 'deep', 0, 8),
          k.c('trex_nostril', 748, 242, 10, 'deep', 7),
          k.e('trex_cheek', 700, 334, 30, 18, 'warm', 0, 8),
          k.L('trex_mouth', 'M 470 342 Q 620 382 790 326', 13),
          k.L('trex_tooth1', 'M 572 358 L 590 392 L 608 364', 9),
          k.L('trex_tooth2', 'M 672 352 L 688 386 L 706 348', 9),
          k.L('trex_arm', 'M 338 522 Q 282 532 290 568', 26)
        ]
      }
    ], ['body', 'head', 'body', 'detail'], { trex_tail: 'back' })
  };
}

// ─── 트리케라톱스 ──────────────────────────────────────────────────────────────
function triceratops(): DrawTemplate {
  const k = makeKit();
  return {
    id: 'triceratops',
    name: '트리케라톱스',
    category: 'dinosaurs',
    emoji: '🦕',
    difficulty: 3,
    description: '커다란 프릴과 세 뿔을 가진 공룡',
    bg: 'from-mint-pale to-berry-pale',
    accent: '#5DBB72',
    themes,
    layers: [
      { id: 'back', name: '뒤', z: 0 },
      { id: 'body', name: '몸통', z: 10 },
      { id: 'frill', name: '프릴', z: 15 },
      { id: 'head', name: '머리', z: 20 },
      { id: 'detail', name: '디테일', z: 30 }
    ],
    steps: applyLayers([
      {
        title: '몸통과 꼬리, 다리를 그려요',
        hint: '동그란 몸통과 꼬리, 다리를 그려요.',
        shapes: [
          k.e('trike_body', 520, 640, 220, 145, 'main'),
          k.R('trike_tail', 'M 700 660 C 820 690 880 760 900 820 C 800 820 700 780 640 720 Z', 'main'),
          k.e('trike_legL', 445, 792, 72, 48, 'main'),
          k.e('trike_legR', 620, 792, 72, 48, 'main')
        ]
      },
      {
        title: '커다란 프릴을 그려요',
        hint: '머리 뒤의 둥근 방패를 그려요.',
        shapes: [
          k.e('trike_frill', 380, 430, 160, 170, 'second'),
          k.c('trike_bump1', 390, 262, 34, 'accent'),
          k.c('trike_bump2', 496, 320, 32, 'accent'),
          k.c('trike_bump3', 538, 436, 32, 'accent'),
          k.c('trike_bump4', 250, 350, 32, 'accent'),
          k.c('trike_bump5', 232, 530, 30, 'accent')
        ]
      },
      {
        title: '얼굴과 세 뿔을 그려요',
        hint: '머리와 뾰족한 뿔 세 개를 그려요.',
        shapes: [
          k.e('trike_head', 295, 560, 170, 120, 'main'),
          k.R('trike_horn1', 'M 280 462 Q 250 360 188 308 Q 284 346 334 458 Z', 'accent'),
          k.R('trike_horn2', 'M 352 456 Q 370 392 410 352 Q 398 412 398 468 Z', 'accent'),
          k.R('trike_horn3', 'M 162 528 Q 118 500 100 446 Q 166 482 202 520 Z', 'accent')
        ]
      },
      {
        title: '무늬와 표정을 그려요',
        hint: '배, 무늬, 눈, 웃는 입을 그려요.',
        shapes: [
          k.e('trike_belly', 545, 690, 125, 68, 'light', 0, 10),
          k.c('trike_spot1', 500, 600, 28, 'second'),
          k.c('trike_spot2', 590, 650, 24, 'second'),
          k.c('trike_spot3', 660, 600, 20, 'second'),
          k.e('trike_eye', 285, 550, 20, 25, 'deep', 0, 8),
          k.e('trike_cheek', 344, 600, 26, 15, 'warm', 0, 8),
          k.L('trike_smile', 'M 200 618 Q 250 648 302 626', 13)
        ]
      }
    ], ['body', 'frill', 'head', 'detail'], { trike_tail: 'back' })
  };
}

export const dinosaurTemplates: DrawTemplate[] = [bronto(), trex(), triceratops()];
