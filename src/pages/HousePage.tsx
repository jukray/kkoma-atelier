import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Home, Lock, PackageOpen, Plus, Sofa, Sparkles, Trash2 } from 'lucide-react';
import type { LightingId, PetMood, PlacedFurniture, RoomState, RoomThemeId } from '../types';
import {
  FURNITURE,
  LIGHTINGS,
  ROOM_THEMES,
  getFurniture,
  isFurnitureUnlocked
} from '../domain/furniture';
import { uid, cn, josa } from '../lib/utils';
import { playSfx } from '../lib/audio';
import { useApp } from '../store/AppContext';
import { Modal, PageHeader } from '../components/ui';
import { RoomScene } from '../components/RoomScene';

const LIGHT_ORDER: LightingId[] = ['day', 'cozy', 'night'];

const USE_LINES: Record<string, { mood: PetMood; line: string }> = {
  bed: { mood: 'sleep', line: '쿨쿨… 좋은 꿈 꿔!' },
  sofa: { mood: 'pet', line: '소파가 폭신폭신해!' },
  toybox: { mood: 'play', line: '공이 통통! 정말 신나!' },
  table: { mood: 'eat', line: '냠냠, 간식이 최고야!' },
  plant: { mood: 'pet', line: '냠냠? 아니, 향긋해!' },
  bookshelf: { mood: 'pet', line: '동화책 읽는 시간이야!' },
  'shell-rug': { mood: 'happy', line: '조개 러그가 보들보들!' },
  'star-mobile': { mood: 'happy', line: '별이 반짝반짝 움직여!' },
  sandcastle: { mood: 'happy', line: '내가 만든 멋진 모래성!' },
  lamp: { mood: 'happy', line: '방 분위기가 반짝 바뀌었어!' }
};

