import type { CSSProperties } from 'react';
import type { PetRecord, StoryPage, StoryScene } from '../types';
import { cn, josa } from '../lib/utils';

const SCENE_BG: Record<StoryScene, string> = {
  sea: 'linear-gradient(180deg, #A9ECFA 0%, #56C4EE 42%, #2A85C4 100%)',
  space: 'linear-gradient(180deg, #211A56 0%, #42358E 52%, #765FC9 100%)',
  playground: 'linear-gradient(180deg, #B4E8FF 0%, #E4F7FF 58%, #D4F1D6 100%)',
  home: 'linear-gradient(180deg, #FFF1DF 0%, #FFEAD2 62%, #F4D3AF 62%, #EEC49A 100%)'
};

const PROP_SPOTS = [
  { left: '8%', top: '11%' },
  { right: '8%', top: '14%' },
  { left: '14%', bottom: '11%' },
  { right: '12%', bottom: '12%' },
  { left: '43%', top: '5%' },
  { right: '28%', top: '34%' },
  { left: '4%', top: '42%' },
  { right: '4%', bottom: '34%' }
];

const COMPANION_SPOTS = [
  { left: '9%', top: '45%', size: '19cqw', delay: '0s' },
  { right: '8%', top: '42%', size: '21cqw', delay: '.5s' },
  { left: '15%', top: '66%', size: '15cqw', delay: '.9s' },
  { right: '15%', top: '65%', size: '15cqw', delay: '1.3s' }
];

function Stars({ count = 22 }: { count?: number }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {Array.from({ length: count }, (_, i) => {
        const x = (i * 37 + 11) % 96;
        const y = (i * 53 + 7) % 78;
        const s = 3 + ((i * 7) % 5);
        return (
          <span
            key={i}
            className="animate-twinkle-star absolute rounded-full bg-white"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: s,
              height: s,
              animationDelay: `${(i % 7) * 0.35}s`,
              animationDuration: `${1.8 + (i % 4) * 0.5}s`
            }}
          />
        );
      })}
    </div>
  );
}

function SeaBackdrop() {
  return (
    <>
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <polygon points="80,0 140,0 210,250 130,250" fill="#FFFFFF" opacity=".11" />
        <polygon points="210,0 250,0 320,250 260,250" fill="#FFFFFF" opacity=".08" />
        <polygon points="310,0 360,0 410,210 360,250" fill="#FFFFFF" opacity=".09" />
        {/* 산호초 */}
        <path d="M18 262 C20 214 12 196 26 178 C36 196 34 226 42 232 C46 204 40 186 54 168 C64 188 58 222 64 262Z" fill="#FF8B9E" />
        <path d="M52 262 C52 232 62 218 72 206 C80 222 72 242 82 262Z" fill="#FFB07C" />
        <path d="M356 264 C352 226 368 200 378 180 C390 200 378 230 386 264Z" fill="#B9A4F2" />
        <path d="M328 264 C326 236 338 222 344 210 C354 224 346 244 352 264Z" fill="#FF9DB4" />
        {/* 해초 */}
        <path d="M100 266 C92 244 108 232 100 212 C96 202 104 192 108 186" stroke="#5CC49C" strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M116 266 C122 246 108 236 116 220" stroke="#8AD98C" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M300 268 C292 248 308 236 300 216 C296 206 304 196 310 192" stroke="#5CC49C" strokeWidth="7" strokeLinecap="round" fill="none" />
        {/* 모래 바닥 */}
        <path d="M0 258 Q 70 232 140 252 T 280 246 T 400 254 L400 300 L0 300Z" fill="#FFE4B4" />
        <path d="M0 274 Q 90 254 190 268 T 400 266 L400 300 L0 300Z" fill="#FFD693" opacity=".8" />
        {/* 조약돌 */}
        <ellipse cx="148" cy="282" rx="20" ry="9" fill="#B7A6EC" opacity=".75" />
        <ellipse cx="264" cy="284" rx="15" ry="7" fill="#F7B7A3" opacity=".8" />
        <ellipse cx="214" cy="290" rx="10" ry="5" fill="#A9DFED" opacity=".9" />
        {/* 물고기 실루엣 */}
        <g opacity=".5">
          <path d="M74 62 C86 52 102 52 112 62 C102 72 86 72 74 62Z" fill="#FFF4C4" />
          <path d="M74 62 L62 54 L64 70Z" fill="#FFF4C4" />
          <path d="M306 92 C318 82 334 82 344 92 C334 102 318 102 306 92Z" fill="#FFD0E0" />
          <path d="M344 92 L356 84 L354 100Z" fill="#FFD0E0" />
        </g>
      </svg>
      {/* 거품 */}
      {[
        { left: '22%', bottom: '8%', size: 16, delay: '0s' },
        { left: '74%', bottom: '12%', size: 22, delay: '1.2s' },
        { left: '60%', bottom: '18%', size: 12, delay: '2.1s' },
        { left: '38%', bottom: '14%', size: 9, delay: '3s' }
      ].map((b, i) => (
        <span
          key={i}
          className="animate-bubble-rise pointer-events-none absolute rounded-full border-2 border-white/70 bg-white/20"
          style={{ left: b.left, bottom: b.bottom, width: b.size, height: b.size, animationDelay: b.delay, animationDuration: '8s' }}
        />
      ))}
    </>
  );
}

