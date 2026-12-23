import type { DrawTemplate } from '../../types';
import { CATEGORY_THEMES } from './themes';
import { applyLayers, makeKit } from './helpers';

const themes = CATEGORY_THEMES.sea;

// ─── 물고기 ────────────────────────────────────────────────────────────────────
function fish(): DrawTemplate {
  const k = makeKit();
  return {
    id: 'fish',
    name: '물고기',
    category: 'sea',
    emoji: '🐠',
    difficulty: 1,
    description: '보글보글 거품을 내뿜는 알록달록 물고기',
    bg: 'from-sky-pale to-mint-pale',
    accent: '#66C7E6',
    themes,
    layers: [
      { id: 'back', name: '뒤', z: 0 },
      { id: 'body', name: '몸통', z: 10 },
      { id: 'side', name: '옆지느러미', z: 15 },
      { id: 'face', name: '얼굴·무늬', z: 20 }
    ],
    steps: applyLayers([
      {
        title: '동그란 몸통을 그려요',
        hint: '옆으로 긴 타원을 그려요.',
        shapes: [k.e('fish_body', 470, 480, 250, 175, 'main')]
      },
      {
        title: '부채꼬리를 그려요',
        hint: '뒤쪽에 부채 모양 꼬리를 그려요.',
        shapes: [k.R('fish_tail', 'M 680 480 Q 780 360 880 330 Q 840 480 880 630 Q 780 600 680 480 Z', 'second')]
      },
      {
        title: '지느러미를 그려요',
        hint: '위, 아래, 옆에 지느러미를 그려요.',
        shapes: [
          k.R('fish_finTop', 'M 390 330 Q 470 215 600 330 Z', 'accent'),
          k.R('fish_finBottom', 'M 410 640 Q 500 745 600 640 Z', 'accent'),
          k.R('fish_finSide', 'M 430 500 Q 500 430 548 508 Q 505 582 430 500 Z', 'second')
        ]
      },
      {
        title: '얼굴과 비늘, 거품을 그려요',
        hint: '눈, 웃는 입, 비늘, 동그란 거품을 그려요.',
        shapes: [
          k.c('fish_eye', 340, 440, 46, 'light'),
          k.c('fish_pupil', 334, 446, 22, 'deep', 8),
          k.e('fish_cheek', 396, 530, 30, 17, 'warm', 0, 8),
          k.L('fish_mouth', 'M 246 520 Q 284 552 328 530', 13),
          k.L('fish_scale1', 'M 470 430 q 40 30 0 60', 10),
          k.L('fish_scale2', 'M 550 420 q 40 30 0 60', 10),
          k.L('fish_scale3', 'M 515 520 q 40 30 0 60', 10),
          k.c('fish_bubble1', 180, 302, 30, 'light'),
          k.c('fish_bubble2', 126, 232, 20, 'light'),
          k.c('fish_bubble3', 196, 172, 15, 'light')
        ]
      }
    ], ['body', 'back', 'back', 'face'], { fish_finSide: 'side' })
  };
}

// ─── 문어 ──────────────────────────────────────────────────────────────────────
function octopus(): DrawTemplate {
  const k = makeKit();
  return {
    id: 'octopus',
    name: '문어',
    category: 'sea',
    emoji: '🐙',
    difficulty: 2,
    description: '다리 네 개를 신나게 흔드는 문어',
    bg: 'from-berry-pale to-sky-pale',
    accent: '#F27FA5',
    themes,
    layers: [
      { id: 'legs', name: '다리', z: 0 },
      { id: 'head', name: '머리', z: 10 },
      { id: 'detail', name: '표정·디테일', z: 20 }
    ],
    steps: applyLayers([
      {
        title: '물결치는 다리를 그려요',
        hint: '길쭉한 다리 네 개를 부채처럼 펼쳐요.',
        shapes: [
          k.e('oct_t1', 292, 690, 66, 160, 'main', -20),
          k.e('oct_t2', 428, 726, 66, 165, 'main', -8),
          k.e('oct_t3', 572, 726, 66, 165, 'main', 8),
          k.e('oct_t4', 708, 690, 66, 160, 'main', 20)
        ]
      },
      {
        title: '동그란 머리를 그려요',
        hint: '다리 위에 큰 머리를 그려요.',
        shapes: [k.e('oct_head', 500, 395, 208, 190, 'main')]
      },
      {
        title: '빨판을 그려요',
        hint: '다리마다 동그란 빨판을 그려요.',
        shapes: [
          k.c('oct_sucker1', 285, 760, 22, 'warm', 8),
          k.c('oct_sucker2', 295, 815, 22, 'warm', 8),
          k.c('oct_sucker3', 425, 790, 22, 'warm', 8),
          k.c('oct_sucker4', 438, 850, 22, 'warm', 8),
          k.c('oct_sucker5', 575, 790, 22, 'warm', 8),
          k.c('oct_sucker6', 562, 850, 22, 'warm', 8),
          k.c('oct_sucker7', 715, 760, 22, 'warm', 8),
          k.c('oct_sucker8', 705, 815, 22, 'warm', 8)
        ]
      },
      {
        title: '얼굴과 거품을 그려요',
        hint: '반짝이는 눈, 웃는 입, 거품을 그려요.',
        shapes: [
          k.c('oct_eyeL', 432, 388, 48, 'light'),
          k.c('oct_eyeR', 568, 388, 48, 'light'),
          k.c('oct_pupilL', 438, 394, 24, 'deep', 8),
          k.c('oct_pupilR', 562, 394, 24, 'deep', 8),
          k.e('oct_cheekL', 364, 462, 30, 17, 'warm', 0, 8),
          k.e('oct_cheekR', 636, 462, 30, 17, 'warm', 0, 8),
          k.L('oct_smile', 'M 464 458 Q 500 494 536 458', 14),
          k.c('oct_bubble1', 170, 282, 28, 'light'),
          k.c('oct_bubble2', 122, 204, 18, 'light'),
          k.c('oct_bubble3', 822, 302, 24, 'light'),
          k.c('oct_bubble4', 860, 240, 14, 'light')
        ]
      }
    ], ['legs', 'head', 'detail', 'detail'])
  };
}

