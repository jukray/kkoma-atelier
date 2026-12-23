// 읽어주기(TTS) 래퍼 — Safari/Chrome의 SpeechSynthesis를 사용한다.
let currentUtterance: SpeechSynthesisUtterance | null = null;
let cachedVoice: SpeechSynthesisVoice | null | undefined; // undefined = 아직 로드 안 됨
let voicesBound = false;

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

function isKoreanVoice(v: SpeechSynthesisVoice): boolean {
  return v.lang.replace('_', '-').toLowerCase().startsWith('ko');
}

function pickKoreanVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => isKoreanVoice(v) && /female|yuna|sora|google|natural|aria|jenny/i.test(v.name)) ??
    voices.find((v) => isKoreanVoice(v)) ??
    null
  );
}

/** iOS Safari는 voices가 비동기로 로드되므로 캐시를 갱신한다. */
function initSpeechVoices() {
  if (voicesBound || !isSpeechSupported()) return;
  voicesBound = true;
  try {
    cachedVoice = pickKoreanVoice();
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      cachedVoice = pickKoreanVoice();
    });
  } catch {
    // noop
  }
}
initSpeechVoices();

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
    // 이미 고른 한국어 목소리는 우선 사용하고, 없으면 현재 voices에서 찾는다.
    const voice = cachedVoice !== undefined ? cachedVoice : pickKoreanVoice();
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
    // 일부 iOS Safari는 voices가 준비된 뒤에만 재생되므로 약간 지연한다.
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
