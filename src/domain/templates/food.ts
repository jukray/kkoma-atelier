import type { DrawTemplate } from '../../types';
import { CATEGORY_THEMES } from './themes';
import { applyLayers, makeKit } from './helpers';

const themes = CATEGORY_THEMES.food;

// ─── 딸기 ──────────────────────────────────────────────────────────────────────
function strawberry(): DrawTemplate {
  const k = makeKit();
  return {
    id: 'strawberry',
    name: '딸기',
    category: 'food',
    emoji: '🍓',
    difficulty: 1,
    description: '새콤달콤 빨간 딸기 친구',
    bg: 'from-berry-pale to-coral-pale',
    accent: '#F27FA5',
    themes,
    layers: [
      { id: 'body', name: '몸통', z: 0 },
      { id: 'leaves', name: '잎', z: 10 },
      { id: 'detail', name: '디테일', z: 20 }
    ],
    steps: applyLayers([
      {
        title: '딸기 몸통을 그려요',
        hint: '하트처럼 둥근 몸통을 그려요.',
        shapes: [
          k.R('berry_body', 'M 500 842 C 330 760 230 632 280 500 C 320 402 430 420 500 500 C 570 420 680 402 720 500 C 770 632 670 760 500 842 Z', 'main')
        ]
      },
      {
        title: '잎사귀를 그려요',
        hint: '뾰족뾰족 초록 잎을 그려요.',
        shapes: [
          k.R('berry_leaves', 'M 500 506 C 450 470 370 456 318 486 C 370 500 405 520 436 548 C 390 555 345 590 330 632 C 430 622 490 580 500 540 C 510 580 570 622 670 632 C 655 590 610 555 564 548 C 595 520 630 500 682 486 C 630 456 550 470 500 506 Z', 'second')
        ]
      },
      {
        title: '꼭지와 씨앗을 그려요',
        hint: '꼭지와 작은 씨앗을 그려요.',
        shapes: [
          k.R('berry_stem', 'M 480 500 Q 478 424 520 388 Q 552 430 526 504 Z', 'accent', 12),
          k.c('berry_seed1', 500, 588, 12, 'extra2', 7),
          k.c('berry_seed2', 382, 772, 12, 'extra2', 7),
          k.c('berry_seed3', 500, 812, 12, 'extra2', 7),
          k.c('berry_seed4', 618, 772, 12, 'extra2', 7)
        ]
      },
      {
        title: '귀여운 표정을 그려요',
        hint: '반짝이는 눈과 웃는 입을 그려요.',
        shapes: [
          k.e('berry_eyeL', 430, 662, 21, 27, 'deep', 0, 8),
          k.e('berry_eyeR', 570, 662, 21, 27, 'deep', 0, 8),
          k.e('berry_cheekL', 355, 706, 32, 18, 'warm', 0, 8),
          k.e('berry_cheekR', 645, 706, 32, 18, 'warm', 0, 8),
          k.L('berry_mouth', 'M 470 706 Q 500 744 530 706', 13)
        ]
      }
    ], ['body', 'leaves', 'detail', 'detail'])
  };
}