function SpaceBackdrop() {
  return (
    <>
      <Stars count={26} />
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        {/* 행성 */}
        <circle cx="54" cy="66" r="26" fill="#FFC2DE" />
        <circle cx="46" cy="58" r="6" fill="#FFDDEB" opacity=".7" />
        <ellipse cx="54" cy="66" rx="42" ry="9" fill="none" stroke="#FFE08A" strokeWidth="4" transform="rotate(-18 54 66)" />
        <circle cx="338" cy="194" r="34" fill="#7CD9F0" />
        <circle cx="326" cy="184" r="9" fill="#A6ECFA" opacity=".75" />
        <circle cx="348" cy="204" r="6" fill="#A6ECFA" opacity=".6" />
        <circle cx="320" cy="84" r="9" fill="#FFF3A6" />
        <circle cx="126" cy="140" r="5" fill="#FFB3C7" />
        {/* 혜성 */}
        <path d="M286 36 L238 24" stroke="#FFF3A6" strokeWidth="3" strokeLinecap="round" opacity=".7" />
        <circle cx="288" cy="37" r="5" fill="#FFF3A6" />
        {/* 달/소행성 지면 */}
        <ellipse cx="200" cy="280" rx="154" ry="58" fill="#8C7ADB" />
        <ellipse cx="200" cy="268" rx="146" ry="48" fill="#B3A4F0" />
        <ellipse cx="130" cy="274" rx="14" ry="7" fill="#9A88E2" opacity=".7" />
        <ellipse cx="272" cy="266" rx="10" ry="5" fill="#9A88E2" opacity=".7" />
        <ellipse cx="232" cy="288" rx="18" ry="7" fill="#9A88E2" opacity=".55" />
        {/* 반짝 별가루 */}
        <path d="M88 216l4 9 9 4-9 4-4 9-4-9-9-4 9-4 4-9Z" fill="#FFE066" />
        <path d="M312 132l3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7Z" fill="#FFF3A6" />
        <path d="M170 46l3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7Z" fill="#FFB3D9" />
      </svg>
    </>
  );
}

