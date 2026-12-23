import type { DrawTemplate } from '../../types';
import { CATEGORY_THEMES } from './themes';
import { applyLayers, makeKit } from './helpers';

const themes = CATEGORY_THEMES.plants;

// ─── 해바라기 ──────────────────────────────────────────────────────────────────
function sunflower(): DrawTemplate {
  const k = makeKit();
  const petals = Array.from({ length: 10 }, (_, i) => {
    const angle = i * 36;
    const rad = (angle * Math.PI) / 180;
    const cx = 500 + 152 * Math.sin(rad);
    const cy = 390 - 152 * Math.cos(rad);
    return k.e(`sun_petal${i + 1}`, cx, cy, 58, 102, 'main', angle, 12);
  });
  return {
    id: 'sunflower',
    name: '해바라기',
    category: 'plants',
    emoji: '🌻',
    difficulty: 2,
    description: '해님을 닮은 노란 해바라기',
    bg: 'from-butter-pale to-mint-pale',
    accent: '#FFD166',
    themes,
    layers: [
      { id: 'stem', name: '줄기', z: 0 },
      { id: 'leaves', name: '잎', z: 5 },
      { id: 'petals', name: '꽃잎', z: 10 },
      { id: 'center', name: '가운데', z: 15 }
    ],
    steps: applyLayers([
      {
        title: '줄기를 그려요',
        hint: '살짝 굽은 줄기를 길게 그려요.',
        shapes: [k.L('sun_stem', 'M 500 862 Q 470 700 500 520', 22)]
      },
      {
        title: '잎사귀 두 개를 그려요',
        hint: '줄기 양쪽에 커다란 잎을 그려요.',
        shapes: [
          k.R('sun_leafL', 'M 480 700 Q 350 620 300 720 Q 380 800 485 745 Z', 'second'),
          k.R('sun_leafR', 'M 516 640 Q 640 560 700 660 Q 630 740 525 690 Z', 'second'),
          k.L('sun_leafVeinL', 'M 470 705 Q 400 690 350 716', 9),
          k.L('sun_leafVeinR', 'M 530 645 Q 590 630 650 660', 9)
        ]
      },
      {
        title: '꽃잎을 열 개 그려요',
        hint: '가운데를 둘러싸며 꽃잎을 그려요.',
        shapes: petals
      },
      {
        title: '씨앗 가운데를 그려요',
        hint: '동그란 꽃 가운데와 씨앗을 그려요.',
        shapes: [
          k.c('sun_center', 500, 390, 132, 'second'),
          k.c('sun_seed1', 500, 390, 17, 'deep', 8),
          k.c('sun_seed2', 458, 368, 12, 'deep', 7),
          k.c('sun_seed3', 542, 368, 12, 'deep', 7),
          k.c('sun_seed4', 458, 414, 12, 'deep', 7),
          k.c('sun_seed5', 542, 414, 12, 'deep', 7),
          k.c('sun_seed6', 500, 342, 12, 'deep', 7),
          k.c('sun_seed7', 500, 438, 12, 'deep', 7)
        ]
      }
    ], ['stem', 'leaves', 'petals', 'center'])
  };
}

