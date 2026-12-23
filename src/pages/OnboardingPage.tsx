import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, ChevronRight, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { playSfx } from '../lib/audio';
import { cn } from '../lib/utils';
import { useApp } from '../store/AppContext';
import { AdventureArt, DrawArt, PetArt, StoryArt } from '../components/MenuArt';

const AVATARS = ['🐰', '🐻', '🦊', '🐱', '🐼', '🐨', '🦁', '🐸', '🐥', '🦄', '🐙', '🐳'];
const AGES = [3, 4, 5, 6, 7];

const FEATURES = [
  { emoji: '🎨', title: '그림이 살아나요', text: '아이가 그린 그림 그대로 펫이 태어나요', art: DrawArt, bg: 'from-[#FFD9CE] to-[#FFEFC9]' },
  { emoji: '🌱', title: '함께 자라요', text: '밥 주고 놀아주면 쑥쑥 자라는 펫', art: PetArt, bg: 'from-[#CFF0E6] to-[#D6EEFC]' },
  { emoji: '🗺️', title: '세 곳의 모험', text: '산호바다 · 별빛 우주 · 신나는 놀이터', art: AdventureArt, bg: 'from-[#CFEBFC] to-[#E8DFFB]' },
  { emoji: '📖', title: '나만의 동화책', text: '내 펫이 주인공이 되는 이야기', art: StoryArt, bg: 'from-[#E6D9FB] to-[#FBD9E6]' }
];

