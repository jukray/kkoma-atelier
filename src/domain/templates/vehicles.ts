import type { DrawTemplate } from '../../types';
import { CATEGORY_THEMES } from './themes';
import { applyLayers, makeKit } from './helpers';

const themes = CATEGORY_THEMES.vehicles;

// ─── 자동차 ────────────────────────────────────────────────────────────────────
function car(): DrawTemplate {
  const k = makeKit();
  return {
    id: 'car',
    name: '자동차',
    category: 'vehicles',
    emoji: '🚗',
    difficulty: 1,
    description: '부릉부릉 신나는 빨간 자동차',
    bg: 'from-sky-pale to-butter-pale',
    accent: '#72C2F2',
    themes,
    layers: [
      { id: 'body', name: '몸통', z: 0 },
      { id: 'cabin', name: '지붕', z: 10 },
      { id: 'window', name: '창문', z: 15 },
      { id: 'wheel', name: '바퀴', z: 20 },
      { id: 'detail', name: '디테일', z: 30 }
    ],
    steps: applyLayers([
      {
        title: '자동차 몸통을 그려요',
        hint: '길쭉한 둥근 네모를 그려요.',
        shapes: [k.rr('car_body', 180, 440, 640, 230, 90, 'main')]
      },
      {
        title: '지붕을 올려요',
        hint: '사다리꼴 지붕을 그려요.',
        shapes: [k.R('car_cabin', 'M 300 448 L 355 292 Q 365 264 398 264 L 610 264 Q 642 264 654 292 L 716 448 Z', 'second')]
      },
      {
        title: '창문을 그려요',
        hint: '반짝이는 창문 두 개를 그려요.',
        shapes: [
          k.R('car_windowL', 'M 398 302 Q 390 302 387 314 L 360 415 L 480 415 L 480 302 Z', 'light'),
          k.R('car_windowR', 'M 518 302 L 518 415 L 656 415 L 628 314 Q 625 302 613 302 Z', 'light')
        ]
      },
      {
        title: '바퀴와 불빛을 그려요',
        hint: '동그란 바퀴 두 개와 전조등을 그려요.',
        shapes: [
          k.c('car_wheelL', 340, 670, 88, 'deep'),
          k.c('car_wheelR', 670, 670, 88, 'deep'),
          k.c('car_hubL', 340, 670, 38, 'light', 10),
          k.c('car_hubR', 670, 670, 38, 'light', 10),
          k.c('car_light', 770, 540, 28, 'extra2', 10),
          k.L('car_door', 'M 505 486 L 505 598', 11)
        ]
      }
    ], ['body', 'cabin', 'window', 'wheel'], { car_light: 'detail', car_door: 'detail' })
  };
}

// ─── 요트 ──────────────────────────────────────────────────────────────────────
function sailboat(): DrawTemplate {
  const k = makeKit();
  return {
    id: 'sailboat',
    name: '요트',
    category: 'vehicles',
    emoji: '⛵',
    difficulty: 2,
    description: '바람을 타고 출렁출렁 바다 위 요트',
    bg: 'from-sky-pale to-mint-pale',
    accent: '#3E9DD6',
    themes,
    layers: [
      { id: 'sail', name: '돛', z: 0 },
      { id: 'mast', name: '돛대', z: 10 },
      { id: 'hull', name: '배', z: 20 },
      { id: 'detail', name: '디테일', z: 30 }
    ],
    steps: applyLayers([
      {
        title: '두 개의 돛을 그려요',
        hint: '커다란 돛과 작은 돛을 그려요.',
        shapes: [
          k.R('boat_sailBig', 'M 506 176 Q 666 300 646 492 L 506 492 Z', 'main'),
          k.R('boat_sailSmall', 'M 474 254 Q 376 362 366 492 L 474 492 Z', 'second')
        ]
      },
      {
        title: '돛대와 깃발을 그려요',
        hint: '돛대를 세우고 깃발을 달아요.',
        shapes: [
          k.L('boat_mast', 'M 492 152 L 492 650', 14),
          k.R('boat_flag', 'M 500 150 L 614 186 L 500 222 Z', 'accent')
        ]
      },
      {
        title: '배 몸통을 그려요',
        hint: '아래가 좁은 배 모양을 그려요.',
        shapes: [
          k.R('boat_hull', 'M 214 602 Q 500 680 786 602 L 708 742 Q 500 784 292 742 Z', 'accent'),
          k.L('boat_deck', 'M 262 654 Q 500 712 738 654', 10)
        ]
      },
      {
        title: '창문과 파도를 그려요',
        hint: '동그란 창문과 출렁이는 파도를 그려요.',
        shapes: [
          k.c('boat_port1', 500, 700, 26, 'light', 10),
          k.c('boat_port2', 390, 696, 22, 'light', 10),
          k.c('boat_port3', 610, 696, 22, 'light', 10),
          k.L('boat_wave1', 'M 140 824 Q 220 784 300 824 T 460 824 T 620 824 T 780 824 T 870 812', 13),
          k.L('boat_wave2', 'M 180 878 Q 260 840 340 878 T 500 878 T 660 878 T 820 878', 13)
        ]
      }
    ], ['sail', 'mast', 'hull', 'detail'])
  };
}

