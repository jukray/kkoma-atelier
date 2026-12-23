import type { ReactNode } from 'react';
import type { WorldId } from '../types';

function Bubble({ left, delay, size = 18, bottom = '6%' }: { left: string; delay: string; size?: number; bottom?: string }) {
  return (
    <span
      className="animate-bubble-rise pointer-events-none absolute rounded-full border-2 border-white/70 bg-white/20"
      style={{ left, bottom, width: size, height: size, animationDelay: delay, animationDuration: '8.5s' }}
      aria-hidden
    />
  );
}

function CoralBackdrop() {
  return (
    <>
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, #A9ECFA 0%, #5BC8EE 34%, #2E8FCC 68%, #1E6FB0 100%)' }} />
      <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        {/* 물빛 줄기 */}
        <polygon points="70,0 128,0 232,420 142,420" fill="#FFFFFF" opacity=".1" />
        <polygon points="210,0 250,0 346,420 272,420" fill="#FFFFFF" opacity=".07" />
        <polygon points="320,0 374,0 420,330 362,420" fill="#FFFFFF" opacity=".08" />
        {/* 멀리 헤엄치는 물고기 */}
        <g opacity=".55">
          <path d="M58 96 C72 84 92 84 104 96 C92 108 72 108 58 96Z" fill="#FFF4C4" />
          <path d="M58 96 L44 86 L46 106Z" fill="#FFF4C4" />
          <path d="M300 140 C314 128 334 128 346 140 C334 152 314 152 300 140Z" fill="#FFD0E0" />
          <path d="M346 140 L360 130 L358 150Z" fill="#FFD0E0" />
          <path d="M196 196 C206 188 220 188 230 196 C220 204 206 204 196 196Z" fill="#FFE08A" />
          <path d="M196 196 L186 189 L188 203Z" fill="#FFE08A" />
        </g>
        {/* 바닥 모래 */}
        <path d="M0 452 Q 70 424 150 446 T 300 438 T 400 446 L400 500 L0 500Z" fill="#FFE4B4" />
        <path d="M0 474 Q 100 452 200 468 T 400 464 L400 500 L0 500Z" fill="#FFD693" opacity=".85" />
        {/* 왼쪽 산호 군락 */}
        <path d="M16 470 C18 408 4 388 24 360 C38 386 34 422 44 430 C50 392 42 368 62 344 C76 372 66 414 74 470Z" fill="#FF8B9E" />
        <path d="M58 470 C58 428 72 410 84 394 C94 414 84 438 96 470Z" fill="#FFB07C" />
        <path d="M104 470 C98 440 114 424 108 400 C104 388 114 376 120 368" stroke="#4FBE97" strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M124 470 C132 444 114 432 124 412" stroke="#8AD98C" strokeWidth="6" strokeLinecap="round" fill="none" />
        {/* 오른쪽 산호 군락 */}
        <path d="M358 474 C352 424 372 394 384 368 C398 394 384 432 394 474Z" fill="#B9A4F2" />
        <path d="M320 474 C318 438 332 420 340 404 C352 422 342 448 350 474Z" fill="#FF9DB4" />
        <path d="M296 474 C288 448 306 432 296 410 C292 400 300 388 306 382" stroke="#5CC49C" strokeWidth="8" strokeLinecap="round" fill="none" />
        {/* 조약돌 */}
        <ellipse cx="180" cy="486" rx="24" ry="10" fill="#B7A6EC" opacity=".75" />
        <ellipse cx="286" cy="490" rx="17" ry="8" fill="#F7B7A3" opacity=".85" />
        <ellipse cx="228" cy="494" rx="11" ry="5" fill="#A9DFED" opacity=".9" />
      </svg>
      <Bubble left="16%" bottom="10%" delay="0s" size={20} />
      <Bubble left="78%" bottom="16%" delay="1.4s" size={26} />
      <Bubble left="62%" bottom="26%" delay="2.6s" size={14} />
      <Bubble left="36%" bottom="20%" delay="3.6s" size={11} />
      <Bubble left="88%" bottom="34%" delay="4.4s" size={16} />
    </>
  );
}

