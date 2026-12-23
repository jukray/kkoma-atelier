import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BookOpen, Check, Eye, Gamepad2, Home, Play, Sparkles, Star } from 'lucide-react';
import type { PetRecord, PetMood, WorldDef, WorldProgress } from '../types';
import {
  getWorld,
  worldProgressPercent
} from '../domain/adventures';
import { FURNITURE, getFurniture } from '../domain/furniture';
import { getItem } from '../domain/items';
import { STAGES, getStage, nextStageInfo, stageForXp } from '../domain/pets';
import { playSfx } from '../lib/audio';
import { clamp, cn, josa } from '../lib/utils';
import { useApp } from '../store/AppContext';
import { Confetti, EmptyState, Modal, PageHeader, ProgressBar } from '../components/ui';
import { PetSprite } from '../components/PetSprite';
import { AdventureShell } from '../components/AdventureScene';
import { MiniGameOverlay } from '../components/MiniGame';

function WorldMissing() {
  const navigate = useNavigate();
  return (
    <div className="min-h-dvh bg-cream-fade">
      <div className="page py-6">
        <PageHeader title="모험 떠나기" backTo="/adventure" />
        <EmptyState
          emoji="🗺️"
          title="모험 장소를 찾을 수 없어요"
          description="모험 지도에서 다시 골라 주세요."
          action={
            <button className="btn-primary" onClick={() => navigate('/adventure')}>
              모험 지도 보기
            </button>
          }
        />
      </div>
    </div>
  );
}

export function AdventureWorldPage() {
  const { worldId } = useParams();
  const world = getWorld(worldId);
  if (!world) return <WorldMissing />;
  return <WorldExplorer key={world.id} world={world} />;
}

const DISCOVERY_RADIUS = 0.14;

