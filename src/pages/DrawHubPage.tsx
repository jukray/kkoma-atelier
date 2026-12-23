import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brush, Palette, PencilLine, Sparkles, Wand2 } from 'lucide-react';
import type { CategoryId, DrawTemplate } from '../types';
import { CATEGORIES, TEMPLATES, getCategory } from '../domain/templates';
import { getTemplatePreview } from '../lib/previews';
import { playSfx } from '../lib/audio';
import { cn } from '../lib/utils';
import { Modal, PageHeader } from '../components/ui';

const DIFFICULTY_LABEL: Record<number, string> = { 1: '쉬움', 2: '보통', 3: '도전' };

export function DrawHubPage() {
  const navigate = useNavigate();
  const [category, setCategory] = useState<CategoryId | 'all'>('all');
  const [selected, setSelected] = useState<DrawTemplate | null>(null);

  const list = useMemo(
    () => (category === 'all' ? TEMPLATES : TEMPLATES.filter((t) => t.category === category)),
    [category]
  );

  const activeCategory = category === 'all' ? null : getCategory(category);
  const selectedPreview = selected ? getTemplatePreview(selected, 'pastel', 560) : '';

  return (
    <div className="min-h-dvh bg-cream-fade">
      <div className="page pb-10">
        <PageHeader
          title="그림 그리기"
          subtitle="따라 그리고, 색칠하고, 자유롭게!"
          backTo="/"
          right={
            <span className="chip bg-white text-muted">
              <Sparkles size={13} className="text-coral" /> {TEMPLATES.length}가지
            </span>
          }
        />

        {/* 자유 그리기 배너 */}
        <button
          onClick={() => {
            playSfx('tap');
            navigate('/draw/free');
          }}
          className="group relative mb-3 flex min-h-[108px] w-full items-center gap-3 overflow-hidden rounded-[2rem] border-2 border-white bg-gradient-to-br from-[#CDEBFC] via-[#E3F4FF] to-[#D6F3E9] p-4 text-left shadow-card transition active:translate-y-[2px] active:scale-[0.99]"
        >
          <span className="pointer-events-none absolute -right-6 -top-8 h-24 w-24 rounded-full bg-white/45" />
          <span className="pointer-events-none absolute -bottom-10 left-24 h-24 w-24 rounded-full bg-white/30" />
          <span className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-[1.4rem] border-2 border-white bg-white/90 text-4xl shadow-soft">
            <span className="rotate-[-12deg] transition-transform group-active:rotate-0">🖍️</span>
            <span className="absolute -right-1.5 -top-1.5 text-lg">✨</span>
          </span>
          <span className="relative z-10 min-w-0 flex-1">
            <span className="flex items-center gap-1.5 font-display text-xl text-sky-deep">
              자유 그리기 <Brush size={18} />
            </span>
            <span className="mt-0.5 block text-xs leading-relaxed text-muted">
              하얀 종이에 내 마음대로 쓱쓱! 페인트통으로 콕 채워요.
            </span>
          </span>
          <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-sky-deep shadow-soft">
            <PencilLine size={20} />
          </span>
        </button>

        {/* 카테고리 */}
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          <button
            onClick={() => {
              playSfx('tap');
              setCategory('all');
            }}
            className={cn(
              'flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-4 font-display text-sm shadow-soft transition active:scale-95',
              category === 'all' ? 'bg-ink text-white' : 'bg-white text-ink'
            )}
          >
            <Sparkles size={15} /> 전체
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                playSfx('tap');
                setCategory(c.id);
              }}
              className={cn(
                'flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-4 font-display text-sm shadow-soft transition active:scale-95',
                category === c.id ? 'bg-ink text-white' : 'bg-white text-ink'
              )}
            >
              <span className="text-base">{c.emoji}</span>
              {c.name}
            </button>
          ))}
        </div>

        {activeCategory ? (
          <div className={cn('mt-3 flex items-center gap-2 rounded-2xl bg-gradient-to-r px-4 py-2.5', activeCategory.tint)}>
            <span className="text-xl">{activeCategory.emoji}</span>
            <p className="font-display text-sm text-ink">
              {activeCategory.name} <span className="ml-1 font-body text-xs text-muted">· {list.length}가지 그림</span>
            </p>
          </div>
        ) : (
          <p className="mt-3 px-1 text-xs text-muted">
            마음에 드는 그림을 골라 <b className="font-display text-ink">따라 그리기</b> 또는 <b className="font-display text-ink">색칠하기</b>를 시작해 보세요.
          </p>
        )}

        {/* 템플릿 그리드 */}
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {list.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                playSfx('tap');
                setSelected(t);
              }}
              className={cn(
                'group relative overflow-hidden rounded-[1.75rem] border-2 border-white bg-gradient-to-br p-2.5 pb-3 text-left shadow-soft transition-all duration-150 active:translate-y-[2px] active:scale-[0.98]',
                t.bg
              )}
            >
              <div className="relative overflow-hidden rounded-[1.25rem] bg-white/55">
                <img
                  src={getTemplatePreview(t, 'pastel', 360)}
                  alt={`${t.name} 그림`}
                  loading="lazy"
                  draggable={false}
                  className="aspect-square w-full object-contain p-1 drop-shadow-[0_6px_5px_rgba(78,59,54,0.12)] transition-transform duration-300 group-active:scale-95"
                />
                <span className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-base shadow-sm">
                  {t.emoji}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-1 px-1">
                <span className="truncate font-display text-[15px] text-ink">{t.name}</span>
                <span className="flex shrink-0 items-center gap-0.5" aria-label={`난이도 ${DIFFICULTY_LABEL[t.difficulty]}`}>
                  {[1, 2, 3].map((n) => (
                    <span
                      key={n}
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        n <= t.difficulty ? 'bg-coral' : 'bg-white/80'
                      )}
                    />
                  ))}
                </span>
              </div>
              <p className="mt-0.5 flex items-center gap-1 px-1 text-[10.5px] text-muted">
                <Wand2 size={11} /> {t.steps.length}단계 · {DIFFICULTY_LABEL[t.difficulty]}
              </p>
            </button>
          ))}
        </div>
        <p className="mt-5 text-center text-[11px] text-muted">
          모든 그림은 인터넷 없이도 그릴 수 있어요 🎨
        </p>
      </div>

      {/* 그림 선택 모달 */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.name} 어떻게 그릴까요?` : ''}
        emoji={selected?.emoji}
      >
        {selected ? (
          <>
            <div className={cn('flex items-center justify-center rounded-[1.75rem] bg-gradient-to-br p-2', selected.bg)}>
              <img
                src={selectedPreview}
                alt={`${selected.name} 미리보기`}
                className="aspect-square w-full max-w-[280px] object-contain drop-shadow-[0_8px_6px_rgba(78,59,54,0.14)]"
              />
            </div>
            <p className="mt-3 text-center text-sm leading-relaxed text-muted">{selected.description}</p>
            <div className="mt-2 flex items-center justify-center gap-2 text-[11px] text-muted">
              <span className="chip bg-cream">{selected.steps.length}단계</span>
              <span className="chip bg-cream">난이도 {DIFFICULTY_LABEL[selected.difficulty]}</span>
              <span className="chip bg-cream">AI 배색 4가지</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                className="btn-primary btn-lg flex-col gap-1 px-3 text-base"
                onClick={() => {
                  playSfx('tap');
                  const id = selected.id;
                  setSelected(null);
                  navigate(`/draw/follow/${id}`);
                }}
              >
                <PencilLine size={24} />
                따라 그리기
                <span className="font-body text-[10px] font-normal opacity-90">단계별 가이드와 함께</span>
              </button>
              <button
                className="btn-sky btn-lg flex-col gap-1 px-3 text-base"
                onClick={() => {
                  playSfx('tap');
                  const id = selected.id;
                  setSelected(null);
                  navigate(`/draw/color/${id}`);
                }}
              >
                <Palette size={24} />
                바로 색칠하기
                <span className="font-body text-[10px] font-normal opacity-90">밑그림에 색을 채워요</span>
              </button>
            </div>
            <p className="mt-3 text-center text-[11px] leading-relaxed text-muted">
              따라 그리기로 선을 그리면, 내가 그린 선이 그대로 남은 채 색칠놀이로 이어져요.
            </p>
          </>
        ) : null}
      </Modal>
    </div>
  );
}