function SpaceBackdrop() {
  const stars = Array.from({ length: 34 }, (_, i) => ({
    left: `${(i * 37 + 9) % 96}%`,
    top: `${(i * 53 + 5) % 86}%`,
    size: 3 + ((i * 7) % 5),
    delay: `${(i % 7) * 0.4}s`,
    duration: `${1.9 + (i % 4) * 0.6}s`
  }));
  return (
    <>
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, #1E1852 0%, #3B2F8C 42%, #6A55C4 80%, #8B73DD 100%)' }} />
      {stars.map((s, i) => (
        <span
          key={i}
          className="animate-twinkle-star pointer-events-none absolute rounded-full bg-white"
          style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay, animationDuration: s.duration }}
          aria-hidden
        />
      ))}
      <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        {/* 분홍 행성 */}
        <circle cx="72" cy="112" r="34" fill="#FFC2DE" />
        <circle cx="60" cy="100" r="8" fill="#FFDDEB" opacity=".75" />
        <ellipse cx="72" cy="112" rx="54" ry="11" fill="none" stroke="#FFE08A" strokeWidth="5" transform="rotate(-18 72 112)" />
        {/* 청록 행성 */}
        <circle cx="326" cy="290" r="42" fill="#7CD9F0" />
        <circle cx="310" cy="276" r="11" fill="#A6ECFA" opacity=".8" />
        <circle cx="340" cy="304" r="8" fill="#A6ECFA" opacity=".65" />
        <circle cx="338" cy="130" r="12" fill="#FFF3A6" />
        {/* 혜성 */}
        <path d="M330 58 L262 42" stroke="#FFF3A6" strokeWidth="4" strokeLinecap="round" opacity=".7" />
        <circle cx="332" cy="60" r="7" fill="#FFF3A6" />
        <path d="M110 330 L66 352" stroke="#FFB3D9" strokeWidth="3" strokeLinecap="round" opacity=".6" />
        <circle cx="112" cy="329" r="5" fill="#FFB3D9" />
        {/* 달 지면 */}
        <ellipse cx="200" cy="470" rx="230" ry="96" fill="#7E6CD0" />
        <ellipse cx="200" cy="452" rx="222" ry="82" fill="#A694EA" />
        <ellipse cx="116" cy="462" rx="22" ry="10" fill="#8E7BDB" opacity=".7" />
        <ellipse cx="292" cy="450" rx="16" ry="8" fill="#8E7BDB" opacity=".7" />
        <ellipse cx="218" cy="480" rx="26" ry="10" fill="#8E7BDB" opacity=".55" />
        {/* 반짝 별 모양 */}
        <path d="M96 236l5 11 11 5-11 5-5 11-5-11-11-5 11-5 5-11Z" fill="#FFE066" />
        <path d="M318 186l4 9 9 4-9 4-4 9-4-9-9-4 9-4 4-9Z" fill="#FFF3A6" />
        <path d="M170 62l4 9 9 4-9 4-4 9-4-9-9-4 9-4 4-9Z" fill="#FFB3D9" />
      </svg>
    </>
  );
}

