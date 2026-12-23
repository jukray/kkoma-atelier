import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, ChevronRight, House, LockKeyhole, Palette, PawPrint } from 'lucide-react';
import type { PetMood } from '../types';
import { getStage, nextStageInfo, petSpeech } from '../domain/pets';
import { playSfx } from '../lib/audio';
import { cn } from '../lib/utils';
import { useApp } from '../store/AppContext';
import { PetSprite } from '../components/PetSprite';
import { AdventureArt, DrawArt, PetArt, StoryArt } from '../components/MenuArt';
import { ProgressBar, SoundButton } from '../components/ui';

const MAIN_MENUS = [
  {
    to: '/draw',
    label: '그림 그리기',
    sub: '따라 그리기 · 색칠 · 자유',
    bg: 'from-[#FFD9CE] via-[#FFE4D6] to-[#FFEFC9]',
    accent: 'text-coral-deep',
    art: DrawArt,
    star: '🎨'
  },
  {
    to: '/pets',
    label: '펫 키우기',
    sub: '밥 주고 함께 놀아요',
    bg: 'from-[#CFF0E6] via-[#DDF5EC] to-[#D6EEFC]',
    accent: 'text-mint-deep',
    art: PetArt,
    star: '💖'
  },
  {
    to: '/adventure',
    label: '모험 떠나기',
    sub: '산호바다 · 우주 · 놀이터',
    bg: 'from-[#CFEBFC] via-[#E0ECFF] to-[#E8DFFB]',
    accent: 'text-sky-deep',
    art: AdventureArt,
    star: '🗺️'
  },
  {
    to: '/stories',
    label: '나의 동화책',
    sub: '내가 주인공이 되는 이야기',
    bg: 'from-[#E6D9FB] via-[#F2E4FB] to-[#FBD9E6]',
    accent: 'text-lilac-deep',
    art: StoryArt,
    star: '📖'
  }
] as const;

const DOCK = [
  { to: '/gallery', label: '나의 그림', Icon: Palette, bg: 'bg-coral-soft text-coral-deep' },
  { to: '/pets', label: '나의 펫', Icon: PawPrint, bg: 'bg-mint-soft text-mint-deep' },
  { to: '/house', label: '나의 집', Icon: House, bg: 'bg-butter-soft text-ink' },
  { to: '/stories', label: '동화책 보관함', Icon: BookOpen, bg: 'bg-lilac-soft text-lilac-deep' }
] as const;

const ROAM_SPOTS = [
  { x: 50, y: 82 },
  { x: 28, y: 80 },
  { x: 72, y: 80 },
  { x: 40, y: 86 },
  { x: 62, y: 86 },
  { x: 22, y: 86 },
  { x: 78, y: 86 }
];

