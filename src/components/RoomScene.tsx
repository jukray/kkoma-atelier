import { useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import type { PetMood, PetRecord, PlacedFurniture, RoomState } from '../types';
import { getFurniture, getRoomTheme, getLighting } from '../domain/furniture';
import { getStage } from '../domain/pets';
import { clamp, cn } from '../lib/utils';
import { PetSprite } from './PetSprite';

function patternStyle(pattern: 'dots' | 'leaves' | 'stars' | 'arches'): CSSProperties {
  switch (pattern) {
    case 'dots':
      return {
        backgroundImage: 'radial-gradient(rgba(255,255,255,0.7) 2.4px, transparent 2.8px)',
        backgroundSize: '26px 26px'
      };
    case 'leaves':
      return {
        backgroundImage:
          'radial-gradient(ellipse at 30% 30%, rgba(255,255,255,0.55) 0 4px, transparent 5px), radial-gradient(ellipse at 70% 70%, rgba(127,216,192,0.35) 0 6px, transparent 7px)',
        backgroundSize: '46px 46px'
      };
    case 'stars':
      return {
        backgroundImage:
          'radial-gradient(circle, rgba(255,255,255,0.85) 0 1.8px, transparent 2.2px), radial-gradient(circle, rgba(255,224,138,0.7) 0 2.6px, transparent 3px)',
        backgroundSize: '44px 44px, 70px 70px',
        backgroundPosition: '0 0, 22px 18px'
      };
    case 'arches':
      return {
        backgroundImage:
          'repeating-linear-gradient(90deg, rgba(255,255,255,0.35) 0 2px, transparent 2px 38px)',
        backgroundSize: '38px 100%'
      };
  }
}

export function RoomScene({
  room,
  pet,
  petMood = 'idle',
  petPosition,
  petSize = 28,
  bubble,
  onFurnitureTap,
  onFurnitureMove,
  className
}: {
  room: RoomState;
  pet?: PetRecord | null;
  petMood?: PetMood;
  petPosition?: { x: number; y: number };
  petSize?: number;
  bubble?: string | null;
  onFurnitureTap?: (item: PlacedFurniture) => void;
  onFurnitureMove?: (instanceId: string, x: number, y: number) => void;
  className?: string;
}) {
  const theme = getRoomTheme(room.themeId);
  const lighting = getLighting(room.lighting);
  const sceneRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    instanceId: string;
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
    moved: boolean;
    /** 드래그 중 미리보기 좌표. pointerup 순간에 바로 읽을 수 있도록 ref에 둔다. */
    nextX: number;
    nextY: number;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const [preview, setPreview] = useState<{ instanceId: string; x: number; y: number } | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const pos = petPosition ?? { x: 50, y: 80 };

  const handleDown = (item: PlacedFurniture) => (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!onFurnitureTap && !onFurnitureMove) return;
    e.stopPropagation();
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    dragRef.current = {
      pointerId: e.pointerId,
      instanceId: item.instanceId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: item.x,
      originY: item.y,
      moved: false,
      nextX: item.x,
      nextY: item.y
    };
    setDraggingId(item.instanceId);
  };

  const handleMove = (item: PlacedFurniture) => (e: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    const rect = sceneRef.current?.getBoundingClientRect();
    if (!drag || !rect || drag.pointerId !== e.pointerId || drag.instanceId !== item.instanceId) return;
    const dx = ((e.clientX - drag.startClientX) / rect.width) * 100;
    const dy = ((e.clientY - drag.startClientY) / rect.height) * 100;
    if (Math.hypot(dx, dy) > 0.9) drag.moved = true;
    if (!drag.moved) return;
    drag.nextX = clamp(drag.originX + dx, 5, 95);
    drag.nextY = clamp(drag.originY + dy, 14, 92);
    setPreview({ instanceId: item.instanceId, x: drag.nextX, y: drag.nextY });
  };

  const handleUp = (item: PlacedFurniture) => (e: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    dragRef.current = null;
    setDraggingId(null);
    // pointerup 뒤에 따라오는 click 이벤트로 탭이 두 번 처리되지 않게 한다.
    suppressClickRef.current = true;
    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 80);
    if (drag.moved) {
      setPreview(null);
      onFurnitureMove?.(item.instanceId, drag.nextX, drag.nextY);
    } else {
      setPreview(null);
      onFurnitureTap?.(item);
    }
  };

  const cancelDrag = () => {
    dragRef.current = null;
    setDraggingId(null);
    setPreview(null);
  };

  return (
    <div
      ref={sceneRef}
      className={cn('scene-root aspect-[4/5] w-full select-none rounded-[2.25rem] border-4 border-white shadow-card', className)}
      style={{ backgroundColor: theme.wall }}
    >
      {/* 벽지 패턴 */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[64%]" style={{ ...patternStyle(theme.pattern), backgroundColor: theme.wall }} />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[64%]"
        style={{ background: `linear-gradient(180deg, rgba(255,255,255,0.28), transparent 55%, ${theme.wallAlt}55)` }}
      />

      {/* 창문 */}
      <div className="pointer-events-none absolute left-[8%] top-[7%] z-[1] h-[30%] w-[25%]">
        <div className="absolute inset-0 overflow-hidden rounded-[1.1rem] border-[6px] border-white bg-white shadow-soft">
          <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${theme.windowSky}, #FFFFFF)` }} />
          {theme.id === 'starry' ? (
            <div className="absolute inset-0">
              <span className="absolute left-[18%] top-[16%] h-1 w-1 rounded-full bg-white" />
              <span className="absolute left-[62%] top-[28%] h-1.5 w-1.5 rounded-full bg-butter" />
              <span className="absolute left-[38%] top-[52%] h-1 w-1 rounded-full bg-white" />
              <span className="absolute right-[16%] top-[64%] h-1.5 w-1.5 rounded-full bg-white" />
              <span className="absolute left-[24%] top-[38%] text-xl">🌙</span>
            </div>
          ) : (
            <>
              <span className="absolute right-[14%] top-[12%] text-2xl">☀️</span>
              <span className="absolute left-[6%] top-[48%] text-xl opacity-90">☁️</span>
            </>
          )}
          <div className="absolute inset-y-0 left-1/2 w-[4px] -translate-x-1/2 bg-white" />
          <div className="absolute inset-x-0 top-1/2 h-[4px] -translate-y-1/2 bg-white" />
        </div>
        <div className="absolute -bottom-2 left-[-8%] h-2.5 w-[116%] rounded-full bg-white shadow-sm" />
        <div className="absolute -top-3 left-[-10%] h-5 w-[26%] rounded-b-2xl bg-coral-soft" style={{ transform: 'rotate(-8deg)' }} />
        <div className="absolute -top-3 right-[-10%] h-5 w-[26%] rounded-b-2xl bg-coral-soft" style={{ transform: 'rotate(8deg)' }} />
      </div>

      {/* 벽 장식 액자 */}
      <div className="pointer-events-none absolute right-[24%] top-[10%] z-[1] flex gap-2">
        <div className="flex h-11 w-10 rotate-[-4deg] items-center justify-center rounded-xl border-[3px] border-white bg-butter-soft text-lg shadow-sm">
          {theme.id === 'mint' ? '🌿' : theme.id === 'starry' ? '🌙' : theme.id === 'sunset' ? '🌅' : '🎨'}
        </div>
        <div className="flex h-9 w-9 rotate-[5deg] items-center justify-center rounded-xl border-[3px] border-white bg-lilac-soft text-base shadow-sm">
          {theme.id === 'sunset' ? '🧡' : '⭐'}
        </div>
      </div>

      {/* 바닥 */}
      <div
        className="absolute inset-x-0 bottom-0 z-[2] h-[38%]"
        style={{ background: `linear-gradient(180deg, ${theme.floor} 0%, ${theme.floor}E6 100%)` }}
      >
        <div className="absolute inset-x-0 top-0 h-2.5 bg-white/70" />
        <div
          className="absolute inset-0 opacity-25"
          style={{ backgroundImage: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.8) 0 2px, transparent 2px 54px)' }}
        />
      </div>

      {/* 무드등 조명 효과 */}
      {room.lighting !== 'day' ? (
        <div
          className="pointer-events-none absolute inset-0 z-[16]"
          style={{
            background: `radial-gradient(circle at 82% 30%, ${lighting.tint}66 0%, transparent 34%), ${lighting.overlay}`
          }}
        />
      ) : null}

      {/* 가구 */}
      {room.items.map((item) => {
        const def = getFurniture(item.furnitureId);
        if (!def) return null;
        const dragging = draggingId === item.instanceId;
        const x = preview?.instanceId === item.instanceId ? preview.x : item.x;
        const y = preview?.instanceId === item.instanceId ? preview.y : item.y;
        const interactive = Boolean(onFurnitureTap || onFurnitureMove);
        return (
          <button
            key={item.instanceId}
            type="button"
            aria-label={`${def.name}${interactive ? ' (끌어서 옮기거나 눌러서 사용)' : ''}`}
            disabled={!interactive}
            onPointerDown={handleDown(item)}
            onPointerMove={handleMove(item)}
            onPointerUp={handleUp(item)}
            onPointerCancel={cancelDrag}
            onClick={() => {
              // 키보드(Enter/Space)로 누를 때도 가구를 사용할 수 있게 한다.
              if (!suppressClickRef.current && !dragRef.current) onFurnitureTap?.(item);
            }}
            className={cn('room-item', dragging && 'dragging')}
            style={{
              left: `${x}%`,
              top: `${y}%`,
              fontSize: `${def.visualSize * 1.08}cqw`,
              zIndex: dragging ? 24 : 6 + Math.round(y),
              cursor: interactive ? 'grab' : 'default',
              pointerEvents: interactive ? 'auto' : 'none'
            }}
          >
            <span className="pointer-events-none relative block leading-none">
              <span className="absolute bottom-[4%] left-1/2 h-[12%] w-[72%] -translate-x-1/2 rounded-full bg-ink/15 blur-[3px]" aria-hidden />
              <span className="relative drop-shadow-[0_5px_4px_rgba(78,59,54,0.22)]">{def.emoji}</span>
            </span>
          </button>
        );
      })}

      {/* 펫 */}
      {pet ? (
        <div
          className="pointer-events-none absolute z-[30] transition-[left,top] duration-700 ease-in-out"
          style={{
            left: `${pos.x}%`,
            top: `${pos.y}%`,
            width: `${petSize * getStage(pet.stage).scale}%`,
            transform: 'translate(-50%, -88%)'
          }}
        >
          <PetSprite pet={pet} mood={petMood} />
        </div>
      ) : null}

      {/* 말풍선 */}
      {bubble ? (
        <div
          className="pointer-events-none absolute z-[40] max-w-[62%] animate-pop-in"
          style={{
            left: `${clamp(pos.x, 30, 70)}%`,
            top: `${Math.max(5, pos.y - petSize * 1.15 - 9)}%`,
            transform: 'translateX(-50%)'
          }}
        >
          <div className="relative rounded-2xl border border-white bg-white/95 px-3 py-1.5 text-center font-display text-[11px] leading-snug text-ink shadow-soft">
            {bubble}
            <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-white bg-white/95" />
          </div>
        </div>
      ) : null}
    </div>
  );
}
