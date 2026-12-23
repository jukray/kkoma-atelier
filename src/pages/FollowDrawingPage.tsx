import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Eye, Pause, Play, Repeat, RotateCcw } from 'lucide-react';
import type { Stroke } from '../types';
import { getTemplate, shapeLayerZ } from '../domain/templates';
import { INK_COLOR, LINE_WIDTH, renderStroke } from '../lib/artRenderer';
import { getTemplatePreview } from '../lib/previews';
import { clamp, uid } from '../lib/utils';
import { playSfx } from '../lib/audio';
import { useApp } from '../store/AppContext';
import { EmptyState, PageHeader, ProgressBar } from '../components/ui';

const CANVAS_SIZE = 1000;
/** 종이 배경색과 같게 채워서 이전 단계 도형이 자연스럽게 겹쳐 보이도록 한다 */
const PAPER_COLOR = '#FFFDF9';
/** 지금 그릴 단계는 살짝 따뜻한 색으로 강조 */
const STEP_FILL = '#FFF0DF';

export function FollowDrawingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { setDraft, toast } = useApp();
  const template = getTemplate(id);

  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [replayKey, setReplayKey] = useState(0);
  const [guideOpacity, setGuideOpacity] = useState(0.85);
  const [inkStrokes, setInkStrokes] = useState<Stroke[]>([]);
  const [liveTick, setLiveTick] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokeRef = useRef<Stroke | null>(null);
  const pointerRef = useRef<number | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  strokesRef.current = inkStrokes;

  const step = template?.steps[stepIndex];
  const totalSteps = template?.steps.length ?? 0;

  const redraw = useCallback((live?: Stroke | null) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const scale = canvas.width / 1000;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    for (const s of strokesRef.current) renderStroke(ctx, s);
    if (live) renderStroke(ctx, live);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }, []);

  useEffect(() => {
    redraw();
  }, [inkStrokes, redraw]);

  useEffect(() => {
    setStepIndex(0);
    setPlaying(true);
    setReplayKey((k) => k + 1);
    setInkStrokes([]);
  }, [template?.id]);

  const getPoint = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: clamp(((e.clientX - rect.left) / rect.width) * 1000, 0, 1000),
      y: clamp(((e.clientY - rect.top) / rect.height) * 1000, 0, 1000)
    };
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    pointerRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const point = getPoint(e);
    strokeRef.current = {
      id: uid('ink'),
      tool: 'marker',
      color: INK_COLOR,
      size: 24,
      opacity: 0.9,
      points: [point],
      kind: 'ink'
    };
    playSfx('paint');
    redraw(strokeRef.current);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const stroke = strokeRef.current;
    if (!stroke || pointerRef.current !== e.pointerId) return;
    e.preventDefault();
    const point = getPoint(e);
    const last = stroke.points[stroke.points.length - 1];
    if (Math.hypot(point.x - last.x, point.y - last.y) < 1.6) return;
    stroke.points.push(point);
    redraw(stroke);
    setLiveTick((t) => (t + 1) % 1000);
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
    setInkStrokes((prev) => [...prev, stroke]);
    setLiveTick((t) => t + 1);
  };

  const currentStepShapes = useMemo(() => step?.shapes ?? [], [step]);
  const previousShapes = useMemo(
    () => (template ? template.steps.slice(0, stepIndex).flatMap((s) => s.shapes) : []),
    [template, stepIndex]
  );
  // 레이어(그리기 순서)대로 정렬한다. 지금 단계의 도형은 애니메이션 대상으로 표시해 둔다.
  const guideEntries = useMemo(() => {
    const entries = [
      ...previousShapes.map((shape) => ({ shape, current: false, i: 0 })),
      ...currentStepShapes.map((shape, i) => ({ shape, current: true, i }))
    ];
    if (!template?.layers?.length) return entries;
    return entries
      .map((entry, index) => ({ ...entry, index, z: shapeLayerZ(template, entry.shape) }))
      .sort((a, b) => a.z - b.z || a.index - b.index);
  }, [previousShapes, currentStepShapes, template]);

  if (!template) {
    return (
      <div className="min-h-dvh bg-cream-fade">
        <div className="page py-6">
          <PageHeader title="따라 그리기" backTo="/draw" />
          <EmptyState
            emoji="🔍"
            title="그림을 찾을 수 없어요"
            description="그림 목록으로 돌아가 다시 골라 주세요."
            action={
              <button className="btn-primary" onClick={() => navigate('/draw')}>
                그림 고르러 가기
              </button>
            }
          />
        </div>
      </div>
    );
  }

  const goStep = (delta: number) => {
    playSfx('tap');
    const next = clamp(stepIndex + delta, 0, totalSteps - 1);
    setStepIndex(next);
    setPlaying(true);
  };

  const replay = () => {
    playSfx('tap');
    setPlaying(true);
    setReplayKey((k) => k + 1);
  };

  const finishFollow = () => {
    playSfx('success');
    setDraft({ templateId: template.id, origin: 'follow', strokes: inkStrokes });
    if (inkStrokes.length === 0) {
      toast('가이드 없이도 멋진 그림을 색칠해 볼 수 있어요!', '🖍️');
    }
    navigate('/draw/color/draft');
  };

  const isLast = stepIndex === totalSteps - 1;

  return (
    <div className="min-h-dvh bg-cream-fade">
      <div className="page pb-8">
        <PageHeader
          title={`${template.name} 따라 그리기`}
          subtitle={`${stepIndex + 1}단계 · ${step?.title ?? ''}`}
          backTo="/draw"
          right={
            <span className="chip bg-white text-ink">
              <span className="font-display">{stepIndex + 1}</span>
              <span className="text-muted">/ {totalSteps}</span>
            </span>
          }
        />

        <div className="mb-2 flex items-center gap-2 px-1">
          <ProgressBar value={((stepIndex + 1) / totalSteps) * 100} className="h-2.5" barClassName="bg-sky" />
          <span className="shrink-0 text-[11px] font-semibold text-muted">{Math.round(((stepIndex + 1) / totalSteps) * 100)}%</span>
        </div>

        <div className="relative overflow-hidden rounded-[2rem] border-4 border-white bg-paper shadow-card">
          <div className="paper absolute inset-0" />
          <div className="relative aspect-square w-full">
            {/* 가이드 레이어 */}
            <svg
              viewBox="0 0 1000 1000"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden
            >
              <g opacity={guideOpacity}>
                {guideEntries.map(({ shape, current, i }) =>
                  current ? (
                    <path
                      key={`c-${stepIndex}-${replayKey}-${shape.id}`}
                      d={shape.d}
                      pathLength={1}
                      fill={shape.region ? STEP_FILL : 'none'}
                      stroke={INK_COLOR}
                      strokeWidth={shape.width ?? LINE_WIDTH}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{
                        strokeDasharray: 1,
                        strokeDashoffset: 1,
                        animation: `guide-draw ${0.95 + (shape.region ? 0.25 : 0)}s ease-in-out ${0.15 + i * 0.62}s both, guide-fill ${0.95 + (shape.region ? 0.25 : 0)}s ease-in-out ${0.15 + i * 0.62}s both`,
                        animationPlayState: playing ? 'running' : 'paused'
                      }}
                    />
                  ) : (
                    <path
                      key={`p-${shape.id}`}
                      d={shape.d}
                      fill={shape.region ? PAPER_COLOR : 'none'}
                      stroke="rgba(142,123,116,0.5)"
                      strokeWidth={Math.max(6, (shape.width ?? LINE_WIDTH) * 0.7)}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )
                )}
              </g>
            </svg>

            {/* 아이가 따라 그리는 캔버스 */}
            <canvas
              ref={canvasRef}
              width={CANVAS_SIZE}
              height={CANVAS_SIZE}
              className="art-canvas absolute inset-0 h-full w-full"
              style={{ pointerEvents: 'auto' }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
            />

            {/* 시작 안내 */}
            {inkStrokes.length === 0 && liveTick === 0 ? (
              <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
                <span className="animate-bounce-soft rounded-full bg-ink/80 px-4 py-2 font-display text-xs text-white shadow-pop">
                  ☝️ 가이드 선을 따라 손가락으로 그려 보세요
                </span>
              </div>
            ) : null}
          </div>
        </div>

        {/* 단계 안내 말풍선 */}
        <div className="mt-3 flex items-start gap-3 rounded-3xl border border-white bg-white/95 p-3.5 shadow-soft">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl"
            style={{ backgroundColor: `${template.accent}22` }}
          >
            {template.emoji}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-base text-ink">
              <span className="mr-1.5 text-coral-deep">{stepIndex + 1}단계</span>
              {step?.title}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">{step?.hint}</p>
          </div>
        </div>

        {/* 가이드 재생 컨트롤 */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          <button
            onClick={() => {
              playSfx('tap');
              setPlaying((p) => !p);
            }}
            className={`btn-secondary btn-sm flex-col gap-0.5 py-2 ${playing ? 'bg-sky-pale' : ''}`}
            aria-label={playing ? '가이드 잠시 멈추기' : '가이드 계속 보기'}
          >
            {playing ? <Pause size={20} /> : <Play size={20} />}
            <span className="text-[11px]">{playing ? '잠시 멈춤' : '계속 보기'}</span>
          </button>
          <button onClick={replay} className="btn-secondary btn-sm flex-col gap-0.5 py-2" aria-label="가이드 다시 보기">
            <RotateCcw size={20} />
            <span className="text-[11px]">처음부터</span>
          </button>
          <button onClick={() => { playSfx('tap'); setStepIndex(stepIndex); setPlaying(true); setReplayKey((k) => k + 1); }} className="btn-secondary btn-sm flex-col gap-0.5 py-2" aria-label="이 단계 다시 그리기">
            <Repeat size={20} />
            <span className="text-[11px]">이 단계 반복</span>
          </button>
        </div>

        <div className="mt-2.5 flex items-center gap-3 rounded-2xl bg-white/80 px-4 py-2.5 shadow-soft">
          <Eye size={17} className="shrink-0 text-muted" />
          <span className="shrink-0 text-xs font-semibold text-muted">가이드 진하기</span>
          <input
            type="range"
            min={0.3}
            max={1}
            step={0.05}
            value={guideOpacity}
            onChange={(e) => setGuideOpacity(Number(e.target.value))}
            className="range-coral min-w-0 flex-1"
            aria-label="가이드 투명도"
          />
          <span className="w-8 shrink-0 text-right text-[11px] font-semibold text-muted">{Math.round(guideOpacity * 100)}%</span>
        </div>

        {/* 이전/다음 */}
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <button onClick={() => goStep(-1)} disabled={stepIndex === 0} className="btn-secondary btn-lg">
            <ChevronLeft size={22} /> 이전
          </button>
          {isLast ? (
            <button onClick={finishFollow} className="btn-primary btn-lg">
              다 그렸어요! <ChevronRight size={22} />
            </button>
          ) : (
            <button onClick={() => goStep(1)} className="btn-sky btn-lg">
              다음 단계 <ChevronRight size={22} />
            </button>
          )}
        </div>
        <p className="mt-2 text-center text-[11px] text-muted">
          다 그린 뒤에는 색칠놀이로 이어져요 · 내가 그린 선은 그대로 남아요
        </p>
        {isLast ? (
          <div className="mt-2 flex justify-center">
            <button onClick={finishFollow} className="btn-ghost btn-sm text-xs">
              <img src={getTemplatePreview(template, 'pastel', 64)} alt="" className="h-7 w-7 rounded-lg bg-white object-contain" />
              바로 색칠하러 가기
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
