import type { DrawTemplate, Point, Stroke, TemplateShape, ThemeId } from '../types';
import { allShapes, orderedShapes, templateRegions } from '../domain/templates';

export const ART_SIZE = 1000;
export const EXPORT_SIZE = 1400;
export const INK_COLOR = '#56433B';
export const LINE_WIDTH = 14;

const pathCache = new Map<string, Path2D>();
const silhouetteCache = new Map<string, Path2D>();
const regionPathCache = new Map<string, Path2D>();

export function getPath(d: string): Path2D {
  let p = pathCache.get(d);
  if (!p) {
    p = new Path2D(d);
    pathCache.set(d, p);
  }
  return p;
}

/** 색칠 영역의 실제 경로. 구멍(holes)이 있으면 안쪽이 비워진 복합 경로를 돌려준다. */
export function getRegionPath(shape: TemplateShape): Path2D {
  if (!shape.holes?.length) return getPath(shape.d);
  const key = `${shape.d}|${shape.holes.join('|')}`;
  let p = regionPathCache.get(key);
  if (!p) {
    p = new Path2D(shape.d);
    for (const hole of shape.holes) p.addPath(getPath(hole));
    regionPathCache.set(key, p);
  }
  return p;
}

/** 영역을 칠한다. 구멍이 있는 영역은 evenodd 규칙으로 안쪽을 남긴다. */
function fillRegionShape(ctx: CanvasRenderingContext2D, shape: TemplateShape, color: string): void {
  ctx.fillStyle = color;
  const path = getRegionPath(shape);
  if (shape.holes?.length) ctx.fill(path, 'evenodd');
  else ctx.fill(path);
}

/** 색칠 영역 전체를 합친 실루엣 Path2D (영역 보호 클리핑용) */
export function getSilhouette(template: DrawTemplate): Path2D {
  let p = silhouetteCache.get(template.id);
  if (!p) {
    p = new Path2D();
    for (const region of templateRegions(template)) {
      p.addPath(getPath(region.d));
    }
    silhouetteCache.set(template.id, p);
  }
  return p;
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seedStr: string) {
  let state = hashString(seedStr) || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function tracePath(ctx: CanvasRenderingContext2D, points: Point[], offsetX = 0, offsetY = 0, step = 1): void {
  const pts = step > 1 ? points.filter((_, i) => i % step === 0 || i === points.length - 1) : points;
  if (pts.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x + offsetX, pts[0].y + offsetY);
  if (pts.length === 1) {
    ctx.lineTo(pts[0].x + offsetX + 0.01, pts[0].y + offsetY);
    return;
  }
  if (pts.length === 2) {
    ctx.lineTo(pts[1].x + offsetX, pts[1].y + offsetY);
    return;
  }
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i].x + pts[i + 1].x) / 2 + offsetX;
    const my = (pts[i].y + pts[i + 1].y) / 2 + offsetY;
    ctx.quadraticCurveTo(pts[i].x + offsetX, pts[i].y + offsetY, mx, my);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last.x + offsetX, last.y + offsetY);
}