// ─── 선인장 ────────────────────────────────────────────────────────────────────
function cactus(): DrawTemplate {
  const k = makeKit();
  return {
    id: 'cactus',
    name: '선인장',
    category: 'plants',
    emoji: '🌵',
    difficulty: 2,
    description: '꽃이 핀 통통한 화분 속 선인장',
    bg: 'from-mint-pale to-butter-pale',
    accent: '#7FD8C0',
    themes,
    layers: [
      { id: 'pot', name: '화분', z: 0 },
      { id: 'body', name: '선인장', z: 10 },
      { id: 'flower', name: '꽃', z: 15 },
      { id: 'detail', name: '디테일', z: 20 }
    ],
    steps: applyLayers([
      {
        title: '화분을 그려요',
        hint: '넓은 화분과 화분 입구를 그려요.',
        shapes: [
          k.R('cactus_pot', 'M 340 700 L 660 700 L 615 885 Q 610 905 585 905 L 415 905 Q 390 905 385 885 Z', 'accent'),
          k.rr('cactus_rim', 310, 660, 380, 72, 30, 'second')
        ]
      },
      {
        title: '선인장 몸통과 팔을 그려요',
        hint: '양팔을 든 통통한 몸통을 그려요.',
        shapes: [
          k.rr('cactus_armLUp', 298, 310, 74, 150, 37, 'main'),
          k.rr('cactus_armLH', 300, 390, 150, 75, 37, 'main'),
          k.rr('cactus_armRUp', 622, 270, 74, 145, 37, 'main'),
          k.rr('cactus_armRH', 550, 340, 150, 75, 37, 'main'),
          k.rr('cactus_body', 410, 230, 180, 420, 90, 'main')
        ]
      },
      {
        title: '꽃을 피워요',
        hint: '머리 위에 동그란 꽃잎을 그려요.',
        shapes: [
          k.c('cactus_petal1', 500, 160, 28, 'warm'),
          k.c('cactus_petal2', 544, 180, 28, 'warm'),
          k.c('cactus_petal3', 544, 228, 28, 'warm'),
          k.c('cactus_petal4', 500, 248, 28, 'warm'),
          k.c('cactus_petal5', 456, 228, 28, 'warm'),
          k.c('cactus_petal6', 456, 180, 28, 'warm'),
          k.c('cactus_flower', 500, 204, 38, 'extra2')
        ]
      },
      {
        title: '웃는 얼굴과 가시를 그려요',
        hint: '귀여운 표정과 작은 가시를 그려요.',
        shapes: [
          k.e('cactus_eyeL', 462, 512, 19, 25, 'deep', 0, 8),
          k.e('cactus_eyeR', 538, 512, 19, 25, 'deep', 0, 8),
          k.e('cactus_cheekL', 430, 548, 25, 14, 'warm', 0, 8),
          k.e('cactus_cheekR', 570, 548, 25, 14, 'warm', 0, 8),
          k.L('cactus_mouth', 'M 478 552 Q 500 580 522 552', 12),
          k.L('cactus_spine1', 'M 430 360 L 400 350', 9),
          k.L('cactus_spine2', 'M 430 600 L 400 610', 9),
          k.L('cactus_spine3', 'M 570 360 L 600 350', 9),
          k.L('cactus_spine4', 'M 570 600 L 600 610', 9),
          k.L('cactus_spine5', 'M 500 270 L 500 288', 9)
        ]
      }
    ], ['pot', 'body', 'flower', 'detail'])
  };
}

// ─── 나무 ──────────────────────────────────────────────────────────────────────
function tree(): DrawTemplate {
  const k = makeKit();
  return {
    id: 'tree',
    name: '사과나무',
    category: 'plants',
    emoji: '🌳',
    difficulty: 1,
    description: '빨간 사과가 열린 커다란 나무',
    bg: 'from-mint-pale to-sky-pale',
    accent: '#77C66E',
    themes,
    layers: [
      { id: 'trunk', name: '기둥', z: 0 },
      { id: 'crown', name: '잎', z: 10 },
      { id: 'fruit', name: '열매', z: 15 },
      { id: 'detail', name: '디테일', z: 20 }
    ],
    steps: applyLayers([
      {
        title: '나무 기둥을 그려요',
        hint: '아래가 넓은 기둥을 그려요.',
        shapes: [
          k.R('tree_trunk', 'M 430 500 L 570 500 L 600 880 Q 602 900 580 900 L 420 900 Q 398 900 400 880 Z', 'second')
        ]
      },
      {
        title: '커다란 잎을 그려요',
        hint: '가운데에 큰 동그라미를 그려요.',
        shapes: [k.c('tree_crown', 500, 360, 175, 'main')]
      },
      {
        title: '양옆에 잎을 더해요',
        hint: '양쪽에 동그란 잎을 붙여요.',
        shapes: [
          k.c('tree_crownL', 345, 455, 118, 'main'),
          k.c('tree_crownR', 655, 455, 118, 'main')
        ]
      },
      {
        title: '사과와 나뭇결을 그려요',
        hint: '빨간 사과와 기둥 무늬를 그려요.',
        shapes: [
          k.c('tree_apple1', 370, 345, 38, 'accent'),
          k.c('tree_apple2', 620, 320, 38, 'accent'),
          k.c('tree_apple3', 545, 500, 38, 'accent'),
          k.c('tree_apple4', 440, 520, 36, 'accent'),
          k.L('tree_line1', 'M 470 620 Q 500 660 500 720', 11),
          k.L('tree_line2', 'M 540 640 Q 515 680 520 750', 11),
          k.L('tree_line3', 'M 480 790 Q 465 830 455 870', 11),
          k.L('tree_line4', 'M 520 790 Q 535 830 548 870', 11)
        ]
      }
    ], ['trunk', 'crown', 'crown', 'fruit'], { tree_line1: 'detail', tree_line2: 'detail', tree_line3: 'detail', tree_line4: 'detail' })
  };
}

export const plantTemplates: DrawTemplate[] = [sunflower(), cactus(), tree()];