export function HousePage() {
  const navigate = useNavigate();
  const { meta, updateMeta, activePet, toast } = useApp();
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [petPos, setPetPos] = useState({ x: 50, y: 82 });
  const [petMood, setPetMood] = useState<PetMood>('idle');
  const [bubble, setBubble] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const room = meta.room;

  const updateRoom = (next: Partial<RoomState>) => {
    updateMeta((prev) => ({ ...prev, room: { ...prev.room, ...next } }));
  };

  const scheduleReset = (ms: number) => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setPetMood('idle');
      setBubble(null);
    }, ms);
  };

  const handleFurnitureTap = (item: PlacedFurniture) => {
    const def = getFurniture(item.furnitureId);
    if (!def) return;
    if (def.action === 'light') {
      const idx = LIGHT_ORDER.indexOf(room.lighting);
      const next = LIGHT_ORDER[(idx + 1) % LIGHT_ORDER.length];
      updateRoom({ lighting: next });
      const lightName = LIGHTINGS.find((l) => l.id === next)?.name ?? '';
      playSfx('sparkle');
      setBubble(`방이 ‘${lightName}’ 분위기로 변했어요!`);
      setPetMood('happy');
      scheduleReset(2400);
      return;
    }
    const use = USE_LINES[def.id] ?? { mood: def.action === 'sleep' ? 'sleep' : 'happy', line: '와, 정말 좋다!' };
    if (activePet) {
      setPetPos({ x: def.anchor.x, y: def.anchor.y });
      setPetMood(use.mood);
    }
    setBubble(activePet ? use.line : '펫이 있으면 같이 놀 수 있어요!');
    playSfx('care');
    scheduleReset(def.action === 'sleep' ? 4600 : 3000);
  };

  const handleFurnitureMove = (instanceId: string, x: number, y: number) => {
    updateRoom({
      items: room.items.map((i) => (i.instanceId === instanceId ? { ...i, x, y } : i))
    });
    playSfx('tap');
    const def = getFurniture(room.items.find((i) => i.instanceId === instanceId)?.furnitureId);
    if (def) toast(`${josa(def.name, ['를', '을'])} 새 자리로 옮겼어요`, '✨');
  };

  const placeFurniture = (furnitureId: string) => {
    const def = getFurniture(furnitureId);
    if (!def) return;
    if (room.items.some((i) => i.furnitureId === furnitureId)) return;
    const placed: PlacedFurniture = {
      instanceId: uid('f'),
      furnitureId,
      x: def.anchor.x,
      y: def.anchor.y
    };
    updateRoom({ items: [...room.items, placed] });
    playSfx('pop');
    toast(`${josa(def.name, ['를', '을'])} 방에 놓았어요!`, def.emoji);
    setCatalogOpen(false);
  };

  const removeFurniture = (instanceId: string) => {
    const target = room.items.find((i) => i.instanceId === instanceId);
    updateRoom({ items: room.items.filter((i) => i.instanceId !== instanceId) });
    playSfx('tap');
    if (target) {
      const def = getFurniture(target.furnitureId);
      toast(`${josa(def?.name ?? '가구', ['를', '을'])} 치웠어요`, '🧹');
    }
  };

  return (
    <div className="min-h-dvh bg-cream-fade">
      <div className="page pb-10">
        <PageHeader
          title="나의 집"
          subtitle={activePet ? `${activePet.name}의 아늑한 방` : '꾸미고 싶은 방을 만들어요'}
          backTo="/"
          right={
            <button className="icon-btn h-12 w-12" aria-label="가구 넣고 빼기" onClick={() => { playSfx('tap'); setCatalogOpen(true); }}>
              <Sofa size={22} strokeWidth={2.4} />
            </button>
          }
        />

        <RoomScene
          room={room}
          pet={activePet}
          petMood={petMood}
          petPosition={petPos}
          bubble={bubble}
          onFurnitureTap={handleFurnitureTap}
          onFurnitureMove={handleFurnitureMove}
        />

        <div className="mt-2.5 flex items-center justify-center gap-2 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-3 py-1.5 shadow-soft">
            <Sparkles size={13} className="text-coral" /> 가구를 끌어 옮기고, 콕 누르면 펫이 사용해요
          </span>
        </div>

        {!activePet ? (
          <div className="mt-3 flex items-center justify-between gap-3 rounded-3xl border border-white bg-butter-pale p-4">
            <div>
              <p className="font-display text-base text-ink">함께 살 펫이 아직 없어요</p>
              <p className="mt-0.5 text-xs text-muted">그림을 그려 펫을 만들면 방에서 신나게 놀아요.</p>
            </div>
            <button className="btn-primary btn-sm shrink-0" onClick={() => navigate('/draw')}>
              <Plus size={18} /> 펫 만들기
            </button>
          </div>
        ) : null}

        {/* 테마 */}
        <section className="mt-4">
          <div className="mb-2 flex items-center justify-between px-1">
            <h2 className="flex items-center gap-1.5 font-display text-lg text-ink">
              <Home size={19} className="text-coral-deep" /> 방 테마
            </h2>
            <span className="text-[11px] text-muted">벽지와 바닥이 바뀌어요</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {ROOM_THEMES.map((t) => {
              const active = room.themeId === t.id;
              return (
                <button
                  key={t.id}
                  aria-pressed={active}
                  onClick={() => {
                    playSfx('tap');
                    updateRoom({ themeId: t.id as RoomThemeId });
                  }}
                  className={cn(
                    'relative flex flex-col items-center gap-1 rounded-3xl border-2 bg-white/90 p-2 pb-2.5 shadow-soft transition active:scale-95',
                    active ? 'border-coral ring-2 ring-coral/20' : 'border-white'
                  )}
                >
                  <span className={cn('flex h-12 w-full items-center justify-center rounded-2xl bg-gradient-to-br text-2xl', t.preview)}>
                    {t.emoji}
                  </span>
                  <span className="font-display text-[11px] leading-tight text-ink">{t.name}</span>
                  {active ? (
                    <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-coral text-white shadow-sm">
                      <Check size={14} strokeWidth={3} />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </section>

        {/* 조명 */}
        <section className="mt-4">
          <div className="mb-2 flex items-center justify-between px-1">
            <h2 className="font-display text-lg text-ink">💡 방 조명</h2>
            <span className="text-[11px] text-muted">무드등을 눌러도 바뀌어요</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {LIGHTINGS.map((l) => {
              const active = room.lighting === l.id;
              return (
                <button
                  key={l.id}
                  aria-pressed={active}
                  onClick={() => {
                    playSfx('tap');
                    updateRoom({ lighting: l.id });
                  }}
                  className={cn(
                    'flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border-2 px-2 font-display text-sm shadow-soft transition active:scale-95',
                    active ? 'border-sky bg-sky text-white' : 'border-white bg-white/90 text-ink'
                  )}
                >
                  <span className="text-xl">{l.emoji}</span>
                  {l.name}
                </button>
              );
            })}
          </div>
        </section>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button className="btn-secondary" onClick={() => { playSfx('tap'); setCatalogOpen(true); }}>
            <PackageOpen size={19} /> 가구 넣고 빼기
          </button>
          {activePet ? (
            <button className="btn-lilac" onClick={() => navigate(`/pets/${activePet.id}`)}>
              <Sparkles size={19} /> {activePet.name} 돌보기
            </button>
          ) : (
            <button className="btn-primary" onClick={() => navigate('/draw')}>
              <Plus size={19} /> 그림 그리러 가기
            </button>
          )}
        </div>
      </div>

      {/* 가구 보관함 */}
      <Modal open={catalogOpen} onClose={() => setCatalogOpen(false)} title="가구 보관함" emoji="🛋️" wide>
        <p className="mb-3 text-xs leading-relaxed text-muted">
          모험을 완료하면 특별한 가구가 열려요. 방에 놓은 가구는 방에서 끌어서 옮길 수 있고, 여기서 치울 수도 있어요.
        </p>
        <div className="grid gap-2">
          {FURNITURE.map((def) => {
            const unlocked = isFurnitureUnlocked(def, { adventure: meta.adventure });
            const placed = room.items.find((i) => i.furnitureId === def.id);
            return (
              <div
                key={def.id}
                className={cn(
                  'flex items-center gap-3 rounded-3xl border-2 p-3',
                  unlocked ? 'border-white bg-white' : 'border-dashed border-[#EADBCF] bg-cream/60'
                )}
              >
                <div
                  className={cn(
                    'flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl',
                    unlocked ? 'bg-cream' : 'bg-[#F1E7DE] opacity-60 grayscale'
                  )}
                >
                  {unlocked ? def.emoji : <Lock size={22} className="text-muted" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm text-ink">{def.name}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-muted">
                    {unlocked ? def.description : def.unlockHint ?? '아직 잠겨 있어요'}
                  </p>
                </div>
                {unlocked ? (
                  placed ? (
                    <button
                      className="btn-danger btn-sm shrink-0 px-3"
                      onClick={() => removeFurniture(placed.instanceId)}
                    >
                      <Trash2 size={16} /> 치우기
                    </button>
                  ) : (
                    <button className="btn-primary btn-sm shrink-0 px-3" onClick={() => placeFurniture(def.id)}>
                      <Plus size={16} /> 놓기
                    </button>
                  )
                ) : (
                  <span className="chip shrink-0 bg-cream text-muted">
                    <Lock size={12} /> 잠김
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </Modal>
    </div>
  );
}