// ─── 아이스크림 ────────────────────────────────────────────────────────────────
function icecream(): DrawTemplate {
  const k = makeKit();
  return {
    id: 'icecream',
    name: '아이스크림',
    category: 'food',
    emoji: '🍦',
    difficulty: 1,
    description: '세 가지 맛 스쿱이 올라간 아이스크림',
    bg: 'from-mint-pale to-berry-pale',
    accent: '#7FD8C0',
    themes,
    layers: [
      { id: 'cone', name: '콘', z: 0 },
      { id: 'scoop', name: '스쿱', z: 10 },
      { id: 'cherry', name: '체리', z: 15 },
      { id: 'detail', name: '디테일', z: 20 }
    ],
    steps: applyLayers([
      {
        title: '콘을 그려요',
        hint: '뾰족한 콘 모양을 그려요.',
        shapes: [k.R('ice_cone', 'M 372 560 L 628 560 L 500 900 Z', 'second')]
      },
      {
        title: '아이스크림 스쿱을 그려요',
        hint: '동그란 스쿱 세 개를 차곡차곡 올려요.',
        shapes: [
          k.c('ice_scoopBottom', 500, 462, 152, 'main'),
          k.c('ice_scoopLeft', 400, 340, 112, 'second'),
          k.c('ice_scoopRight', 600, 340, 112, 'accent')
        ]
      },
      {
        title: '체리를 올려요',
        hint: '꼭대기에 체리와 꼭지를 그려요.',
        shapes: [
          k.c('ice_cherry', 500, 172, 47, 'warm'),
          k.L('ice_stem', 'M 506 128 Q 518 88 548 78', 13)
        ]
      },
      {
        title: '콘 무늬와 스프링클을 그려요',
        hint: '콘에 무늬를 넣고 알록달록 뿌려요.',
        shapes: [
          k.L('ice_coneLine1', 'M 392 612 L 520 800', 11),
          k.L('ice_coneLine2', 'M 608 612 L 480 800', 11),
          k.L('ice_coneLine3', 'M 500 575 L 500 888', 11),
          k.c('ice_spr1', 370, 330, 11, 'light', 7),
          k.c('ice_spr2', 430, 292, 11, 'extra2', 7),
          k.c('ice_spr3', 412, 382, 11, 'extra2', 7),
          k.c('ice_spr4', 582, 300, 11, 'light', 7),
          k.c('ice_spr5', 632, 360, 11, 'light', 7),
          k.c('ice_spr6', 600, 392, 11, 'extra2', 7),
          k.c('ice_spr7', 430, 505, 11, 'extra2', 7),
          k.c('ice_spr8', 500, 470, 11, 'light', 7),
          k.c('ice_spr9', 570, 512, 11, 'extra2', 7)
        ]
      }
    ], ['cone', 'scoop', 'cherry', 'detail'], { ice_coneLine1: 'cone', ice_coneLine2: 'cone', ice_coneLine3: 'cone' })
  };
}

// ─── 컵케이크 ──────────────────────────────────────────────────────────────────
function cupcake(): DrawTemplate {
  const k = makeKit();
  return {
    id: 'cupcake',
    name: '컵케이크',
    category: 'food',
    emoji: '🧁',
    difficulty: 2,
    description: '폭신폭신 크림이 산처럼 쌓인 컵케이크',
    bg: 'from-butter-pale to-lilac-pale',
    accent: '#FFD166',
    themes,
    layers: [
      { id: 'wrapper', name: '컵', z: 0 },
      { id: 'frosting', name: '크림', z: 10 },
      { id: 'cherry', name: '체리', z: 15 },
      { id: 'detail', name: '디테일', z: 20 }
    ],
    steps: applyLayers([
      {
        title: '컵을 그려요',
        hint: '아래가 좁아지는 컵 모양을 그려요.',
        shapes: [
          k.R('cup_wrapper', 'M 330 560 L 670 560 L 620 850 Q 615 875 590 875 L 410 875 Q 385 875 380 850 Z', 'accent')
        ]
      },
      {
        title: '구름 크림을 그려요',
        hint: '구름처럼 몽글몽글한 크림을 그려요.',
        shapes: [
          k.R('cup_frosting', 'M 280 560 C 240 500 280 420 360 425 C 360 340 450 310 505 355 C 555 290 660 330 650 420 C 725 430 740 520 700 560 Z', 'main')
        ]
      },
      {
        title: '체리를 올려요',
        hint: '크림 위에 체리를 놓아요.',
        shapes: [
          k.c('cup_cherry', 520, 252, 48, 'warm'),
          k.L('cup_stem', 'M 528 210 Q 540 170 570 158', 13)
        ]
      },
      {
        title: '스프링클과 컵 무늬를 그려요',
        hint: '크림에는 알록달록, 컵에는 줄무늬를 넣어요.',
        shapes: [
          k.c('cup_spr1', 352, 455, 11, 'light', 7),
          k.c('cup_spr2', 432, 402, 11, 'extra1', 7),
          k.c('cup_spr3', 520, 420, 11, 'extra2', 7),
          k.c('cup_spr4', 612, 402, 11, 'light', 7),
          k.c('cup_spr5', 662, 484, 11, 'extra1', 7),
          k.c('cup_spr6', 392, 514, 11, 'extra2', 7),
          k.L('cup_stripe1', 'M 410 596 L 425 852', 10),
          k.L('cup_stripe2', 'M 470 596 L 478 860', 10),
          k.L('cup_stripe3', 'M 530 596 L 522 860', 10),
          k.L('cup_stripe4', 'M 590 596 L 575 852', 10)
        ]
      }
    ], ['wrapper', 'frosting', 'cherry', 'detail'], { cup_stripe1: 'wrapper', cup_stripe2: 'wrapper', cup_stripe3: 'wrapper', cup_stripe4: 'wrapper' })
  };
}

export const foodTemplates: DrawTemplate[] = [strawberry(), icecream(), cupcake()];