function drawBrush(ctx: CanvasRenderingContext2D, stroke: Stroke): void {
  const { points, size, color, opacity } = stroke;
  if (points.length === 0) return;
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = Math.min(1, opacity * 0.92);
  ctx.beginPath();
  if (points.length === 1) {
    ctx.arc(points[0].x, points[0].y, size * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  // 전체 길이 추정 후 균일 간격으로 리샘플링
  let total = 0;
  const segLen: number[] = [0];
  for (let i = 1; i < points.length; i++) {
    const d = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    total += d;
    segLen.push(total);
  }
  if (total < 0.5) {
    ctx.arc(points[0].x, points[0].y, size * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  const spacing = Math.max(1.4, size * 0.16);
  const count = Math.max(2, Math.ceil(total / spacing));
  let seg = 1;
  for (let i = 0; i <= count; i++) {
    const target = (i / count) * total;
    while (seg < points.length - 1 && segLen[seg] < target) seg++;
    const d0 = segLen[seg - 1];
    const d1 = segLen[seg] || d0 + 0.001;
    const t = Math.min(1, Math.max(0, (target - d0) / Math.max(0.001, d1 - d0)));
    const a = points[seg - 1];
    const b = points[seg];
    const x = a.x + (b.x - a.x) * t;
    const y = a.y + (b.y - a.y) * t;
    const progress = i / count;
    const taper = 0.58 + 0.42 * Math.sin(Math.PI * Math.min(1, Math.max(0, progress)));
    const pressure = a.p && a.p > 0 ? 0.75 + Math.min(0.35, a.p * 0.45) : 1;
    const r = (size / 2) * taper * pressure;
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
}

/** 스트로크 하나를 캔버스에 그린다. 캔버스는 1000×1000 논리 좌표계로 스케일되어 있어야 한다. */
export function renderStroke(ctx: CanvasRenderingContext2D, stroke: Stroke): void {
  const { points, tool, color, size, opacity } = stroke;
  if (points.length === 0) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  ctx.fillStyle = color;

  if (tool === 'eraser') {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.globalAlpha = 1;
    ctx.lineWidth = size * 1.35;
    tracePath(ctx, points);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (tool === 'brush') {
    ctx.restore();
    drawBrush(ctx, stroke);
    return;
  }

  if (tool === 'crayon') {
    const rng = makeRng(stroke.id);
    const width = size * 1.05;
    // 왁스 크레파스: 살짝 어긋난 두 번의 반투명 패스 + 알갱이
    ctx.globalAlpha = Math.min(1, opacity * 0.42);
    ctx.lineWidth = width * 0.82;
    tracePath(ctx, points, size * 0.12, -size * 0.08);
    ctx.stroke();
    tracePath(ctx, points, -size * 0.12, size * 0.08);
    ctx.stroke();
    ctx.globalAlpha = Math.min(1, opacity * 0.3);
    ctx.lineWidth = width * 0.45;
    tracePath(ctx, points);
    ctx.stroke();
    // 알갱이 점
    ctx.globalAlpha = Math.min(1, opacity * 0.26);
    const step = Math.max(1, Math.floor(points.length / 90));
    for (let i = 0; i < points.length; i += step) {
      const p = points[i];
      const dots = 2;
      for (let d = 0; d < dots; d++) {
        const ang = rng() * Math.PI * 2;
        const dist = rng() * width * 0.5;
        const r = width * (0.035 + rng() * 0.06);
        ctx.beginPath();
        ctx.arc(p.x + Math.cos(ang) * dist, p.y + Math.sin(ang) * dist, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  if (tool === 'pencil') {
    ctx.globalAlpha = Math.min(1, opacity * 0.88);
    ctx.lineWidth = Math.max(1.4, size * 0.4);
    tracePath(ctx, points);
    ctx.stroke();
    // 가는 흑연 결
    ctx.globalAlpha = Math.min(1, opacity * 0.25);
    ctx.lineWidth = Math.max(0.8, size * 0.16);
    tracePath(ctx, points, 0.8, 0.6);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // marker
  ctx.globalAlpha = Math.min(1, opacity);
  ctx.lineWidth = Math.max(2, size * 0.9);
  tracePath(ctx, points);
  ctx.stroke();
  ctx.restore();
}

export interface TemplateArtOptions {
  fills: Record<string, string>;
  strokes: Stroke[];
  sparkle?: boolean;
  themeId?: ThemeId;
}

function drawSparkles(ctx: CanvasRenderingContext2D, template: DrawTemplate, seedExtra = '') {
  const rng = makeRng(template.id + seedExtra);
  const colors = ['#FFFFFF', '#FFF3A6', '#FFE066', '#FFD1E8'];
  ctx.save();
  ctx.clip(getSilhouette(template));
  for (let i = 0; i < 14; i++) {
    const x = 190 + rng() * 620;
    const y = 180 + rng() * 650;
    const r = 7 + rng() * 13;
    const color = colors[Math.floor(rng() * colors.length)];
    ctx.globalAlpha = 0.55 + rng() * 0.35;
    ctx.fillStyle = color;
    // 네 갈래 반짝이
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
    ctx.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
    ctx.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
    ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
    ctx.fill();
  }
  ctx.restore();
}

function drawOutline(ctx: CanvasRenderingContext2D, shapes: TemplateShape[]): void {
  ctx.save();
  ctx.strokeStyle = INK_COLOR;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const shape of shapes) {
    const w = shape.width ?? LINE_WIDTH;
    if (w <= 0) continue;
    ctx.lineWidth = w;
    ctx.stroke(getPath(shape.d));
  }
  ctx.restore();
}

/** 도형 하나의 외곽선만 그린다 (레이어 순서 합성용). */
function drawShapeOutline(ctx: CanvasRenderingContext2D, shape: TemplateShape): void {
  const w = shape.width ?? LINE_WIDTH;
  if (w <= 0) return;
  ctx.save();
  ctx.strokeStyle = INK_COLOR;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = w;
  ctx.stroke(getPath(shape.d));
  ctx.restore();
}

function drawChildStrokes(
  ctx: CanvasRenderingContext2D,
  template: DrawTemplate,
  strokes: Stroke[],
  size: number
): void {
  if (strokes.length === 0) return;
  const layer = document.createElement('canvas');
  layer.width = size;
  layer.height = size;
  const lctx = layer.getContext('2d');
  if (!lctx) return;
  const scale = size / ART_SIZE;
  lctx.scale(scale, scale);
  const silhouette = getSilhouette(template);
  for (const stroke of strokes) {
    lctx.save();
    if (stroke.kind === 'color') {
      // 색칠 스트로크는 그림 바깥으로 나가지 않도록 실루엣 안쪽으로 보호한다.
      lctx.clip(silhouette);
    }
    renderStroke(lctx, stroke);
    lctx.restore();
  }
  ctx.drawImage(layer, 0, 0, size, size);
}

export interface ComposeOptions {
  size?: number;
  /** null이면 투명 배경(펫 컷아웃용) */
  background?: string | null;
}

/**
 * 템플릿 그림 전체를 합성한다.
 * 영역 채움 → 반짝이 → 외곽선 → 아이 스트로크(색칠 스트로크는 실루엣 클립) 순서.
 */
export function composeTemplateCanvas(
  template: DrawTemplate,
  art: TemplateArtOptions,
  opts: ComposeOptions = {}
): HTMLCanvasElement {
  const size = opts.size ?? EXPORT_SIZE;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.scale(size / ART_SIZE, size / ART_SIZE);

  if (opts.background) {
    ctx.fillStyle = opts.background;
    ctx.fillRect(0, 0, ART_SIZE, ART_SIZE);
  }

  // 1~3. 영역 채움 → 반짝이 → 외곽선.
  // 레이어가 정의된 템플릿은 레이어 순서대로 채움과 외곽선을 함께 그려
  // 앞 레이어가 뒤 레이어의 선을 자연스럽게 가리도록 한다.
  if (template.layers?.length) {
    for (const shape of orderedShapes(template)) {
      const color = shape.region ? art.fills[shape.id] : undefined;
      if (color) fillRegionShape(ctx, shape, color);
      drawShapeOutline(ctx, shape);
    }
    if (art.sparkle) drawSparkles(ctx, template, art.themeId ?? '');
  } else {
    for (const region of templateRegions(template)) {
      const color = art.fills[region.id];
      if (!color) continue;
      fillRegionShape(ctx, region, color);
    }
    if (art.sparkle) drawSparkles(ctx, template, art.themeId ?? '');
    drawOutline(ctx, allShapes(template));
  }

  // 4. 아이가 직접 그린 스트로크
  drawChildStrokes(ctx, template, art.strokes, size);

  return canvas;
}

export function renderTemplateDataURL(
  template: DrawTemplate,
  art: TemplateArtOptions,
  size = EXPORT_SIZE,
  background: string | null = null
): string {
  return composeTemplateCanvas(template, art, { size, background }).toDataURL('image/png');
}

/** 샘플/미리보기용: 테마 색으로 채운 그림 (스티커 배경 없음) */
export function renderSampleTemplate(
  template: DrawTemplate,
  themeId: ThemeId,
  size = EXPORT_SIZE
): string {
  const theme = template.themes.find((t) => t.id === themeId) ?? template.themes[0];
  const fills: Record<string, string> = {};
  for (const region of templateRegions(template)) {
    fills[region.id] = theme.colors[region.themeKey ?? 'main'];
  }
  return renderTemplateDataURL(
    template,
    { fills, strokes: [], sparkle: themeId === 'sparkle', themeId },
    size,
    null
  );
}

/** 자유 그리기 캔버스를 고화질 투명 PNG dataURL로 내보낸다. */
export function composeFreeDrawingExport(source: HTMLCanvasElement, size = EXPORT_SIZE): string {
  const out = document.createElement('canvas');
  out.width = size;
  out.height = size;
  const ctx = out.getContext('2d');
  if (!ctx) return source.toDataURL('image/png');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, size, size);
  return out.toDataURL('image/png');
}

/** 색상 목록에서 사용된 색상만 추출 */
export function collectColorsUsed(fills: Record<string, string>, strokes: Stroke[]): string[] {
  const set = new Set<string>();
  for (const c of Object.values(fills)) if (c) set.add(c.toUpperCase());
  for (const s of strokes) {
    if (s.tool !== 'eraser' && s.color) set.add(s.color.toUpperCase());
  }
  return Array.from(set);
}
