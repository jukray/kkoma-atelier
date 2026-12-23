import { useEffect, useRef, useState } from 'react';
import { Delete, LockKeyhole, X } from 'lucide-react';
import { playSfx } from '../lib/audio';
import { cn } from '../lib/utils';

interface Problem {
  a: number;
  b: number;
  op: '+' | '−';
  answer: number;
}

function makeProblem(): Problem {
  const plus = Math.random() < 0.6;
  if (plus) {
    const a = 12 + Math.floor(Math.random() * 17); // 12 ~ 28
    const b = 4 + Math.floor(Math.random() * 6); // 4 ~ 9
    return { a, b, op: '+', answer: a + b };
  }
  const a = 21 + Math.floor(Math.random() * 18); // 21 ~ 38
  const b = 4 + Math.floor(Math.random() * 9); // 4 ~ 12
  return { a, b, op: '−', answer: a - b };
}

/**
 * 보호자 확인 관문 — 어린 아이가 혼자 통과하기 어려운 두 자리 수 계산을 요구한다.
 * 부모 메뉴, 데이터 삭제, 이용 시간 연장에 사용된다.
 */
export function ParentGate({
  open,
  onClose,
  onSuccess,
  title = '부모님 확인',
  description = '어른만 들어올 수 있어요. 계산 문제를 풀어 주세요.'
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  title?: string;
  description?: string;
}) {
  const [problem, setProblem] = useState<Problem>(() => makeProblem());
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setProblem(makeProblem());
      setValue('');
      setWrong(false);
    }
  }, [open]);

  if (!open) return null;

  const pressKey = (key: string) => {
    setWrong(false);
    playSfx('tap');
    if (key === 'del') setValue((v) => v.slice(0, -1));
    else if (key === 'clear') setValue('');
    else if (value.length < 3) setValue((v) => (v === '0' ? key : v + key));
  };

  const submit = () => {
    if (value.trim() === '') return;
    if (Number(value) === problem.answer) {
      playSfx('success');
      onSuccess();
      onClose();
    } else {
      playSfx('pop');
      setWrong(true);
      setValue('');
      window.setTimeout(() => {
        setProblem(makeProblem());
        setWrong(false);
      }, 650);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-ink/45 px-3 pb-3 backdrop-blur-sm animate-fade-in sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm animate-slide-up rounded-[2rem] border border-white bg-paper p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-pop sm:animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lilac-soft text-lilac-deep">
              <LockKeyhole size={24} strokeWidth={2.4} />
            </div>
            <div>
              <h2 className="font-display text-xl text-ink">{title}</h2>
              <p className="text-xs leading-relaxed text-muted">{description}</p>
            </div>
          </div>
          <button aria-label="닫기" onClick={onClose} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream text-muted">
            <X size={20} strokeWidth={2.6} />
          </button>
        </div>

        <div className={cn('rounded-3xl bg-cream px-4 py-5 text-center transition', wrong && 'animate-wiggle bg-berry-soft')}>
          <p className="font-body text-sm text-muted">계산 결과는 몇일까요?</p>
          <p className="mt-1 font-display text-4xl tracking-wide text-ink">
            {problem.a} {problem.op} {problem.b} = <span className="text-coral-deep">{value || '?'}</span>
          </p>
          {wrong ? <p className="mt-2 text-xs font-semibold text-berry-deep">앗, 다시 계산해 볼까요?</p> : null}
        </div>

        <input
          ref={inputRef}
          value={value}
          onChange={(e) => {
            setWrong(false);
            setValue(e.target.value.replace(/[^0-9]/g, '').slice(0, 3));
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') submit();
          }}
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          aria-label="계산 답"
          className="sr-only"
        />

        <div className="mt-4 grid grid-cols-3 gap-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((k) => (
            <button
              key={k}
              onClick={() => pressKey(k)}
              className="h-12 rounded-2xl bg-white font-display text-xl text-ink shadow-[0_3px_0_rgba(126,91,72,0.14)] transition active:translate-y-[2px] active:shadow-none"
            >
              {k}
            </button>
          ))}
          <button
            onClick={() => pressKey('clear')}
            className="h-12 rounded-2xl bg-cream font-display text-sm text-muted transition active:scale-95"
          >
            지우기
          </button>
          <button
            onClick={() => pressKey('0')}
            className="h-12 rounded-2xl bg-white font-display text-xl text-ink shadow-[0_3px_0_rgba(126,91,72,0.14)] transition active:translate-y-[2px] active:shadow-none"
          >
            0
          </button>
          <button
            onClick={() => pressKey('del')}
            aria-label="한 글자 지우기"
            className="flex h-12 items-center justify-center rounded-2xl bg-cream text-muted transition active:scale-95"
          >
            <Delete size={22} />
          </button>
        </div>

        <button onClick={submit} disabled={!value} className="btn-primary mt-4 w-full">
          확인
        </button>
      </div>
    </div>
  );
}