function PlaygroundBackdrop() {
  return (
    <>
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        {/* 해 */}
        <circle cx="342" cy="52" r="30" fill="#FFE066" opacity=".95" />
        <circle cx="342" cy="52" r="42" fill="#FFE066" opacity=".22" />
        {/* 구름 */}
        <g fill="#FFFFFF" opacity=".95">
          <ellipse cx="78" cy="58" rx="30" ry="18" />
          <ellipse cx="104" cy="52" rx="24" ry="20" />
          <ellipse cx="52" cy="64" rx="20" ry="13" />
        </g>
        <g fill="#FFFFFF" opacity=".8">
          <ellipse cx="252" cy="98" rx="24" ry="13" />
          <ellipse cx="270" cy="94" rx="17" ry="14" />
        </g>
        {/* 언덕 */}
        <ellipse cx="70" cy="262" rx="190" ry="82" fill="#BFE9A8" />
        <ellipse cx="352" cy="270" rx="180" ry="78" fill="#A7DFA0" />
        <rect x="0" y="240" width="400" height="60" fill="#9FD98F" />
        <path d="M0 258 Q 100 244 200 256 T 400 252 L400 300 L0 300Z" fill="#C9EFA9" />
        {/* 미끄럼틀 */}
        <g>
          <path d="M270 212 L302 116 L318 120 L288 220Z" fill="#B9A4F2" />
          <path d="M302 116 Q 326 122 336 156 L306 164 Q 300 138 302 116Z" fill="#FFB6C9" />
          <path d="M262 132 L286 122 M258 152 L282 142 M254 172 L278 162 M250 192 L274 182" stroke="#FFD166" strokeWidth="5" strokeLinecap="round" />
          <path d="M260 130 L248 220 M286 122 L276 222" stroke="#8F75D9" strokeWidth="6" strokeLinecap="round" />
        </g>
        {/* 그네 */}
        <g>
          <path d="M56 222 L84 128 L112 222" stroke="#7CB7E8" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M74 140 L76 184 M96 140 L96 184" stroke="#8E7B74" strokeWidth="3" strokeLinecap="round" />
          <rect x="66" y="182" width="40" height="10" rx="5" fill="#FF8B73" />
        </g>
        {/* 꽃 */}
        <g>
          <circle cx="162" cy="272" r="5" fill="#FF8B73" />
          <circle cx="154" cy="278" r="5" fill="#FF8B73" />
          <circle cx="170" cy="278" r="5" fill="#FF8B73" />
          <circle cx="162" cy="278" r="3" fill="#FFE066" />
          <circle cx="232" cy="266" r="4" fill="#FFFFFF" />
          <circle cx="226" cy="271" r="4" fill="#FFFFFF" />
          <circle cx="238" cy="271" r="4" fill="#FFFFFF" />
          <circle cx="232" cy="271" r="2.5" fill="#FFD166" />
        </g>
        {/* 풀잎 */}
        <path d="M24 266 q4 -14 10 -18 M34 268 q2 -12 8 -16 M366 270 q-4 -14 -10 -16" stroke="#74C47C" strokeWidth="4" strokeLinecap="round" fill="none" />
      </svg>
    </>
  );
}

