import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronRight,
  Feather,
  Lock,
  MapPin,
  PawPrint,
  Sparkles,
  Wand2
} from 'lucide-react';
import type { BookRecord, StoryThemeId, StoryWorldId } from '../types';
import { WORLDS } from '../domain/adventures';
import { getStage } from '../domain/pets';
import { STORY_THEME_OPTIONS, buildStoryChoices } from '../services/ai/storyLocal';
import { storyProvider } from '../services/ai';
import { playSfx } from '../lib/audio';
import { cn, josa, uid } from '../lib/utils';
import { useApp } from '../store/AppContext';
import { EmptyState, PageHeader, ProgressBar } from '../components/ui';
import { PetSprite } from '../components/PetSprite';
import { WorldBackdrop } from '../components/AdventureScene';

const STEPS = ['주인공', '장소', '이야기 종류', '제목과 선택'];
const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

const WORLD_CARD_META: Record<StoryWorldId, { name: string; emoji: string; description: string }> = {
  home: { name: '우리 집', emoji: '🏠', description: '포근한 우리 집에서 벌어지는 이야기' },
  coral: { name: '산호바다', emoji: '🐠', description: '보글보글 바닷속 친구들을 만나요' },
  space: { name: '별빛 우주', emoji: '🪐', description: '반짝이는 별과 행성을 여행해요' },
  playground: { name: '신나는 놀이터', emoji: '🛝', description: '미끄럼틀과 그네가 있는 놀이터' }
};

