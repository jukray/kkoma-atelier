import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Redo2, Save, Trash2, Undo2 } from 'lucide-react';
import type { DrawingRecord, Stroke, StrokeTool, ToolId } from '../types';
import { composeFreeDrawingExport, renderStroke } from '../lib/artRenderer';
import { floodFill } from '../lib/raster';
import { loadImage } from '../lib/cutout';
import { clamp, uid } from '../lib/utils';
import { playSfx } from '../lib/audio';
import { useApp } from '../store/AppContext';
import { Modal, PageHeader, ProgressBar } from '../components/ui';
import { ToolBar } from '../components/drawing/ToolBar';
import { DEFAULT_SIZES, useRecentColors } from '../components/drawing/tools';

const RES = 1200;
const MAX_HISTORY = 18;

export function FreeDrawingPage({ existing }: { existing?: DrawingRecord }) {
  const navigate = useNavigate();
  const { saveDrawing, toast } = useApp();
  const [tool, setTool] = useState<ToolId>('marker');
  const [color, setColor] = useState('#FF8B73');
  const [size, setSize] = useState(DEFAULT_SIZES.marker);
  const [opacity, setOpacity] = useState(0.92);
  const [recent, addRecent] = useRecentColors();
  const [hIndex, setHIndex] = useState(0);
  const [historyLen, setHistoryLen] = useState(1);
  const [busy, setBusy] = useState(Boolean(existing));
  const [clearOpen, setClearOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasContent, setHasContent] = useState(Boolean(existing));
  const [logCount, setLogCount] = useState(existing?.strokeLog?.length ?? 0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const baseRef = useRef<HTMLCanvasElement | null>(null);
  const strokeRef = useRef<Stroke | null>(null);
  const pointerRef = useRef<number | null>(null);
  const historyRef = useRef<string[]>([]);
  // 스냅샷마다 그 시점의 획 기록과 내용 유무를 함께 보관한다.
  // (되돌리기 후 저장했을 때 되돌린 획이 저장 데이터에 남지 않도록)
  const logHistoryRef = useRef<Stroke[][]>([]);
  const contentHistoryRef = useRef<boolean[]>([]);
  const hIndexRef = useRef(0);
  hIndexRef.current = hIndex;
  const strokeLogRef = useRef<Stroke[]>(existing?.strokeLog ?? []);
  const usedColorsRef = useRef<Set<string>>(new Set(existing?.colorsUsed ?? []));

  const pushHistory = useCallback((dataUrl: string, content: boolean) => {
    const keep = hIndexRef.current + 1;
    const next = [...historyRef.current.slice(0, keep), dataUrl].slice(-MAX_HISTORY);
    const nextLogs = [...logHistoryRef.current.slice(0, keep), [...strokeLogRef.current]].slice(-MAX_HISTORY);
    const nextContent = [...contentHistoryRef.current.slice(0, keep), content].slice(-MAX_HISTORY);
    historyRef.current = next;
    logHistoryRef.current = nextLogs;
    contentHistoryRef.current = nextContent;
    hIndexRef.current = next.length - 1;
    setHIndex(next.length - 1);
    setHistoryLen(next.length);
  }, []);

  const applyHistoryAt = (target: number) => {
    strokeLogRef.current = [...(logHistoryRef.current[target] ?? [])];
    setLogCount(strokeLogRef.current.length);
    setHasContent(contentHistoryRef.current[target] ?? true);
  };

  const restoreSnapshot = useCallback(async (dataUrl: string) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    setBusy(true);
    try {
      const img = await loadImage(dataUrl);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, RES, RES);
      ctx.drawImage(img, 0, 0, RES, RES);
    } catch {
      toast('되돌릴 그림을 불러오지 못했어요.', '😢');
    } finally {
      setBusy(false);
    }
  }, [toast]);

  // 초기 캔버스 준비
  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const base = document.createElement('canvas');
    base.width = RES;
    base.height = RES;
    baseRef.current = base;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, RES, RES);
    (async () => {
      if (existing?.rendered) {
        try {
          const img = await loadImage(existing.rendered);
          if (cancelled) return;
          ctx.drawImage(img, 0, 0, RES, RES);
        } catch {
          // ignore
        }
      }
      if (cancelled) return;
      const initial = canvas.toDataURL('image/png');
      const initialHasContent = Boolean(existing?.rendered);
      historyRef.current = [initial];
      logHistoryRef.current = [[...strokeLogRef.current]];
      contentHistoryRef.current = [initialHasContent];
      hIndexRef.current = 0;
      setHIndex(0);
      setHistoryLen(1);
      setHasContent(initialHasContent);
      setBusy(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [existing?.rendered]);

  const getPoint = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: clamp(((e.clientX - rect.left) / rect.width) * 1000, 0, 1000),
      y: clamp(((e.clientY - rect.top) / rect.height) * 1000, 0, 1000)
    };
  };

  const drawStrokeOverBase = (stroke: Stroke) => {
    const canvas = canvasRef.current;
    const base = baseRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !base || !ctx) return;
    const scale = RES / 1000;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, RES, RES);
    ctx.drawImage(base, 0, 0);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    renderStroke(ctx, stroke);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (busy || saving) return;
    e.preventDefault();
    const point = getPoint(e);
    if (tool === 'bucket') {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const changed = floodFill(canvas, (point.x / 1000) * RES, (point.y / 1000) * RES, color);
      if (changed) {
        playSfx('bubble');
        addRecent(color);
        usedColorsRef.current.add(color.toUpperCase());
        setHasContent(true);
        pushHistory(canvas.toDataURL('image/png'), true);
      }
      return;
    }
    pointerRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const base = baseRef.current;
    const ctx = canvasRef.current?.getContext('2d');
    if (base && ctx) {
      const bctx = base.getContext('2d');
      if (bctx) {
        bctx.setTransform(1, 0, 0, 1, 0, 0);
        bctx.clearRect(0, 0, RES, RES);
        bctx.drawImage(canvasRef.current as HTMLCanvasElement, 0, 0);
      }
    }
    const stroke: Stroke = {
      id: uid('stroke'),
      tool: tool as StrokeTool,
      color: tool === 'eraser' ? '#000000' : color,
      size,
      opacity: tool === 'eraser' ? 1 : opacity,
      points: [point],
      kind: 'color'
    };
    strokeRef.current = stroke;
    playSfx(tool === 'eraser' ? 'pop' : 'paint');
    drawStrokeOverBase(stroke);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const stroke = strokeRef.current;
    if (!stroke || pointerRef.current !== e.pointerId) return;
    e.preventDefault();
    const point = getPoint(e);
    const last = stroke.points[stroke.points.length - 1];
    if (Math.hypot(point.x - last.x, point.y - last.y) < 1.5) return;
    stroke.points.push(point);
    drawStrokeOverBase(stroke);
  };

  const finishStroke = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const stroke = strokeRef.current;
    const canvas = canvasRef.current;
    if (!stroke || !canvas || pointerRef.current !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    pointerRef.current = null;
    strokeRef.current = null;
    strokeLogRef.current.push(stroke);
    if (stroke.tool !== 'eraser') {
      addRecent(stroke.color);
      usedColorsRef.current.add(stroke.color.toUpperCase());
    }
    setLogCount(strokeLogRef.current.length);
    setHasContent(true);
    pushHistory(canvas.toDataURL('image/png'), true);
  };

  const undo = async () => {
    if (busy || hIndexRef.current <= 0) return;
    playSfx('tap');
    const target = hIndexRef.current - 1;
    hIndexRef.current = target;
    setHIndex(target);
    applyHistoryAt(target);
    await restoreSnapshot(historyRef.current[target]);
  };

  const redo = async () => {
    if (busy || hIndexRef.current >= historyRef.current.length - 1) return;
    playSfx('tap');
    const target = hIndexRef.current + 1;
    hIndexRef.current = target;
    setHIndex(target);
    applyHistoryAt(target);
    await restoreSnapshot(historyRef.current[target]);
  };

  const clearAll = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, RES, RES);
    strokeLogRef.current = [];
    setLogCount(0);
    setHasContent(false);
    pushHistory(canvas.toDataURL('image/png'), false);
    setClearOpen(false);
    playSfx('pop');
  };

  const save = async () => {
    const canvas = canvasRef.current;
    if (!canvas || saving || busy) return;
    if (!hasContent) {
      toast('먼저 종이에 그림을 그려 주세요!', '🖍️');
      return;
    }
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const rendered = composeFreeDrawingExport(canvas, 1400);
      const id = existing?.id ?? uid('draw');
      const record: DrawingRecord = {
        id,
        title: existing?.title ?? '자유 그림',
        origin: existing?.origin ?? 'free',
        templateId: existing?.templateId,
        themeId: existing?.themeId,
        fills: existing?.fills ?? {},
        strokes: existing?.strokes ?? [],
        strokeLog: [...strokeLogRef.current],
        sparkle: existing?.sparkle ?? false,
        rendered,
        colorsUsed: Array.from(usedColorsRef.current),
        petId: existing?.petId,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now
      };
      saveDrawing(record);
      playSfx('success');
      navigate(`/draw/complete/${id}`, { replace: true });
    } catch {
      toast('그림을 저장하지 못했어요. 다시 한 번 눌러 주세요.', '😢');
    } finally {
      setSaving(false);
    }
  };

  const chooseTool = (next: ToolId) => {
    setTool(next);
    setSize(DEFAULT_SIZES[next]);
  };

  return (
    <div className="min-h-dvh bg-cream-fade">
      <div className="page pb-10">
        <PageHeader
          title={existing ? '자유 그림 이어 그리기' : '자유 그리기'}
          subtitle={existing ? '더 멋지게 꾸며 볼까요?' : '내 마음대로 쓱쓱 그려요'}
          backTo={existing ? '/gallery' : '/draw'}
          right={
            <span className="chip bg-white text-muted">
              <span className="inline-block h-2 w-2 rounded-full bg-mint" />
              {logCount}획
            </span>
          }
        />

        <div className="overflow-hidden rounded-[2rem] border-4 border-white bg-paper shadow-card">
          <div className="art-canvas relative aspect-square w-full">
            <div className="paper absolute inset-0" />
            <canvas
              ref={canvasRef}
              width={RES}
              height={RES}
              className="absolute inset-0 h-full w-full"
              style={{ touchAction: 'none' }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
            />
            {busy ? (
              <div className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-[1px]">
                <span className="rounded-full bg-white px-4 py-2 font-display text-sm text-muted shadow-soft">그림을 펼치는 중…</span>
              </div>
            ) : null}
            {!hasContent && !busy ? (
              <div className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col items-center gap-2 text-center">
                <span className="text-5xl opacity-60">🖍️</span>
                <span className="rounded-full bg-white/80 px-4 py-1.5 font-display text-xs text-muted">
                  여기에 마음껏 그려 보세요
                </span>
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between rounded-2xl bg-white/80 px-4 py-2 text-[11px] text-muted shadow-soft">
          <span>{tool === 'bucket' ? '닫힌 선 안을 콕 누르면 색이 차요' : tool === 'eraser' ? '지우개로 문질러 지워요' : '손가락으로 자유롭게 그려요'}</span>
          <span className="inline-flex items-center gap-2">
            <span className="inline-block h-3.5 w-3.5 rounded-full border border-black/10" style={{ backgroundColor: color }} />
            {size} / {Math.round(opacity * 100)}%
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

        <div className="mt-3 grid grid-cols-4 gap-2">
          <button onClick={() => void undo()} disabled={hIndex <= 0 || busy} className="btn-secondary btn-sm flex-col gap-0.5 px-2 py-2">
            <Undo2 size={20} />
            <span className="text-[11px]">되돌리기</span>
          </button>
          <button onClick={() => void redo()} disabled={hIndex >= historyLen - 1 || busy} className="btn-secondary btn-sm flex-col gap-0.5 px-2 py-2">
            <Redo2 size={20} />
            <span className="text-[11px]">다시</span>
          </button>
          <button
            onClick={() => {
              playSfx('tap');
              setClearOpen(true);
            }}
            disabled={!hasContent}
            className="btn-secondary btn-sm flex-col gap-0.5 px-2 py-2"
          >
            <Trash2 size={20} />
            <span className="text-[11px]">모두 지우기</span>
          </button>
          <button onClick={() => void save()} disabled={saving || busy} className="btn-primary btn-sm flex-col gap-0.5 px-2 py-2">
            <Save size={20} />
            <span className="text-[11px]">{saving ? '저장 중…' : '저장하기'}</span>
          </button>
        </div>
        <div className="mt-2 px-1">
          <ProgressBar value={Math.min(100, (hIndex + 1) * 8)} className="h-1.5" barClassName="bg-mint" />
        </div>
      </div>

      <Modal open={clearOpen} onClose={() => setClearOpen(false)} title="종이를 모두 비울까요?" emoji="🧽">
        <p className="text-sm leading-relaxed text-muted">지금까지 그린 내용이 모두 사라져요. ‘되돌리기’로 다시 살릴 수 있어요.</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button className="btn-secondary" onClick={() => setClearOpen(false)}>
            그대로 둘래요
          </button>
          <button className="btn-danger" onClick={clearAll}>
            <Trash2 size={18} /> 모두 지우기
          </button>
        </div>
      </Modal>
    </div>
  );
}
