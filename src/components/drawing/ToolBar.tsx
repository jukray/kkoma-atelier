import { Check, Eraser, PaintBucket, Paintbrush, PenLine, Pencil, PencilLine } from 'lucide-react';
import type { ToolId } from '../../types';
import { playSfx } from '../../lib/audio';
import { cn } from '../../lib/utils';
import { isLightColor, PALETTE, TOOL_DEFS } from './tools';

const TOOL_ICONS: Record<ToolId, typeof Pencil> = {
  pencil: Pencil,
  marker: PenLine,
  crayon: PencilLine,
  brush: Paintbrush,
  eraser: Eraser,
  bucket: PaintBucket
};

export function ToolBar({
  tool,
  onToolChange,
  color,
  onColorChange,
  size,
  onSizeChange,
  opacity,
  onOpacityChange,
  recentColors
}: {
  tool: ToolId;
  onToolChange: (tool: ToolId) => void;
  color: string;
  onColorChange: (color: string) => void;
  size: number;
  onSizeChange: (size: number) => void;
  opacity: number;
  onOpacityChange: (opacity: number) => void;
  recentColors: string[];
}) {
  const activeHint = TOOL_DEFS.find((t) => t.id === tool)?.hint ?? '';
  return (
    <div className="mt-3 rounded-[1.75rem] border border-white bg-white/95 p-3 shadow-soft">
      <div className="grid grid-cols-6 gap-1.5">
        {TOOL_DEFS.map((t) => {
          const Icon = TOOL_ICONS[t.id];
          const active = tool === t.id;
          return (
            <button
              key={t.id}
              aria-pressed={active}
              aria-label={t.label}
              onClick={() => {
                playSfx('tap');
                onToolChange(t.id);
              }}
              className={cn(
                'flex min-h-[62px] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 transition-all duration-150 active:scale-95',
                active
                  ? 'bg-coral text-white shadow-[0_3px_0_#D9634C]'
                  : 'bg-cream text-ink hover:bg-coral-pale'
              )}
            >
              <Icon size={22} strokeWidth={2.5} />
              <span className="font-display text-[11px] leading-none">{t.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-2 flex items-center justify-between px-1 text-[11px] text-muted">
        <span>{activeHint}</span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-3.5 w-3.5 rounded-full border border-black/10"
            style={{ backgroundColor: color }}
          />
          {tool === 'eraser' ? '지우개' : tool === 'bucket' ? '콕 채우기' : `굵기 ${size} · 진하기 ${Math.round(opacity * 100)}%`}
        </span>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-3 rounded-2xl bg-cream/70 px-3 py-2.5">
        <label className="block">
          <span className="mb-1 flex items-center justify-between text-[11px] font-semibold text-muted">
            <span>굵기</span>
            <span>{size}</span>
          </span>
          <input
            type="range"
            min={8}
            max={80}
            step={2}
            value={size}
            onChange={(e) => onSizeChange(Number(e.target.value))}
            className="range-coral w-full"
            aria-label="붓 굵기"
          />
        </label>
        <label className="block">
          <span className="mb-1 flex items-center justify-between text-[11px] font-semibold text-muted">
            <span>투명도</span>
            <span>{Math.round(opacity * 100)}%</span>
          </span>
          <input
            type="range"
            min={0.2}
            max={1}
            step={0.05}
            value={opacity}
            onChange={(e) => onOpacityChange(Number(e.target.value))}
            className="range-coral w-full"
            aria-label="붓 투명도"
          />
        </label>
      </div>

      {recentColors.length > 0 ? (
        <div className="mt-3">
          <p className="mb-1.5 px-1 text-[11px] font-semibold text-muted">최근 쓴 색</p>
          <div className="flex flex-wrap gap-2">
            {recentColors.map((c) => (
              <button
                key={c}
                aria-label={`최근 색 ${c}`}
                onClick={() => {
                  playSfx('tap');
                  onColorChange(c);
                }}
                className={cn(
                  'h-9 w-9 rounded-full border-2 transition active:scale-90',
                  color.toUpperCase() === c.toUpperCase()
                    ? 'scale-110 border-coral ring-2 ring-coral/30'
                    : 'border-white shadow-[0_2px_6px_rgba(78,59,54,0.16)]'
                )}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-3">
        <p className="mb-1.5 px-1 text-[11px] font-semibold text-muted">색깔</p>
        <div className="grid grid-cols-8 gap-x-1.5 gap-y-2">
          {PALETTE.map((c) => {
            const selected = color.toUpperCase() === c.toUpperCase();
            return (
              <button
                key={c}
                aria-label={`색 ${c}`}
                aria-pressed={selected}
                onClick={() => {
                  playSfx('tap');
                  onColorChange(c);
                }}
                className={cn(
                  'relative flex aspect-square min-h-[38px] items-center justify-center rounded-full border-2 transition-all duration-100 active:scale-90',
                  selected
                    ? 'scale-110 border-coral shadow-[0_0_0_3px_rgba(255,139,115,0.25)]'
                    : 'border-white shadow-[0_2px_5px_rgba(78,59,54,0.14)]'
                )}
                style={{ backgroundColor: c }}
              >
                {selected ? (
                  <Check size={16} strokeWidth={3.4} className={isLightColor(c) ? 'text-ink' : 'text-white'} />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