export function HomePage() {
  const navigate = useNavigate();
  const { meta, activePet, drawings, pets, books } = useApp();
  const [mood, setMood] = useState<PetMood>('idle');
  const [pos, setPos] = useState({ x: 50, y: 82 });
  const [bubble, setBubble] = useState<string | null>(null);
  const [flip, setFlip] = useState(false);
  const moodRef = useRef<PetMood>('idle');
  moodRef.current = mood;
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setMood('idle');
    setBubble(null);
    setPos({ x: 50, y: 82 });
  }, [activePet?.id]);

  useEffect(() => {
    if (!activePet) return;
    const interval = window.setInterval(() => {
      if (moodRef.current !== 'idle' || document.visibilityState !== 'visible') return;
      setPos((prev) => {
        const options = ROAM_SPOTS.filter((s) => Math.abs(s.x - prev.x) > 8 || Math.abs(s.y - prev.y) > 3);
        const next = options[Math.floor(Math.random() * options.length)] ?? ROAM_SPOTS[0];
        setFlip(next.x < prev.x);
        return next;
      });
    }, 3400);
    return () => window.clearInterval(interval);
  }, [activePet]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const petThePet = () => {
    if (!activePet) return;
    playSfx('care');
    setMood('pet');
    setBubble(petSpeech(activePet));
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setMood('idle');
      setBubble(null);
    }, 2400);
  };

  const stage = activePet ? getStage(activePet.stage) : null;
  const xpInfo = activePet ? nextStageInfo(activePet.xp) : null;
  const greetingName = meta.profile.name?.trim() || '친구';

  return (
    <div className="min-h-dvh bg-cream-fade">
      <div className="page pb-32">
        {/* 인사 헤더 */}
        <header className="safe-top flex items-center gap-3 pb-3 pt-1">
          <button
            aria-label="내 프로필"
            onClick={() => {
              playSfx('tap');
              navigate('/welcome?edit=1');
            }}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[1.1rem] border-2 border-white bg-butter-soft text-2xl shadow-soft transition active:scale-95"
          >
            {meta.profile.avatar}
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-xl leading-tight text-ink">
              안녕, {greetingName}
              <span className="ml-1 text-lg">👋</span>
            </p>
            <p className="truncate text-xs text-muted">오늘도 꼬마 아틀리에에서 신나게 놀아 볼까요?</p>
          </div>
          <SoundButton />
          <button
            aria-label="부모님 메뉴"
            onClick={() => {
              playSfx('tap');
              navigate('/parent');
            }}
            className="icon-btn h-12 w-12 bg-lilac-soft text-lilac-deep"
          >
            <LockKeyhole size={21} strokeWidth={2.4} />
          </button>
        </header>

        {/* 중앙: 살아 움직이는 펫 */}
        <section
          className="relative overflow-hidden rounded-[2.5rem] border-4 border-white shadow-card"
          style={{
            background: 'linear-gradient(180deg, #FFE9D4 0%, #FFF5E6 60%, #F5D6B4 60%, #EFC9A0 100%)'
          }}
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[60%]">
            <div
              className="absolute inset-0 opacity-70"
              style={{
                backgroundImage: 'radial-gradient(rgba(255,255,255,0.85) 2.4px, transparent 2.8px)',
                backgroundSize: '26px 26px'
              }}
            />
            {/* 창문 */}
            <div className="absolute left-[7%] top-[12%] h-[45%] w-[22%] overflow-hidden rounded-2xl border-4 border-white bg-gradient-to-b from-[#BDE7FF] to-white shadow-soft">
              <span className="absolute right-[14%] top-[10%] text-2xl">☀️</span>
              <span className="absolute left-[4%] top-[52%] text-lg">☁️</span>
              <span className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-white" />
              <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-white" />
            </div>
            {/* 벽 장식 */}
            <button
              type="button"
              aria-label="집 꾸미러 가기"
              onClick={() => {
                playSfx('tap');
                navigate('/house');
              }}
              className="pointer-events-auto absolute right-[8%] top-[10%] flex h-12 w-12 rotate-[5deg] items-center justify-center rounded-2xl border-[3px] border-white bg-coral-soft text-xl shadow-sm transition active:scale-95"
            >
              🏠
            </button>
            <span className="absolute right-[24%] top-[15%] text-xl">☁️</span>
            <span className="absolute right-[44%] top-[8%] animate-twinkle text-base">✨</span>
            {/* 바닥 */}
            <div className="absolute inset-x-0 bottom-0 h-[40%]">
              <div className="absolute inset-x-0 top-0 h-2 bg-white/70" />
              <div className="absolute left-[8%] top-[46%] text-2xl opacity-80">🪴</div>
              <div className="absolute right-[8%] top-[52%] text-2xl opacity-80">🧸</div>
            </div>
          </div>

          <div className="relative aspect-[6/5] w-full">
            {activePet && stage && xpInfo ? (
              <>
                {/* 이름 & 성장 단계 */}
                <div className="absolute left-3 top-3 z-20 flex items-center gap-2 rounded-full border border-white bg-white/90 py-1 pl-1 pr-3 shadow-soft">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-butter-soft text-lg">{stage.emoji}</span>
                  <div className="leading-tight">
                    <p className="font-display text-sm text-ink">{activePet.name}</p>
                    <p className="text-[10px] text-muted">{stage.name} 펫</p>
                  </div>
                </div>

                {/* 말풍선 */}
                <div
                  className="pointer-events-none absolute z-30 w-max max-w-[56%] transition-[left,top] duration-700 ease-in-out"
                  style={{ left: `${Math.min(68, Math.max(32, pos.x))}%`, top: '30%', transform: 'translateX(-50%)' }}
                >
                  <div
                    key={bubble ?? 'default'}
                    className="relative animate-pop-in rounded-2xl border border-white bg-white/95 px-3.5 py-2 text-center font-display text-xs leading-snug text-ink shadow-soft"
                  >
                    {bubble ?? petSpeech(activePet)}
                    <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-white bg-white/95" />
                  </div>
                </div>

                {/* 움직이는 펫 */}
                <button
                  type="button"
                  aria-label={`${activePet.name} 쓰다듬기`}
                  onClick={petThePet}
                  className="absolute z-20 w-[36%] transition-[left,top] duration-700 ease-in-out active:scale-95"
                  style={{
                    left: `${pos.x}%`,
                    top: `${pos.y}%`,
                    transform: 'translate(-50%, -86%)'
                  }}
                >
                  <PetSprite pet={activePet} mood={mood} flip={flip} />
                </button>

                {/* 경험치 */}
                <div className="absolute inset-x-0 bottom-2.5 z-20 flex justify-center px-4">
                  <button
                    type="button"
                    onClick={() => navigate(`/pets/${activePet.id}`)}
                    className="flex w-full max-w-[280px] items-center gap-2 rounded-full border border-white bg-white/90 px-3 py-2 shadow-soft active:scale-[0.98]"
                  >
                    <span className="text-sm">{xpInfo.next ? xpInfo.next.emoji : '👑'}</span>
                    <div className="min-w-0 flex-1 text-left">
                      <div className="flex items-center justify-between text-[10px] font-semibold text-muted">
                        <span>{xpInfo.next ? `${xpInfo.next.name}까지` : '최고 단계 달성!'}</span>
                        <span>{xpInfo.next ? `${xpInfo.remaining} XP` : '멋져요!'}</span>
                      </div>
                      <ProgressBar value={xpInfo.progress * 100} className="mt-1 h-2" barClassName="bg-mint" />
                    </div>
                    <ChevronRight size={16} className="shrink-0 text-muted" />
                  </button>
                </div>
              </>
            ) : (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 px-6 text-center">
                <span className="animate-bounce-soft text-6xl">🖍️</span>
                <p className="font-display text-lg text-ink">그림을 그려 펫을 만들어 볼까요?</p>
                <p className="text-xs leading-relaxed text-muted">아이가 그린 그림이 그대로 살아 움직이는 펫이 돼요.</p>
                <button
                  className="btn-primary btn-sm mt-2"
                  onClick={() => {
                    playSfx('tap');
                    navigate('/draw');
                  }}
                >
                  그림 그리러 가기
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 2×2 큰 메뉴 */}
        <section className="mt-4 grid grid-cols-2 gap-3" aria-label="주요 메뉴">
          {MAIN_MENUS.map((menu) => {
            const Art = menu.art;
            const count =
              menu.to === '/pets' ? pets.length : menu.to === '/draw' ? drawings.length : menu.to === '/stories' ? books.length : null;
            return (
              <button
                key={menu.to}
                onClick={() => {
                  playSfx('tap');
                  navigate(menu.to);
                }}
                className={cn(
                  'group relative min-h-[154px] overflow-hidden rounded-[2rem] border-2 border-white bg-gradient-to-br p-4 text-left shadow-card transition-all duration-150 active:translate-y-[2px] active:scale-[0.985]',
                  menu.bg
                )}
              >
                <span className="pointer-events-none absolute -right-5 -top-8 h-20 w-20 rounded-full bg-white/35" />
                <span className="pointer-events-none absolute -bottom-10 -left-8 h-24 w-24 rounded-full bg-white/25" />
                <div className="relative z-10 flex items-start justify-between">
                  <div>
                    <p className={cn('font-display text-[19px] leading-tight text-ink', menu.accent)}>{menu.label}</p>
                    <p className="mt-1 text-[11px] leading-snug text-muted">{menu.sub}</p>
                  </div>
                  {count !== null ? <span className="chip bg-white/80 text-[10px] text-muted">{count}개</span> : null}
                </div>
                <Art className="pointer-events-none absolute -bottom-3 -right-2 h-[104px] w-[104px] drop-shadow-[0_8px_8px_rgba(78,59,54,0.14)] transition-transform duration-300 group-active:scale-95" />
                <span className="pointer-events-none absolute right-3 top-2 text-sm opacity-70">{menu.star}</span>
              </button>
            );
          })}
        </section>

        {/* 작은 안내 */}
        <div className="mt-3 flex items-center gap-2 rounded-2xl bg-white/70 px-4 py-2.5 text-[11px] text-muted">
          <span className="text-base">🔒</span>
          <span>모든 그림과 이야기는 이 기기 안에만 안전하게 보관돼요.</span>
        </div>
      </div>

      {/* 하단 독 */}
      <nav
        aria-label="빠른 메뉴"
        className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[540px] px-3 pb-[max(0.65rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-4 gap-1 rounded-[1.85rem] border border-white bg-white/95 p-1.5 shadow-pop backdrop-blur-md">
          {DOCK.map((item) => {
            const Icon = item.Icon;
            return (
              <button
                key={item.to}
                onClick={() => {
                  playSfx('tap');
                  navigate(item.to);
                }}
                className="flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-[1.4rem] px-1 py-1.5 transition active:scale-95 active:bg-cream"
              >
                <span className={cn('flex h-8 w-8 items-center justify-center rounded-full', item.bg)}>
                  <Icon size={17} strokeWidth={2.5} />
                </span>
                <span className="font-display text-[10.5px] leading-none text-ink">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
