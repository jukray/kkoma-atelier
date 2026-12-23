import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Sparkles, X } from 'lucide-react';
import type { WorldDef } from '../types';
import { getItem } from '../domain/items';
import { playSfx } from '../lib/audio';
import { cn, josa, shuffle } from '../lib/utils';
import { Confetti } from './ui';

const SLOTS = [
  { x: 16, y: 16 },
  { x: 50, y: 9 },
  { x: 82, y: 18 },
  { x: 28, y: 40 },
  { x: 66, y: 36 },
  { x: 11, y: 64 },
  { x: 46, y: 63 },
  { x: 83, y: 61 },
  { x: 25, y: 86 },
  { x: 64, y: 86 }
];

const BOARD_BG: Record<string, string> = {
  coral: 'linear-gradient(180deg, #B8EFFF 0%, #6ACBF0 46%, #3C9AD8 100%)',
  space: 'linear-gradient(180deg, #2B226B 0%, #5242AE 58%, #8168D8 100%)',
  playground: 'linear-gradient(180deg, #BFE9FF 0%, #E8F8FF 52%, #CFF0D6 100%)'
};

interface Target {
  id: number;
  x: number;
  y: number;
  emoji: string;
  size: number;
  delay: string;
  duration: string;
}

function buildTargets(world: WorldDef): Target[] {
  const count = world.miniGame.targetCount;
  const slots = shuffle(SLOTS).slice(0, count);
  return slots.map((s, i) => ({
    id: i,
    x: s.x + (Math.random() * 8 - 4),
    y: s.y + (Math.random() * 6 - 3),
    emoji: world.miniGame.boardEmoji[i % world.miniGame.boardEmoji.length],
    size: 62 + (i % 3) * 8,
    delay: `${(i % 5) * 0.35}s`,
    duration: `${2.2 + (i % 4) * 0.45}s`
  }));
}

/**
 * 모험 미니게임 — 실패·시간 제한이 없는 터치 팝 놀이.
 * 화면에 등장한 targetCount개의 대상을 모두 콕콕 누르면 보상을 받는다.
 */
