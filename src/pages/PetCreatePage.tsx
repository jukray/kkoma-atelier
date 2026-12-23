import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, PawPrint, Sparkles } from 'lucide-react';
import type { PetRecord } from '../types';
import { getTemplate } from '../domain/templates';
import { INITIAL_STATS } from '../domain/pets';
import { makePetCutout } from '../lib/cutout';
import { uid, cn, josa } from '../lib/utils';
import { playSfx } from '../lib/audio';
import { useApp } from '../store/AppContext';
import { EmptyState, PageHeader } from '../components/ui';

const NAME_SUGGESTIONS = ['몽글이', '반짝이', '루루', '토리', '별이', '콩이'];

export function PetCreatePage() {
  const { drawingId } = useParams();
  const navigate = useNavigate();
  const { drawings, pets, saveDrawing, savePet, updateMeta, unlockItems, toast } = useApp();
  const drawing = drawings.find((d) => d.id === drawingId);
  const template = drawing ? getTemplate(drawing.templateId) : undefined;

  const [phase, setPhase] = useState<'magic' | 'ready'>('magic');
  const [cutout, setCutout] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);
  const triedRef = useRef(false);

  useEffect(() => {
    if (!drawing) return;
    let cancelled = false;
    setPhase('magic');
    setCutout(null);
    (async () => {
      let result = drawing.rendered;
      try {
        result = await makePetCutout(drawing.rendered, 720);
      } catch {
        result = drawing.rendered;
      }
      if (cancelled) return;
      setCutout(result);
      // 짧은 마법 연출 뒤 공개
      window.setTimeout(() => {
        if (cancelled) return;
        setPhase('ready');
        if (!triedRef.current) {
          triedRef.current = true;
          playSfx('sparkleBig');
        }
      }, 1500);
    })();
    return () => {
      cancelled = true;
    };
  }, [drawing]);

  if (!drawing) {
    return (
      <div className="min-h-dvh bg-cream-fade">
        <div className="page py-6">
          <PageHeader title="펫 탄생" backTo="/gallery" />
          <EmptyState
            emoji="🥚"
            title="그림을 찾을 수 없어요"
            description="갤러리에서 펫으로 만들 그림을 다시 골라 주세요."
            action={
              <button className="btn-primary" onClick={() => navigate('/gallery')}>
                갤러리로 가기
              </button>
            }
          />
        </div>
      </div>
    );
  }

  const existingPet = drawing.petId ? pets.find((p) => p.id === drawing.petId) : undefined;

  const create = () => {
    const clean = name.trim();
    if (!clean || !cutout || creating) {
      if (!clean) toast('펫의 이름을 지어 주세요!', '✏️');
      return;
    }
    setCreating(true);
    const now = new Date().toISOString();
    const pet: PetRecord = {
      id: uid('pet'),
      name: clean,
      drawingId: drawing.id,
      image: cutout,
      createdAt: now,
      xp: 0,
      stage: 'baby',
      stats: { ...INITIAL_STATS },
      equipped: {},
      careCount: 0,
      visitedWorlds: []
    };
    savePet(pet);
    saveDrawing({ ...drawing, petId: pet.id, updatedAt: now });
    updateMeta((prev) => ({ ...prev, activePetId: pet.id }));
    const fresh = unlockItems(['artist-beret']);
    playSfx('sparkleBig');
    toast(
      fresh.length > 0 ? `${clean} 탄생! 화가 베레모도 함께 받았어요` : `${josa(clean, ['가', '이'])} 태어났어요!`,
      '🎉'
    );
    navigate(`/pets/${pet.id}?new=1`, { replace: true });
  };

  const displayImage = cutout ?? drawing.rendered;

  return (
    <div className="min-h-dvh overflow-hidden bg-cream-fade">
      <div className="page relative pb-10">
        <PageHeader title="펫 탄생" subtitle="그림에 마법이 스며들어요" backTo="/gallery" />

        {/* 마법진 무대 */}
        <div className="relative mt-2 flex flex-col items-center">
          <div className="relative flex aspect-square w-full max-w-[360px] items-center justify-center">
            {/* 배경 별가루 */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-lilac-soft via-butter-soft to-sky-soft opacity-80 blur-2xl" />
            <div className="pointer-events-none absolute inset-0">
              {['left-[8%] top-[12%]', 'right-[10%] top-[22%]', 'left-[16%] bottom-[18%]', 'right-[14%] bottom-[10%]', 'left-[48%] top-[2%]'].map(
                (_, i) => (
                  <span
                    key={i}
                    className="absolute animate-twinkle text-2xl"
                    style={{ animationDelay: `${i * 0.35}s` }}
                  >
                    {['✨', '⭐', '💫', '🌟', '✨'][i]}
                  </span>
                )
              )}
            </div>

            {phase === 'magic' ? (
              <div className="relative flex flex-col items-center gap-4">
                <div className="relative flex h-52 w-52 items-center justify-center">
                  <div className="absolute inset-0 animate-spin-slow rounded-full border-4 border-dashed border-lilac/70" />
                  <div
                    className="absolute inset-3 animate-spin-slow rounded-full border-4 border-dotted border-butter"
                    style={{ animationDirection: 'reverse', animationDuration: '12s' }}
                  />
                  <div className="absolute inset-7 rounded-full bg-white/75" />
                  <img
                    src={drawing.rendered}
                    alt=""
                    className="relative z-10 h-36 w-36 animate-wiggle object-contain drop-shadow-[0_8px_8px_rgba(78,59,54,0.18)]"
                  />
                </div>
                <div className="rounded-full border border-white bg-white/90 px-4 py-2 text-center shadow-soft">
                  <p className="font-display text-base text-ink">마법을 불어넣는 중…</p>
                  <p className="text-[11px] text-muted">꼬물꼬물, 그림이 살아나고 있어요!</p>
                </div>
              </div>
            ) : (
              <div key="ready" className="relative z-10 flex w-full flex-col items-center animate-pop-in">
                <div className="relative flex h-[250px] w-[250px] items-center justify-center rounded-full border-4 border-white bg-white/80 shadow-card">
                  <div className="absolute -inset-2 -z-10 rounded-full bg-gradient-to-br from-lilac-soft via-berry-pale to-butter-soft opacity-80 blur-md" />
                  <img
                    src={displayImage}
                    alt={`${template?.name ?? '그림'}에서 태어난 펫`}
                    className="h-[230px] w-[230px] animate-bounce-soft object-contain drop-shadow-[0_10px_10px_rgba(78,59,54,0.18)]"
                  />
                  <span className="absolute -left-1 top-2 animate-twinkle text-2xl">✨</span>
                  <span className="absolute -right-1 top-8 animate-twinkle text-xl" style={{ animationDelay: '.6s' }}>💖</span>
                  <span className="absolute bottom-3 right-2 animate-twinkle text-xl" style={{ animationDelay: '1s' }}>⭐</span>
                </div>
                <div className="mt-3 flex items-center gap-1.5 rounded-full bg-mint px-4 py-1.5 font-display text-sm text-[#164A40] shadow-[0_4px_0_#4EB59D]">
                  <Sparkles size={15} /> 그림이 살아 움직였어요!
                </div>
              </div>
            )}
          </div>

          {phase === 'ready' ? (
            <div className="mt-3 w-full animate-slide-up rounded-[2rem] border border-white bg-white/95 p-4 shadow-soft">
              <p className="text-center text-xs leading-relaxed text-muted">
                {existingPet
                  ? `이 그림에는 이미 ‘${existingPet.name}’ 친구가 있어요. 새 이름을 지어 주면 또 다른 친구가 태어나요.`
                  : '아이의 그림 그대로 태어난 펫이에요. 멋진 이름을 지어 주세요!'}
              </p>
              <label htmlFor="pet-name" className="mt-3 block px-1 font-display text-sm text-ink">
                펫의 이름은 무엇인가요?
              </label>
              <input
                id="pet-name"
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, 10))}
                placeholder="예: 몽글이"
                maxLength={10}
                className="field mt-1.5 text-center font-display text-lg"
              />
              <div className="mt-2.5 flex flex-wrap justify-center gap-2">
                {NAME_SUGGESTIONS.map((n) => (
                  <button
                    key={n}
                    onClick={() => {
                      playSfx('tap');
                      setName(n);
                    }}
                    className={cn(
                      'inline-flex min-h-[40px] items-center gap-1 rounded-full px-3.5 font-display text-sm transition active:scale-95',
                      name === n ? 'bg-coral text-white' : 'bg-cream text-muted'
                    )}
                  >
                    {name === n ? <Check size={14} /> : null}
                    {n}
                  </button>
                ))}
              </div>

              <button onClick={create} disabled={creating || !name.trim()} className="btn-primary btn-lg mt-4 w-full">
                <PawPrint size={22} /> 펫 탄생시키기!
              </button>
              <button
                className="btn-ghost btn-sm mt-1.5 w-full text-xs text-muted"
                onClick={() => {
                  playSfx('tap');
                  navigate(`/draw/edit/${drawing.id}`);
                }}
              >
                조금 더 꾸미고 태어날래요
              </button>
            </div>
          ) : (
            <div className="mt-3 w-full rounded-[2rem] border border-white bg-white/80 p-4 text-center shadow-soft">
              <p className="font-display text-sm text-ink">{template ? `${template.emoji} ${template.name}` : '🖍️ 자유 그림'}</p>
              <p className="mt-1 text-xs text-muted">잠시만 기다려 주세요. 그림이 펫으로 변신하고 있어요!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