export function StoryWizardPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { pets, meta, activePet, saveBook, toast } = useApp();
  const initialWorld = (location.state as { worldId?: StoryWorldId } | null)?.worldId;

  const [step, setStep] = useState(0);
  const [petId, setPetId] = useState(activePet?.id ?? pets[0]?.id ?? '');
  const [worldId, setWorldId] = useState<StoryWorldId>(initialWorld ?? 'home');
  const [themeId, setThemeId] = useState<StoryThemeId>('magical');
  const [selections, setSelections] = useState<Record<string, number>>({ how: 0, discover: 0 });
  const [title, setTitle] = useState('');
  const [titleTouched, setTitleTouched] = useState(false);
  const [generating, setGenerating] = useState(false);

  const pet = pets.find((p) => p.id === petId) ?? null;
  const petName = pet?.name ?? '내 친구';
  const choices = useMemo(() => buildStoryChoices(), []);

  const isWorldUnlocked = (id: StoryWorldId): boolean => {
    if (id === 'home') return true;
    return Boolean(meta.adventure[id]?.visited || pet?.visitedWorlds.includes(id));
  };

  const suggestedTitles = useMemo(
    () => storyProvider.suggestTitles({ petName, worldId, themeId }),
    [petName, worldId, themeId]
  );

  // 주인공·장소·테마가 바뀌면 제목 추천을 새로 따라간다.
  useEffect(() => {
    setTitleTouched(false);
  }, [petId, worldId, themeId]);

  useEffect(() => {
    if (!titleTouched) setTitle(suggestedTitles[0]);
  }, [suggestedTitles, titleTouched]);

  // 처음 진입 시 방문한 장소가 있으면 그곳을 기본 선택으로 보여준다.
  useEffect(() => {
    if (initialWorld) return;
    const firstVisited = WORLDS.find((w) => meta.adventure[w.id]?.visited);
    if (firstVisited) setWorldId(firstVisited.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (pets.length === 0) {
    return (
      <div className="min-h-dvh bg-cream-fade">
        <div className="page py-6">
          <PageHeader title="동화책 만들기" subtitle="내 펫이 주인공이 되는 이야기" backTo="/stories" />
          <EmptyState
            emoji="🥚"
            title="아직 주인공이 없어요"
            description="아이가 그린 그림으로 펫을 만들면, 그 펫이 동화책의 주인공이 되어요."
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
      </div>
    );
  }

  const canNext =
    step === 0 ? Boolean(pet) : step === 1 ? isWorldUnlocked(worldId) : step === 2 ? Boolean(themeId) : true;

  const goNext = () => {
    if (!canNext) {
      if (step === 1) toast('아직 가지 않은 장소예요. 모험에서 먼저 방문해 주세요!', '🔒');
      return;
    }
    playSfx('tap');
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const goPrev = () => {
    playSfx('tap');
    if (step === 0) navigate('/stories');
    else setStep((s) => s - 1);
  };

  const generate = async () => {
    if (!pet || generating) return;
    setGenerating(true);
    playSfx('sparkle');
    try {
      const cleanTitle = title.trim();
      const [draft] = await Promise.all([
        storyProvider.generate({
          petId: pet.id,
          petName: pet.name,
          worldId,
          themeId,
          selections,
          title: cleanTitle || undefined
        }),
        wait(1100)
      ]);
      const now = new Date().toISOString();
      const book: BookRecord = {
        ...draft,
        title: draft.title || cleanTitle || suggestedTitles[0],
        id: uid('book'),
        createdAt: now,
        selections: { ...selections }
      };
      saveBook(book);
      playSfx('success');
      navigate(`/stories/read/${book.id}`, { replace: true, state: { fresh: true } });
    } catch {
      setGenerating(false);
      toast('이야기를 만드는 데 잠깐 문제가 생겼어요. 다시 시도해 주세요.', '😢');
    }
  };

  return (
    <div className="min-h-dvh bg-cream-fade">
      <div className="page pb-32">
        <PageHeader
          title="동화책 만들기"
          subtitle={`${step + 1}단계 · ${STEPS[step]}`}
          backTo="/stories"
          right={
            <span className="chip bg-white text-muted">
              <Feather size={13} className="text-lilac-deep" /> {step + 1}/{STEPS.length}
            </span>
          }
        />

        {/* 단계 표시 */}
        <div className="mb-4 flex items-center gap-1.5">
          {STEPS.map((label, i) => (
            <div key={label} className="flex flex-1 flex-col items-center gap-1">
              <button
                aria-label={`${i + 1}단계 ${label}로 이동`}
                disabled={i > step}
                onClick={() => {
                  if (i < step) {
                    playSfx('tap');
                    setStep(i);
                  }
                }}
                className={cn(
                  'h-2.5 w-full rounded-full transition-all',
                  i < step ? 'bg-mint' : i === step ? 'bg-coral' : 'bg-[#F0E2D6]'
                )}
              />
              <span className={cn('font-display text-[10.5px] leading-none', i === step ? 'text-coral-deep' : 'text-muted')}>
                {label}
              </span>
            </div>
          ))}
        </div>

        {/* 1단계: 주인공 */}
        {step === 0 ? (
          <section className="animate-slide-up">
            <div className="mb-3 px-1">
              <h2 className="flex items-center gap-1.5 font-display text-xl text-ink">
                <PawPrint size={20} className="text-coral-deep" /> 누가 주인공이 될까요?
              </h2>
              <p className="mt-0.5 text-xs text-muted">이야기 속 주인공 펫을 골라 주세요.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {pets.map((p, idx) => {
                const selected = p.id === petId;
                const stage = getStage(p.stage);
                return (
                  <button
                    key={p.id}
                    aria-pressed={selected}
                    onClick={() => {
                      playSfx('tap');
                      setPetId(p.id);
                    }}
                    className={cn(
                      'relative flex flex-col items-center rounded-[1.9rem] border-2 bg-gradient-to-br p-3 pb-3.5 shadow-soft transition active:scale-[0.97]',
                      idx % 2 === 0 ? 'from-[#FFE6DC] to-[#FFF4E4]' : 'from-[#DCEEFF] to-[#E9F8F1]',
                      selected ? 'border-coral ring-4 ring-coral/20' : 'border-white'
                    )}
                  >
                    <div className="w-full max-w-[132px]">
                      <PetSprite pet={p} mood={selected ? 'happy' : 'idle'} />
                    </div>
                    <p className="mt-1 font-display text-lg leading-tight text-ink">{p.name}</p>
                    <p className="text-[11px] text-muted">
                      {stage.emoji} {stage.name} 펫
                    </p>
                    {selected ? (
                      <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-coral text-white shadow-sm">
                        <Check size={16} strokeWidth={3.2} />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 rounded-2xl bg-white/80 px-4 py-3 text-center text-[11px] leading-relaxed text-muted">
              주인공의 그림은 동화의 모든 페이지에 그대로 등장해요 🎨
            </div>
          </section>
        ) : null}

        {/* 2단계: 장소 */}
        {step === 1 ? (
          <section className="animate-slide-up">
            <div className="mb-3 px-1">
              <h2 className="flex items-center gap-1.5 font-display text-xl text-ink">
                <MapPin size={20} className="text-sky-deep" /> 어디에서 이야기가 펼쳐질까요?
              </h2>
              <p className="mt-0.5 text-xs text-muted">모험에서 방문한 장소라면 어디든 좋아요.</p>
            </div>
            <div className="grid gap-3">
              {(['home', ...WORLDS.map((w) => w.id)] as StoryWorldId[]).map((id) => {
                const unlocked = isWorldUnlocked(id);
                const selected = worldId === id;
                const info = WORLD_CARD_META[id];
                const world = WORLDS.find((w) => w.id === id);
                return (
                  <div key={id} className="relative">
                    <button
                      disabled={!unlocked}
                      aria-pressed={selected}
                      onClick={() => {
                        playSfx('tap');
                        setWorldId(id);
                      }}
                      className={cn(
                        'relative flex w-full items-center gap-3 overflow-hidden rounded-[1.75rem] border-2 bg-white p-2.5 pr-4 text-left shadow-soft transition active:scale-[0.985] disabled:cursor-not-allowed',
                        selected ? 'border-sky ring-4 ring-sky/15' : 'border-white',
                        !unlocked && 'opacity-80'
                      )}
                    >
                      <span
                        className={cn(
                          'relative h-[76px] w-[104px] shrink-0 overflow-hidden rounded-[1.3rem]',
                          !unlocked && 'grayscale'
                        )}
                      >
                        {id === 'home' ? (
                          <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#FFEAD2] via-[#FFF4E4] to-[#F5D6B4] text-4xl">
                            🏠
                          </span>
                        ) : (
                          <WorldBackdrop worldId={world!.id} />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 font-display text-lg leading-tight text-ink">
                          <span>{info.emoji}</span> {info.name}
                        </span>
                        <span className="mt-0.5 block text-[11.5px] leading-snug text-muted">
                          {unlocked ? info.description : '모험 지도에서 이곳을 먼저 방문하면 열려요'}
                        </span>
                        {unlocked ? (
                          <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 font-display text-[10px] text-muted">
                            {meta.adventure[id as Exclude<StoryWorldId, 'home'>]?.visited ? '✅ 방문한 곳' : '🏠 언제나 함께'}
                          </span>
                        ) : (
                          <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 font-display text-[10px] text-muted">
                            <Lock size={11} /> 아직 못 가 본 곳
                          </span>
                        )}
                      </span>
                      {selected && unlocked ? (
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky text-white shadow-sm">
                          <Check size={18} strokeWidth={3.2} />
                        </span>
                      ) : null}
                      {!unlocked ? <Lock size={20} className="shrink-0 text-muted" /> : null}
                    </button>
                    {!unlocked && world ? (
                      <button
                        className="btn-secondary btn-sm mt-1.5 w-full text-xs"
                        onClick={() => {
                          playSfx('tap');
                          navigate(`/adventure/${world.id}`);
                        }}
                      >
                        <span>{world.emoji}</span> {world.name} 모험 떠나서 열기
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* 3단계: 이야기 종류 */}
        {step === 2 ? (
          <section className="animate-slide-up">
            <div className="mb-3 px-1">
              <h2 className="flex items-center gap-1.5 font-display text-xl text-ink">
                <Wand2 size={20} className="text-lilac-deep" /> 어떤 느낌의 이야기를 만들까요?
              </h2>
              <p className="mt-0.5 text-xs text-muted">네 가지 이야기 마법 중 하나를 골라 주세요.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {STORY_THEME_OPTIONS.map((t) => {
                const selected = themeId === t.id;
                return (
                  <button
                    key={t.id}
                    aria-pressed={selected}
                    onClick={() => {
                      playSfx('tap');
                      setThemeId(t.id);
                    }}
                    className={cn(
                      'relative flex flex-col items-start overflow-hidden rounded-[1.9rem] border-2 bg-gradient-to-br p-3.5 text-left shadow-soft transition active:scale-[0.97]',
                      t.preview,
                      selected ? 'border-lilac ring-4 ring-lilac/20' : 'border-white'
                    )}
                  >
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-white bg-white/80 text-3xl shadow-soft">
                      {t.emoji}
                    </span>
                    <span className="mt-2.5 font-display text-lg leading-tight text-ink">{t.name}</span>
                    <span className="mt-1 text-[11px] leading-snug text-ink/65">{t.description}</span>
                    {selected ? (
                      <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-lilac text-white shadow-sm">
                        <Check size={16} strokeWidth={3.2} />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex items-center justify-center gap-2 rounded-2xl bg-white/80 px-4 py-2.5 text-[11px] text-muted">
              <Sparkles size={14} className="text-lilac-deep" />
              이야기의 시작과 끝, 문장 말투가 이야기 종류에 따라 달라져요.
            </div>
          </section>
        ) : null}

        {/* 4단계: 제목과 선택 */}
        {step === 3 ? (
          <section className="animate-slide-up">
            <div className="mb-3 px-1">
              <h2 className="flex items-center gap-1.5 font-display text-xl text-ink">
                <Feather size={20} className="text-coral-deep" /> 제목을 짓고, 이야기를 골라요
              </h2>
              <p className="mt-0.5 text-xs text-muted">고른 대로 이야기 속 문장이 바뀌어요!</p>
            </div>

            {/* 요약 */}
            <div className="flex items-center gap-2.5 rounded-[1.5rem] border border-white bg-white/90 p-3 shadow-soft">
              <div className="h-14 w-14 shrink-0">
                {pet ? <PetSprite pet={pet} mood="happy" showAccessories effects={false} /> : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-sm leading-tight text-ink">
                  {petName} · {WORLD_CARD_META[worldId].emoji} {WORLD_CARD_META[worldId].name}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-muted">
                  {STORY_THEME_OPTIONS.find((t) => t.id === themeId)?.emoji}{' '}
                  {STORY_THEME_OPTIONS.find((t) => t.id === themeId)?.name}
                </p>
              </div>
              <button
                className="btn-secondary btn-sm shrink-0 px-3 text-xs"
                onClick={() => {
                  playSfx('tap');
                  setStep(0);
                }}
              >
                바꾸기
              </button>
            </div>

            {/* 제목 */}
            <div className="mt-3 rounded-[1.75rem] border border-white bg-white/95 p-4 shadow-soft">
              <label htmlFor="story-title" className="font-display text-sm text-ink">
                📖 동화책 제목
              </label>
              <input
                id="story-title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value.slice(0, 36));
                  setTitleTouched(true);
                }}
                maxLength={36}
                placeholder={suggestedTitles[0]}
                className="field mt-2 text-center font-display text-lg"
              />
              <p className="mb-1.5 mt-3 text-[11px] text-muted">이런 제목은 어때요?</p>
              <div className="flex flex-col gap-1.5">
                {suggestedTitles.map((s) => {
                  const active = title.trim() === s;
                  return (
                    <button
                      key={s}
                      onClick={() => {
                        playSfx('tap');
                        setTitle(s);
                        setTitleTouched(true);
                      }}
                      className={cn(
                        'flex min-h-[44px] items-center justify-between gap-2 rounded-2xl px-3.5 text-left font-display text-sm transition active:scale-[0.98]',
                        active ? 'bg-coral-pale text-coral-deep ring-2 ring-coral/25' : 'bg-cream text-ink'
                      )}
                    >
                      <span className="truncate">{s}</span>
                      {active ? <Check size={17} strokeWidth={3} className="shrink-0" /> : null}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 선택지 */}
            <div className="mt-3 grid gap-3">
              {choices.map((choice, ci) => {
                const picked = selections[choice.id] ?? 0;
                return (
                  <div key={choice.id} className="rounded-[1.75rem] border border-white bg-white/95 p-4 shadow-soft">
                    <p className="flex items-center gap-2 font-display text-[15px] text-ink">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-lilac-soft font-display text-xs text-lilac-deep">
                        {ci + 1}
                      </span>
                      {choice.prompt}
                    </p>
                    <div className="mt-2.5 grid grid-cols-2 gap-2">
                      {choice.options.map((opt, oi) => {
                        const active = picked === oi;
                        return (
                          <button
                            key={opt.label}
                            aria-pressed={active}
                            onClick={() => {
                              playSfx('tap');
                              setSelections((prev) => ({ ...prev, [choice.id]: oi }));
                            }}
                            className={cn(
                              'relative flex min-h-[92px] flex-col items-center justify-center gap-1 rounded-[1.4rem] border-2 px-2 py-3 text-center transition active:scale-[0.97]',
                              active
                                ? 'border-lilac bg-lilac-soft ring-4 ring-lilac/15'
                                : 'border-[#F1E2D5] bg-cream/60'
                            )}
                          >
                            <span className="text-3xl">{opt.emoji}</span>
                            <span className="font-display text-xs leading-snug text-ink">{opt.label}</span>
                            {active ? (
                              <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-lilac text-white">
                                <Check size={12} strokeWidth={3.4} />
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-2 rounded-xl bg-cream/80 px-3 py-1.5 text-center text-[11px] text-muted">
                      “{choice.options[picked].snippet} …” 문장으로 이야기가 이어져요
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-3">
              <ProgressBar value={100} className="h-2" barClassName="bg-lilac" />
              <p className="mt-1.5 text-center text-[11px] text-muted">모든 준비가 끝났어요! 아래 버튼을 눌러 이야기를 만들어요.</p>
            </div>
          </section>
        ) : null}
      </div>

      {/* 하단 단계 버튼 */}
      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[540px] px-4 pb-[max(0.85rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-2.5 rounded-[1.85rem] border border-white bg-white/95 p-2.5 shadow-pop backdrop-blur-md">
          <button className="btn-secondary shrink-0 px-4" onClick={goPrev}>
            <ArrowLeft size={19} /> {step === 0 ? '나가기' : '이전'}
          </button>
          {step < STEPS.length - 1 ? (
            <button className="btn-primary flex-1" disabled={!canNext} onClick={goNext}>
              다음 단계로 <ChevronRight size={20} />
            </button>
          ) : (
            <button className="btn-lilac flex-1" disabled={generating} onClick={() => void generate()}>
              <BookOpen size={20} /> 이야기 만들기!
            </button>
          )}
        </div>
      </div>

      {/* 이야기 생성 중 */}
      {generating ? (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-[#3B2C4A]/70 p-5 backdrop-blur-md animate-fade-in" role="status" aria-live="polite">
          <div className="w-full max-w-sm animate-pop-in rounded-[2.25rem] border border-white bg-paper p-6 text-center shadow-pop">
            <div className="relative mx-auto flex h-36 w-36 items-center justify-center">
              <div className="absolute inset-0 animate-spin-slow rounded-full border-4 border-dashed border-lilac/70" />
              <div className="absolute inset-3 rounded-full bg-gradient-to-br from-lilac-soft via-butter-soft to-sky-soft" />
              {pet ? (
                <div className="relative z-10 w-24 animate-wiggle">
                  <PetSprite pet={pet} mood="happy" />
                </div>
              ) : (
                <span className="relative z-10 text-5xl">📖</span>
              )}
              <span className="absolute -right-1 top-1 animate-twinkle text-2xl">✨</span>
              <span className="absolute -left-1 bottom-2 animate-twinkle text-xl" style={{ animationDelay: '.6s' }}>⭐</span>
            </div>
            <h2 className="mt-3 font-display text-xl leading-snug text-ink">
              {petName}의 이야기를 쓰고 있어요…
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              삽화에 {josa(petName, ['를', '을'])} 콕 넣고, 신나는 문장을 짓는 중이에요!
            </p>
            <div className="mt-4 flex justify-center gap-1.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-2.5 w-2.5 animate-bounce-soft rounded-full bg-lilac"
                  style={{ animationDelay: `${i * 0.18}s` }}
                />
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