function HomeBackdrop() {
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
      {/* 창문 */}
      <rect x="36" y="42" width="92" height="94" rx="14" fill="#FFFDF7" />
      <rect x="44" y="50" width="76" height="78" rx="9" fill="#BEE8FF" />
      <path d="M44 50 H120 V128 H44Z" fill="none" />
      <circle cx="100" cy="72" r="12" fill="#FFE066" />
      <ellipse cx="70" cy="92" rx="18" ry="9" fill="#FFFFFF" />
      <ellipse cx="84" cy="88" rx="13" ry="10" fill="#FFFFFF" />
      <path d="M82 50 V128 M44 89 H120" stroke="#FFFDF7" strokeWidth="5" />
      <path d="M32 40 Q 58 44 60 70 L44 66 Q 40 52 32 40Z" fill="#FFB6C9" />
      <path d="M132 40 Q 106 44 104 70 L120 66 Q 124 52 132 40Z" fill="#FFB6C9" />
      {/* 액자 */}
      <rect x="176" y="44" width="42" height="36" rx="8" fill="#FFFDF7" />
      <rect x="182" y="50" width="30" height="24" rx="5" fill="#FFD9CF" />
      <circle cx="197" cy="62" r="6" fill="#FF8B73" />
      <rect x="238" y="52" width="30" height="40" rx="8" fill="#FFFDF7" />
      <rect x="243" y="57" width="20" height="30" rx="4" fill="#CDEBFC" />
      <path d="M247 78 l5 -9 4 5 3 -4 3 8Z" fill="#7FD8C0" />
      {/* 소파 */}
      <g>
        <rect x="292" y="164" width="98" height="54" rx="22" fill="#FFB6C9" />
        <rect x="300" y="150" width="42" height="44" rx="16" fill="#FFC6D6" />
        <rect x="342" y="150" width="42" height="44" rx="16" fill="#FFC6D6" />
        <rect x="288" y="196" width="104" height="34" rx="16" fill="#FF9DB6" />
        <rect x="296" y="222" width="10" height="16" rx="4" fill="#B9805A" />
        <rect x="374" y="222" width="10" height="16" rx="4" fill="#B9805A" />
        <rect x="312" y="170" width="26" height="26" rx="9" fill="#FFE066" transform="rotate(-10 325 183)" />
      </g>
      {/* 화분 */}
      <g>
        <path d="M44 208 Q 24 180 42 166 Q 54 182 52 208Z" fill="#7FD8C0" />
        <path d="M50 208 Q 74 180 58 160 Q 42 182 50 208Z" fill="#5CC49C" />
        <path d="M48 210 Q 48 190 56 176" stroke="#3FB39A" strokeWidth="3" fill="none" />
        <path d="M36 208 H64 L60 236 H40Z" fill="#E3A76F" />
        <rect x="34" y="204" width="32" height="9" rx="4" fill="#F0BC85" />
      </g>
      {/* 러그 */}
      <ellipse cx="200" cy="268" rx="126" ry="26" fill="#FFD9CF" opacity=".85" />
      <ellipse cx="200" cy="268" rx="98" ry="18" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="8 8" opacity=".8" />
      {/* 바닥 */}
      <path d="M0 230 H400 V300 H0Z" fill="#F1CFA8" opacity=".35" />
      {/* 무드등 */}
      <rect x="362" y="118" width="6" height="100" rx="3" fill="#C99C75" />
      <path d="M344 82 H386 L378 122 H352Z" fill="#FFE08A" />
      <ellipse cx="365" cy="82" rx="21" ry="6" fill="#FFF3C4" />
    </svg>
  );
}

function SceneBackdrop({ scene }: { scene: StoryScene }) {
  if (scene === 'sea') return <SeaBackdrop />;
  if (scene === 'space') return <SpaceBackdrop />;
  if (scene === 'playground') return <PlaygroundBackdrop />;
  return <HomeBackdrop />;
}

/**
 * 동화 삽화 — 장면 배경 + 아이가 그린 펫 컷아웃 + 친구/소품 합성.
 * 펫의 원본 그림(컷아웃)을 그대로 사용하므로 어떤 페이지에서도 우리 아이 펫이 주인공으로 등장한다.
 */
