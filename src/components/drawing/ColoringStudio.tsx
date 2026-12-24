import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import {
  Eraser,
  Hand,
  Pencil,
  Redo2,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Undo2,
  Wand2,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import type { DrawTemplate, Stroke, ThemeId, ToolId } from '../../types';
import { templateRegions } from '../../domain/templates';
import {
  collectColorsUsed,
  composeTemplateCanvas,
  getRegionPath,
  getSilhouette,
  renderStroke,
  EXPORT_SIZE
} from '../../lib/artRenderer';
import { uid, clamp } from '../../lib/utils';
import { playSfx } from '../../lib/audio';
import { useApp } from '../../store/AppContext';
import { coloringProvider } from '../../services/ai';
import type { ColoringSuggestion } from '../../services/ai/types';
import { Modal, PageHeader } from '../ui';
import { ToolBar } from './ToolBar';
import { DEFAULT_SIZES, useRecentColors } from './tools';
import { cn } from '../../lib/utils';

const RENDER_SIZE = 1200;
const ZOOMS = [1, 1.5, 2];

interface Snapshot {
  fills: Record<string, string>;
  strokes: Stroke[];
  themeId?: ThemeId;
  sparkle: boolean;
}

export interface ColoringSavePayload {
  fills: Record<string, string>;
  strokes: Stroke[];
  themeId?: ThemeId;
  sparkle: boolean;
  rendered: string;
  colorsUsed: string[];
}

export function ColoringStudio({
  template,
  initialFills,
  initialStrokes,
  initialThemeId,
  initialSparkle,
  subtitle,
  onSave,
  backTo = '/draw'
}: {
  template: DrawTemplate;
  initialFills: Record<string, string>;
  initialStrokes: Stroke[];
  initialThemeId?: ThemeId;
  initialSparkle?: boolean;
  subtitle: string;
  onSave: (payload: ColoringSavePayload) => void | Promise<void>;
  backTo?: string;
}) {
  const { toast } = useApp();
  const [hist, setHist] = useState<{ list: Snapshot[]; index: number }>(() => ({
    list: [
      {
        fills: { ...initialFills },
        strokes: [...initialStrokes],
        themeId: initialThemeId,
        sparkle: Boolean(initialSparkle)
      }
    ],
    index: 0
  }));
  const history = hist.list;
  const hIndex = hist.index;
  const current = history[hIndex] ?? history[0];

  const [tool, setTool] = useState<ToolId>('marker');
  const [color, setColor] = useState('#FF8B73');
  const [size, setSize] = useState(DEFAULT_SIZES.marker);
  const [opacity, setOpacity] = useState(0.92);
  const [recent, addRecent] = useRecentColors();
  const [zoomIdx, setZoomIdx] = useState(0);
  const [panMode, setPanMode] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<ColoringSuggestion[]>([]);
  const [clearOpen, setClearOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const strokeRef = useRef<Stroke | null>(null);
  const pointerRef = useRef<number | null>(null);
  const movedRef = useRef(false);
  const zoom = ZOOMS[zoomIdx];
  const scrollRef = useRef<HTMLDivElement>(null);

  // 돋보기 배율이 바뀌면 그림 가운데가 보이도록 스크롤 위치를 맞춘다.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollLeft = Math.max(0, (el.scrollWidth - el.clientWidth) / 2);
    el.scrollTop = Math.max(0, (el.scrollHeight - el.clientHeight) / 2);
  }, [zoomIdx]);

  const silhouette = useMemo(() => getSilhouette(template), [template]);
  const regions = useMemo(() => templateRegions(template), [template]);

  // 현재 상태를 메인 캔버스에 합성
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const base = composeTemplateCanvas(
      template,
      { fills: current.fills, strokes: current.strokes, sparkle: current.sparkle, themeId: current.themeId },
      { size: RENDER_SIZE, background: null }
    );
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, RENDER_SIZE, RENDER_SIZE);
    ctx.drawImage(base, 0, 0);
  }, [template, current]);

  const commit = useCallback((next: Snapshot) => {
    setHist((prev) => {
      const arr = [...prev.list.slice(0, prev.index + 1), next].slice(-40);
      return { list: arr, index: arr.length - 1 };
    });
  }, []);

  const undo = () => {
    if (hIndex === 0) return;
    playSfx('tap');
    setHist((prev) => ({ ...prev, index: Math.max(0, prev.index - 1) }));
  };
  const redo = () => {
    if (hIndex >= history.length - 1) return;
    playSfx('tap');
    setHist((prev) => ({ ...prev, index: Math.min(prev.list.length - 1, prev.index + 1) }));
  };

  const chooseTool = (next: ToolId) => {
    setTool(next);
    setSize(DEFAULT_SIZES[next]);
    if (next === 'bucket' || next === 'eraser') setPanMode(false);
  };

  const clearOverlay = () => {
    const overlay = overlayRef.current;
    const ctx = overlay?.getContext('2d');
    if (overlay && ctx) ctx.clearRect(0, 0, overlay.width, overlay.height);
  };

  const drawLive = () => {
    const overlay = overlayRef.current;
    const ctx = overlay?.getContext('2d');
    if (!overlay || !ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, overlay.width, overlay.height);
    const stroke = strokeRef.current;
    if (!stroke || stroke.points.length === 0) return;
    const scale = overlay.width / 1000;
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    if (stroke.kind === 'color') ctx.clip(silhouette);
    if (stroke.tool === 'eraser') {
      // 지우개는 실제로 지우기 전에 미리보기로 지워질 자리를 비춰 준다.
      renderStroke(ctx, { ...stroke, tool: 'marker', color: '#FFFFFF', opacity: 0.55 });
      renderStroke(ctx, { ...stroke, tool: 'pencil', color: '#8A7566', opacity: 0.35 });
    } else {
      renderStroke(ctx, stroke);
    }
    ctx.restore();
  };

  const getPoint = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = overlayRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: clamp(((e.clientX - rect.left) / rect.width) * 1000, 0, 1000),
      y: clamp(((e.clientY - rect.top) / rect.height) * 1000, 0, 1000)
    };
  };

  const hitRegion = (x: number, y: number) => {
    const ctx = document.createElement('canvas').getContext('2d');
    if (!ctx) return undefined;
    for (let i = regions.length - 1; i >= 0; i--) {
      const region = regions[i];
      const path = getRegionPath(region);
      const hit = region.holes?.length ? ctx.isPointInPath(path, x, y, 'evenodd') : ctx.isPointInPath(path, x, y);
      if (hit) return region;
    }
    return undefined;
  };

  const fillAt = (x: number, y: number) => {
    const region = hitRegion(x, y);
    if (!region) {
      toast('그림 안쪽을 콕 눌러 주세요!', '🖌️');
      return;
    }
    if (current.fills[region.id]?.toUpperCase() === color.toUpperCase()) return;
    playSfx('bubble');
    addRecent(color);
    commit({
      ...current,
      fills: { ...current.fills, [region.id]: color },
      themeId: undefined
    });
  };

  const eraseFillAt = (x: number, y: number) => {
    const region = hitRegion(x, y);
    if (!region) return;
    if (!(region.id in current.fills)) return;
    playSfx('pop');
    const nextFills = { ...current.fills };
    delete nextFills[region.id];
    commit({ ...current, fills: nextFills, themeId: undefined });
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (panMode || saving) return;
    e.preventDefault();
    const point = getPoint(e);
    if (tool === 'bucket') {
      fillAt(point.x, point.y);
      return;
    }
    pointerRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    movedRef.current = false;
    strokeRef.current = {
      id: uid('stroke'),
      tool,
      color: tool === 'eraser' ? '#000000' : color,
      size,
      opacity: tool === 'eraser' ? 1 : opacity,
      points: [point],
      kind: 'color'
    };
    playSfx(tool === 'eraser' ? 'pop' : 'paint');
    drawLive();
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const stroke = strokeRef.current;
    if (!stroke || pointerRef.current !== e.pointerId) return;
    e.preventDefault();
    const point = getPoint(e);
    const last = stroke.points[stroke.points.length - 1];
    const dx = point.x - last.x;
    const dy = point.y - last.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1.6) return;
    if (dist > 12) movedRef.current = true;
    stroke.points.push(point);
    drawLive();
  };

  const finishStroke = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const stroke = strokeRef.current;
    if (!stroke || pointerRef.current !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    pointerRef.current = null;
    strokeRef.current = null;
    clearOverlay();

    if (stroke.tool === 'eraser' && !movedRef.current) {
      const p = stroke.points[0];
      eraseFillAt(p.x, p.y);
      return;
    }
    if (stroke.points.length === 0) return;
    if (stroke.tool !== 'eraser') addRecent(stroke.color);
    commit({ ...current, strokes: [...current.strokes, stroke] });
  };

  const applySuggestion = (s: ColoringSuggestion) => {
    const fills: Record<string, string> = {};
    for (const region of regions) {
      const key = region.themeKey ?? 'main';
      fills[region.id] = s.colors?.[key] ?? template.themes.find((t) => t.id === s.themeId)?.colors[key] ?? '#FFD166';
    }
    playSfx('sparkle');
    commit({
      ...current,
      fills,
      themeId: s.themeId,
      sparkle: s.themeId === 'sparkle'
    });
    setAiOpen(false);
    toast(`${s.name} 색을 입혔어요! 마음껏 바꿔도 좋아요`, s.emoji);
  };

  const aiReqRef = useRef(0);
  const openAi = async () => {
    const reqId = ++aiReqRef.current;
    setAiOpen(true);
    setAiLoading(true);
    try {
      const list = await coloringProvider.suggest(template);
      if (reqId !== aiReqRef.current) return;
      setSuggestions(list);
    } catch {
      if (reqId !== aiReqRef.current) return;
      setSuggestions([]);
    } finally {
      if (reqId === aiReqRef.current) setAiLoading(false);
    }
  };

  const toggleSparkle = () => {
    playSfx('sparkle');
    commit({ ...current, sparkle: !current.sparkle });
  };

  const doSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const rendered = composeTemplateCanvas(
        template,
        { fills: current.fills, strokes: current.strokes, sparkle: current.sparkle, themeId: current.themeId },
        { size: EXPORT_SIZE, background: null }
      ).toDataURL('image/png');
      await onSave({
        fills: current.fills,
        strokes: current.strokes,
        themeId: current.themeId,
        sparkle: current.sparkle,
        rendered,
        colorsUsed: collectColorsUsed(current.fills, current.strokes)
      });
      playSfx('success');
    } catch {
      toast('그림을 저장하지 못했어요. 다시 한 번 눌러 주세요.', '😢');
    } finally {
      setSaving(false);
    }
  };

  const cycleZoom = () => {
    playSfx('tap');
    const next = (zoomIdx + 1) % ZOOMS.length;
    setZoomIdx(next);
    if (ZOOMS[next] === 1) setPanMode(false);
  };

  const renderedCount = Object.keys(current.fills).length;

  return (
    <div className="min-h-dvh bg-cream-fade">
      <div className="page pb-10">
        <PageHeader
          title={`${template.name} 색칠놀이`}
          subtitle={subtitle}
          backTo={backTo}
          right={
            <span className="chip bg-white text-muted">
              <Sparkles size={13} className="text-coral" />
              {renderedCount}/{regions.length}
            </span>
          }
        />

        <div className="relative overflow-hidden rounded-[2rem] border-4 border-white bg-paper shadow-card">
          <div ref={scrollRef} className="art-canvas relative aspect-square w-full overflow-auto no-scrollbar" style={{ touchAction: panMode ? 'auto' : 'none' }}>
            <div className="relative aspect-square" style={{ width: `${zoom * 100}%` }}>
              <div className="paper absolute inset-0" />
              <canvas ref={canvasRef} width={RENDER_SIZE} height={RENDER_SIZE} className="absolute inset-0 h-full w-full" />
              <canvas
                ref={overlayRef}
                width={RENDER_SIZE}
                height={RENDER_SIZE}
                className="absolute inset-0 h-full w-full"
                style={{ pointerEvents: panMode ? 'none' : 'auto', touchAction: panMode ? 'auto' : 'none' }}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={finishStroke}
                onPointerCancel={finishStroke}
              />
            </div>
          </div>

          {/* 돋보기 & 이동 토글 */}
          <div className="pointer-events-none absolute right-2.5 top-2.5 flex flex-col items-end gap-2">
            <button
              onClick={cycleZoom}
              className="pointer-events-auto inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white bg-white/95 px-3 font-display text-xs text-ink shadow-soft active:scale-95"
            >
              {zoom === 1 ? <ZoomIn size={16} /> : <ZoomOut size={16} />}
              {zoom === 1 ? '돋보기' : `${zoom}배`}
            </button>
            {zoom > 1 ? (
              <button
                onClick={() => {
                  playSfx('tap');
                  setPanMode((p) => !p);
                }}
                className={cn(
                  'pointer-events-auto inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white px-3 font-display text-xs shadow-soft active:scale-95',
                  panMode ? 'bg-sky text-white' : 'bg-white/95 text-ink'
                )}
              >
                {panMode ? <Hand size={16} /> : <Pencil size={16} />}
                {panMode ? '그림 옮기는 중' : '그리기'}
              </button>
            ) : null}
          </div>

          {panMode ? (
            <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
              <span className="rounded-full bg-ink/75 px-4 py-1.5 text-xs text-white backdrop-blur">
                손가락으로 그림을 움직여 보세요
              </span>
            </div>
          ) : null}
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
          <button
            onClick={toggleSparkle}
            className={cn(
              'inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 font-display text-xs transition active:scale-95',
              current.sparkle ? 'bg-lilac text-white shadow-[0_3px_0_#8B70D8]' : 'bg-white text-muted shadow-soft'
            )}
          >
            <Sparkles size={15} />
            반짝이 {current.sparkle ? '켜짐' : '꺼짐'}
          </button>
          <span className="text-[11px] text-muted">
            {tool === 'bucket' ? '영역을 콕 누르면 색이 차요' : tool === 'eraser' ? '문지르면 색칠이 지워져요' : '손가락으로 그려 보세요'}
          </span>
        </div>

        <ToolBar
          tool={tool}
          onToolChange={chooseTool}
          color={color}
          onColorChange={setColor}
          size={size}
          onSizeChange={setSize}
          opacity={opacity}
          onOpacityChange={setOpacity}
          recentColors={recent}
        />

        <div className="mt-3 grid grid-cols-5 gap-2">
          <button aria-label="실행 취소" onClick={undo} disabled={hIndex === 0} className="btn-secondary btn-sm flex-col gap-0.5 px-2 py-2">
            <Undo2 size={20} />
            <span className="text-[11px]">되돌리기</span>
          </button>
          <button
            aria-label="다시 실행"
            onClick={redo}
            disabled={hIndex >= history.length - 1}
            className="btn-secondary btn-sm flex-col gap-0.5 px-2 py-2"
          >
            <Redo2 size={20} />
            <span className="text-[11px]">다시</span>
          </button>
          <button
            aria-label="모두 지우기"
            onClick={() => {
              playSfx('tap');
              setClearOpen(true);
            }}
            className="btn-secondary btn-sm flex-col gap-0.5 px-2 py-2"
          >
            <Trash2 size={20} />
            <span className="text-[11px]">모두 지우기</span>
          </button>
          <button
            aria-label="AI 자동 배색"
            onClick={() => {
              playSfx('tap');
              void openAi();
            }}
            className="btn-lilac btn-sm col-span-1 flex-col gap-0.5 px-2 py-2"
          >
            <Wand2 size={20} />
            <span className="text-[11px]">AI 배색</span>
          </button>
          <button
            aria-label="그림 저장하기"
            onClick={() => void doSave()}
            disabled={saving}
            className="btn-primary btn-sm col-span-1 flex-col gap-0.5 px-2 py-2"
          >
            <Save size={20} />
            <span className="text-[11px]">{saving ? '저장 중…' : '저장하기'}</span>
          </button>
        </div>
        {initialStrokes.length > 0 && current.strokes.length === 0 ? (
          <p className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-muted">
            <Eraser size={13} /> 따라 그린 선을 모두 지웠어요. 되돌리기로 살릴 수 있어요.
          </p>
        ) : null}
      </div>

      {/* AI 자동 배색 */}
      <Modal open={aiOpen} onClose={() => setAiOpen(false)} title="AI 자동 배색" emoji="🎨">
        <p className="mb-3 text-sm leading-relaxed text-muted">
          {template.name}에게 어울리는 색을 골라서 한 번에 칠해 줘요. 마음에 안 들면 언제든 되돌리거나 직접 바꿀 수 있어요.
        </p>
        {aiLoading ? (
          <div className="flex flex-col items-center gap-3 py-8">
            <div className="flex h-16 w-16 animate-wiggle items-center justify-center rounded-3xl bg-lilac-soft text-3xl">🎨</div>
            <p className="font-display text-sm text-muted">어울리는 색을 찾고 있어요…</p>
          </div>
        ) : suggestions.length === 0 ? (
          <div className="rounded-2xl bg-cream p-4 text-center text-sm text-muted">
            지금은 추천 색을 불러오지 못했어요. 직접 색칠해도 멋져요!
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {suggestions.map((s) => {
              const theme = template.themes.find((t) => t.id === s.themeId);
              const colors = s.colors ?? theme?.colors;
              const dots = colors ? [colors.main, colors.second, colors.accent, colors.light] : [];
              return (
                <button
                  key={s.themeId}
                  onClick={() => applySuggestion(s)}
                  className="rounded-3xl border-2 border-transparent bg-cream p-3 text-left transition hover:border-coral active:scale-[0.98]"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{s.emoji}</span>
                    <span className="font-display text-base text-ink">{s.name}</span>
                  </div>
                  <div className="mt-2 flex gap-1.5">
                    {dots.map((c, i) => (
                      <span
                        key={i}
                        className="h-6 w-6 rounded-full border-2 border-white shadow-sm"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-[11px] leading-snug text-muted">{s.description}</p>
                </button>
              );
            })}
          </div>
        )}
        <p className="mt-3 text-center text-[11px] text-muted">로컬에서 안전하게 추천해요 · 인터넷 없이도 동작해요</p>
      </Modal>

      {/* 모두 지우기 확인 */}
      <Modal open={clearOpen} onClose={() => setClearOpen(false)} title="색칠을 모두 지울까요?" emoji="🧽">
        <p className="text-sm leading-relaxed text-muted">
          칠한 색과 내가 그린 선이 모두 사라져요. 밑그림은 그대로 남아요. 지우고 나서도 ‘되돌리기’를 누르면 다시 살릴 수 있어요.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button className="btn-secondary" onClick={() => setClearOpen(false)}>
            <RotateCcw size={18} /> 그대로 둘래요
          </button>
          <button
            className="btn-danger"
            onClick={() => {
              playSfx('pop');
              commit({ fills: {}, strokes: [], themeId: undefined, sparkle: false });
              setClearOpen(false);
            }}
          >
            <Trash2 size={18} /> 모두 지우기
          </button>
        </div>
      </Modal>
    </div>
  );
}
