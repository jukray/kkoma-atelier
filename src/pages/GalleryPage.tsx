import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, PawPrint, Pencil, Search, Sparkles, Trash2 } from 'lucide-react';
import type { DrawingOrigin, DrawingRecord } from '../types';
import { getTemplate } from '../domain/templates';
import { formatRelativeDay } from '../lib/utils';
import { playSfx } from '../lib/audio';
import { useApp } from '../store/AppContext';
import { EmptyState, Modal, PageHeader } from '../components/ui';
import { ParentGate } from '../components/ParentGate';

type Filter = 'all' | DrawingOrigin;

const FILTERS: { id: Filter; label: string; emoji: string }[] = [
  { id: 'all', label: '전체', emoji: '🖼️' },
  { id: 'follow', label: '따라 그리기', emoji: '✏️' },
  { id: 'template', label: '색칠놀이', emoji: '🎨' },
  { id: 'free', label: '자유 그림', emoji: '🖍️' }
];

const ORIGIN_LABEL: Record<DrawingOrigin, string> = { follow: '따라 그리기', template: '색칠놀이', free: '자유 그림' };

function cardBg(drawing: DrawingRecord): string {
  if (drawing.templateId) {
    return getTemplate(drawing.templateId)?.bg ?? 'from-butter-pale to-coral-pale';
  }
  return 'from-sky-pale via-lilac-pale to-berry-pale';
}