export function StoryIllustration({
  page,
  pet,
  className,
  compact = false
}: {
  page: StoryPage;
  pet?: PetRecord | null;
  className?: string;
  compact?: boolean;
}) {
  const companions = (page.companions ?? []).slice(0, 4);
  const props = (page.props ?? []).slice(0, 8);
  const showCloudRide = page.variant === 'journey-cloud';
  const isHome = page.scene === 'home';

  return (
    <div
      className={cn('scene-root aspect-[4/3] w-full select-none overflow-hidden rounded-[1.75rem]', className)}
      style={{ background: SCENE_BG[page.scene] }}
      role="img"
      aria-label={`${page.scene === 'sea' ? '바닷속' : page.scene === 'space' ? '별빛 우주' : page.scene === 'playground' ? '놀이터' : '우리 집'}을 배경으로 ${josa(pet?.name ?? '펫', ['가', '이'])} 등장하는 동화 삽화`}
    >
      <SceneBackdrop scene={page.scene} />

      {/* 구름 타기 변형 */}
      {showCloudRide ? (
        <div className="pointer-events-none absolute left-1/2 z-[2] -translate-x-1/2" style={{ bottom: '7%', fontSize: '34cqw', lineHeight: 1 }}>
          <span className="block animate-float">☁️</span>
        </div>
      ) : null}

      {/* 소품 */}
      {props.map((prop, i) => {
        const spot = PROP_SPOTS[i % PROP_SPOTS.length];
        return (
          <span
            key={`${prop}-${i}`}
            className="pointer-events-none absolute z-[1] animate-float"
            style={{ ...spot, fontSize: i === 0 ? '12cqw' : '9.5cqw', lineHeight: 1, animationDelay: `${i * 0.35}s`, filter: 'drop-shadow(0 4px 5px rgba(40,30,60,0.18))' }}
            aria-hidden
          >
            {prop}
          </span>
        );
      })}

      {/* 친구들 */}
      {companions.map((c, i) => {
        const spot = COMPANION_SPOTS[i % COMPANION_SPOTS.length];
        return (
          <span
            key={`${c}-${i}`}
            className="pointer-events-none absolute z-[3] animate-float-slow"
            style={{ ...spot, fontSize: spot.size, lineHeight: 1, animationDelay: spot.delay, filter: 'drop-shadow(0 5px 5px rgba(40,30,60,0.2))' } as CSSProperties}
            aria-hidden
          >
            {c}
          </span>
        );
      })}

      {/* 주인공 펫 */}
      <div
        className={cn(
          'pointer-events-none absolute left-1/2 z-[4] -translate-x-1/2',
          showCloudRide ? 'animate-float' : 'animate-float-slow'
        )}
        style={{
          width: isHome ? '39%' : '44%',
          top: showCloudRide ? '42%' : isHome ? '47%' : '50%',
          transform: 'translate(-50%, -50%)'
        }}
      >
        {pet?.image ? (
          <img
            src={pet.image}
            alt=""
            draggable={false}
            className="h-auto w-full object-contain"
            style={{ filter: 'drop-shadow(0 10px 10px rgba(40,30,60,0.24))' }}
          />
        ) : (
          <div className="flex aspect-square items-center justify-center rounded-full bg-white/80 text-5xl">⭐</div>
        )}
      </div>

      {/* 반짝이 장식 */}
      {page.variant === 'intro' || page.variant === 'treasure' ? (
        <>
          <span className="pointer-events-none absolute left-[26%] top-[14%] z-[5] animate-twinkle text-[7cqw]" style={{ lineHeight: 1 }} aria-hidden>
            ✨
          </span>
          <span className="pointer-events-none absolute right-[24%] top-[26%] z-[5] animate-twinkle text-[6cqw]" style={{ lineHeight: 1, animationDelay: '.6s' }} aria-hidden>
            ⭐
          </span>
        </>
      ) : null}
      {page.variant === 'song' ? (
        <div className="pointer-events-none absolute inset-x-0 top-[8%] z-[5] flex justify-center gap-[8cqw] text-[7cqw]" aria-hidden>
          <span className="animate-bounce-soft">🎵</span>
          <span className="animate-bounce-soft" style={{ animationDelay: '.3s' }}>🎶</span>
          <span className="animate-bounce-soft" style={{ animationDelay: '.6s' }}>🎵</span>
        </div>
      ) : null}

      {/* 아래쪽 부드러운 비네트 */}
      {!compact ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[18%]" style={{ background: 'linear-gradient(180deg, transparent, rgba(30,20,50,0.16))' }} />
      ) : null}
    </div>
  );
}
