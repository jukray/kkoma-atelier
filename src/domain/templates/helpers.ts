import type { TemplateShape, TemplateStep, ThemeKey } from '../../types';

// SVG path helpers (1000 × 1000 좌표계, 시계 방향 = 채우기 규칙이 안정적)
const n = (v: number) => +v.toFixed(1);

export function circleD(cx: number, cy: number, r: number): string {
  return `M ${n(cx)} ${n(cy - r)} A ${r} ${r} 0 1 1 ${n(cx)} ${n(cy + r)} A ${r} ${r} 0 1 1 ${n(cx)} ${n(cy - r)} Z`;
}

export function ellipseD(cx: number, cy: number, rx: number, ry: number, rot = 0): string {
  const rad = (rot * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const top = { x: cx + ry * sin, y: cy - ry * cos };
  const bottom = { x: cx - ry * sin, y: cy + ry * cos };
  return `M ${n(top.x)} ${n(top.y)} A ${rx} ${ry} ${rot} 1 1 ${n(bottom.x)} ${n(bottom.y)} A ${rx} ${ry} ${rot} 1 1 ${n(top.x)} ${n(top.y)} Z`;
}

export function roundRectD(x: number, y: number, w: number, h: number, r: number): string {
  const rr = Math.min(r, w / 2, h / 2);
  return [
    `M ${n(x + rr)} ${n(y)}`,
    `H ${n(x + w - rr)}`,
    `Q ${n(x + w)} ${n(y)} ${n(x + w)} ${n(y + rr)}`,
    `V ${n(y + h - rr)}`,
    `Q ${n(x + w)} ${n(y + h)} ${n(x + w - rr)} ${n(y + h)}`,
    `H ${n(x + rr)}`,
    `Q ${n(x)} ${n(y + h)} ${n(x)} ${n(y + h - rr)}`,
    `V ${n(y + rr)}`,
    `Q ${n(x)} ${n(y)} ${n(x + rr)} ${n(y)} Z`
  ].join(' ');
}

/** 한 템플릿 안에서 도형을 만들 때 쓰는 작은 DSL */
export function makeKit() {
  const kit = {
    /** 닫힌 색칠 영역 */
    R(id: string, d: string, themeKey: ThemeKey, width?: number): TemplateShape {
      return { id, d, region: true, themeKey, width };
    },
    /** 선 전용 도형 */
    L(id: string, d: string, width = 12): TemplateShape {
      return { id, d, width };
    },
    c(id: string, cx: number, cy: number, r: number, themeKey: ThemeKey, width?: number) {
      return kit.R(id, circleD(cx, cy, r), themeKey, width);
    },
    e(
      id: string,
      cx: number,
      cy: number,
      rx: number,
      ry: number,
      themeKey: ThemeKey,
      rot = 0,
      width?: number
    ) {
      return kit.R(id, ellipseD(cx, cy, rx, ry, rot), themeKey, width);
    },
    rr(
      id: string,
      x: number,
      y: number,
      w: number,
      h: number,
      r: number,
      themeKey: ThemeKey,
      width?: number
    ) {
      return kit.R(id, roundRectD(x, y, w, h, r), themeKey, width);
    }
  };
  return kit;
}

/**
 * 단계별 기본 레이어와 도형별 예외 레이어를 한 번에 적용한다.
 * 레이어는 '그리기 순서'만 정하고, 색칠 영역(region)과는 무관하다.
 */
export function applyLayers(
  steps: TemplateStep[],
  layerByStep: string[],
  overrides: Record<string, string> = {}
): TemplateStep[] {
  return steps.map((step, i) => ({
    ...step,
    shapes: step.shapes.map((shape) => ({ ...shape, layer: overrides[shape.id] ?? layerByStep[i] }))
  }));
}

/** SVG 아이콘/장식용 별 path (단순 5각 별) */
export function starD(cx: number, cy: number, outer: number, inner = outer * 0.46): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${n(cx + Math.cos(a) * r)} ${n(cy + Math.sin(a) * r)}`);
  }
  return `M ${pts.join(' L ')} Z`;
}