function WorldExplorer({ world }: { world: WorldDef }) {
  const navigate = useNavigate();
  const { meta, activePet, savePet, updateMeta, unlockItems, toast } = useApp();
  const progress = meta.adventure[world.id];

  const [pos, setPos] = useState({ x: world.petStart.x, y: world.petStart.y });
  const [mood, setMood] = useState<PetMood>('idle');
  const [bubble, setBubble] = useState<string | null>(null);
  const [bubbleKey, setBubbleKey] = useState(0);
  const [flip, setFlip] = useState(false);
  const [miniOpen, setMiniOpen] = useState(false);
  const [completeOpen, setCompleteOpen] = useState(false);

  const progressRef = useRef(progress);
  progressRef.current = progress;
  const activePetRef = useRef(activePet);
  activePetRef.current = activePet;
  const posRef = useRef(pos);
  posRef.current = pos;

  const walkTimer = useRef<number | null>(null);
  const reactionTimer = useRef<number | null>(null);
  const visitRef = useRef(false);

  // 모험 장소 첫 입장 기록
  useEffect(() => {
    if (visitRef.current) return;
    visitRef.current = true;
    const cur = progressRef.current;
    const next = { ...cur, visited: true, visits: cur.visits + 1 };
    progressRef.current = next;
    updateMeta((prev) => ({
      ...prev,
      adventure: { ...prev.adventure, [world.id]: { ...prev.adventure[world.id], visited: true, visits: prev.adventure[world.id].visits + 1 } }
    }));
    const pet = activePetRef.current;
    if (pet && !pet.visitedWorlds.includes(world.id)) {
      const updated = { ...pet, visitedWorlds: [...pet.visitedWorlds, world.id] };
      activePetRef.current = updated;
      savePet(updated);
    }
  }, [updateMeta, savePet, world.id]);

  useEffect(() => {
    return () => {
      if (walkTimer.current) window.clearTimeout(walkTimer.current);
      if (reactionTimer.current) window.clearTimeout(reactionTimer.current);
    };
  }, []);

  const clearReaction = () => {
    if (reactionTimer.current) window.clearTimeout(reactionTimer.current);
    reactionTimer.current = null;
  };

  const react = (line: string, nextMood: PetMood, ms: number) => {
    clearReaction();
    setBubble(line);
    setMood(nextMood);
    setBubbleKey((k) => k + 1);
    reactionTimer.current = window.setTimeout(() => {
      setMood('idle');
      setBubble(null);
    }, ms);
  };

  const giveXp = (amount: number) => {
    const pet = activePetRef.current;
    if (!pet) return;
    const xp = pet.xp + amount;
    const newStage = stageForXp(xp);
    const updated: PetRecord = { ...pet, xp, stage: newStage };
    activePetRef.current = updated;
    savePet(updated);
    if (newStage !== pet.stage) {
      const stageDef = getStage(newStage);
      const rewardId = STAGES.find((s) => s.id === newStage)?.rewardItemId;
      if (rewardId) unlockItems([rewardId]);
      playSfx('sparkleBig');
      toast(`${josa(pet.name, ['가', '이'])} ${stageDef.name} 펫으로 쑥쑥 자랐어요!`, stageDef.emoji);
    }
  };

  /** 진행 상황을 저장하고, 모든 발견 + 미니게임을 마쳤으면 완료 처리한다. */
  const commitProgress = (next: WorldProgress): boolean => {
    let final = next;
    let justCompleted = false;
    const allFound = world.discoveries.every((d) => next.discoveries.includes(d.id));
    if (!next.completedOnce && allFound && next.minigameDone) {
      final = { ...next, completedOnce: true, collectedBonus: true };
      justCompleted = true;
    }
    progressRef.current = final;
    updateMeta((prev) => ({ ...prev, adventure: { ...prev.adventure, [world.id]: final } }));
    return justCompleted;
  };

  const celebrateCompletion = () => {
    const item = getItem(world.completionItemId);
    unlockItems([world.completionItemId]);
    giveXp(20);
    playSfx('sparkleBig');
    if (item) toast(`${item.emoji} ${item.name} 선물이 도착했어요!`, '🎁');
    window.setTimeout(() => setCompleteOpen(true), 950);
  };

  const discover = (discoveryId: string) => {
    const disc = world.discoveries.find((d) => d.id === discoveryId);
    const cur = progressRef.current;
    if (!disc || cur.discoveries.includes(disc.id)) return;
    const next: WorldProgress = { ...cur, discoveries: [...cur.discoveries, disc.id] };
    const completed = commitProgress(next);
    react(disc.line, 'happy', 3200);
    playSfx('success');
    if (disc.rewardItemId) {
      const fresh = unlockItems([disc.rewardItemId]);
      const reward = getItem(disc.rewardItemId);
      if (fresh.length && reward) toast(`'${reward.name}' 선물을 얻었어요!`, reward.emoji);
    }
    giveXp(4);
    if (completed) celebrateCompletion();
  };

  const arrival = (at: { x: number; y: number }) => {
    const cur = progressRef.current;
    const pending = world.discoveries.filter((d) => !cur.discoveries.includes(d.id));
    let nearest: (typeof pending)[number] | null = null;
    let nearestDist = Infinity;
    for (const d of pending) {
      const dist = Math.hypot(d.x - at.x, d.y - at.y);
      if (dist < DISCOVERY_RADIUS && dist < nearestDist) {
        nearest = d;
        nearestDist = dist;
      }
    }
    if (nearest) {
      discover(nearest.id);
    } else {
      setMood('idle');
      const nearAll = world.discoveries.every((d) => cur.discoveries.includes(d.id));
      if (nearAll && !cur.minigameDone) {
        react(`여기 있는 ${world.miniGame.emoji} ${world.miniGame.title}도 해 볼까?`, 'idle', 2600);
      } else if (nearAll && cur.completedOnce && Math.random() < 0.5) {
        react('정말 신나는 모험이야!', 'idle', 2200);
      }
    }
  };

  const walkTo = useCallback(
    (nx: number, ny: number) => {
      if (!activePetRef.current) return;
      const next = { x: clamp(nx, 0.07, 0.93), y: clamp(ny, 0.16, 0.9) };
      if (walkTimer.current) window.clearTimeout(walkTimer.current);
      clearReaction();
      setBubble(null);
      setFlip(next.x < posRef.current.x);
      setMood('walk');
      posRef.current = next;
      setPos(next);
      playSfx('tap');
      walkTimer.current = window.setTimeout(() => {
        walkTimer.current = null;
        arrival(next);
      }, 720);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [world.id]
  );

  const onSceneTap = (e: ReactMouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    walkTo((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
  };

  const onMiniComplete = () => {
    const cur = progressRef.current;
    if (cur.minigameDone) return; // 이미 보상을 받은 미니게임을 다시 즐긴 경우
    const completed = commitProgress({ ...cur, minigameDone: true });
    const item = getItem(world.miniGame.rewardItemId);
    unlockItems([world.miniGame.rewardItemId]);
    giveXp(6);
    if (item) toast(`'${item.name}' 선물을 받았어요!`, item.emoji);
    if (completed) celebrateCompletion();
  };

  const foundCount = world.discoveries.filter((d) => progress.discoveries.includes(d.id)).length;
  const percent = worldProgressPercent(world, progress);
  const furnitureReward = FURNITURE.find((f) => f.requiresWorld === world.id);
  const stageScale = activePet ? getStage(activePet.stage).scale : 1;
  const xpInfo = activePet ? nextStageInfo(activePet.xp) : null;

  return (
    <div className="min-h-dvh bg-cream-fade">
      <div className="page pb-10">
        <PageHeader
          title={`${world.emoji} ${world.name}`}
          subtitle={world.subtitle}
          backTo="/adventure"
          right={
            <span className="chip bg-white text-muted">
              <Eye size={13} className="text-sky-deep" /> {foundCount}/{world.discoveries.length}
            </span>
          }
        />

        {!activePet ? (
          <div className="mt-4">
            <EmptyState
              emoji="🐾"
              title="함께 모험할 펫이 없어요"
              description="아이가 그린 그림으로 펫을 만들면, 이곳에서 신나게 모험을 떠날 수 있어요."
              action={
                <div className="flex flex-col gap-2">
                  <button className="btn-primary" onClick={() => navigate('/draw')}>
                    그림 그려 펫 만들기
                  </button>
                  <button className="btn-secondary" onClick={() => navigate('/pets')}>
                    나의 펫 보기
                  </button>
                </div>
              }
            />
          </div>
        ) : (
          <>
            {/* 펫 상태 바 */}
            <div className="mb-2.5 flex items-center gap-2.5 rounded-2xl border border-white bg-white/90 px-3 py-2 shadow-soft">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream text-lg">
                {getStage(activePet.stage).emoji}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-display text-sm leading-tight text-ink">
                    {activePet.name} <span className="text-[11px] font-body text-muted">· {getStage(activePet.stage).name} 펫</span>
                  </p>
                  <span className="shrink-0 text-[10.5px] font-semibold text-muted">
                    {xpInfo?.next ? `${xpInfo.next.emoji} ${xpInfo.next.name}까지 ${xpInfo.remaining} XP` : '👑 최고 단계!'}
                  </span>
                </div>
                <ProgressBar value={(xpInfo?.progress ?? 1) * 100} className="mt-1.5 h-2" barClassName="bg-mint" />
              </div>
            </div>

            {/* 모험 장면 */}
            <AdventureShell worldId={world.id}>
              <div
                className="relative aspect-[4/5] w-full cursor-pointer select-none"
                onClick={onSceneTap}
                role="application"
                aria-label={`${world.name} 모험 장면. 화면을 누르면 ${josa(activePet.name, ['가', '이'])} 걸어가요.`}
              >
                {/* 완료 배지 */}
                {progress.completedOnce ? (
                  <div className="pointer-events-none absolute right-3 top-3 z-40 flex items-center gap-1 rounded-full bg-butter px-3 py-1.5 font-display text-[11px] text-ink shadow-[0_3px_0_#DBA633]">
                    <Star size={13} fill="currentColor" /> 모험 완료!
                  </div>
                ) : null}

                {/* 발견 마커 */}
                {world.discoveries.map((d) => {
                  const found = progress.discoveries.includes(d.id);
                  const hiddenTeaser = d.hidden && !found;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      aria-label={found ? `${d.name} 다시 보기` : hiddenTeaser ? '반짝이는 무언가가 숨어 있어요' : `${d.name} 만나러 가기`}
                      onClick={(e) => {
                        e.stopPropagation();
                        playSfx('tap');
                        walkTo(d.x, d.y);
                      }}
                      className={cn(
                        'absolute z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition active:scale-90',
                        hiddenTeaser && 'opacity-80'
                      )}
                      style={{ left: `${d.x * 100}%`, top: `${d.y * 100}%` }}
                    >
                      {hiddenTeaser ? (
                        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/25 text-2xl animate-twinkle">
                          ✨
                        </span>
                      ) : (
                        <span
                          className={cn(
                            'relative flex h-14 w-14 items-center justify-center rounded-full border-[3px] text-[30px] leading-none shadow-soft transition',
                            found
                              ? 'border-white bg-white/90'
                              : 'animate-bounce-soft border-white bg-white/85 ring-4 ring-white/30'
                          )}
                        >
                          <span className="drop-shadow-[0_3px_2px_rgba(40,30,60,0.18)]">{d.emoji}</span>
                          {found ? (
                            <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-mint text-[#164A40] shadow-sm">
                              <Check size={12} strokeWidth={3.2} />
                            </span>
                          ) : null}
                        </span>
                      )}
                      {found ? (
                        <span className="mt-1 whitespace-nowrap rounded-full bg-white/90 px-2 py-0.5 font-display text-[10px] leading-tight text-ink shadow-sm">
                          {d.name}
                        </span>
                      ) : null}
                    </button>
                  );
                })}

                {/* 미니게임 표시 (가운데 아래) */}
                {!progress.minigameDone ? (
                  <button
                    type="button"
                    aria-label={`${world.miniGame.title} 미니게임 하러 가기`}
                    onClick={(e) => {
                      e.stopPropagation();
                      playSfx('sparkle');
                      setMiniOpen(true);
                    }}
                    className="absolute bottom-[4%] left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full border-2 border-white bg-white/90 px-3 py-1.5 font-display text-[11px] text-ink shadow-soft transition active:scale-95"
                  >
                    <span className="text-base">{world.miniGame.emoji}</span>
                    {world.miniGame.title}
                    <Play size={12} fill="currentColor" />
                  </button>
                ) : null}

                {/* 말풍선 */}
                {bubble ? (
                  <div
                    key={bubbleKey}
                    className="pointer-events-none absolute z-40 w-max max-w-[70%] -translate-x-1/2 animate-pop-in"
                    style={{
                      left: `${clamp(pos.x * 100, 30, 70)}%`,
                      top: `${clamp(pos.y * 100 - 24, 8, 66)}%`
                    }}
                  >
                    <div className="relative rounded-2xl border border-white bg-white/95 px-3.5 py-2 text-center font-display text-xs leading-snug text-ink shadow-soft">
                      {bubble}
                      <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-white bg-white/95" />
                    </div>
                  </div>
                ) : null}

                {/* 펫 */}
                <div
                  className="pointer-events-none absolute z-30"
                  style={{
                    left: `${pos.x * 100}%`,
                    top: `${pos.y * 100}%`,
                    width: `${27 * stageScale}%`,
                    transform: 'translate(-50%, -82%)',
                    transition: 'left 0.72s cubic-bezier(0.35, 0.8, 0.4, 1), top 0.72s cubic-bezier(0.35, 0.8, 0.4, 1)'
                  }}
                >
                  <div className="pointer-events-none absolute bottom-[6%] left-1/2 h-[10%] w-[64%] -translate-x-1/2 rounded-full bg-[#2A2350]/20 blur-[4px]" />
                  <PetSprite pet={activePet} mood={mood} flip={flip} />
                </div>
              </div>
            </AdventureShell>

            <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[11px] text-muted">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1.5 shadow-soft">
                👆 장면을 콕 누르면 {josa(activePet.name, ['가', '이'])} 걸어가요 · 반짝이는 친구를 찾아보세요
              </span>
            </p>

            {/* 발견 현황 */}
            <section className="mt-3 rounded-[1.75rem] border border-white bg-white/90 p-3.5 shadow-soft">
              <div className="mb-2.5 flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 font-display text-base text-ink">
                  <Sparkles size={17} className="text-coral" /> 발견한 친구들
                </h2>
                <span className="text-[11px] text-muted">
                  {foundCount} / {world.discoveries.length} 발견
                </span>
              </div>
              <div className="flex items-start justify-between gap-1">
                {world.discoveries.map((d) => {
                  const found = progress.discoveries.includes(d.id);
                  return (
                    <div key={d.id} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                      <span
                        className={cn(
                          'flex h-11 w-11 items-center justify-center rounded-full border-2 text-xl transition',
                          found ? 'border-white bg-cream shadow-soft' : 'border-dashed border-[#EADBCF] bg-cream/50'
                        )}
                        aria-label={found ? d.name : '아직 발견하지 못했어요'}
                      >
                        {found ? d.emoji : '❔'}
                      </span>
                      <span className={cn('max-w-full truncate text-center text-[9.5px] leading-tight', found ? 'text-ink' : 'text-[#B8A69D]')}>
                        {found ? d.name : d.hidden ? '숨은 친구' : '???'}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3">
                <ProgressBar value={percent} className="h-2.5" barClassName={progress.completedOnce ? 'bg-butter' : 'bg-sky'} />
                <p className="mt-1.5 text-center text-[11px] text-muted">
                  {progress.completedOnce
                    ? '모험을 모두 마쳤어요! 언제든 다시 놀러 와요.'
                    : progress.minigameDone
                      ? '친구들을 모두 찾으면 특별한 선물이 와요!'
                      : '친구들을 찾고 미니게임도 해 보세요!'}
                </p>
              </div>
            </section>

            {/* 미니게임 버튼 */}
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                className={progress.minigameDone ? 'btn-secondary' : 'btn-butter'}
                onClick={() => {
                  playSfx('sparkle');
                  setMiniOpen(true);
                }}
              >
                <Gamepad2 size={20} />
                <span className="flex flex-col items-start leading-tight">
                  <span className="text-[15px]">{world.miniGame.title}</span>
                  <span className="font-body text-[10px] font-normal opacity-80">
                    {progress.minigameDone ? '다시 해도 신나요!' : '미니게임 하러 가기'}
                  </span>
                </span>
              </button>
              <button
                className="btn-sky"
                onClick={() => {
                  playSfx('tap');
                  navigate('/stories/new', { state: { worldId: world.id } });
                }}
              >
                <BookOpen size={20} />
                <span className="flex flex-col items-start leading-tight">
                  <span className="text-[15px]">동화 만들기</span>
                  <span className="font-body text-[10px] font-normal opacity-90">이곳을 배경으로!</span>
                </span>
              </button>
            </div>
          </>
        )}
      </div>

      {/* 미니게임 */}
      <MiniGameOverlay
        open={miniOpen}
        world={world}
        alreadyDone={progress.minigameDone}
        onClose={() => setMiniOpen(false)}
        onComplete={onMiniComplete}
      />

      {/* 모험 완료 축하 */}
      <Modal
        open={completeOpen}
        onClose={() => setCompleteOpen(false)}
        title={`${world.name} 모험 완료!`}
        emoji="🏆"
      >
        <div className="text-center">
          {completeOpen ? <Confetti count={30} /> : null}
          <div className="relative mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-butter-soft via-coral-pale to-lilac-soft shadow-soft">
            <span className="animate-bounce-soft text-6xl">{getItem(world.completionItemId)?.emoji ?? '🎁'}</span>
            <span className="absolute -right-1 top-1 animate-twinkle text-2xl">✨</span>
            <span className="absolute -left-2 bottom-2 animate-twinkle text-xl" style={{ animationDelay: '.6s' }}>⭐</span>
          </div>
          <h3 className="mt-3 font-display text-xl text-ink">모든 친구를 찾고 미니게임도 해냈어요!</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {josa(activePet?.name ?? '펫', ['가', '이'])} 멋진 모험가가 되었어요.
          </p>
          <div className="mt-3 inline-flex items-center gap-3 rounded-3xl bg-cream px-5 py-3">
            <span className="text-4xl">{getItem(world.completionItemId)?.emoji ?? '🎁'}</span>
            <div className="text-left">
              <p className="font-display text-base text-ink">‘{world.completionLabel}’ 획득!</p>
              <p className="text-[11px] text-muted">액세서리에서 펫에게 꾸며 줄 수 있어요</p>
            </div>
          </div>
          {furnitureReward ? (
            <div className="mt-2 flex items-center justify-center gap-2 rounded-2xl bg-mint-soft px-4 py-2.5 text-xs text-[#164A40]">
              <Home size={15} />
              <span>
                집에 놓을 <b className="font-display">{furnitureReward.name}</b> {getFurniture(furnitureReward.id)?.emoji}도 열렸어요!
              </span>
            </div>
          ) : null}
          <div className="mt-4 grid gap-2">
            <button
              className="btn-primary w-full"
              onClick={() => {
                playSfx('tap');
                setCompleteOpen(false);
                navigate('/stories/new', { state: { worldId: world.id } });
              }}
            >
              <BookOpen size={19} /> 이 모험으로 동화책 만들기
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button className="btn-secondary" onClick={() => setCompleteOpen(false)}>
                <Sparkles size={18} /> 계속 탐험하기
              </button>
              <button
                className="btn-secondary"
                onClick={() => {
                  setCompleteOpen(false);
                  navigate(`/pets/${activePet?.id ?? ''}`);
                }}
              >
                <Star size={18} /> 펫 꾸미기
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
