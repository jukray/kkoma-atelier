import { useCallback, useEffect, useRef, useState } from 'react';
import { Moon, ShieldCheck, TimerReset } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { todayKey } from '../lib/utils';
import { ParentGate } from './ParentGate';
import { playSfx } from '../lib/audio';

interface UsageState {
  date: string;
  seconds: number;
  extraMin: number;
  warned: boolean;
}

const STORAGE_KEY = 'kkoma.usage.v1';

function loadUsage(): UsageState {
  const today = todayKey();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as UsageState;
      if (parsed.date === today) {
        return { date: today, seconds: parsed.seconds || 0, extraMin: parsed.extraMin || 0, warned: Boolean(parsed.warned) };
      }
    }
  } catch {
    // ignore
  }
  return { date: today, seconds: 0, extraMin: 0, warned: false };
}

function saveUsage(u: UsageState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
  } catch {
    // ignore
  }
}

/** 하루 이용 시간을 기록하고, 한도에 도달하면 부드럽게 쉬어가기를 안내한다. */
export function ScreenTimeGuard() {
  const { meta, toast } = useApp();
  const limit = meta.settings.limitMinutes;
  const [usage, setUsage] = useState<UsageState>(() => loadUsage());
  const [gateOpen, setGateOpen] = useState(false);
  const usageRef = useRef(usage);
  usageRef.current = usage;

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const current = usageRef.current;
      const today = todayKey();
      const next: UsageState =
        current.date === today
          ? { ...current, seconds: current.seconds + 1 }
          : { date: today, seconds: 1, extraMin: 0, warned: false };
      usageRef.current = next;
      setUsage(next);
      if (next.seconds % 5 === 0 || next.date !== current.date) saveUsage(next);
    }, 1000);
    return () => {
      window.clearInterval(timer);
      saveUsage(usageRef.current);
    };
  }, []);

  const limitSeconds = limit > 0 ? limit * 60 + usage.extraMin * 60 : Infinity;
  const blocked = limit > 0 && usage.seconds >= limitSeconds;

  useEffect(() => {
    if (limit <= 0) return;
    const warnAt = limit * 60 * 0.8;
    if (!blocked && usage.seconds >= warnAt && !usage.warned) {
      const next = { ...usage, warned: true };
      setUsage(next);
      saveUsage(next);
      const remaining = Math.max(1, Math.ceil((limitSeconds - usage.seconds) / 60));
      toast(`놀이 시간이 ${remaining}분 남았어요. 마무리해 볼까요?`, '⏰');
    }
  }, [usage, limit, limitSeconds, blocked, toast]);

  const handleExtend = useCallback(() => {
    const current = usageRef.current;
    const next = { ...current, extraMin: current.extraMin + 10 };
    usageRef.current = next;
    setUsage(next);
    saveUsage(next);
    playSfx('sparkle');
    toast('10분 더 놀 수 있어요!', '⏰');
  }, [toast]);

  if (!blocked) return null;

  const usedMin = Math.floor(usage.seconds / 60);
  const extensionCount = Math.floor(usage.extraMin / 10);

  return (
    <>
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#3B2C4A]/70 p-5 backdrop-blur-md animate-fade-in">
        <div className="w-full max-w-sm animate-pop-in rounded-[2.25rem] border border-white bg-paper p-6 text-center shadow-pop">
          <div className="relative mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-[2rem] bg-lilac-soft">
            <Moon size={46} className="text-lilac-deep" strokeWidth={2.2} />
            <span className="absolute -right-2 -top-1 animate-twinkle text-2xl">✨</span>
            <span className="absolute -bottom-1 -left-2 animate-float text-xl">☁️</span>
          </div>
          <h2 className="font-display text-2xl leading-snug text-ink">
            오늘의 놀이 시간이
            <br />
            다 됐어요!
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            오늘 {usedMin}분 동안 신나게 놀았어요.
            <br />
            눈도 쉬어 주고, 부모님과 내일 이야기를 해 볼까요?
          </p>
          <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-cream px-4 py-3 text-xs text-muted">
            <ShieldCheck size={16} className="text-mint-deep" />
            <span>기록은 이 기기 안에만 안전하게 보관돼요</span>
          </div>
          <button className="btn-primary mt-5 w-full" onClick={() => setGateOpen(true)}>
            <TimerReset size={20} />
            부모님과 10분 더 놀기
          </button>
          {extensionCount > 0 ? (
            <p className="mt-2 text-[11px] text-muted">오늘 연장한 시간: {extensionCount * 10}분</p>
          ) : (
            <p className="mt-2 text-[11px] text-muted">연장은 부모님 확인 후에만 가능해요</p>
          )}
        </div>
      </div>
      <ParentGate
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        onSuccess={handleExtend}
        title="시간 연장 확인"
        description="부모님 확인 후 10분 더 놀 수 있어요."
      />
    </>
  );
}
