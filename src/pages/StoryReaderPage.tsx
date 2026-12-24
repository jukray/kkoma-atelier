import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Library,
  PenLine,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX
} from 'lucide-react';
import type { BookRecord, StoryPage } from '../types';
import { STORY_THEME_OPTIONS, storyWorldName } from '../services/ai/storyLocal';
import { storyProvider } from '../services/ai';
import { getWorldByStoryScene } from '../domain/adventures';
import { isSpeechSupported, speakText, stopSpeaking } from '../lib/speech';
import { playSfx } from '../lib/audio';
import { clamp, cn, formatRelativeDay, josa } from '../lib/utils';
import { useApp } from '../store/AppContext';
import { Confetti, EmptyState, Modal, PageHeader } from '../components/ui';
import { StoryIllustration } from '../components/StoryIllustration';

export function StoryReaderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { books, pets, activePet, meta, saveBook, toast } = useApp();
  const book = books.find((b) => b.id === id);
  const isFresh = Boolean((location.state as { fresh?: boolean } | null)?.fresh);

  const [phase, setPhase] = useState<'cover' | 'reading'>('cover');
  const [pageIndex, setPageIndex] = useState(0);
  const [autoRead, setAutoRead] = useState(meta.settings.narration);
  const [speaking, setSpeaking] = useState(false);
  const [finished, setFinished] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [textVersion, setTextVersion] = useState(0);
  const warnedRef = useRef(false);

  const pages: StoryPage[] = book?.pages ?? [];
  const safeIndex = clamp(pageIndex, 0, Math.max(0, pages.length - 1));
  const page = pages[safeIndex];
  const pet = book ? pets.find((p) => p.id === book.petId) ?? activePet ?? null : null;
  const theme = STORY_THEME_OPTIONS.find((t) => t.id === book?.themeId) ?? STORY_THEME_OPTIONS[0];
  const coverPage = pages[0];
  const sceneWorld = coverPage ? getWorldByStoryScene(coverPage.scene) : undefined;
  const placeName = book ? sceneWorld?.name ?? storyWorldName(book.worldId) : '';
  const currentChoice = book && phase === 'reading' ? book.choices.find((c) => c.pageIndex === safeIndex) : undefined;
  const voiceRate = meta.settings.voiceRate;

  const stopSpeech = useCallback(() => {
    stopSpeaking();
    setSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (!text.trim()) {
        setSpeaking(false);
        return;
      }
      if (!isSpeechSupported()) {
        setSpeaking(false);
        if (!warnedRef.current) {
          warnedRef.current = true;
          toast('이 기기에서는 읽어주기를 지원하지 않아요. 함께 소리 내어 읽어 보세요!', '🔈');
        }
        return;
      }
      setSpeaking(true);
      const ok = speakText(text, {
        rate: voiceRate,
        onEnd: () => setSpeaking(false),
        onError: () => setSpeaking(false)
      });
      if (!ok) setSpeaking(false);
    },
    [toast, voiceRate]
  );

  // 다른 책으로 이동하거나 화면을 벗어나면 읽어주기를 멈춘다.
  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  useEffect(() => {
    stopSpeaking();
    setSpeaking(false);
    setPhase('cover');
    setPageIndex(0);
    setFinished(false);
    setChoosing(false);
    setTextVersion(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book?.id]);

  // PC/키보드에서도 쪽을 넘길 수 있게 한다. (모든 훅은 조건부 return보다 위에 있어야 한다)
  useEffect(() => {
    if (!book) return;
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'reading' || finished || choosing) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowRight') {
        if (safeIndex >= pages.length - 1) {
          stopSpeech();
          playSfx('success');
          setFinished(true);
        } else {
          goPage(safeIndex + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        goPage(safeIndex - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // goPage는 렌더마다 새로 만들어지므로 관련 값들을 의존성으로 둔다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book, phase, finished, choosing, safeIndex, pages, autoRead, speak]);

  const handleBack = () => {
    playSfx('tap');
    stopSpeech();
    if (phase === 'reading') {
      setPhase('cover');
      setPageIndex(0);
    } else {
      navigate('/stories');
    }
  };

  if (!book) {
    return (
      <div className="min-h-dvh bg-cream-fade">
        <div className="page py-6">
          <PageHeader title="동화 읽기" backTo="/stories" />
          <EmptyState
            emoji="📖"
            title="동화책을 찾을 수 없어요"
            description="보관함에서 읽고 싶은 동화책을 다시 골라 주세요."
            action={
              <button className="btn-primary" onClick={() => navigate('/stories')}>
                <Library size={19} /> 보관함으로 가기
              </button>
            }
          />
        </div>
      </div>
    );
  }

  const openBook = () => {
    playSfx('page');
    setPhase('reading');
    setPageIndex(0);
    setTextVersion((v) => v + 1);
    if (autoRead) speak(pages[0]?.text ?? '');
  };

  const goPage = (next: number) => {
    const target = clamp(next, 0, pages.length - 1);
    if (target === pageIndex) return;
    stopSpeech();
    playSfx('page');
    setPageIndex(target);
    setTextVersion((v) => v + 1);
    if (autoRead) speak(pages[target]?.text ?? '');
  };

  const toggleAutoRead = () => {
    const next = !autoRead;
    setAutoRead(next);
    playSfx('tap');
    if (!next) {
      stopSpeech();
    } else if (phase === 'reading') {
      speak(page?.text ?? '');
    }
  };

  const toggleSpeak = () => {
    playSfx('tap');
    if (speaking) {
      stopSpeech();
      return;
    }
    if (phase === 'cover') {
      speak(`${book.title}. ${book.petName}의 이야기`);
    } else {
      speak(page?.text ?? '');
    }
  };

  const onNext = () => {
    if (safeIndex >= pages.length - 1) {
      stopSpeech();
      playSfx('success');
      setFinished(true);
      return;
    }
    goPage(safeIndex + 1);
  };

  const restart = () => {
    setFinished(false);
    stopSpeech();
    playSfx('page');
    setPageIndex(0);
    setTextVersion((v) => v + 1);
    if (autoRead) speak(pages[0]?.text ?? '');
  };

  const chooseOption = async (choiceId: string, optionIndex: number) => {
    if (choosing) return;
    const nextSelections = { ...book.selections, [choiceId]: optionIndex };
    setChoosing(true);
    stopSpeech();
    playSfx('tap');
    try {
      const draft = await storyProvider.generate({
        petId: book.petId,
        petName: book.petName,
        worldId: book.worldId,
        themeId: book.themeId,
        title: book.title,
        selections: nextSelections
      });
      const nextPages = draft.pages?.length ? draft.pages : book.pages;
      const updated: BookRecord = {
        ...book,
        title: draft.title || book.title,
        pages: nextPages,
        choices: draft.choices?.length ? draft.choices : book.choices,
        selections: nextSelections
      };
      saveBook(updated);
      setTextVersion((v) => v + 1);
      playSfx('sparkle');
      toast('내가 고른 대로 이야기가 바뀌었어요!', '✨');
      if (autoRead) speak(nextPages[safeIndex]?.text ?? '');
    } catch {
      toast('이야기를 바꾸지 못했어요. 다시 한 번 눌러 주세요.', '😢');
    } finally {
      setChoosing(false);
    }
  };

  const pageNumber = safeIndex + 1;

  return (
    <div className="min-h-dvh bg-cream-fade">
      <div className="page pb-44">
        <PageHeader
          title={book.title}
          subtitle={phase === 'cover' ? '표지 · 이야기를 펼쳐 볼까요?' : `${pageNumber} / ${pages.length}쪽`}
          onBack={handleBack}
          right={
            <button
              aria-label={speaking ? '읽어주기 멈추기' : '읽어주기'}
              onClick={toggleSpeak}
              className={cn('icon-btn h-12 w-12', speaking && 'bg-lilac text-white')}
            >
              {speaking ? <VolumeX size={21} strokeWidth={2.4} /> : <Volume2 size={21} strokeWidth={2.4} />}
            </button>
          }
        />

        {phase === 'cover' ? (
          <section className="animate-slide-up">
            <div className={cn('relative overflow-hidden rounded-[2.25rem] border-2 border-white bg-gradient-to-br p-3 pb-4 shadow-card', theme.preview)}>
              <span className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-white/35" />
              <span className="pointer-events-none absolute -bottom-12 -left-8 h-28 w-28 rounded-full bg-white/25" />
              <div className="relative flex items-center justify-between px-1.5 pb-2.5 pt-0.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 font-display text-[11px] text-ink shadow-soft">
                  <Sparkles size={13} className="text-lilac-deep" /> 꼬마 아틀리에 동화책
                </span>
                {isFresh ? (
                  <span className="animate-bounce-soft rounded-full bg-coral px-3 py-1.5 font-display text-[11px] text-white shadow-soft">
                    새로 만든 책 ✨
                  </span>
                ) : null}
              </div>
              <div className="relative rounded-[1.8rem] border-4 border-white bg-white/40 p-1 shadow-soft">
                {coverPage ? (
                  <StoryIllustration page={coverPage} pet={pet} />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center rounded-[1.75rem] bg-white/70 text-6xl">📖</div>
                )}
              </div>
              <div className="relative mt-3 rounded-[1.75rem] border border-white bg-white/95 px-4 py-4 text-center shadow-soft">
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <span className="chip bg-cream text-[10.5px] text-muted">
                    {theme.emoji} {theme.name}
                  </span>
                  <span className="chip bg-cream text-[10.5px] text-muted">
                    {sceneWorld?.emoji ?? '🏠'} {placeName}
                  </span>
                </div>
                <h1 className="story-book-text mt-2 text-balance font-display text-[26px] leading-tight text-ink">
                  {book.title}
                </h1>
                <p className="mt-1.5 text-xs text-muted">
                  {book.petName}의 이야기 · {formatRelativeDay(book.createdAt)} 만듦
                </p>
              </div>
            </div>

            <button className="btn-lilac btn-lg mt-3 w-full" onClick={openBook}>
              <BookOpen size={23} /> 이야기 펼치기
            </button>

            <div className="mt-2.5 flex items-center justify-between gap-3 rounded-2xl border border-white bg-white/90 px-4 py-2.5 shadow-soft">
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lilac-soft text-lilac-deep">
                  <Headphones size={18} />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-sm leading-tight text-ink">이야기 읽어주기</p>
                  <p className="text-[10.5px] leading-snug text-muted">
                    {autoRead ? '쪽을 넘기면 자동으로 읽어줘요' : '소리 없이 조용히 볼래요'}
                  </p>
                </div>
              </div>
              <button
                role="switch"
                aria-checked={autoRead}
                aria-label="읽어주기 켜기 또는 끄기"
                onClick={toggleAutoRead}
                className={cn(
                  'relative h-8 w-14 shrink-0 rounded-full transition-colors duration-200',
                  autoRead ? 'bg-mint' : 'bg-[#EBDCD0]'
                )}
              >
                <span
                  className={cn(
                    'absolute top-1 h-6 w-6 rounded-full bg-white shadow-sm transition-all duration-200',
                    autoRead ? 'left-7' : 'left-1'
                  )}
                />
              </button>
            </div>
            <p className="mt-2.5 text-center text-[11px] text-muted">
              펼치면 {josa(book.petName, ['가', '이'])} 주인공인 {pages.length}쪽 이야기가 시작돼요.
            </p>
          </section>
        ) : (
          <section>
            <div key={`${safeIndex}-${textVersion}`} className="animate-slide-up">
              {page ? (
                <StoryIllustration page={page} pet={pet} className="border-2 border-white shadow-card" />
              ) : null}
              <div className="relative mt-4 rounded-[1.9rem] border-2 border-white bg-paper px-4 pb-4 pt-5 shadow-soft">
                <span className="absolute -top-3 left-4 rounded-full bg-coral px-3 py-1 font-display text-[11px] leading-none text-white shadow-soft">
                  {pageNumber}쪽
                </span>
                <span className="absolute -top-3 right-4 rounded-full bg-white px-3 py-1 font-display text-[11px] leading-none text-muted shadow-soft">
                  {theme.emoji} {theme.name}
                </span>
                <p className="story-book-text mt-1 font-display text-[19px] leading-[1.8] text-ink">{page?.text}</p>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-dashed border-[#EEDFD2] pt-3">
                  <button className="btn-secondary btn-sm px-3" onClick={toggleSpeak} aria-label={speaking ? '읽어주기 멈추기' : '이 쪽 다시 듣기'}>
                    {speaking ? <VolumeX size={17} /> : <Volume2 size={17} />}
                    {speaking ? '멈추기' : '다시 듣기'}
                  </button>
                  <span className="truncate text-[11px] text-muted">
                    {book.petName}의 {placeName} 이야기
                  </span>
                </div>
              </div>
            </div>

            {/* 아이의 선택지 */}
            {currentChoice ? (
              <div className="mt-3 rounded-[1.75rem] border-2 border-lilac/35 bg-lilac-soft/70 p-3.5 animate-pop-in">
                <p className="flex items-center gap-1.5 px-1 font-display text-[15px] text-ink">
                  <span className="text-lg">🔮</span> {currentChoice.prompt}
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  {currentChoice.options.map((opt, oi) => {
                    const picked = (book.selections[currentChoice.id] ?? 0) === oi;
                    return (
                      <button
                        key={opt.label}
                        disabled={choosing}
                        aria-pressed={picked}
                        onClick={() => void chooseOption(currentChoice.id, oi)}
                        className={cn(
                          'relative flex min-h-[92px] flex-col items-center justify-center gap-1 rounded-[1.4rem] border-2 px-2 py-3 text-center transition active:scale-[0.97] disabled:opacity-60',
                          picked ? 'border-lilac bg-white ring-4 ring-lilac/20 shadow-soft' : 'border-white/80 bg-white/70'
                        )}
                      >
                        <span className="text-3xl">{opt.emoji}</span>
                        <span className="font-display text-xs leading-snug text-ink">{opt.label}</span>
                        {picked ? (
                          <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-lilac text-white">
                            <Check size={12} strokeWidth={3.4} />
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-center text-[11px] text-muted">
                  {choosing ? '이야기를 새로 짓고 있어요…' : '다른 버튼을 누르면 이 쪽 문장이 새로 바뀌어요'}
                </p>
              </div>
            ) : null}
          </section>
        )}
      </div>

      {/* 쪽 넘김 바 */}
      {phase === 'reading' ? (
        <div className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[540px] px-4 pb-[max(0.85rem,env(safe-area-inset-bottom))]">
          <div className="rounded-[1.85rem] border border-white bg-white/95 p-2.5 shadow-pop backdrop-blur-md">
            <div className="mb-2 flex items-center justify-center gap-0.5">
              {pages.map((p, i) => (
                <button
                  key={`${p.id}-${i}`}
                  aria-label={`${i + 1}쪽으로 넘기기`}
                  aria-current={i === safeIndex ? 'page' : undefined}
                  onClick={() => {
                    if (i !== safeIndex) goPage(i);
                  }}
                  className="flex h-7 w-7 items-center justify-center"
                >
                  <span
                    className={cn(
                      'h-2.5 rounded-full transition-all duration-200',
                      i === safeIndex ? 'w-6 bg-coral' : 'w-2.5 bg-[#EBDCD0]'
                    )}
                  />
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                className="btn-secondary shrink-0 px-4"
                disabled={safeIndex === 0}
                onClick={() => goPage(safeIndex - 1)}
              >
                <ChevronLeft size={20} /> 이전
              </button>
              <button className="btn-primary flex-1" onClick={onNext}>
                {safeIndex >= pages.length - 1 ? (
                  <>
                    <Sparkles size={20} /> 다 읽었어요!
                  </>
                ) : (
                  <>
                    다음 쪽 <ChevronRight size={20} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* 다 읽음 축하 */}
      <Modal open={finished} onClose={() => setFinished(false)} title="동화를 다 읽었어요!" emoji="📚">
        {finished ? <Confetti count={32} /> : null}
        <div className="text-center">
          <div className="relative mx-auto w-32">
            <StoryIllustration
              page={pages[pages.length - 1] ?? { id: 'end', scene: 'home', variant: 'home', text: '', companions: [], props: [] }}
              pet={pet}
              compact
            />
            <span className="absolute -right-2 -top-2 animate-twinkle text-2xl">✨</span>
          </div>
          <h3 className="mt-3 font-display text-xl leading-snug text-ink">‘{book.title}’</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {book.petName}의 멋진 이야기를 끝까지 읽었어요!
            <br />
            어떤 장면이 제일 좋았나요?
          </p>
          <div className="mt-4 grid gap-2">
            <button className="btn-primary w-full" onClick={restart}>
              <RotateCcw size={19} /> 처음부터 다시 읽기
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                className="btn-lilac btn-sm"
                onClick={() => {
                  playSfx('tap');
                  navigate('/stories/new');
                }}
              >
                <PenLine size={17} /> 새 동화 짓기
              </button>
              <button
                className="btn-secondary btn-sm"
                onClick={() => {
                  playSfx('tap');
                  navigate('/stories');
                }}
              >
                <Library size={17} /> 보관함
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