export function OnboardingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { meta, updateMeta, toast } = useApp();
  const isEdit = searchParams.get('edit') === '1' || meta.onboarded;
  const [step, setStep] = useState<'intro' | 'profile'>(isEdit ? 'profile' : 'intro');
  const [avatar, setAvatar] = useState(meta.profile.avatar || '🐻');
  const [name, setName] = useState(meta.profile.name === '친구' && !meta.onboarded ? '' : meta.profile.name);
  const [age, setAge] = useState(meta.profile.age || 5);

  const displayName = name.trim() || '친구';

  const save = () => {
    const cleanName = name.trim() || '친구';
    updateMeta((prev) => ({
      ...prev,
      profile: { name: cleanName, age, avatar },
      onboarded: true
    }));
    playSfx('success');
    if (isEdit) {
      toast('프로필을 저장했어요', '💾');
      navigate('/', { replace: true });
    } else {
      toast(`반가워요, ${cleanName}! 꼬마 아틀리에에 온 걸 환영해요`, '🎉');
      navigate('/', { replace: true });
    }
  };

  if (step === 'intro') {
    return (
      <div className="min-h-dvh bg-cream-fade">
        <div className="page flex min-h-dvh flex-col pb-8 pt-[max(1.5rem,env(safe-area-inset-top))]">
          {/* 로고 */}
          <div className="flex flex-col items-center pt-6 text-center">
            <div className="relative">
              <div className="flex h-24 w-24 rotate-[-4deg] items-center justify-center rounded-[2rem] border-2 border-white bg-gradient-to-br from-coral-soft via-butter-soft to-lilac-soft text-5xl shadow-card">
                🎨
              </div>
              <span className="absolute -right-3 -top-2 animate-twinkle text-2xl">✨</span>
              <span className="absolute -bottom-2 -left-3 animate-float text-xl">🖍️</span>
            </div>
            <p className="mt-4 font-display text-sm tracking-wide text-coral-deep">아이의 상상이 살아나는 곳</p>
            <h1 className="mt-1 font-display text-[34px] leading-tight text-ink">꼬마 아틀리에</h1>
            <p className="mt-2 max-w-[300px] text-sm leading-relaxed text-muted">
              아이가 그린 그림이 살아 움직이는 펫이 되고, 함께 모험하고 동화책의 주인공이 되는 놀이터예요.
            </p>
          </div>

          {/* 특징 카드 */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            {FEATURES.map((f) => {
              const Art = f.art;
              return (
                <div
                  key={f.title}
                  className={cn('relative min-h-[150px] overflow-hidden rounded-[1.9rem] border-2 border-white bg-gradient-to-br p-3.5 pb-14 shadow-soft', f.bg)}
                >
                  <span className="pointer-events-none absolute -right-4 -top-6 h-16 w-16 rounded-full bg-white/40" />
                  <span className="text-2xl">{f.emoji}</span>
                  <p className="mt-1 font-display text-[17px] leading-tight text-ink">{f.title}</p>
                  <p className="mt-1 text-[11px] leading-snug text-ink/65">{f.text}</p>
                  <Art className="pointer-events-none absolute -bottom-3 -right-1 h-[84px] w-[84px] drop-shadow-[0_6px_6px_rgba(78,59,54,0.14)]" />
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-2xl bg-white/80 px-4 py-3 text-[11px] leading-relaxed text-muted">
            <ShieldCheck size={18} className="shrink-0 text-mint-deep" />
            <span>광고도, 결제도, 채팅도 없어요. 그림과 이야기는 이 기기 안에만 안전하게 보관돼요.</span>
          </div>

          <div className="mt-auto pt-6">
            <button
              className="btn-primary btn-lg w-full"
              onClick={() => {
                playSfx('tap');
                setStep('profile');
              }}
            >
              <Sparkles size={22} /> 시작해 볼까요? <ChevronRight size={22} />
            </button>
            <p className="mt-2.5 text-center text-[11px] text-muted">다음 단계에서 아이의 프로필을 만들어요 (30초면 충분해요!)</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-cream-fade">
      <div className="page pb-10 pt-[max(1rem,env(safe-area-inset-top))]">
        <header className="mb-3 flex items-center gap-2.5">
          {!isEdit ? (
            <button
              aria-label="이전 단계"
              className="icon-btn h-12 w-12"
              onClick={() => {
                playSfx('tap');
                setStep('intro');
              }}
            >
              <ArrowLeft size={24} strokeWidth={2.6} />
            </button>
          ) : (
            <button
              aria-label="홈으로 가기"
              className="icon-btn h-12 w-12"
              onClick={() => {
                playSfx('tap');
                navigate('/');
              }}
            >
              <ArrowLeft size={24} strokeWidth={2.6} />
            </button>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-xl leading-tight text-ink">
              {isEdit ? '내 프로필' : '아이 프로필 만들기'}
            </h1>
            <p className="truncate text-xs text-muted">
              {isEdit ? '언제든 바꿀 수 있어요' : '꼬마 아틀리에가 아이를 알아볼 수 있게 해요'}
            </p>
          </div>
        </header>

        {/* 미리보기 */}
        <div className="relative overflow-hidden rounded-[2.1rem] border-2 border-white bg-gradient-to-br from-[#FFE6D8] via-[#FFF5E6] to-[#E9DEFF] p-5 text-center shadow-card">
          <span className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/40" />
          <span className="pointer-events-none absolute -bottom-10 -left-8 h-24 w-24 rounded-full bg-white/30" />
          <div className="relative">
            <div className="mx-auto flex h-24 w-24 rotate-[-3deg] items-center justify-center rounded-[2rem] border-[3px] border-white bg-butter-soft text-6xl shadow-card">
              {avatar}
            </div>
            <p className="mt-3 font-display text-2xl text-ink">안녕, {displayName}!</p>
            <p className="mt-0.5 text-xs text-muted">
              {age}살 · 꼬마 아틀리에의 멋진 친구
            </p>
            <span className="absolute left-[10%] top-2 animate-twinkle text-xl">✨</span>
            <span className="absolute right-[12%] top-8 animate-twinkle text-lg" style={{ animationDelay: '.6s' }}>⭐</span>
          </div>
        </div>

        {/* 아바타 선택 */}
        <section className="mt-4">
          <h2 className="mb-2 px-1 font-display text-base text-ink">1. 내 얼굴 친구를 골라 주세요</h2>
          <div className="grid grid-cols-6 gap-2">
            {AVATARS.map((a) => {
              const active = avatar === a;
              return (
                <button
                  key={a}
                  aria-label={`${a} 얼굴 고르기`}
                  aria-pressed={active}
                  onClick={() => {
                    playSfx('tap');
                    setAvatar(a);
                  }}
                  className={cn(
                    'relative flex aspect-square items-center justify-center rounded-2xl border-2 text-[30px] shadow-soft transition active:scale-90',
                    active ? 'border-coral bg-coral-pale ring-4 ring-coral/20' : 'border-white bg-white/90'
                  )}
                >
                  {a}
                  {active ? (
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-coral text-white">
                      <Check size={12} strokeWidth={3.4} />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </section>

        {/* 이름 */}
        <section className="mt-4">
          <label htmlFor="profile-name" className="mb-2 block px-1 font-display text-base text-ink">
            2. 내 이름(별명)을 적어 주세요
          </label>
          <input
            id="profile-name"
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 10))}
            placeholder="예: 하은, 민준 (비워 두면 ‘친구’)"
            maxLength={10}
            autoComplete="off"
            className="field text-center font-display text-lg"
          />
        </section>

        {/* 나이 */}
        <section className="mt-4">
          <h2 className="mb-2 px-1 font-display text-base text-ink">3. 나이는 몇 살인가요?</h2>
          <div className="grid grid-cols-5 gap-2">
            {AGES.map((n) => {
              const active = age === n;
              return (
                <button
                  key={n}
                  aria-pressed={active}
                  onClick={() => {
                    playSfx('tap');
                    setAge(n);
                  }}
                  className={cn(
                    'flex min-h-[56px] flex-col items-center justify-center rounded-2xl border-2 font-display shadow-soft transition active:scale-95',
                    active ? 'border-mint bg-mint text-[#164A40]' : 'border-white bg-white/90 text-ink'
                  )}
                >
                  <span className="text-xl leading-none">{n}</span>
                  <span className="mt-0.5 text-[10px] leading-none opacity-80">살</span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 px-1 text-[11px] text-muted">‘7살’을 골라도 8살이 되어도 계속 놀 수 있어요!</p>
        </section>

        <div className="mt-5 flex items-start gap-2 rounded-2xl bg-white/80 px-4 py-3 text-[11px] leading-relaxed text-muted">
          <Lock size={15} className="mt-0.5 shrink-0 text-lilac-deep" />
          <span>이름과 나이는 이 기기 안에만 저장되며, 어디에도 전송되지 않아요.</span>
        </div>

        <button className="btn-primary btn-lg mt-4 w-full" onClick={save}>
          {isEdit ? (
            <>
              <Check size={22} /> 프로필 저장하기
            </>
          ) : (
            <>
              <Sparkles size={22} /> 좋아요, 시작할게요!
            </>
          )}
        </button>
      </div>
    </div>
  );
}
