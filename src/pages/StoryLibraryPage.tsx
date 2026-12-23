import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, ChevronRight, Library, PenLine, Plus, Sparkles } from 'lucide-react';
import type { BookRecord, StoryThemeId, StoryWorldId } from '../types';
import { STORY_THEME_OPTIONS, storyCoverEmoji, storyWorldName } from '../services/ai/storyLocal';
import { getWorldByStoryScene } from '../domain/adventures';
import { formatRelativeDay, cn } from '../lib/utils';
import { playSfx } from '../lib/audio';
import { useApp } from '../store/AppContext';
import { EmptyState, PageHeader } from '../components/ui';
import { StoryIllustration } from '../components/StoryIllustration';

type Filter = 'all' | StoryWorldId;

const THEME_BG: Record<StoryThemeId, string> = {
  magical: 'from-lilac-soft to-sky-soft',
  warm: 'from-butter-soft to-coral-soft',
  brave: 'from-mint-soft to-sky-soft',
  silly: 'from-coral-soft to-berry-soft'
};

export function StoryLibraryPage() {
  const navigate = useNavigate();
  const { books, pets, activePet } = useApp();
  const [filter, setFilter] = useState<Filter>('all');

  const worlds = useMemo(() => {
    const set = new Set<StoryWorldId>();
    books.forEach((b) => set.add(b.worldId));
    return Array.from(set);
  }, [books]);

  const list = useMemo(
    () => (filter === 'all' ? books : books.filter((b) => b.worldId === filter)),
    [books, filter]
  );

  const petFor = (book: BookRecord) => pets.find((p) => p.id === book.petId) ?? activePet ?? null;

  const openBook = (book: BookRecord) => {
    playSfx('page');
    navigate(`/stories/read/${book.id}`);
  };

  return (
    <div className="min-h-dvh bg-cream-fade">
      <div className="page pb-10">
        <PageHeader
          title="동화책 보관함"
          subtitle="우리 아이가 주인공인 이야기들"
          backTo="/"
          right={
            <span className="chip bg-white text-muted">
              <Library size={13} className="text-lilac-deep" /> {books.length}권
            </span>
          }
        />

        {/* 새 동화 만들기 */}
        <button
          onClick={() => {
            playSfx('tap');
            navigate('/stories/new');
          }}
          className="group relative mb-4 flex min-h-[112px] w-full items-center gap-3 overflow-hidden rounded-[2rem] border-2 border-white bg-gradient-to-br from-[#D9CDFB] via-[#F1E3FB] to-[#FFD9E7] p-4 text-left shadow-card transition active:translate-y-[2px] active:scale-[0.99]"
        >
          <span className="pointer-events-none absolute -right-6 -top-10 h-28 w-28 rounded-full bg-white/40" />
          <span className="pointer-events-none absolute -bottom-12 left-20 h-28 w-28 rounded-full bg-white/30" />
          <span className="relative flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-[1.5rem] border-2 border-white bg-white/90 text-4xl shadow-soft">
            <span className="rotate-[-6deg] transition-transform group-active:rotate-0">📖</span>
            <span className="absolute -right-1.5 -top-1.5 animate-twinkle text-lg">✨</span>
          </span>
          <span className="relative z-10 min-w-0 flex-1">
            <span className="flex items-center gap-1.5 font-display text-xl text-lilac-deep">
              새 동화책 만들기 <PenLine size={17} />
            </span>
            <span className="mt-0.5 block text-xs leading-relaxed text-ink/70">
              내 펫이 주인공! 장소와 이야기 종류를 골라 나만의 동화를 지어요.
            </span>
          </span>
          <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-lilac-deep shadow-soft">
            <Plus size={22} strokeWidth={2.8} />
          </span>
        </button>

        {books.length === 0 ? (
          <EmptyState
            emoji="📚"
            title="아직 만든 동화책이 없어요"
            description="‘새 동화책 만들기’를 눌러 우리 펫의 첫 이야기를 지어 볼까요?"
            action={
              <button className="btn-lilac" onClick={() => navigate('/stories/new')}>
                <BookOpen size={19} /> 첫 동화 만들기
              </button>
            }
          />
        ) : (
          <>
            {worlds.length > 1 ? (
              <div className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1">
                <button
                  onClick={() => {
                    playSfx('tap');
                    setFilter('all');
                  }}
                  className={cn(
                    'flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-4 font-display text-sm shadow-soft transition active:scale-95',
                    filter === 'all' ? 'bg-ink text-white' : 'bg-white text-ink'
                  )}
                >
                  <Sparkles size={14} /> 전체
                </button>
                {worlds.map((w) => (
                  <button
                    key={w}
                    onClick={() => {
                      playSfx('tap');
                      setFilter(w);
                    }}
                    className={cn(
                      'flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-4 font-display text-sm shadow-soft transition active:scale-95',
                      filter === w ? 'bg-ink text-white' : 'bg-white text-ink'
                    )}
                  >
                    <span>{storyCoverEmoji(w)}</span>
                    {storyWorldName(w)}
                  </button>
                ))}
              </div>
            ) : null}

            {list.length === 0 ? (
              <EmptyState
                emoji="🔍"
                title="이 장소의 동화가 없어요"
                description="다른 장소를 골라 보거나 새 동화를 만들어 보세요."
                action={
                  <button className="btn-secondary" onClick={() => setFilter('all')}>
                    전체 동화 보기
                  </button>
                }
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {list.map((book) => {
                  const pet = petFor(book);
                  const theme = STORY_THEME_OPTIONS.find((t) => t.id === book.themeId) ?? STORY_THEME_OPTIONS[0];
                  const world = getWorldByStoryScene(book.pages[0]?.scene ?? 'home');
                  const cover = book.pages[0];
                  return (
                    <button
                      key={book.id}
                      onClick={() => openBook(book)}
                      aria-label={`${book.title} 동화 읽기`}
                      className="group relative overflow-hidden rounded-[2rem] border-2 border-white bg-white p-2.5 text-left shadow-card transition-all duration-150 active:translate-y-[2px] active:scale-[0.99]"
                    >
                      <div className="relative overflow-hidden rounded-[1.6rem]">
                        {cover ? (
                          <StoryIllustration page={cover} pet={pet} compact className="rounded-[1.6rem]" />
                        ) : (
                          <div className={cn('flex aspect-[4/3] w-full items-center justify-center bg-gradient-to-br text-6xl', theme.preview)}>
                            {storyCoverEmoji(book.worldId)}
                          </div>
                        )}
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-[#241A3A]/70 via-[#241A3A]/25 to-transparent" />
                        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded-full bg-white/92 px-2.5 py-1 font-display text-[10.5px] text-ink shadow-sm">
                            {theme.emoji} {theme.name}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-white/92 px-2.5 py-1 font-display text-[10.5px] text-ink shadow-sm">
                            {storyCoverEmoji(book.worldId)} {world?.name ?? storyWorldName(book.worldId)}
                          </span>
                        </div>
                        <div className="pointer-events-none absolute inset-x-3 bottom-2.5">
                          <p className="font-display text-[21px] leading-snug text-white drop-shadow-[0_2px_5px_rgba(20,14,40,0.55)]">
                            {book.title}
                          </p>
                          <p className="mt-0.5 text-[11px] font-semibold text-white/90 drop-shadow-[0_2px_3px_rgba(20,14,40,0.5)]">
                            {book.petName}의 이야기 · {book.pages.length}쪽
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 px-1.5 pb-1 pt-2.5">
                        <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-lg', THEME_BG[book.themeId] ?? 'from-lilac-soft to-sky-soft')}>
                          {theme.emoji}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-[15px] leading-tight text-ink">{book.title}</p>
                          <p className="mt-0.5 text-[10.5px] text-muted">{formatRelativeDay(book.createdAt)} 만든 동화책</p>
                        </div>
                        <span className="flex h-10 shrink-0 items-center gap-0.5 rounded-full bg-lilac-soft px-3.5 font-display text-xs text-lilac-deep transition group-active:scale-95">
                          읽기 <ChevronRight size={15} strokeWidth={2.8} />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}

        <p className="mt-5 text-center text-[11px] leading-relaxed text-muted">
          동화책은 이 기기 안에만 소중히 보관돼요 🔒
        </p>
      </div>
    </div>
  );
}