export function MiniGameOverlay({
  open,
  world,
  alreadyDone,
  onClose,
  onComplete
}: {
  open: boolean;
  world: WorldDef;
  alreadyDone: boolean;
  onClose: () => void;
  onComplete: () => void;
}) {
  const [targets, setTargets] = useState<Target[]>([]);
  const [popped, setPopped] = useState<number[]>([]);
  const [phase, setPhase] = useState<'playing' | 'reward'>('playing');
  // 이번에 놀이를 시작할 때 이미 완료했었는지 기억한다.
  // (처음 완료한 순간 보상 화면이 '이미 받은 선물'로 바뀌지 않도록)
  const [doneBefore, setDoneBefore] = useState(alreadyDone);
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const timersRef = useRef<number[]>([]);
  const completedRef = useRef(false);
  const alreadyDoneRef = useRef(alreadyDone);
  alreadyDoneRef.current = alreadyDone;

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  const start = useCallback(() => {
    clearTimers();
    completedRef.current = false;
    setTargets(buildTargets(world));
    setPopped([]);
    setBursts([]);
    setPhase('playing');
    // 놀이를 시작하는 시점의 완료 여부를 기억한다. (진행 중 완료 처리되어도 보상 화면 유지)
    setDoneBefore(alreadyDoneRef.current);
  }, [world]);

  useEffect(() => {
    if (open) start();
    return () => clearTimers();
  }, [open, start]);

  if (!open) return null;

  const game = world.miniGame;
  const total = targets.length || game.targetCount;
  const found = popped.length;
  const rewardItem = getItem(game.rewardItemId);
  const isSparkle = world.id === 'space';

  const tapTarget = (target: Target) => {
    if (phase !== 'playing' || popped.includes(target.id)) return;
    playSfx(isSparkle ? 'sparkle' : 'pop');
    const next = [...popped, target.id];
    setPopped(next);
    setBursts((b) => [...b.slice(-4), { id: target.id, x: target.x, y: target.y }]);
    if (next.length >= total) {
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase('reward');
          playSfx('sparkleBig');
          if (!completedRef.current) {
            completedRef.current = true;
            onComplete();
          }
        }, 520)
      );
    }
  };

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-[#2E2340]/60 p-3 backdrop-blur-sm animate-fade-in" role="dialog" aria-modal="true" aria-label={`${game.title} 미니게임`}>
      {phase === 'reward' ? <Confetti count={36} /> : null}
      <div className="relative w-full max-w-[440px] animate-slide-up rounded-[2rem] border border-white bg-paper p-4 shadow-pop">
        <div className="mb-3 flex items-center gap-2.5 pr-10">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-2xl shadow-soft">{game.emoji}</span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-xl leading-tight text-ink">{game.title}</h2>
            <p className="truncate text-xs text-muted">{game.instruction}</p>
          </div>
        </div>
        <button
          aria-label="미니게임 닫기"
          onClick={() => {
            playSfx('tap');
            onClose();
          }}
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-cream text-muted transition active:scale-95"
        >
          <X size={20} strokeWidth={2.6} />
        </button>

        {phase === 'playing' ? (
          <>
            {/* 진행 상황 */}
            <div className="mb-3 flex items-center gap-2 rounded-2xl bg-white px-3.5 py-2.5 shadow-soft">
              <span className="text-xl">{game.emoji}</span>
              <div className="flex flex-1 items-center gap-1.5" aria-hidden>
                {Array.from({ length: total }, (_, i) => (
                  <span
                    key={i}
                    className={cn(
                      'h-3 flex-1 rounded-full transition-all duration-300',
                      i < found ? 'scale-y-110 bg-coral' : 'bg-[#F4E6DA]'
                    )}
                  />
                ))}
              </div>
              <span className="min-w-[42px] text-right font-display text-base text-ink">
                {found}/{total}
              </span>
            </div>

            {/* 놀이판 */}
            <div
              className="relative w-full touch-none select-none overflow-hidden rounded-[1.75rem] border-4 border-white shadow-soft"
              style={{ background: BOARD_BG[world.id], aspectRatio: '1 / 1.04' }}
            >
              {/* 배경 장식 */}
              <div className="pointer-events-none absolute inset-0 opacity-70" aria-hidden>
                {world.id === 'coral' ? (
                  <>
                    <span className="absolute bottom-2 left-4 text-3xl">🪸</span>
                    <span className="absolute bottom-3 right-5 text-2xl">🐚</span>
                    <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-5xl opacity-30">🌊</span>
                  </>
                ) : world.id === 'space' ? (
                  <>
                    <span className="absolute left-6 top-8 text-lg">✦</span>
                    <span className="absolute right-8 top-16 text-sm">✦</span>
                    <span className="absolute bottom-8 left-10 text-sm">✦</span>
                    <span className="absolute bottom-10 right-10 text-lg">✦</span>
                    <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-5xl opacity-30">🪐</span>
                  </>
                ) : (
                  <>
                    <span className="absolute bottom-2 left-4 text-3xl">🌼</span>
                    <span className="absolute bottom-3 right-5 text-2xl">🌷</span>
                    <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-5xl opacity-25">🌈</span>
                  </>
                )}
              </div>

              {/* 터지는 반짝임 */}
              {bursts.map((b) => (
                <span
                  key={`burst-${b.id}`}
                  className="tap-pop pointer-events-none absolute z-20 text-3xl"
                  style={{ left: `${b.x}%`, top: `${b.y}%`, transform: 'translate(-50%, -50%)' }}
                  aria-hidden
                >
                  {isSparkle ? '💫' : '✨'}
                </span>
              ))}

              {targets.map((t) => {
                const isPopped = popped.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-label={`${t.emoji} 터뜨리기`}
                    disabled={isPopped}
                    onClick={(e) => {
                      e.stopPropagation();
                      tapTarget(t);
                    }}
                    className={cn(
                      'absolute z-10 flex items-center justify-center rounded-full transition-all duration-200 active:scale-90',
                      isPopped
                        ? 'pointer-events-none scale-0 opacity-0'
                        : 'animate-bounce-soft drop-shadow-[0_6px_6px_rgba(30,24,70,0.25)]'
                    )}
                    style={{
                      left: `${t.x}%`,
                      top: `${t.y}%`,
                      width: t.size,
                      height: t.size,
                      marginLeft: -t.size / 2,
                      marginTop: -t.size / 2,
                      fontSize: t.size * 0.62,
                      animationDelay: t.delay,
                      animationDuration: t.duration
                    }}
                  >
                    <span className="pointer-events-none leading-none" aria-hidden>
                      {t.emoji}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-center text-xs leading-relaxed text-muted">
              천천히 눌러도 괜찮아요. {game.emoji} {total}개를 모두 누르면 선물이 와요!
            </p>
          </>
        ) : (
          <div className="text-center">
            <div className="relative mx-auto flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br from-butter-soft via-coral-pale to-lilac-soft shadow-soft">
              <span className="animate-bounce-soft text-6xl">{doneBefore ? game.emoji : rewardItem?.emoji ?? game.emoji}</span>
              <span className="absolute -right-2 top-1 animate-twinkle text-2xl">✨</span>
              <span className="absolute -left-2 bottom-3 animate-twinkle text-xl" style={{ animationDelay: '.5s' }}>⭐</span>
            </div>
            <h3 className="mt-4 font-display text-2xl text-ink">
              {doneBefore ? '또 해도 정말 신나!' : `${game.title} 성공!`}
            </h3>
            {doneBefore ? (
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                {game.emoji}를 모두 터뜨렸어요! {josa(game.rewardLabel, ['는', '은'])} 이미 내 보물창고에 있어요.
              </p>
            ) : (
              <>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">멋져요! 소중한 선물을 받았어요.</p>
                <div className="mt-3 inline-flex items-center gap-3 rounded-3xl bg-cream px-5 py-3">
                  <span className="text-4xl">{rewardItem?.emoji ?? '🎁'}</span>
                  <div className="text-left">
                    <p className="font-display text-base text-ink">‘{game.rewardLabel}’ 획득!</p>
                    <p className="text-[11px] text-muted">펫 액세서리에서 꾸며 줄 수 있어요</p>
                  </div>
                </div>
              </>
            )}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                className="btn-secondary"
                onClick={() => {
                  playSfx('tap');
                  start();
                }}
              >
                <RotateCcw size={18} /> 한 번 더
              </button>
              <button
                className="btn-primary"
                onClick={() => {
                  playSfx('tap');
                  onClose();
                }}
              >
                <Sparkles size={18} /> 모험 계속하기
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
