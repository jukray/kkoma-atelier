import { useNavigate } from 'react-router-dom';
import { PawPrint, Pencil, Star } from 'lucide-react';
import type { PetRecord } from '../types';
import { getStage, nextStageInfo } from '../domain/pets';
import { playSfx } from '../lib/audio';
import { cn, josa } from '../lib/utils';
import { useApp } from '../store/AppContext';
import { EmptyState, PageHeader, ProgressBar } from '../components/ui';
import { PetSprite } from '../components/PetSprite';

const CARD_BG = [
  'from-[#FFE6DC] to-[#FFF2E2]',
  'from-[#D9F2FF] to-[#E6F8F2]',
  'from-[#E9E0FB] to-[#FCE2F0]',
  'from-[#FFF1C9] to-[#E5F6E4]'
];

export function PetsPage() {
  const navigate = useNavigate();
  const { pets, meta, updateMeta, activePet, toast } = useApp();

  const makeActive = (pet: PetRecord) => {
    if (meta.activePetId === pet.id) return;
    updateMeta((prev) => ({ ...prev, activePetId: pet.id }));
    toast(`${josa(pet.name, ['가', '이'])} 대표 펫이 되었어요!`, '⭐');
  };

  const playWith = (pet: PetRecord) => {
    playSfx('tap');
    if (meta.activePetId !== pet.id) {
      updateMeta((prev) => ({ ...prev, activePetId: pet.id }));
    }
    navigate(`/pets/${pet.id}`);
  };

  return (
    <div className="min-h-dvh bg-cream-fade">
      <div className="page pb-10">
        <PageHeader
          title="나의 펫"
          subtitle={`${pets.length}명의 소중한 친구가 있어요`}
          backTo="/"
          right={
            <span className="chip bg-white text-muted">
              <PawPrint size={13} className="text-mint-deep" /> {pets.length}
            </span>
          }
        />

        {pets.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              emoji="🥚"
              title="아직 펫이 없어요"
              description="아이가 그린 그림에 마법을 불어넣으면 살아 움직이는 펫이 태어나요."
              action={
                <button className="btn-primary" onClick={() => navigate('/draw')}>
                  <Pencil size={18} /> 그림 그려 펫 만들기
                </button>
              }
            />
          </div>
        ) : (
          <>
            <p className="mb-3 px-1 text-xs leading-relaxed text-muted">
              대표 펫은 홈과 모험에서 함께해요. 카드를 눌러 펫을 만나러 가 볼까요?
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {pets.map((pet, idx) => {
                const stage = getStage(pet.stage);
                const xpInfo = nextStageInfo(pet.xp);
                const isActive = activePet?.id === pet.id;
                return (
                  <div
                    key={pet.id}
                    className={cn(
                      'relative overflow-hidden rounded-[2rem] border-2 bg-white p-3 shadow-soft transition',
                      isActive ? 'border-coral ring-4 ring-coral/15' : 'border-white'
                    )}
                  >
                    <div className="flex gap-3">
                      <button
                        aria-label={`${pet.name}에게 놀아주기`}
                        onClick={() => playWith(pet)}
                        className={cn(
                          'relative flex h-[116px] w-[104px] shrink-0 items-center justify-center rounded-[1.5rem] bg-gradient-to-br p-1.5 transition active:scale-95',
                          CARD_BG[idx % CARD_BG.length]
                        )}
                      >
                        <PetSprite pet={pet} mood="idle" imageKey={pet.image} />
                      </button>
                      <div className="min-w-0 flex-1 py-0.5">
                        <div className="flex items-center gap-1.5">
                          <h3 className="truncate font-display text-xl text-ink">{pet.name}</h3>
                          {isActive ? (
                            <span className="chip shrink-0 bg-coral text-[10px] text-white">
                              <Star size={11} fill="currentColor" /> 대표
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                          <span>{stage.emoji}</span> {stage.name} 펫
                          <span className="text-[#D8C7BD]">·</span>
                          <span>돌봄 {pet.careCount}번</span>
                        </p>
                        <div className="mt-2">
                          <div className="mb-1 flex items-center justify-between text-[10.5px] font-semibold text-muted">
                            <span>{xpInfo.next ? `${xpInfo.next.name}까지` : '최고 단계!'}</span>
                            <span>{xpInfo.next ? `${xpInfo.remaining} XP` : `${pet.xp} XP`}</span>
                          </div>
                          <ProgressBar value={xpInfo.progress * 100} className="h-2.5" barClassName="bg-mint" />
                        </div>
                      </div>
                    </div>
                    <div className="relative mt-3 flex items-center gap-2">
                      <button className="btn-primary btn-sm flex-1 whitespace-nowrap px-3" onClick={() => playWith(pet)}>
                        <PawPrint size={17} /> 놀아주기
                      </button>
                      {!isActive ? (
                        <button
                          className="btn-secondary btn-sm whitespace-nowrap px-3"
                          aria-label={`${josa(pet.name, ['를', '을'])} 대표 펫으로`}
                          onClick={() => {
                            playSfx('sparkle');
                            makeActive(pet);
                          }}
                        >
                          <Star size={16} /> 대표로
                        </button>
                      ) : null}
                    </div>
                    <span className="pointer-events-none absolute -right-6 -top-8 h-20 w-20 rounded-full bg-cream/70" />
                  </div>
                );
              })}
            </div>

            <button
              className="btn-secondary mt-4 w-full"
              onClick={() => {
                playSfx('tap');
                navigate('/draw');
              }}
            >
              <Pencil size={18} /> 새 그림으로 또 다른 펫 만들기
            </button>
          </>
        )}
      </div>
    </div>
  );
}
