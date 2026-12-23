import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, Pencil, PawPrint, Save, Sparkles } from 'lucide-react';
import type { DrawingOrigin } from '../types';
import { getTemplate } from '../domain/templates';
import { playSfx } from '../lib/audio';
import { useApp } from '../store/AppContext';
import { Confetti, EmptyState, PageHeader } from '../components/ui';

const ORIGIN_LABEL: Record<DrawingOrigin, string> = { follow: '따라 그리기', template: '색칠놀이', free: '자유 그림' };

export function ArtworkCompletePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { drawings, pets, saveDrawing, toast } = useApp();
  const drawing = drawings.find((d) => d.id === id);
  const [title, setTitle] = useState(drawing?.title ?? '');
  const [savedTick, setSavedTick] = useState(false);

  useEffect(() => {
    setTitle(drawing?.title ?? '');
  }, [drawing?.id, drawing?.title]);

  if (!drawing) {
    return (
      <div className="min-h-dvh bg-cream-fade">
        <div className="page py-6">
          <PageHeader title="그림 완성" backTo="/gallery" />
          <EmptyState
            emoji="🖼️"
            title="그림을 찾을 수 없어요"
            description="갤러리에서 저장한 그림을 확인해 보세요."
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

  const template = getTemplate(drawing.templateId);
  const linkedPet = drawing.petId ? pets.find((p) => p.id === drawing.petId) : undefined;
  const bg = template?.bg ?? 'from-sky-pale via-lilac-pale to-berry-pale';

  const saveTitle = (silent = true): string => {
    const clean = title.trim() || `${template?.name ?? '자유'} 그림`;
    if (clean !== drawing.title) {
      saveDrawing({ ...drawing, title: clean, updatedAt: new Date().toISOString() });
      if (!silent) toast('그림 이름을 저장했어요', '💾');
    } else if (!silent) {
      toast('그림이 갤러리에 저장되어 있어요', '💾');
    }
    setTitle(clean);
    setSavedTick(true);
    window.setTimeout(() => setSavedTick(false), 1400);
    return clean;
  };

  return (
    <div className="min-h-dvh bg-cream-fade">
      <Confetti count={44} />
      <div className="page relative z-10 pb-10">
        <PageHeader title="그림 완성!" subtitle="정말 멋진 작품이에요" backTo="/gallery" />

        <div className="flex flex-col items-center text-center">
          <div className="relative inline-flex items-center gap-1.5 rounded-full bg-butter px-4 py-1.5 font-display text-sm text-ink shadow-[0_4px_0_#DBA633] animate-pop-in">
            <Sparkles size={16} /> 짜잔! 내 그림이 완성됐어요
          </div>
        </div>

        <div className={`relative mt-3 rounded-[2.25rem] border-2 border-white bg-gradient-to-br p-4 shadow-card ${bg}`}>
          <div className="paper relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-[1.75rem] border-4 border-white shadow-soft">
            <img
              src={drawing.rendered}
              alt={drawing.title}
              className="h-full w-full animate-pop-in object-contain p-3 drop-shadow-[0_10px_8px_rgba(78,59,54,0.18)]"
            />
            {drawing.sparkle ? (
              <>
                <span className="pointer-events-none absolute left-5 top-5 animate-twinkle text-2xl">✨</span>
                <span className="pointer-events-none absolute right-6 top-10 animate-twinkle text-xl" style={{ animationDelay: '.7s' }}>⭐</span>
              </>
            ) : null}
          </div>
          <span className="absolute -right-2 -top-2 -rotate-6 rounded-2xl bg-coral px-3 py-1 font-display text-xs text-white shadow-pop">
            멋진 작품 ★
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-[11px] text-muted">
          <span className="chip bg-white">{ORIGIN_LABEL[drawing.origin]}</span>
          {template ? <span className="chip bg-white">{template.emoji} {template.name}</span> : null}
          <span className="chip bg-white">색 {drawing.colorsUsed.length}가지</span>
          <span className="chip bg-white">획 {drawing.strokes.length + (drawing.strokeLog?.length ?? 0)}</span>
        </div>

        {/* 이름 짓기 */}
        <div className="mt-4 rounded-[1.75rem] border border-white bg-white/95 p-4 shadow-soft">
          <label htmlFor="art-title" className="flex items-center gap-1.5 font-display text-sm text-ink">
            <Pencil size={16} className="text-coral-deep" /> 그림에 멋진 이름을 붙여 주세요
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="art-title"
              value={title}
              onChange={(e) => setTitle(e.target.value.slice(0, 28))}
              onBlur={() => saveTitle(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  (e.target as HTMLInputElement).blur();
                }
              }}
              placeholder={`${template?.name ?? '자유'} 그림`}
              maxLength={28}
              className="field min-w-0 flex-1"
            />
            <button
              aria-label="그림 이름 저장"
              onClick={() => {
                playSfx('tap');
                saveTitle(false);
              }}
              className={`btn btn-sm shrink-0 px-4 ${savedTick ? 'bg-mint text-[#164A40]' : 'bg-cream text-muted'}`}
            >
              {savedTick ? <Check size={20} /> : <Save size={19} />}
            </button>
          </div>
          <p className="mt-1.5 text-[11px] text-muted">이름을 비워 두면 기본 이름으로 저장돼요.</p>
        </div>

        {/* 다음 행동 */}
        <div className="mt-4 grid gap-2.5">
          {linkedPet ? (
            <>
              <button
                className="btn-mint btn-lg"
                onClick={() => {
                  playSfx('sparkle');
                  saveTitle(true);
                  navigate(`/pets/${linkedPet.id}`);
                }}
              >
                <PawPrint size={22} /> {linkedPet.name} 보러 가기
              </button>
              <button
                className="btn-secondary"
                onClick={() => {
                  playSfx('tap');
                  saveTitle(true);
                  navigate(`/pets/new/${drawing.id}`);
                }}
              >
                <PawPrint size={19} /> 이 그림으로 새 펫 만들기
              </button>
            </>
          ) : (
            <button
              className="btn-primary btn-lg"
              onClick={() => {
                playSfx('sparkle');
                saveTitle(true);
                navigate(`/pets/new/${drawing.id}`);
              }}
            >
              <PawPrint size={22} /> 이 그림으로 펫 만들기!
            </button>
          )}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              className="btn-secondary"
              onClick={() => {
                playSfx('tap');
                saveTitle(true);
                navigate(`/draw/edit/${drawing.id}`);
              }}
            >
              <Pencil size={19} /> 이어서 꾸미기
            </button>
            <button
              className="btn-secondary"
              onClick={() => {
                playSfx('tap');
                saveTitle(false);
                navigate('/gallery');
              }}
            >
              <Save size={19} /> 갤러리에 저장
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