function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function GalleryPage() {
  const navigate = useNavigate();
  const { drawings, pets, deleteDrawing, toast } = useApp();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DrawingRecord | null>(null);
  const [gateOpen, setGateOpen] = useState(false);

  const selected = drawings.find((d) => d.id === selectedId) ?? null;

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return drawings.filter((d) => {
      if (filter !== 'all' && d.origin !== filter) return false;
      if (!q) return true;
      const tplName = getTemplate(d.templateId)?.name ?? '';
      return d.title.toLowerCase().includes(q) || tplName.toLowerCase().includes(q);
    });
  }, [drawings, filter, query]);

  const countFor = (f: Filter) => (f === 'all' ? drawings.length : drawings.filter((d) => d.origin === f).length);

  return (
    <div className="min-h-dvh bg-cream-fade">
      <div className="page pb-10">
        <PageHeader
          title="나의 그림"
          subtitle={`${drawings.length}개의 멋진 그림이 있어요`}
          backTo="/"
          right={
            <span className="chip bg-white text-muted">
              <Sparkles size={13} className="text-coral" /> {drawings.length}
            </span>
          }
        />

        <div className="relative mb-3">
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="그림 이름으로 찾아보세요"
            aria-label="그림 검색"
            className="field pl-11"
          />
        </div>

        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => {
                playSfx('tap');
                setFilter(f.id);
              }}
              className={`flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-4 font-display text-sm shadow-soft transition active:scale-95 ${
                filter === f.id ? 'bg-ink text-white' : 'bg-white text-ink'
              }`}
            >
              <span>{f.emoji}</span>
              {f.label}
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${filter === f.id ? 'bg-white/20' : 'bg-cream'}`}>
                {countFor(f.id)}
              </span>
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              emoji={drawings.length === 0 ? '🎨' : '🔍'}
              title={drawings.length === 0 ? '아직 저장한 그림이 없어요' : '찾는 그림이 없어요'}
              description={
                drawings.length === 0
                  ? '첫 번째 그림을 그리면 여기에 차곡차곡 모여요.'
                  : '다른 말로 찾아보거나 필터를 바꿔 볼까요?'
              }
              action={
                drawings.length === 0 ? (
                  <button className="btn-primary" onClick={() => navigate('/draw')}>
                    <Pencil size={18} /> 그림 그리러 가기
                  </button>
                ) : (
                  <button
                    className="btn-secondary"
                    onClick={() => {
                      setFilter('all');
                      setQuery('');
                    }}
                  >
                    전체 그림 보기
                  </button>
                )
              }
            />
          </div>
        ) : (
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {list.map((d) => {
              const linkedPet = d.petId ? pets.find((p) => p.id === d.petId) : undefined;
              return (
                <button
                  key={d.id}
                  onClick={() => {
                    playSfx('tap');
                    setSelectedId(d.id);
                  }}
                  className={`group relative overflow-hidden rounded-[1.75rem] border-2 border-white bg-gradient-to-br p-2.5 pb-3 text-left shadow-soft transition-all duration-150 active:translate-y-[2px] active:scale-[0.98] ${cardBg(d)}`}
                >
                  <div className="relative overflow-hidden rounded-[1.25rem] bg-white/60">
                    <div className="paper absolute inset-0 opacity-80" />
                    <img
                      src={d.rendered}
                      alt={d.title}
                      loading="lazy"
                      draggable={false}
                      className="relative aspect-square w-full object-contain p-1 drop-shadow-[0_6px_5px_rgba(78,59,54,0.14)]"
                    />
                    {d.petId ? (
                      <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 font-display text-[10px] text-mint-deep shadow-sm">
                        <PawPrint size={11} /> {linkedPet?.name ?? '펫'}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 truncate px-1 font-display text-[15px] text-ink">{d.title}</p>
                  <div className="mt-0.5 flex items-center justify-between gap-1 px-1 text-[10.5px] text-muted">
                    <span>{ORIGIN_LABEL[d.origin]}</span>
                    <span>{formatRelativeDay(d.createdAt)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 그림 자세히 보기 */}
      <Modal open={Boolean(selected)} onClose={() => setSelectedId(null)} title={selected?.title} emoji="🖼️">
        {selected ? (
          <>
            <div className={`flex items-center justify-center rounded-[1.75rem] bg-gradient-to-br p-4 ${cardBg(selected)}`}>
              <div className="paper relative flex aspect-square w-full max-w-[300px] items-center justify-center overflow-hidden rounded-[1.4rem] border-4 border-white shadow-soft">
                <img src={selected.rendered} alt={selected.title} className="h-full w-full object-contain p-2 drop-shadow-[0_8px_6px_rgba(78,59,54,0.16)]" />
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-[11px] text-muted">
              <span className="chip bg-cream">{ORIGIN_LABEL[selected.origin]}</span>
              {selected.templateId && getTemplate(selected.templateId) ? (
                <span className="chip bg-cream">{getTemplate(selected.templateId)?.name}</span>
              ) : null}
              <span className="chip bg-cream">{formatRelativeDay(selected.updatedAt)}</span>
              <span className="chip bg-cream">색 {selected.colorsUsed.length}가지</span>
              {selected.sparkle ? <span className="chip bg-lilac-soft text-lilac-deep">✨ 반짝이</span> : null}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                className="btn-primary"
                onClick={() => {
                  playSfx('tap');
                  setSelectedId(null);
                  navigate(`/draw/edit/${selected.id}`);
                }}
              >
                <Pencil size={19} /> 이어서 꾸미기
              </button>
              {selected.petId && pets.some((p) => p.id === selected.petId) ? (
                <button
                  className="btn-mint"
                  onClick={() => {
                    playSfx('tap');
                    const petId = selected.petId;
                    setSelectedId(null);
                    navigate(`/pets/${petId}`);
                  }}
                >
                  <PawPrint size={19} /> 펫 보러 가기
                </button>
              ) : (
                <button
                  className="btn-mint"
                  onClick={() => {
                    playSfx('tap');
                    const drawingId = selected.id;
                    setSelectedId(null);
                    navigate(`/pets/new/${drawingId}`);
                  }}
                >
                  <PawPrint size={19} /> 펫으로 만들기
                </button>
              )}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2.5">
              <button
                className="btn-secondary"
                onClick={() => {
                  playSfx('sparkle');
                  downloadDataUrl(selected.rendered, `${selected.title || '꼬마아틀리에'}.png`);
                  toast('그림을 기기에 저장했어요', '💾');
                }}
              >
                <Download size={18} /> 기기에 저장
              </button>
              <button
                className="btn-danger"
                onClick={() => {
                  playSfx('tap');
                  setDeleteTarget(selected);
                  setSelectedId(null);
                  setGateOpen(true);
                }}
              >
                <Trash2 size={18} /> 그림 삭제
              </button>
            </div>
            <p className="mt-2 text-center text-[11px] text-muted">삭제는 부모님 확인 후에만 할 수 있어요.</p>
          </>
        ) : null}
      </Modal>

      <ParentGate
        open={gateOpen}
        onClose={() => {
          setGateOpen(false);
          setDeleteTarget(null);
        }}
        onSuccess={() => {
          if (!deleteTarget) return;
          const target = deleteTarget;
          setDeleteTarget(null);
          void deleteDrawing(target.id).then(() => {
            toast(`‘${target.title}’ 그림을 지웠어요`, '🧹');
          });
        }}
        title="그림 삭제 확인"
        description="보호자 확인 후 그림을 삭제해요."
      />
    </div>
  );
}