function PlaygroundBackdrop() {
  return (
    <>
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, #A9E2FF 0%, #DDF4FF 46%, #EAF9E4 62%, #BFE7A8 100%)' }} />
      <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        {/* 해 */}
        <circle cx="330" cy="86" r="46" fill="#FFE066" opacity=".25" />
        <circle cx="330" cy="86" r="32" fill="#FFE066" />
        {/* 구름 */}
        <g fill="#FFFFFF" opacity=".96">
          <ellipse cx="80" cy="96" rx="34" ry="20" />
          <ellipse cx="112" cy="88" rx="26" ry="22" />
          <ellipse cx="50" cy="104" rx="22" ry="14" />
        </g>
        <g fill="#FFFFFF" opacity=".8">
          <ellipse cx="250" cy="150" rx="26" ry="14" />
          <ellipse cx="270" cy="145" rx="18" ry="15" />
        </g>
        {/* 언덕 */}
        <ellipse cx="56" cy="430" rx="240" ry="130" fill="#C2EBAB" />
        <ellipse cx="364" cy="446" rx="230" ry="126" fill="#A9DFA0" />
        <rect x="0" y="406" width="400" height="94" fill="#9FD98F" />
        <path d="M0 432 Q 100 412 200 428 T 400 424 L400 500 L0 500Z" fill="#CDF1AE" />
        {/* 미끄럼틀 */}
        <g>
          <path d="M270 356 L304 226 L326 232 L294 368Z" fill="#B9A4F2" />
          <path d="M304 226 Q 334 234 346 282 L308 294 Q 300 258 304 226Z" fill="#FFB6C9" />
          <path d="M258 252 L288 238 M253 282 L283 268 M248 312 L278 298 M243 342 L273 328" stroke="#FFD166" strokeWidth="6" strokeLinecap="round" />
          <path d="M256 248 L240 372 M288 236 L276 376" stroke="#8672D6" strokeWidth="7" strokeLinecap="round" />
        </g>
        {/* 그네 */}
        <g>
          <path d="M42 370 L76 232 L110 370" stroke="#7CB7E8" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M64 250 L68 316 M88 250 L88 316" stroke="#8E7B74" strokeWidth="4" strokeLinecap="round" />
          <rect x="54" y="312" width="48" height="12" rx="6" fill="#FF8B73" />
        </g>
        {/* 시소 */}
        <g opacity=".9">
          <path d="M126 398 L212 374 L214 386 L128 410Z" fill="#FFB07C" />
          <path d="M166 404 L176 428 L184 398Z" fill="#E88B55" />
          <circle cx="132" cy="416" r="5" fill="#E88B55" />
          <circle cx="208" cy="392" r="5" fill="#E88B55" />
        </g>
        {/* 꽃 */}
        <g>
          <circle cx="150" cy="462" r="6" fill="#FF8B73" />
          <circle cx="140" cy="470" r="6" fill="#FF8B73" />
          <circle cx="160" cy="470" r="6" fill="#FF8B73" />
          <circle cx="150" cy="470" r="4" fill="#FFE066" />
          <circle cx="238" cy="450" r="5" fill="#FFFFFF" />
          <circle cx="230" cy="457" r="5" fill="#FFFFFF" />
          <circle cx="246" cy="457" r="5" fill="#FFFFFF" />
          <circle cx="238" cy="457" r="3" fill="#FFD166" />
          <circle cx="356" cy="468" r="5" fill="#FF8B73" />
          <circle cx="364" cy="472" r="5" fill="#FF8B73" />
          <circle cx="360" cy="476" r="3" fill="#FFE066" />
        </g>
        {/* 풀잎 */}
        <path d="M20 440 q5 -18 12 -22 M32 444 q2 -14 9 -18 M380 448 q-5 -18 -12 -20 M368 452 q-2 -12 -8 -16" stroke="#74C47C" strokeWidth="5" strokeLinecap="round" fill="none" />
      </svg>
      {/* 둥실 풍선 */}
      <span className="pointer-events-none absolute left-[12%] top-[24%] animate-float text-2xl" aria-hidden>🎈</span>
      <span className="pointer-events-none absolute right-[16%] top-[38%] animate-float text-xl" style={{ animationDelay: '1.1s' }} aria-hidden>🪁</span>
    </>
  );
}

/** 모험 세계의 배경 일러스트 (가로/세로 비율에 맞춰 꽉 채움) */
export function WorldBackdrop({ worldId }: { worldId: WorldId }) {
  if (worldId === 'coral') return <CoralBackdrop />;
  if (worldId === 'space') return <SpaceBackdrop />;
  return <PlaygroundBackdrop />;
}

export function AdventureShell({
  worldId,
  children,
  className
}: {
  worldId: WorldId;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative overflow-hidden rounded-[2rem] border-4 border-white shadow-card ${className ?? ''}`}>
      <WorldBackdrop worldId={worldId} />
      {children}
    </div>
  );
}
