import type { DrawTemplate } from '../../types';
import { CATEGORY_THEMES } from './themes';
import { applyLayers, makeKit } from './helpers';

const themes = CATEGORY_THEMES.objects;

// ─── 아기 집 ───────────────────────────────────────────────────────────────────
function house(): DrawTemplate {
  const k = makeKit();
  return {
    id: 'house',
    name: '아기 집',
    category: 'objects',
    emoji: '🏠',
    difficulty: 1,
    description: '연기 나는 굴뚝이 있는 포근한 집',
    bg: 'from-butter-pale to-mint-pale',
    accent: '#FF8B73',
    themes,
    layers: [
      { id: 'back', name: '뒤', z: 0 },
      { id: 'roof', name: '지붕', z: 10 },
      { id: 'front', name: '앞', z: 15 }
    ],
    steps: applyLayers([
      {
        title: '집 벽을 그려요',
        hint: '넓은 둥근 네모를 그려요.',
        shapes: [k.rr('house_wall', 230, 430, 540, 410, 48, 'main')]
      },
      {
        title: '지붕을 그려요',
        hint: '위가 뾰족한 지붕을 크게 그려요.',
        shapes: [
          k.R('house_roof', 'M 168 462 L 468 192 Q 500 164 532 192 L 832 462 Q 852 492 816 504 L 184 504 Q 148 492 168 462 Z', 'accent')
        ]
      },
      {
        title: '굴뚝과 문을 그려요',
        hint: '굴뚝과 아치 모양 문을 그려요.',
        shapes: [
          k.rr('house_chimney', 648, 238, 82, 160, 20, 'second'),
          k.R('house_door', 'M 438 840 L 438 646 Q 438 596 500 596 Q 562 596 562 646 L 562 840 Z', 'second')
        ]
      },
      {
        title: '창문과 연기를 그려요',
        hint: '네모난 창문 두 개와 몽글 연기를 그려요.',
        shapes: [
          k.rr('house_windowL', 292, 566, 110, 110, 26, 'extra1'),
          k.rr('house_windowR', 598, 566, 110, 110, 26, 'extra1'),
          k.L('house_crossL1', 'M 347 566 L 347 676', 10),
          k.L('house_crossL2', 'M 292 621 L 402 621', 10),
          k.L('house_crossR1', 'M 653 566 L 653 676', 10),
          k.L('house_crossR2', 'M 598 621 L 708 621', 10),
          k.c('house_knob', 536, 732, 14, 'extra2', 8),
          k.c('house_smoke1', 686, 190, 32, 'light'),
          k.c('house_smoke2', 738, 148, 25, 'light'),
          k.c('house_smoke3', 700, 104, 19, 'light')
        ]
      }
    ], ['back', 'roof', 'back', 'front'], { house_door: 'front' })
  };
}

