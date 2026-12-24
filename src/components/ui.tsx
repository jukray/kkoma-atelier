import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Volume2, VolumeX, X } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { playSfx } from '../lib/audio';
import { cn } from '../lib/utils';

export function PageHeader({
  title,
  subtitle,
  backTo,
  onBack,
  right,
  className
}: {
  title: string;
  subtitle?: string;
  backTo?: string;
  onBack?: () => void;
  right?: ReactNode;
  className?: string;
}) {
  const navigate = useNavigate();
  const goBack = () => {
    playSfx('tap');
    if (onBack) onBack();
    else if (backTo) navigate(backTo);
    else navigate(-1);
  };
  return (
    <header className={cn('safe-top sticky top-0 z-30 -mx-4 mb-2 px-4 pb-2', className)}>
      <div className="flex items-center gap-2.5 rounded-[1.75rem] border border-white/80 bg-cream/85 px-2.5 py-2 backdrop-blur-md">
        <button aria-label="뒤로 가기" onClick={goBack} className="icon-btn h-12 w-12">
          <ArrowLeft size={24} strokeWidth={2.6} />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-xl leading-tight text-ink">{title}</h1>
          {subtitle ? <p className="truncate text-xs text-muted">{subtitle}</p> : null}
        </div>
        {right}
      </div>
    </header>
  );
}

export function SoundButton({ className }: { className?: string }) {
  const { meta, updateMeta } = useApp();
  const on = meta.settings.sound;
  return (
    <button
      aria-label={on ? '소리 끄기' : '소리 켜기'}
      className={cn('icon-btn h-12 w-12', className)}
      onClick={() => {
        const next = !on;
        updateMeta((prev) => ({ ...prev, settings: { ...prev.settings, sound: next } }));
        if (next) playSfx('toggle');
      }}
    >
      {on ? <Volume2 size={22} strokeWidth={2.4} /> : <VolumeX size={22} strokeWidth={2.4} className="text-muted" />}
    </button>
  );
}

export function Modal({
  open,
  onClose,
  children,
  title,
  emoji,
  wide = false,
  hideClose = false
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
  emoji?: string;
  wide?: boolean;
  hideClose?: boolean;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusables = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
      if (focusables.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const focusTimer = window.setTimeout(() => {
      const panel = panelRef.current;
      if (!panel) return;
      if (!panel.contains(document.activeElement)) {
        const target = panel.querySelector<HTMLElement>('button:not([disabled]), [href], input:not([disabled])');
        (target ?? panel).focus({ preventScroll: true });
      }
    }, 0);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.clearTimeout(focusTimer);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/35 px-3 pb-3 backdrop-blur-[2px] animate-fade-in sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className={cn(
          'relative max-h-[88dvh] w-full animate-slide-up overflow-y-auto rounded-[2rem] border border-white bg-paper p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-pop sm:animate-pop-in',
          wide ? 'sm:max-w-xl' : 'sm:max-w-md'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {!hideClose ? (
          <button
            aria-label="닫기"
            onClick={onClose}
            className="absolute right-3.5 top-3.5 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-cream text-muted transition active:scale-95"
          >
            <X size={20} strokeWidth={2.6} />
          </button>
        ) : null}
        {title ? (
          <div className="mb-3 flex items-center gap-2 pr-10">
            {emoji ? <span className="text-3xl">{emoji}</span> : null}
            <h2 className="font-display text-xl text-ink">{title}</h2>
          </div>
        ) : null}
        {children}
      </div>
    </div>
  );
}

export function ProgressBar({
  value,
  className,
  barClassName
}: {
  value: number;
  className?: string;
  barClassName?: string;
}) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className={cn('h-3 w-full overflow-hidden rounded-full bg-[#F4E6DA]', className)}>
      <div
        className={cn('h-full rounded-full bg-coral transition-[width] duration-500 ease-out', barClassName)}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

const CONFETTI_COLORS = ['#FF8B73', '#FFD166', '#7FD8C0', '#72C2F2', '#B9A4F2', '#F27FA5', '#FFF3C4'];

export function Confetti({ count = 36 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 2.4,
        duration: 2.4 + Math.random() * 2.2,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        size: 7 + Math.random() * 9,
        round: i % 3 === 0
      })),
    [count]
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-[85] overflow-hidden" aria-hidden>
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.round ? p.size : p.size * 1.7,
            background: p.color,
            borderRadius: p.round ? '999px' : 4,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`
          }}
        />
      ))}
    </div>
  );
}

export function EmptyState({
  emoji,
  title,
  description,
  action
}: {
  emoji: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-[2rem] border-2 border-dashed border-[#F0DFD1] bg-white/70 px-6 py-10 text-center">
      <div className="mb-3 flex h-20 w-20 animate-float items-center justify-center rounded-[1.75rem] bg-cream text-4xl">
        {emoji}
      </div>
      <h3 className="font-display text-lg text-ink">{title}</h3>
      {description ? <p className="mt-1 max-w-[260px] text-sm leading-relaxed text-muted">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function Badge({
  children,
  className
}: {
  children: ReactNode;
  className?: string;
}) {
  return <span className={cn('chip bg-cream text-muted', className)}>{children}</span>;
}
