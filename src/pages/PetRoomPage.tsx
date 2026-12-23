import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { House, Lock, PawPrint, Sparkles } from 'lucide-react';
import type { AccessorySlot, CareAction, CareStats, PetMood, PetRecord } from '../types';
import {
  CARE_ACTIONS,
  STAGES,
  applyCare,
  getCareAction,
  getStage,
  nextStageInfo,
  petSpeech,
  statLabel
} from '../domain/pets';
import { ITEMS, SLOT_INFO, SLOT_ORDER, getItem } from '../domain/items';
import { playSfx } from '../lib/audio';
import { cn, josa } from '../lib/utils';
import { useApp } from '../store/AppContext';
import { Confetti, EmptyState, Modal, PageHeader, ProgressBar } from '../components/ui';
import { PetSprite } from '../components/PetSprite';

const STAT_KEYS: (keyof CareStats)[] = ['fullness', 'cleanliness', 'happiness', 'energy'];

export function PetRoomPage() {
  const { petId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    pets,
    meta,
    activePet,
    savePet,
    updateMeta,
    unlockItems,
    toast
  } = useApp();
  const pet = pets.find((p) => p.id === petId);

  const [mood, setMood] = useState<PetMood>('idle');
  const [manualMood, setManualMood] = useState<{ id: CareAction; mood: PetMood } | null>(null);
  const [bubble, setBubble] = useState<string | null>(null);
  const [bubbleKey, setBubbleKey] = useState(0);
  const [accOpen, setAccOpen] = useState(false);
  const [slot, setSlot] = useState<AccessorySlot>('hat');
  const [levelUp, setLevelUp] = useState<{ stage: PetRecord['stage']; rewardItemId?: string } | null>(null);
  const [welcomeOpen, setWelcomeOpen] = useState(searchParams.get('new') === '1');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const itemsForSlot = useMemo(() => ITEMS.filter((i) => i.slot === slot), [slot]);

  if (!pet) {
    return (
      <div className="min-h-dvh bg-cream-fade">
        <div className="page py-6">
          <PageHeader title="펫 키우기" backTo="/pets" />
          <EmptyState
            emoji="🐾"
            title="펫을 찾을 수 없어요"
            description="나의 펫 목록에서 다시 골라 주세요."
            action={
              <button className="btn-primary" onClick={() => navigate('/pets')}>
                나의 펫 보기
              </button>
            }
          />
        </div>
      </div>
    );
  }

  const stage = getStage(pet.stage);
  const xpInfo = nextStageInfo(pet.xp);
  const equippedCount = Object.values(pet.equipped).filter(Boolean).length;
  const isActive = activePet?.id === pet.id;

  const scheduleReset = (ms: number) => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setMood('idle');
      setManualMood(null);
      setBubble(null);
    }, ms);
  };

  const doCare = (actionId: CareAction) => {
    const action = getCareAction(actionId);
    const result = applyCare(pet, actionId);
    savePet(result.pet);
    setMood(action.mood);
    setManualMood({ id: actionId, mood: action.mood });
    setBubble(action.bubble);
    setBubbleKey((k) => k + 1);
    playSfx(actionId === 'play' ? 'sparkle' : 'care');
    scheduleReset(actionId === 'sleep' ? 4000 : 2800);

    if (result.leveledUp) {
      if (result.rewardItemId) unlockItems([result.rewardItemId]);
      setLevelUp({ stage: result.newStage, rewardItemId: result.rewardItemId });
      playSfx('sparkleBig');
    }
  };

  const closeWelcome = () => {
    setWelcomeOpen(false);
    if (searchParams.get('new') === '1') navigate(`/pets/${pet.id}`, { replace: true });
  };

  const toggleEquip = (itemId: string) => {
    const item = getItem(itemId);
    if (!item) return;
    const currently = pet.equipped[item.slot] === item.id;
    const equipped = { ...pet.equipped };
    if (currently) delete equipped[item.slot];
    else equipped[item.slot] = item.id;
    savePet({ ...pet, equipped });
    playSfx('sparkle');
    toast(currently ? `${josa(item.name, ['를', '을'])} 벗었어요` : `${item.name} 장착! 정말 잘 어울려요`, item.emoji);
  };

  const unequipSlot = (target: AccessorySlot) => {
    if (!pet.equipped[target]) return;
    const equipped = { ...pet.equipped };
    delete equipped[target];
    savePet({ ...pet, equipped });
    playSfx('tap');
    toast(`${josa(SLOT_INFO[target].name, ['를', '을'])} 벗었어요`, '✨');
  };

  const makeActive = () => {
    if (isActive) return;
    updateMeta((prev) => ({ ...prev, activePetId: pet.id }));
    playSfx('sparkle');
    toast(`${josa(pet.name, ['가', '이'])} 대표 펫이 되었어요!`, '⭐');
  };

  const displayMood: PetMood = mood;
  const accCountForSlot = (s: AccessorySlot) => ITEMS.filter((i) => i.slot === s && meta.inventory.includes(i.id)).length;
  const rewardItem = levelUp?.rewardItemId ? getItem(levelUp.rewardItemId) : undefined;

  return (
    <div className="min-h-dvh bg-cream-fade">
      {levelUp ? <Confetti count={40} /> : null}
      <div className="page pb-12">
        <PageHeader
          title={`${pet.name} 키우기`}
          subtitle={`${stage.emoji} ${stage.name} 펫 · ${stage.tagline}`}
          backTo="/pets"
          right={
            !isActive ? (
              <button className="btn-secondary btn-sm shrink-0 px-3" onClick={makeActive}>
                대표로
              </button>
            ) : (
              <span className="chip bg-coral text-white">대표 펫</span>
            )
          }
        />

        {/* 펫 무대 */}
        <div
          className="scene-root relative aspect-[4/3] w-full overflow-hidden rounded-[2.25rem] border-4 border-white shadow-card"
          style={{ background: 'linear-gradient(180deg, #DDF3FF 0%, #F3FBFF 58%, #D2EFE2 58%, #BCE4D3 100%)' }}
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[58%] opacity-60"
            style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.9) 2.2px, transparent 2.6px)', backgroundSize: '24px 24px' }}
          />
          <span className="pointer-events-none absolute left-[8%] top-[16%] text-3xl opacity-90">☁️</span>
          <span className="pointer-events-none absolute right-[8%] top-[10%] text-2xl opacity-90">☁️</span>
          <span className="pointer-events-none absolute right-[26%] top-[24%] animate-twinkle text-lg">✨</span>
          <span className="pointer-events-none absolute bottom-[22%] left-[10%] text-2xl opacity-80">🌼</span>
          <span className="pointer-events-none absolute bottom-[20%] right-[10%] text-2xl opacity-80">🌷</span>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%]">
            <div className="absolute inset-x-0 top-0 h-2 bg-white/70" />
            <div className="absolute left-[22%] top-[46%] h-9 w-24 rounded-full bg-white/40" />
            <div className="absolute right-[18%] top-[58%] h-7 w-20 rounded-full bg-white/35" />
          </div>

          <div className="absolute left-3 top-3 z-20 flex items-center gap-1.5 rounded-full border border-white bg-white/90 px-3 py-1.5 font-display text-xs text-ink shadow-soft">
            <span>{stage.emoji}</span> {stage.name} 펫
          </div>
          <div className="absolute right-3 top-3 z-20 flex items-center gap-1 rounded-full border border-white bg-white/90 px-2.5 py-1.5 font-display text-[11px] text-berry-deep shadow-soft">
            💖 돌봄 {pet.careCount}번
          </div>

          {/* 말풍선 */}
          <div className="pointer-events-none absolute inset-x-0 top-[13%] z-30 flex justify-center px-6">
            <div
              key={bubbleKey}
              className="relative max-w-[86%] animate-pop-in rounded-2xl border border-white bg-white/95 px-4 py-2 text-center font-display text-sm leading-snug text-ink shadow-soft"
            >
              {bubble ?? petSpeech(pet)}
              <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-white bg-white/95" />
            </div>
          </div>

          {/* 펫 (탭하면 쓰다듬기) */}
          <button
            type="button"
            aria-label={`${pet.name} 쓰다듬기`}
            onClick={() => doCare('pet')}
            className="absolute left-1/2 top-[56%] z-10 w-[58%] -translate-x-1/2 -translate-y-1/2 transition active:scale-95"
            style={{ width: `${58 * stage.scale}%` }}
          >
            <PetSprite pet={pet} mood={displayMood} imageKey={pet.image} />
          </button>

          <div className="pointer-events-none absolute inset-x-0 bottom-2.5 z-20 flex justify-center">
            <span className="rounded-full bg-white/80 px-3.5 py-1.5 font-display text-[11px] text-muted shadow-soft">
              👆 펫을 콕 누르면 쓰다듬어요
            </span>
          </div>
        </div>

        {/* 상태 수치 */}
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {STAT_KEYS.map((key) => {
            const info = statLabel(key);
            const value = pet.stats[key];
            return (
              <div key={key} className="rounded-3xl border border-white bg-white/95 p-3 shadow-soft">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-display text-sm text-ink">
                    <span>{info.emoji}</span> {info.label}
                  </span>
                  <span className="font-display text-sm text-ink">{value}</span>
                </div>
                <ProgressBar value={value} className="mt-2 h-2.5" barClassName={info.color} />
              </div>
            );
          })}
        </div>
        <p className="mt-2 px-1 text-center text-[11px] leading-relaxed text-muted">
          펫은 방치해도 아프거나 슬퍼하지 않아요. 함께 놀수록 수치와 경험치가 차올라요!
        </p>

        {/* 돌봄 버튼 */}
        <section className="mt-4">
          <div className="mb-2 flex items-center justify-between px-1">
            <h2 className="font-display text-lg text-ink">함께 놀아요</h2>
            <span className="text-[11px] text-muted">누르면 펫이 신나게 반응해요</span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {CARE_ACTIONS.map((action) => {
              const active = manualMood?.id === action.id && mood !== 'idle';
              return (
                <button
                  key={action.id}
                  onClick={() => doCare(action.id)}
                  aria-label={`${pet.name} ${action.label}`}
                  className={cn(
                    'flex min-h-[98px] flex-col items-center justify-center gap-0.5 rounded-[1.6rem] border-2 border-white px-2 py-3 shadow-[0_4px_0_rgba(126,91,72,0.12)] transition-all duration-150 active:translate-y-[2px] active:scale-[0.97] active:shadow-none',
                    action.tint,
                    active && `ring-4 ${action.ring}`
                  )}
                >
                  <span className={cn('text-3xl leading-none', active && 'animate-bounce-soft')}>{action.emoji}</span>
                  <span className="mt-1 font-display text-sm leading-tight text-ink">{action.label}</span>
                  <span className="text-[10px] leading-none text-muted">{action.hint}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 성장 여정 */}
        <section className="card mt-4">
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="font-display text-lg text-ink">🌱 성장 여정</h2>
            <span className="chip bg-cream text-muted">⭐ {pet.xp} XP</span>
          </div>
          <div className="relative grid grid-cols-4 gap-1">
            <div className="absolute left-[12.5%] right-[12.5%] top-[22px] -z-0 h-1.5 rounded-full bg-cream" />
            {STAGES.map((s) => {
              const reached = pet.xp >= s.minXp;
              const current = s.id === pet.stage;
              return (
                <div key={s.id} className="relative z-10 flex flex-col items-center gap-1">
                  <div
                    className={cn(
                      'flex h-11 w-11 items-center justify-center rounded-full border-2 text-xl transition-all',
                      current
                        ? 'scale-110 border-coral bg-butter-soft shadow-soft'
                        : reached
                          ? 'border-white bg-mint-soft'
                          : 'border-white bg-cream opacity-60 grayscale'
                    )}
                  >
                    {reached ? s.emoji : '🔒'}
                  </div>
                  <span className={cn('font-display text-[11px] leading-none', current ? 'text-coral-deep' : 'text-muted')}>
                    {s.name}
                  </span>
                  {current ? (
                    <span className="rounded-full bg-coral px-1.5 py-0.5 text-[9px] font-bold leading-none text-white">지금</span>
                  ) : (
                    <span className="text-[9px] leading-none text-[#B8A69D]">{s.minXp} XP</span>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-3">
            <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-muted">
              <span>
                {xpInfo.next ? `${xpInfo.next.emoji} ${xpInfo.next.name}까지` : '🎉 최고 단계를 달성했어요!'}
              </span>
              <span>{xpInfo.next ? `${xpInfo.remaining} XP 남았어요` : `${pet.xp} XP`}</span>
            </div>
            <ProgressBar value={xpInfo.progress * 100} className="h-3" barClassName="bg-mint" />
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-muted">
            돌봄 행동마다 경험치를 받아요. 어린이·어른이 되면 특별한 액세서리도 선물로 와요!
          </p>
        </section>

        {/* 액세서리 / 집 */}
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <button
            className="btn-lilac"
            onClick={() => {
              playSfx('tap');
              setAccOpen(true);
            }}
          >
            <Sparkles size={19} /> 액세서리 {equippedCount > 0 ? `(${equippedCount})` : ''}
          </button>
          <button
            className="btn-secondary"
            onClick={() => {
              playSfx('tap');
              navigate('/house');
            }}
          >
            <House size={19} /> 집에서 놀기
          </button>
        </div>
      </div>

      {/* 액세서리 꾸미기 */}
      <Modal open={accOpen} onClose={() => setAccOpen(false)} title={`${pet.name} 액세서리`} emoji="🎀" wide>
        <div className="relative mb-3 flex items-center justify-center rounded-[1.75rem] bg-gradient-to-br from-sky-pale via-cream to-berry-pale py-2">
          <div className="w-36">
            <PetSprite pet={pet} mood="happy" />
          </div>
        </div>
        <div className="no-scrollbar -mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1">
          {SLOT_ORDER.map((s) => {
            const info = SLOT_INFO[s];
            const hasEquipped = Boolean(pet.equipped[s]);
            return (
              <button
                key={s}
                onClick={() => {
                  playSfx('tap');
                  setSlot(s);
                }}
                className={cn(
                  'relative flex min-h-[44px] shrink-0 items-center gap-1 rounded-full px-3.5 font-display text-xs transition active:scale-95',
                  slot === s ? 'bg-ink text-white' : 'bg-cream text-ink'
                )}
              >
                <span className="text-base">{info.emoji}</span>
                {info.name}
                {hasEquipped ? <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-coral" /> : null}
              </button>
            );
          })}
        </div>
        <div className="mb-3 flex items-center gap-2 rounded-2xl bg-cream px-3 py-2 text-xs text-muted">
          <span className="text-lg">{SLOT_INFO[slot].emoji}</span>
          <span>
            <b className="font-display text-ink">{SLOT_INFO[slot].name}</b> · {SLOT_INFO[slot].hint} · 보유 {accCountForSlot(slot)}개
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {pet.equipped[slot] ? (
            <button
              onClick={() => unequipSlot(slot)}
              className="rounded-3xl border-2 border-dashed border-[#EADBCF] bg-white/70 p-3 text-left transition active:scale-[0.98]"
            >
              <span className="text-3xl">🧺</span>
              <p className="mt-1.5 font-display text-sm text-ink">벗기기</p>
              <p className="mt-0.5 text-[10.5px] leading-snug text-muted">지금 착용 중인 아이템을 벗어요</p>
            </button>
          ) : null}
          {itemsForSlot.map((item) => {
            const owned = meta.inventory.includes(item.id);
            const equipped = pet.equipped[slot] === item.id;
            return (
              <button
                key={item.id}
                disabled={!owned}
                onClick={() => toggleEquip(item.id)}
                className={cn(
                  'rounded-3xl border-2 p-3 text-left transition active:scale-[0.98]',
                  equipped
                    ? 'border-coral bg-coral-pale shadow-soft'
                    : owned
                      ? 'border-white bg-cream/70 hover:border-coral-soft'
                      : 'border-dashed border-[#E8D9CD] bg-cream/40 opacity-75'
                )}
              >
                <div className="flex items-start justify-between">
                  <span className="text-3xl">{owned ? item.emoji : <Lock size={22} className="mt-1 text-muted" />}</span>
                  {equipped ? <span className="chip bg-coral text-[10px] text-white">착용 중</span> : null}
                </div>
                <p className="mt-1.5 font-display text-sm text-ink">{item.name}</p>
                <p className="mt-0.5 text-[10.5px] leading-snug text-muted">
                  {owned ? item.description : `${item.source}에서 얻을 수 있어요`}
                </p>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-center text-[11px] text-muted">아이템을 누르면 바로 착용하거나 벗을 수 있어요.</p>
      </Modal>

      {/* 성장 축하 */}
      <Modal
        open={Boolean(levelUp)}
        onClose={() => setLevelUp(null)}
        title={levelUp ? `${pet.name}, ${getStage(levelUp.stage).name}가 되었어요!` : ''}
        emoji={levelUp ? getStage(levelUp.stage).emoji : '🎉'}
      >
        {levelUp ? (
          <div className="text-center">
            <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-full bg-gradient-to-br from-butter-soft via-coral-pale to-lilac-soft text-6xl shadow-soft">
              <span className="animate-bounce-soft">{getStage(levelUp.stage).emoji}</span>
            </div>
            <p className="mt-3 font-display text-lg text-ink">쑥쑥 잘 자랐어요!</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{getStage(levelUp.stage).tagline}</p>
            {rewardItem ? (
              <div className="mt-3 flex items-center justify-center gap-3 rounded-3xl bg-cream p-3">
                <span className="text-4xl">{rewardItem.emoji}</span>
                <div className="text-left">
                  <p className="font-display text-sm text-ink">새 액세서리 ‘{rewardItem.name}’ 선물!</p>
                  <p className="text-[11px] text-muted">액세서리에서 꾸며 줄 수 있어요</p>
                </div>
              </div>
            ) : null}
            <button
              className="btn-primary mt-4 w-full"
              onClick={() => {
                setLevelUp(null);
                if (rewardItem) setAccOpen(true);
              }}
            >
              {rewardItem ? <><Sparkles size={19} /> 선물 확인하러 가기</> : <><PawPrint size={19} /> 신나게 놀기</>}
            </button>
          </div>
        ) : null}
      </Modal>

      {/* 새 펫 환영 */}
      <Modal open={welcomeOpen && Boolean(pet)} onClose={closeWelcome} title={`${pet.name} 탄생!`} emoji="🎉">
        <div className="text-center">
          <div className="mx-auto w-36">
            <PetSprite pet={pet} mood="celebrate" />
          </div>
          <p className="mt-2 font-display text-lg leading-snug text-ink">그림에서 태어난 {josa(pet.name, ['가', '이'])} 우리 가족이 되었어요!</p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            밥도 주고, 같이 놀고, 모험도 떠나요. {pet.name}의 이야기가 지금부터 시작돼요.
          </p>
          <button className="btn-primary mt-4 w-full" onClick={closeWelcome}>
            <Sparkles size={19} /> {pet.name} 만나러 가기
          </button>
        </div>
      </Modal>
    </div>
  );
}
