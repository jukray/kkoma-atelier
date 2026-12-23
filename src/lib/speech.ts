// 읽어주기(TTS) 래퍼 — Safari/Chrome의 SpeechSynthesis를 사용한다.
let currentUtterance: SpeechSynthesisUtterance | null = null;

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

function pickKoreanVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.replace('_', '-').toLowerCase().startsWith('ko') && /female|yuna|sora|google/i.test(v.name)) ??
    voices.find((v) => v.lang.replace('_', '-').toLowerCase().startsWith('ko')) ??
    null
  );
}

export function stopSpeaking(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // noop
  }
  currentUtterance = null;
}

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

/** 텍스트를 읽어준다. 지원하지 않으면 false를 반환한다. */
export function speakText(text: string, opts: SpeakOptions = {}): boolean {
  if (!isSpeechSupported() || !text.trim()) {
    opts.onError?.();
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    u.rate = opts.rate ?? 0.9;
    u.pitch = opts.pitch ?? 1.12;
    const voice = pickKoreanVoice();
    if (voice) u.voice = voice;
    u.onstart = () => opts.onStart?.();
    u.onend = () => {
      if (currentUtterance === u) currentUtterance = null;
      opts.onEnd?.();
    };
    u.onerror = () => {
      if (currentUtterance === u) currentUtterance = null;
      opts.onError?.();
    };
    currentUtterance = u;
    // 일부 iOS Safari는 voiceschanged 이후에만 재생되므로 약간 지연한다.
    window.setTimeout(() => {
      try {
        window.speechSynthesis.speak(u);
      } catch {
        opts.onError?.();
      }
    }, 40);
    return true;
  } catch {
    opts.onError?.();
    return false;
  }
}