// ─── 게 ────────────────────────────────────────────────────────────────────────
function crab(): DrawTemplate {
  const k = makeKit();
  return {
    id: 'crab',
    name: '게',
    category: 'sea',
    emoji: '🦀',
    difficulty: 2,
    description: '집게발을 번쩍 든 웃는 게',
    bg: 'from-coral-pale to-sky-pale',
    accent: '#FF8B73',
    themes,
    layers: [
      { id: 'body', name: '몸통', z: 0 },
      { id: 'claws', name: '집게발', z: 10 },
      { id: 'legs', name: '다리·눈자루', z: 15 },
      { id: 'face', name: '얼굴', z: 20 }
    ],
    steps: applyLayers([
      {
        title: '동그란 몸통을 그려요',
        hint: '옆으로 넓은 타원을 그려요.',
        shapes: [k.e('crab_body', 500, 512, 232, 168, 'main')]
      },
      {
        title: '집게발을 그려요',
        hint: '양쪽에 커다란 집게발을 달아요.',
        shapes: [
          k.R('crab_clawL', 'M 262 522 C 180 562 120 520 100 450 C 170 450 200 400 190 330 C 262 360 302 442 262 522 Z', 'main'),
          k.R('crab_clawR', 'M 738 522 C 820 562 880 520 900 450 C 830 450 800 400 810 330 C 738 360 698 442 738 522 Z', 'main'),
          k.L('crab_armL', 'M 322 540 Q 280 532 240 504', 32),
          k.L('crab_armR', 'M 678 540 Q 720 532 760 504', 32)
        ]
      },
      {
        title: '눈과 다리를 그려요',
        hint: '기다란 눈과 다리 여섯 개를 그려요.',
        shapes: [
          k.L('crab_stalkL', 'M 438 366 Q 420 302 426 260', 22),
          k.L('crab_stalkR', 'M 562 366 Q 580 302 574 260', 22),
          k.c('crab_eyeL', 426, 250, 60, 'light'),
          k.c('crab_eyeR', 574, 250, 60, 'light'),
          k.c('crab_pupilL', 432, 256, 25, 'deep', 8),
          k.c('crab_pupilR', 568, 256, 25, 'deep', 8),
          k.L('crab_legL1', 'M 322 610 Q 250 650 220 700', 22),
          k.L('crab_legL2', 'M 365 650 Q 330 700 315 745', 22),
          k.L('crab_legL3', 'M 430 670 Q 420 712 408 758', 22),
          k.L('crab_legR1', 'M 678 610 Q 750 650 780 700', 22),
          k.L('crab_legR2', 'M 635 650 Q 670 700 685 745', 22),
          k.L('crab_legR3', 'M 570 670 Q 580 712 592 758', 22)
        ]
      },
      {
        title: '웃는 입과 거품을 그려요',
        hint: '환하게 웃는 입과 동그란 거품을 그려요.',
        shapes: [
          k.e('crab_cheekL', 398, 554, 32, 20, 'warm', 0, 8),
          k.e('crab_cheekR', 602, 554, 32, 20, 'warm', 0, 8),
          k.L('crab_smile', 'M 456 548 Q 500 590 544 548', 14),
          k.c('crab_bubble1', 160, 270, 28, 'light'),
          k.c('crab_bubble2', 112, 196, 18, 'light'),
          k.c('crab_bubble3', 842, 330, 22, 'light'),
          k.c('crab_bubble4', 878, 270, 13, 'light')
        ]
      }
    ], ['body', 'claws', 'legs', 'face'], { crab_eyeL: 'face', crab_eyeR: 'face', crab_pupilL: 'face', crab_pupilR: 'face' })
  };
}

export const seaTemplates: DrawTemplate[] = [fish(), octopus(), crab()];
