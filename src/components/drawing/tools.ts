import { useCallback, useEffect, useState } from 'react';
import type { StrokeTool, ToolId } from '../../types';

export const TOOL_DEFS: { id: ToolId; label: string; hint: string }[] = [
  { id: 'pencil', label: '연필', hint: '가볍게 슥삭' },
  { id: 'marker', label: '마커', hint: '선명하게 또렷' },
  { id: 'crayon', label: '크레용', hint: '알록달록 삐뚤빼뚤' },
  { id: 'brush', label: '붓', hint: '부드럽게 쓱쓱' },
  { id: 'eraser', label: '지우개', hint: '지우개로 싹싹' },
  { id: 'bucket', label: '페인트통', hint: '영역을 콕 채워요' }
];

export const STROKE_TOOLS: StrokeTool[] = ['pencil', 'marker', 'crayon', 'brush', 'eraser'];

export const PALETTE: string[] = [
  '#FF6B6B', '#FF8B73', '#FFB39E', '#FFD9CF', '#F27FA5', '#D45A83', '#FFC2DE', '#FFD166',
  '#FFE066', '#F6C453', '#FF9F43', '#F4C98B', '#FFE5B8', '#A8D672', '#7FD8C0', '#3FB39A',
  '#83E0D0', '#5CC8F0', '#72C2F2', '#3E9DD6', '#5B8DEF', '#8E7DFF', '#B9A4F2', '#D9CDF8',
  '#8F5F3B', '#B9805A', '#5B453F', '#8E7B74', '#D9D4CE', '#FFFFFF', '#2F2A3A', '#4A7C59'
];

export const DEFAULT_SIZES: Record<ToolId, number> = {
  pencil: 18,
  marker: 34,
  crayon: 36,
  brush: 46,
  eraser: 48,
  bucket: 34
};

const RECENT_KEY = 'kkoma.recentColors.v1';
const MAX_RECENT = 8;

function loadRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string').slice(0, MAX_RECENT);
  } catch {
    // ignore
  }
  return [];
}

/** 최근 사용한 색상(최대 8개)을 localStorage에 보관한다. */
export function useRecentColors(): [string[], (color: string) => void] {
  const [recent, setRecent] = useState<string[]>(() => loadRecent());

  useEffect(() => {
    const sync = () => setRecent(loadRecent());
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  const addRecent = useCallback((color: string) => {
    const upper = color.toUpperCase();
    setRecent((prev) => {
      const next = [upper, ...prev.filter((c) => c.toUpperCase() !== upper)].slice(0, MAX_RECENT);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  return [recent, addRecent];
}

/** 색 위에 놓이는 체크/테두리 대비를 위한 밝기 판별 */
export function isLightColor(hex: string): boolean {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return true;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return (r * 299 + g * 587 + b * 114) / 1000 > 190;
}
