import { useNavigate } from 'react-router-dom';
import { Check, ChevronRight, Compass, Gamepad2, Gift, Sparkles } from 'lucide-react';
import { WORLDS, worldProgressPercent } from '../domain/adventures';
import { getItem } from '../domain/items';
import { getStage, petSpeech } from '../domain/pets';
import { playSfx } from '../lib/audio';
import { cn } from '../lib/utils';
import { useApp } from '../store/AppContext';
import { PageHeader, ProgressBar } from '../components/ui';
import { PetSprite } from '../components/PetSprite';
import { WorldBackdrop } from '../components/AdventureScene';

export function AdventureMapPage() {
  const navigate = useNavigate();
  const { activePet, meta, pets } = useApp();

  return (
    <div className="min-h-dvh bg-cream-fade">
      <div className="page pb-10">
        <PageHeader
          title="모험 떠나기"
          subtitle="신나는 세 곳의 세계가 기다려요"
          backTo="/"
          right={
            <span className="chip bg-white text-muted">
              <Compass size={13} className="text-sky-deep" /> {WORLDS.length}곳
            </span>
          }
        />

        {/* 안내 히어로 */}
        <section className="relative mb-3 overflow-hidden rounded-[2rem] border-2 border-white bg-gradient-to-br from-[#CDEBFC] via-[#E2F1FF] to-[#E9DFFB] p-4 shadow-card">
          <span className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-white/40" />
          <span className="pointer-events-none absolute -bottom-12 left-24 h-28 w-28 rounded-full bg-white/30" />
          <div className="relative z-10 flex items-center gap-3">
            {activePet ? (
              <>
                <div className="h-[88px] w-[88px] shrink-0 rounded-full bg-white/70 p-1">
                  <PetSprite pet={activePet} mood="idle" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg leading-snug text-ink">
                    {activePet.name}, 어디로 모험 갈까?
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">{petSpeech(activePet)}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span className="chip bg-white/80 text-[10px] text-ink">
                      {getStage(activePet.stage).emoji} {getStage(activePet.stage).name} 펫
                    </span>
                    <span className="chip bg-white/80 text-[10px] text-ink">
                      🗺️ {activePet.visitedWorlds.length}곳 방문
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full bg-white/80 text-4xl">🗺️</div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg leading-snug text-ink">함께 떠날 친구가 필요해요</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">그림으로 펫을 만들면 모험을 함께 떠날 수 있어요.</p>
                  <button
                    className="btn-primary btn-sm mt-2"
                    onClick={() => navigate(pets.length > 0 ? '/pets' : '/draw')}
                  >
                    {pets.length > 0 ? '나의 펫 보기' : '펫 만들기'}
                  </button>
                </div>
              </>
            )}
          </div>
        </section>

        {/* 세계 카드 */}
        <div className="grid gap-4">
          {WORLDS.map((world) => {
            const progress = meta.adventure[world.id];
            const percent = worldProgressPercent(world, progress);
            const found = world.discoveries.filter((d) => progress.discoveries.includes(d.id)).length;
            const completed = progress.completedOnce;
            const miniItem = getItem(world.miniGame.rewardItemId);
            const completeItem = getItem(world.completionItemId);
            const newBadge = !progress.visited && !completed;
            return (
              <button
                key={world.id}
                onClick={() => {
                  playSfx('tap');
                  navigate(`/adventure/${world.id}`);
                }}
                aria-label={`${world.name} 모험 ${completed ? '완료, 다시 탐험하기' : '시작하기'}`}
                className="group relative overflow-hidden rounded-[2rem] border-2 border-white bg-white p-2 text-left shadow-card transition-all duration-150 active:translate-y-[2px] active:scale-[0.99]"
              >
                {/* 장면 미리보기 */}
                <div className="relative h-40 overflow-hidden rounded-[1.55rem]">
                  <WorldBackdrop worldId={world.id} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#241C3D]/45 via-transparent to-transparent" />
                  <div className="absolute left-3 top-3 flex items-center gap-2">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/70 bg-white/90 text-2xl shadow-soft">
                      {world.emoji}
                    </span>
                    {completed ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-butter px-2.5 py-1.5 font-display text-[11px] text-ink shadow-[0_3px_0_#DBA633]">
                        <Check size={13} strokeWidth={3} /> 모험 완료
                      </span>
                    ) : newBadge ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-coral px-2.5 py-1.5 font-display text-[11px] text-white shadow-soft">
                        <Sparkles size={12} /> 새로운 곳!
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1.5 font-display text-[11px] text-ink shadow-soft">
                        탐험 중
                      </span>
                    )}
                  </div>
                  <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-display text-2xl leading-tight text-white drop-shadow-[0_2px_4px_rgba(20,16,40,0.45)]">{world.name}</p>
                      <p className="truncate text-[11px] font-semibold text-white/95 drop-shadow-[0_2px_3px_rgba(20,16,40,0.45)]">{world.subtitle}</p>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-white bg-white/90 text-ink shadow-soft transition group-active:scale-90">
                      <ChevronRight size={22} strokeWidth={2.8} />
                    </span>
                  </div>
                  {activePet && progress.visited ? (
                    <div className="pointer-events-none absolute bottom-2 left-1/2 w-16 -translate-x-1/2 opacity-95">
                      <PetSprite pet={activePet} mood="idle" showAccessories={false} effects={false} />
                    </div>
                  ) : null}
                </div>

                {/* 정보 */}
                <div className="px-2 pb-2 pt-3">
                  <p className="text-xs leading-relaxed text-muted">{world.description}</p>

                  <div className="mt-2.5 flex items-center gap-2">
                    <ProgressBar
                      value={percent}
                      className="h-2.5 flex-1"
                      barClassName={completed ? 'bg-butter' : 'bg-sky'}
                    />
                    <span className="min-w-[34px] text-right font-display text-sm text-ink">{percent}%</span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[10.5px]">
                    <span className={cn('chip', found === world.discoveries.length ? 'bg-mint-soft text-[#164A40]' : 'bg-cream text-muted')}>
                      🔍 친구 {found}/{world.discoveries.length}
                    </span>
                    <span className={cn('chip', progress.minigameDone ? 'bg-mint-soft text-[#164A40]' : 'bg-cream text-muted')}>
                      <Gamepad2 size={12} /> {world.miniGame.title}
                    </span>
                    <span className="chip bg-cream text-muted">
                      🎁 {miniItem?.emoji} {world.miniGame.rewardLabel}
                    </span>
                    <span className="chip bg-cream text-muted">
                      <Gift size={12} /> {completeItem?.emoji} {world.completionLabel}
                    </span>
                  </div>

                  <div
                    className={cn(
                      'mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl font-display text-[15px] shadow-[0_4px_0_rgba(126,91,72,0.12)] transition group-active:translate-y-[2px] group-active:shadow-none',
                      completed
                        ? 'border border-[#F1E2D5] bg-cream text-ink'
                        : 'bg-sky text-white shadow-[0_4px_0_#3F9CD5]'
                    )}
                  >
                    {completed ? '다시 탐험하기' : progress.visited ? '탐험 계속하기' : '탐험 시작하기'}
                    <ChevronRight size={18} strokeWidth={2.8} />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <p className="mt-4 text-center text-[11px] leading-relaxed text-muted">
          모험은 경쟁이 아니에요. 천천히 둘러보고, 숨은 친구를 찾아보세요 🌟
        </p>
      </div>
    </div>
  );
}