// ─── 우산 ──────────────────────────────────────────────────────────────────────
function umbrella(): DrawTemplate {
  const k = makeKit();
  const drop = (x: number, y: number, s: number) =>
    `M ${x} ${y} C ${x - 25 * s} ${y + 38 * s} ${x - 25 * s} ${y + 64 * s} ${x} ${y + 64 * s} C ${x + 25 * s} ${y + 64 * s} ${x + 25 * s} ${y + 38 * s} ${x} ${y} Z`;
  return {
    id: 'umbrella',
    name: '우산',
    category: 'objects',
    emoji: '☂️',
    difficulty: 2,
    description: '빗방울이 토독토독 떨어지는 알록달록 우산',
    bg: 'from-sky-pale to-berry-pale',
    accent: '#72C2F2',
    themes,
    layers: [
      { id: 'canopy', name: '우산 천', z: 0 },
      { id: 'stick', name: '손잡이', z: 10 },
      { id: 'ribs', name: '살', z: 15 },
      { id: 'drops', name: '빗방울', z: 20 }
    ],
    steps: applyLayers([
      {
        title: '우산 천을 그려요',
        hint: '위는 둥글고 아래는 물결치는 우산 천을 그려요.',
        shapes: [
          k.R('umb_canopy', 'M 150 520 C 150 320 320 180 500 180 C 680 180 850 320 850 520 Q 790 470 735 520 Q 675 470 615 520 Q 560 470 500 520 Q 440 470 385 520 Q 325 470 265 520 Q 205 470 150 520 Z', 'main')
        ]
      },
      {
        title: '손잡이와 꼭지를 그려요',
        hint: '갈고리 손잡이와 꼭지를 그려요.',
        shapes: [
          k.L('umb_handle', 'M 500 520 L 500 790 Q 500 880 410 880 Q 335 880 330 810', 22),
          k.c('umb_tip', 500, 172, 24, 'accent')
        ]
      },
      {
        title: '우산 살을 그려요',
        hint: '꼭지에서 물결 끝까지 선을 그려요.',
        shapes: [
          k.L('umb_rib1', 'M 500 184 Q 320 310 265 520', 11),
          k.L('umb_rib2', 'M 500 184 Q 390 330 385 520', 11),
          k.L('umb_rib3', 'M 500 190 L 500 520', 11),
          k.L('umb_rib4', 'M 500 184 Q 610 330 615 520', 11),
          k.L('umb_rib5', 'M 500 184 Q 680 310 735 520', 11)
        ]
      },
      {
        title: '빗방울을 그려요',
        hint: '떨어지는 빗방울을 그려요.',
        shapes: [
          k.R('umb_drop1', drop(220, 690, 1), 'extra1', 8),
          k.R('umb_drop2', drop(770, 700, 0.9), 'extra1', 8),
          k.R('umb_drop3', drop(310, 812, 0.72), 'extra1', 8),
          k.R('umb_drop4', drop(700, 832, 0.82), 'extra1', 8),
          k.R('umb_drop5', drop(842, 598, 0.66), 'extra1', 8)
        ]
      }
    ], ['canopy', 'stick', 'ribs', 'drops'])
  };
}

// ─── 선물상자 ──────────────────────────────────────────────────────────────────
function gift(): DrawTemplate {
  const k = makeKit();
  return {
    id: 'gift',
    name: '선물상자',
    category: 'objects',
    emoji: '🎁',
    difficulty: 2,
    description: '나비 리본이 예쁜 두근두근 선물상자',
    bg: 'from-coral-pale to-mint-pale',
    accent: '#FF8B73',
    themes,
    layers: [
      { id: 'box', name: '상자', z: 0 },
      { id: 'lid', name: '뚜껑', z: 10 },
      { id: 'ribbon', name: '리본', z: 15 },
      { id: 'detail', name: '디테일', z: 20 }
    ],
    steps: applyLayers([
      {
        title: '상자 몸통을 그려요',
        hint: '큼직한 둥근 네모를 그려요.',
        shapes: [k.rr('gift_box', 250, 470, 500, 360, 40, 'main')]
      },
      {
        title: '뚜껑을 올려요',
        hint: '상자보다 넓은 뚜껑을 그려요.',
        shapes: [k.rr('gift_lid', 215, 400, 570, 115, 38, 'second')]
      },
      {
        title: '나비 리본을 그려요',
        hint: '고리 두 개와 매듭, 세로 리본을 그려요.',
        shapes: [
          k.e('gift_loopL', 432, 346, 98, 58, 'accent', -28),
          k.e('gift_loopR', 568, 346, 98, 58, 'accent', 28),
          k.c('gift_knot', 500, 382, 42, 'accent'),
          k.rr('gift_ribbon', 456, 400, 88, 430, 14, 'accent')
        ]
      },
      {
        title: '알록달록 무늬를 그려요',
        hint: '상자와 뚜껑에 동그란 무늬를 그려요.',
        shapes: [
          k.c('gift_dot1', 320, 600, 26, 'extra2', 8),
          k.c('gift_dot2', 680, 580, 22, 'extra2', 8),
          k.c('gift_dot3', 330, 750, 22, 'extra2', 8),
          k.c('gift_dot4', 690, 760, 28, 'extra2', 8),
          k.c('gift_dot5', 585, 640, 18, 'extra2', 8),
          k.c('gift_dot6', 282, 458, 16, 'extra2', 8),
          k.c('gift_dot7', 718, 458, 16, 'extra2', 8)
        ]
      }
    ], ['box', 'lid', 'ribbon', 'detail'])
  };
}

export const objectTemplates: DrawTemplate[] = [house(), umbrella(), gift()];
