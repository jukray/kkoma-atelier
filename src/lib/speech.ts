// 읽어주기(TTS) 래퍼 — Safari/Chrome의 SpeechSynthesis를 사용한다.
let currentUtterance: SpeechSynthesisUtterance | null = null;
// 재생 세대 토큰: stop/새 재생 이후 이전 발화의 onend/onerror 콜백을 무시한다.
let speakToken = 0;
let cachedVoice: SpeechSynthesisVoice | null = null;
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
      const next = pickKoreanVoice();
      if (next) cachedVoice = next;
    });
  } catch {
    // noop
  }
}
initSpeechVoices();

export function stopSpeaking(): void {
  speakToken += 1;
  currentUtterance = null;
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // noop
  }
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
    // iOS Safari는 사용자 제스처 안에서 speak()를 호출해야 재생되므로 동기적으로 실행한다.
    stopSpeaking();
    const token = speakToken;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    u.rate = opts.rate ?? 0.9;
    u.pitch = opts.pitch ?? 1.12;
    if (!cachedVoice) cachedVoice = pickKoreanVoice();
    if (cachedVoice) u.voice = cachedVoice;
    u.onstart = () => {
      if (token === speakToken) opts.onStart?.();
    };
    u.onend = () => {
      if (token !== speakToken) return;
      if (currentUtterance === u) currentUtterance = null;
      opts.onEnd?.();
    };
    u.onerror = () => {
      if (token !== speakToken) return;
      if (currentUtterance === u) currentUtterance = null;
      opts.onError?.();
    };
    currentUtterance = u;
    const synth = window.speechSynthesis;
    if (synth.paused) synth.resume();
    synth.speak(u);
    return true;
  } catch {
    opts.onError?.();
    return false;
  }
}