// ─── 기차 ──────────────────────────────────────────────────────────────────────
function train(): DrawTemplate {
  const k = makeKit();
  return {
    id: 'train',
    name: '기차',
    category: 'vehicles',
    emoji: '🚂',
    difficulty: 2,
    description: '칙칙폭폭 연기를 내뿜는 증기 기관차',
    bg: 'from-butter-pale to-coral-pale',
    accent: '#FFD166',
    themes,
    layers: [
      { id: 'cabin', name: '기관실', z: 0 },
      { id: 'body', name: '몸통', z: 10 },
      { id: 'top', name: '굴뚝·연기', z: 15 },
      { id: 'window', name: '창문', z: 20 },
      { id: 'wheel', name: '바퀴', z: 25 },
      { id: 'detail', name: '디테일', z: 30 }
    ],
    steps: applyLayers([
      {
        title: '기관실을 그려요',
        hint: '뒤쪽의 높은 기관실을 그려요.',
        shapes: [k.rr('train_cabin', 560, 290, 160, 240, 45, 'second')]
      },
      {
        title: '앞쪽 몸통을 그려요',
        hint: '길쭉한 기차 몸통을 그려요.',
        shapes: [k.rr('train_body', 160, 420, 530, 230, 58, 'main')]
      },
      {
        title: '굴뚝과 연기를 그려요',
        hint: '굴뚝과 몽글몽글 연기를 그려요.',
        shapes: [
          k.rr('train_chimney', 240, 300, 90, 130, 22, 'accent'),
          k.c('train_smoke1', 285, 238, 42, 'light'),
          k.c('train_smoke2', 215, 196, 32, 'light'),
          k.c('train_smoke3', 338, 170, 28, 'light')
        ]
      },
      {
        title: '둥근 창문을 그려요',
        hint: '기차의 동그란 창문을 그려요.',
        shapes: [
          k.c('train_window1', 320, 505, 58, 'light'),
          k.c('train_window2', 480, 505, 58, 'light'),
          k.rr('train_window3', 590, 330, 100, 88, 26, 'light')
        ]
      },
      {
        title: '바퀴와 앞코를 그려요',
        hint: '커다란 바퀴와 앞코를 그려요.',
        shapes: [
          k.c('train_wheel1', 290, 688, 88, 'deep'),
          k.c('train_wheel2', 525, 688, 88, 'deep'),
          k.c('train_wheel3', 680, 680, 70, 'deep'),
          k.c('train_hub1', 290, 688, 38, 'light', 10),
          k.c('train_hub2', 525, 688, 38, 'light', 10),
          k.c('train_hub3', 680, 680, 30, 'light', 10),
          k.R('train_cow', 'M 696 612 L 806 696 L 696 696 Z', 'accent'),
          k.c('train_headlight', 642, 500, 28, 'extra2', 10)
        ]
      }
    ], ['cabin', 'body', 'top', 'window', 'wheel'], { train_cow: 'detail', train_headlight: 'detail' })
  };
}

export const vehicleTemplates: DrawTemplate[] = [car(), sailboat(), train()];
