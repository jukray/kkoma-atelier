import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlarmClock,
  BookOpen,
  Check,
  Download,
  ExternalLink,
  FileUp,
  HardDrive,
  Heart,
  Info,
  LockKeyhole,
  Palette,
  PawPrint,
  Pencil,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Volume2
} from 'lucide-react';
import type { DrawingOrigin } from '../types';
import type { BackupPayload } from '../store/AppContext';
import { dbClear } from '../store/db';
import { getTemplate } from '../domain/templates';
import { storyCoverEmoji, storyWorldName } from '../services/ai/storyLocal';
import { aiMode } from '../services/ai';
import { getStage } from '../domain/pets';
import { isSpeechSupported, speakText, stopSpeaking } from '../lib/speech';
import { playSfx } from '../lib/audio';
import { cn, downloadTextFile, formatRelativeDay, josa, todayKey } from '../lib/utils';
import { useApp } from '../store/AppContext';
import { EmptyState, Modal, PageHeader, ProgressBar } from '../components/ui';
import { ParentGate } from '../components/ParentGate';

type ParentTab = 'profile' | 'manage' | 'sound' | 'time' | 'backup' | 'privacy';
type ManageTab = 'drawings' | 'books' | 'pets';

const TABS: { id: ParentTab; label: string; emoji: string }[] = [
  { id: 'profile', label: '프로필', emoji: '👤' },
  { id: 'manage', label: '작품 관리', emoji: '🖼️' },
  { id: 'sound', label: '소리·읽어주기', emoji: '🔊' },
  { id: 'time', label: '이용 시간', emoji: '⏰' },
  { id: 'backup', label: '백업', emoji: '💾' },
  { id: 'privacy', label: '개인정보', emoji: '🔒' }
];

const LIMIT_OPTIONS = [
  { value: 0, label: '제한 없음' },
  { value: 15, label: '15분' },
  { value: 30, label: '30분' },
  { value: 45, label: '45분' },
  { value: 60, label: '60분' }
];

const ORIGIN_LABEL: Record<DrawingOrigin, string> = { follow: '따라 그리기', template: '색칠놀이', free: '자유 그림' };

const USAGE_KEY = 'kkoma.usage.v1';
const RECENT_KEY = 'kkoma.recentColors.v1';

function readUsageSeconds(): number {
  try {
    const raw = localStorage.getItem(USAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { date?: string; seconds?: number };
    return parsed.date === todayKey() ? Math.max(0, Math.floor(parsed.seconds ?? 0)) : 0;
  } catch {
    return 0;
  }
}

function summarizeBackup(value: unknown): { payload: BackupPayload; summary: string } | null {
  const v = value as Partial<BackupPayload> | null;
  if (
    !v ||
    v.app !== 'kkoma-atelier' ||
    !Array.isArray(v.drawings) ||
    !Array.isArray(v.pets) ||
    !Array.isArray(v.books) ||
    !v.meta ||
    typeof v.meta.profile?.name !== 'string'
  ) {
    return null;
  }
  return {
    payload: v as BackupPayload,
    summary: `그림 ${v.drawings.length}개 · 펫 ${v.pets.length}마리 · 동화 ${v.books.length}권`
  };
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        'relative h-8 w-14 shrink-0 rounded-full transition-colors duration-200 active:scale-95',
        checked ? 'bg-mint' : 'bg-[#EBDCD0]'
      )}
    >
      <span
        className={cn(
          'absolute top-1 h-6 w-6 rounded-full bg-white shadow-sm transition-all duration-200',
          checked ? 'left-7' : 'left-1'
        )}
      />
    </button>
  );
}

export function ParentDashboardPage() {
  const navigate = useNavigate();
  const {
    meta,
    pets,
    drawings,
    books,
    activePet,
    updateMeta,
    deleteDrawing,
    deleteBook,
    deletePet,
    saveDrawing,
    exportBackup,
    restoreBackup,
    toast
  } = useApp();

  const [unlocked, setUnlocked] = useState(false);
  const [gateOpen, setGateOpen] = useState(true);
  const [tab, setTab] = useState<ParentTab>('profile');
  const [manageTab, setManageTab] = useState<ManageTab>('drawings');
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'drawing' | 'book' | 'pet'; id: string; label: string } | null>(null);
  const [deleteGateOpen, setDeleteGateOpen] = useState(false);
  const [pendingBackup, setPendingBackup] = useState<{ payload: BackupPayload; summary: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [resetGateOpen, setResetGateOpen] = useState(false);
  const [, setTick] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 이용 시간 탭에서는 1초마다 사용 시간을 다시 읽어 실시간에 가깝게 보여준다.
  useEffect(() => {
    if (!unlocked || tab !== 'time') return;
    const timer = window.setInterval(() => setTick((v) => v + 1), 1000);
    return () => window.clearInterval(timer);
  }, [unlocked, tab]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  if (!unlocked) {
    return (
      <div className="min-h-dvh bg-cream-fade">
        <div className="page py-6">
          <PageHeader title="부모님 메뉴" subtitle="보호자만 이용할 수 있어요" backTo="/" />
          <div className="relative mt-4 overflow-hidden rounded-[2.25rem] border-2 border-white bg-gradient-to-br from-lilac-soft via-white to-sky-soft p-6 text-center shadow-card">
            <span className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/40" />
            <div className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-[2rem] border-2 border-white bg-white/90 shadow-soft">
              <LockKeyhole size={44} className="text-lilac-deep" strokeWidth={2.2} />
              <span className="absolute -right-2 -top-1 animate-twinkle text-xl">✨</span>
            </div>
            <h2 className="relative mt-4 font-display text-2xl leading-snug text-ink">어른만 들어올 수 있어요</h2>
            <p className="relative mx-auto mt-2 max-w-[300px] text-sm leading-relaxed text-muted">
              프로필, 작품 관리, 백업, 이용 시간 설정은 부모님 확인(두 자리 수 계산)을 통과해야 열려요.
            </p>
            <button
              className="btn-lilac mt-5 w-full"
              onClick={() => {
                playSfx('tap');
                setGateOpen(true);
              }}
            >
              <LockKeyhole size={20} /> 부모님 확인하기
            </button>
            <button
              className="btn-ghost btn-sm mt-1.5 w-full text-xs text-muted"
              onClick={() => {
                playSfx('tap');
                navigate('/');
              }}
            >
              아이 화면으로 돌아가기
            </button>
          </div>
        </div>
        <ParentGate
          open={gateOpen}
          onClose={() => setGateOpen(false)}
          onSuccess={() => {
            setUnlocked(true);
            setGateOpen(false);
            playSfx('sparkle');
          }}
          title="부모님 확인"
          description="부모님 메뉴에 들어가려면 계산 문제를 풀어 주세요."
        />
      </div>
    );
  }

  const settings = meta.settings;
  const usageSeconds = readUsageSeconds();
  const limitSeconds = settings.limitMinutes > 0 ? settings.limitMinutes * 60 : 0;
  const limitReached = limitSeconds > 0 && usageSeconds >= limitSeconds;
  const usagePercent = limitSeconds > 0 ? (usageSeconds / limitSeconds) * 100 : 0;
  const usedMin = Math.floor(usageSeconds / 60);
  const usedSec = usageSeconds % 60;

  const updateSettings = (patch: Partial<typeof settings>) => {
    updateMeta((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  };

  const testVoice = () => {
    if (!isSpeechSupported()) {
      toast('이 기기에서는 읽어주기를 지원하지 않아요', '🔈');
      return;
    }
    playSfx('tap');
    speakText('안녕! 나는 꼬마 아틀리에 친구야. 오늘도 신나게 놀아 보자!', { rate: settings.voiceRate });
  };

  const handleExport = () => {
    try {
      const payload = exportBackup();
      downloadTextFile(`kkoma-atelier-backup-${todayKey()}.json`, JSON.stringify(payload));
      playSfx('success');
      toast('백업 파일을 내보냈어요. 안전한 곳에 보관해 주세요!', '💾');
    } catch {
      toast('백업 파일을 만들지 못했어요. 다시 시도해 주세요.', '⚠️');
    }
  };

  const handleFilePicked = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const result = summarizeBackup(parsed);
      if (!result) {
        toast('꼬마 아틀리에 백업 파일이 아니에요. 파일을 다시 확인해 주세요.', '⚠️');
        return;
      }
      playSfx('tap');
      setPendingBackup(result);
    } catch {
      toast('백업 파일을 읽지 못했어요. 파일이 손상되지 않았는지 확인해 주세요.', '⚠️');
    }
  };

  const applyRestore = async () => {
    if (!pendingBackup || busy) return;
    setBusy(true);
    try {
      await restoreBackup(pendingBackup.payload);
      setPendingBackup(null);
      playSfx('sparkleBig');
      toast('백업을 불러왔어요! 그림과 동화가 안전하게 돌아왔어요.', '🎉');
    } catch (err) {
      toast(err instanceof Error ? err.message : '백업을 불러오지 못했어요.', '⚠️');
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    const target = deleteTarget;
    setDeleteTarget(null);
    if (!target) return;
    try {
      if (target.type === 'drawing') {
        await deleteDrawing(target.id);
        toast(`‘${target.label}’ 그림을 삭제했어요`, '🧹');
      } else if (target.type === 'book') {
        await deleteBook(target.id);
        toast(`‘${target.label}’ 동화책을 삭제했어요`, '🧹');
      } else {
        // 펫을 지우면 이 펫으로 만든 그림의 연결도 함께 정리한다.
        drawings.filter((d) => d.petId === target.id).forEach((d) => saveDrawing({ ...d, petId: undefined, updatedAt: new Date().toISOString() }));
        await deletePet(target.id);
        toast(`‘${target.label}’ 펫을 삭제했어요`, '🧹');
      }
      playSfx('pop');
    } catch {
      toast('삭제하지 못했어요. 잠시 후 다시 시도해 주세요.', '⚠️');
    }
  };

  const resetEverything = async () => {
    setBusy(true);
    try {
      stopSpeaking();
      await Promise.all([dbClear('drawings'), dbClear('pets'), dbClear('books'), dbClear('meta')]);
      try {
        localStorage.removeItem(USAGE_KEY);
        localStorage.removeItem(RECENT_KEY);
      } catch {
        // ignore
      }
      toast('모든 데이터를 지웠어요. 처음 상태로 다시 시작할게요!', '🔄');
      window.setTimeout(() => {
        window.location.hash = '#/';
        window.location.reload();
      }, 500);
    } catch {
      setBusy(false);
      toast('초기화하지 못했어요. 잠시 후 다시 시도해 주세요.', '⚠️');
    }
  };

  const requestDelete = (type: 'drawing' | 'book' | 'pet', id: string, label: string) => {
    playSfx('tap');
    setDeleteTarget({ type, id, label });
    setDeleteGateOpen(true);
  };

  return (
    <div className="min-h-dvh bg-cream-fade">
      <div className="page pb-12">
        <PageHeader
          title="부모님 메뉴"
          subtitle="아이의 꼬마 아틀리에를 함께 돌봐요"
          backTo="/"
          right={
            <span className="chip bg-mint-soft text-[#164A40]">
              <ShieldCheck size={14} /> 보호자 확인됨
            </span>
          }
        />

        {/* 탭 */}
        <div className="mb-3 flex flex-wrap gap-2 pb-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              aria-pressed={tab === t.id}
              onClick={() => {
                playSfx('tap');
                setTab(t.id);
              }}
              className={cn(
                'flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-3.5 font-display text-[13px] shadow-soft transition active:scale-95',
                tab === t.id ? 'bg-ink text-white' : 'bg-white text-ink'
              )}
            >
              <span>{t.emoji}</span>
              {t.label}
            </button>
          ))}
        </div>

        {/* ── 프로필 ─────────────────────────────────────────── */}
        {tab === 'profile' ? (
          <div className="grid gap-3 animate-slide-up">
            <section className="relative overflow-hidden rounded-[2rem] border-2 border-white bg-white p-4 shadow-soft">
              <div className="flex items-center gap-3">
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[1.4rem] bg-butter-soft text-4xl shadow-soft">
                  {meta.profile.avatar}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-xl leading-tight text-ink">{meta.profile.name || '친구'}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {meta.profile.age}살 · 대표 펫 {activePet ? `${activePet.name} (${getStage(activePet.stage).name})` : '없음'}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted">처음 시작한 날부터 지금까지의 기록이에요.</p>
                </div>
              </div>
              <button
                className="btn-secondary btn-sm mt-3 w-full"
                onClick={() => {
                  playSfx('tap');
                  navigate('/welcome?edit=1');
                }}
              >
                <Pencil size={17} /> 프로필 수정하기
              </button>
            </section>

            <section className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'drawings', emoji: '🖼️', label: '그림', value: drawings.length, tone: 'bg-coral-soft text-coral-deep' },
                  { id: 'pets', emoji: '🐾', label: '펫', value: pets.length, tone: 'bg-mint-soft text-mint-deep' },
                  { id: 'books', emoji: '📖', label: '동화책', value: books.length, tone: 'bg-lilac-soft text-lilac-deep' }
                ] as { id: ManageTab; emoji: string; label: string; value: number; tone: string }[]
              ).map((s) => (
                <button
                  key={s.label}
                  type="button"
                  aria-label={`${s.label} 관리 열기`}
                  onClick={() => {
                    playSfx('tap');
                    setManageTab(s.id);
                    setTab('manage');
                  }}
                  className="rounded-[1.5rem] border border-white bg-white/95 p-3 text-center shadow-soft transition active:scale-95"
                >
                  <span className={cn('mx-auto flex h-10 w-10 items-center justify-center rounded-full text-lg', s.tone)}>{s.emoji}</span>
                  <p className="mt-1.5 font-display text-2xl leading-none text-ink">{s.value}</p>
                  <p className="mt-1 text-[11px] text-muted">{s.label}</p>
                </button>
              ))}
            </section>

            <section className="card">
              <div className="mb-2.5 flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 font-display text-lg text-ink">
                  <PawPrint size={19} className="text-mint-deep" /> 우리 아이 펫
                </h2>
                <span className="text-[11px] text-muted">{pets.length}마리</span>
              </div>
              {pets.length === 0 ? (
                <p className="rounded-2xl bg-cream px-4 py-3 text-center text-xs text-muted">아직 만든 펫이 없어요. 아이가 그림을 그려 펫을 만들어 볼 수 있어요.</p>
              ) : (
                <div className="grid gap-2">
                  {pets.map((p) => {
                    const stage = getStage(p.stage);
                    return (
                      <div key={p.id} className="flex items-center gap-3 rounded-2xl bg-cream/70 p-2.5">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1">
                          <img src={p.image} alt="" className="h-full w-full object-contain" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="flex items-center gap-1.5 truncate font-display text-sm text-ink">
                            {p.name}
                            {meta.activePetId === p.id ? <span className="chip bg-coral px-2 py-0.5 text-[9px] text-white">대표</span> : null}
                          </p>
                          <p className="text-[11px] text-muted">
                            {stage.emoji} {stage.name} · {p.xp} XP · 돌봄 {p.careCount}번
                          </p>
                        </div>
                        <button
                          className="btn-secondary btn-sm shrink-0 px-3 text-xs"
                          onClick={() => {
                            playSfx('tap');
                            navigate(`/pets/${p.id}`);
                          }}
                        >
                          보기
                        </button>
                        <button
                          className="btn-danger btn-sm shrink-0 px-2.5"
                          aria-label={`${p.name} 펫 삭제`}
                          onClick={() => requestDelete('pet', p.id, p.name)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <div className="rounded-2xl bg-white/80 px-4 py-3 text-[11px] leading-relaxed text-muted">
              💡 아이의 성장 기록은 이 기기 안에만 저장돼요. 기기를 바꾸기 전에는 <b className="font-display text-ink">백업</b> 탭에서 꼭 백업해 주세요.
            </div>
          </div>
        ) : null}

        {/* ── 작품 관리 ──────────────────────────────────────── */}
        {tab === 'manage' ? (
          <div className="animate-slide-up">
            <div className="mb-3 grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'drawings', label: '그림', emoji: '🖼️', count: drawings.length },
                  { id: 'books', label: '동화책', emoji: '📖', count: books.length },
                  { id: 'pets', label: '펫', emoji: '🐾', count: pets.length }
                ] as { id: ManageTab; label: string; emoji: string; count: number }[]
              ).map((m) => (
                <button
                  key={m.id}
                  aria-pressed={manageTab === m.id}
                  onClick={() => {
                    playSfx('tap');
                    setManageTab(m.id);
                  }}
                  className={cn(
                    'flex min-h-[52px] items-center justify-center gap-1.5 rounded-2xl border-2 font-display text-sm shadow-soft transition active:scale-95',
                    manageTab === m.id ? 'border-sky bg-sky text-white' : 'border-white bg-white/90 text-ink'
                  )}
                >
                  <span>{m.emoji}</span>
                  {m.label}
                  <span className={cn('rounded-full px-1.5 py-0.5 text-[10px]', manageTab === m.id ? 'bg-white/25' : 'bg-cream text-muted')}>
                    {m.count}
                  </span>
                </button>
              ))}
            </div>

            {manageTab === 'drawings' ? (
              drawings.length === 0 ? (
                <EmptyState emoji="🖼️" title="관리할 그림이 없어요" description="아이가 그림을 그리면 여기에 모여요." />
              ) : (
                <div className="grid gap-2.5">
                  {drawings.map((d) => {
                    const tpl = getTemplate(d.templateId);
                    return (
                      <div key={d.id} className="flex items-center gap-3 rounded-[1.5rem] border border-white bg-white/95 p-2.5 shadow-soft">
                        <div className="paper relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white">
                          <img src={d.rendered} alt="" className="h-full w-full object-contain p-1" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-sm text-ink">{d.title}</p>
                          <p className="mt-0.5 truncate text-[11px] text-muted">
                            {ORIGIN_LABEL[d.origin]}
                            {tpl ? ` · ${tpl.emoji} ${tpl.name}` : ''} · {formatRelativeDay(d.createdAt)}
                          </p>
                          <p className="mt-0.5 text-[10.5px] text-muted">
                            색 {d.colorsUsed.length}가지{d.petId && pets.some((p) => p.id === d.petId) ? ' · 펫 연결됨' : ''}
                          </p>
                        </div>
                        <button
                          className="btn-danger btn-sm shrink-0 px-3"
                          aria-label={`${d.title} 그림 삭제`}
                          onClick={() => requestDelete('drawing', d.id, d.title)}
                        >
                          <Trash2 size={16} /> 삭제
                        </button>
                      </div>
                    );
                  })}
                </div>
              )
            ) : null}

            {manageTab === 'books' ? (
              books.length === 0 ? (
                <EmptyState emoji="📚" title="관리할 동화책이 없어요" description="아이와 함께 첫 동화책을 만들어 보세요." />
              ) : (
                <div className="grid gap-2.5">
                  {books.map((b) => (
                    <div key={b.id} className="flex items-center gap-3 rounded-[1.5rem] border border-white bg-white/95 p-2.5 shadow-soft">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-lilac-soft to-berry-pale text-3xl">
                        {storyCoverEmoji(b.worldId)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-sm text-ink">{b.title}</p>
                        <p className="mt-0.5 truncate text-[11px] text-muted">
                          {b.petName} · {storyWorldName(b.worldId)} · {b.pages.length}쪽
                        </p>
                        <p className="mt-0.5 text-[10.5px] text-muted">{formatRelativeDay(b.createdAt)} 만듦</p>
                      </div>
                      <div className="flex shrink-0 flex-col gap-1.5">
                        <button
                          className="btn-secondary btn-sm px-3 text-xs"
                          onClick={() => {
                            playSfx('page');
                            navigate(`/stories/read/${b.id}`);
                          }}
                        >
                          <BookOpen size={15} /> 읽기
                        </button>
                        <button
                          className="btn-danger btn-sm px-3 text-xs"
                          aria-label={`${b.title} 동화책 삭제`}
                          onClick={() => requestDelete('book', b.id, b.title)}
                        >
                          <Trash2 size={15} /> 삭제
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : null}

            {manageTab === 'pets' ? (
              pets.length === 0 ? (
                <EmptyState emoji="🐾" title="관리할 펫이 없어요" description="아이 그림으로 펫을 만들면 여기에 모여요." />
              ) : (
                <div className="grid gap-2.5">
                  {pets.map((p) => (
                    <div key={p.id} className="flex items-center gap-3 rounded-[1.5rem] border border-white bg-white/95 p-2.5 shadow-soft">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-cream p-1.5">
                        <img src={p.image} alt="" className="h-full w-full object-contain" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-sm text-ink">
                          {p.name} {meta.activePetId === p.id ? '· 대표' : ''}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted">
                          {getStage(p.stage).emoji} {getStage(p.stage).name} · {p.xp} XP · 돌봄 {p.careCount}번
                        </p>
                        <p className="mt-0.5 text-[10.5px] text-muted">{formatRelativeDay(p.createdAt)} 태어남</p>
                      </div>
                      <button
                        className="btn-danger btn-sm shrink-0 px-3"
                        aria-label={`${p.name} 펫 삭제`}
                        onClick={() => requestDelete('pet', p.id, p.name)}
                      >
                        <Trash2 size={16} /> 삭제
                      </button>
                    </div>
                  ))}
                </div>
              )
            ) : null}

            <div className="mt-3 flex items-start gap-2 rounded-2xl bg-butter-pale px-4 py-3 text-[11px] leading-relaxed text-ink/80">
              <Info size={15} className="mt-0.5 shrink-0" />
              <span>
                삭제는 부모님 확인을 한 번 더 거쳐요. 삭제한 그림·동화·펫은 되돌릴 수 없어요. 펫을 삭제하면 그 펫으로 만든 그림의 연결만 풀려요.
              </span>
            </div>
          </div>
        ) : null}

        {/* ── 소리·읽어주기 ──────────────────────────────────── */}
        {tab === 'sound' ? (
          <div className="grid gap-3 animate-slide-up">
            <section className="card">
              <h2 className="font-display text-lg text-ink">🔊 소리 설정</h2>
              <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-cream/70 p-3.5">
                <div className="min-w-0">
                  <p className="font-display text-sm text-ink">효과음</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-muted">버튼, 그림 도구, 돌봄, 축하 소리를 켜거나 꺼요.</p>
                </div>
                <Toggle
                  checked={settings.sound}
                  label="효과음 켜기 또는 끄기"
                  onChange={() => {
                    const next = !settings.sound;
                    updateSettings({ sound: next });
                    if (next) playSfx('toggle');
                    toast(next ? '효과음을 켰어요' : '효과음을 껐어요', next ? '🔊' : '🔇');
                  }}
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-3 rounded-2xl bg-cream/70 p-3.5">
                <div className="min-w-0">
                  <p className="font-display text-sm text-ink">동화 자동 읽어주기</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-muted">동화책을 펼칠 때 이 기기의 목소리로 읽어줘요. (동화 화면에서도 바꿀 수 있어요)</p>
                </div>
                <Toggle
                  checked={settings.narration}
                  label="동화 자동 읽어주기 켜기 또는 끄기"
                  onChange={() => {
                    const next = !settings.narration;
                    updateSettings({ narration: next });
                    playSfx('tap');
                    if (!next) stopSpeaking();
                    toast(next ? '동화를 자동으로 읽어줘요' : '동화를 조용히 볼 수 있어요', next ? '🗣️' : '🔈');
                  }}
                />
              </div>
            </section>

            <section className="card">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg text-ink">🗣️ 읽어주기 목소리 속도</h2>
                <span className="chip bg-lilac-soft text-lilac-deep">{settings.voiceRate.toFixed(2)}배</span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">
                아이가 듣기 편한 속도로 맞춰 주세요. 천천히(0.70배)부터 빠르게(1.30배)까지 조절할 수 있어요.
              </p>
              <input
                type="range"
                min={0.7}
                max={1.3}
                step={0.05}
                value={settings.voiceRate}
                aria-label="읽어주기 속도"
                onChange={(e) => updateSettings({ voiceRate: Number(e.target.value) })}
                className="range-coral mt-4 w-full"
              />
              <div className="mt-1 flex justify-between px-1 text-[10.5px] text-muted">
                <span>0.70 천천히</span>
                <span>1.00 보통</span>
                <span>1.30 빠르게</span>
              </div>
              <button className="btn-lilac btn-sm mt-3 w-full" onClick={testVoice}>
                <Volume2 size={17} /> 이 속도로 미리 들어보기
              </button>
              {!isSpeechSupported() ? (
                <p className="mt-2 rounded-xl bg-butter-pale px-3 py-2 text-[11px] leading-relaxed text-ink/80">
                  이 브라우저 또는 기기에서는 읽어주기(TTS)를 지원하지 않아요. 아이와 함께 소리 내어 읽어 주세요.
                </p>
              ) : (
                <p className="mt-2 text-[11px] leading-relaxed text-muted">
                  읽어주기는 기기에 내장된 한국어 목소리를 사용해요. 기기 설정의 ‘손쉬운 사용 → 말하기 콘텐츠’에서 한국어 목소리를 내려받으면 더 자연스러워요.
                </p>
              )}
              <div className="mt-3 flex items-center gap-2 rounded-2xl bg-white px-3.5 py-2.5">
                <Volume2 size={16} className="shrink-0 text-coral-deep" />
                <button
                  className="min-w-0 flex-1 truncate text-left text-xs text-ink underline decoration-dotted underline-offset-4"
                  onClick={() => {
                    updateSettings({ sound: !settings.sound });
                    playSfx('toggle');
                  }}
                >
                  효과음도 {settings.sound ? '켜져 있어요' : '꺼져 있어요'} · 눌러서 바꾸기
                </button>
              </div>
            </section>
          </div>
        ) : null}

        {/* ── 이용 시간 ──────────────────────────────────────── */}
        {tab === 'time' ? (
          <div className="grid gap-3 animate-slide-up">
            <section className="relative overflow-hidden rounded-[2rem] border-2 border-white bg-gradient-to-br from-sky-soft via-white to-mint-soft p-4 shadow-soft">
              <div className="flex items-center gap-2">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white bg-white/90 text-sky-deep shadow-soft">
                  <AlarmClock size={22} strokeWidth={2.4} />
                </span>
                <div>
                  <p className="font-display text-lg leading-tight text-ink">오늘의 놀이 시간</p>
                  <p className="text-[11px] text-muted">매일 자정에 새로 시작해요</p>
                </div>
              </div>
              <p className="mt-4 font-display text-4xl leading-none text-ink">
                {usedMin}
                <span className="ml-1 text-base text-muted">분</span>
                <span className="ml-1.5 text-2xl text-ink/80">{String(usedSec).padStart(2, '0')}</span>
                <span className="ml-0.5 text-sm text-muted">초</span>
              </p>
              <p className="mt-1.5 text-xs text-muted">
                {settings.limitMinutes > 0
                  ? `하루 한도 ${settings.limitMinutes}분 중 ${Math.min(100, Math.round(usagePercent))}% 사용했어요`
                  : '지금은 이용 시간 제한이 없어요'}
              </p>
              <ProgressBar
                value={limitSeconds > 0 ? Math.min(100, usagePercent) : 0}
                className="mt-2.5 h-3"
                barClassName={limitReached ? 'bg-coral' : 'bg-sky'}
              />
              {limitReached ? (
                <p className="mt-2.5 rounded-xl bg-coral-pale px-3 py-2 text-[11.5px] leading-relaxed text-coral-deep">
                  오늘 한도에 도달했어요. 아이 화면에는 ‘쉬어가기’ 안내가 보이고, 부모님 확인 후 10분씩 연장할 수 있어요.
                </p>
              ) : null}
            </section>

            <section className="card">
              <h2 className="font-display text-lg text-ink">⏳ 하루 이용 시간 한도</h2>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">
                한도의 80%에 도달하면 아이에게 부드럽게 알려주고, 한도에 닿으면 쉬어가기 화면이 나타나요. 한도는 아이가 스스로 바꿀 수 없어요.
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {LIMIT_OPTIONS.map((opt) => {
                  const active = settings.limitMinutes === opt.value;
                  return (
                    <button
                      key={opt.value}
                      aria-pressed={active}
                      onClick={() => {
                        playSfx('tap');
                        updateSettings({ limitMinutes: opt.value });
                        toast(opt.value === 0 ? '이용 시간 제한을 해제했어요' : `하루 ${opt.label}으로 정했어요`, '⏰');
                      }}
                      className={cn(
                        'flex min-h-[52px] items-center justify-center gap-1.5 rounded-2xl border-2 font-display text-sm shadow-soft transition active:scale-95',
                        active ? 'border-mint bg-mint text-[#164A40]' : 'border-white bg-cream/70 text-ink'
                      )}
                    >
                      {active ? <Check size={16} strokeWidth={3} /> : null}
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 rounded-2xl bg-white px-3.5 py-2.5 text-[11px] leading-relaxed text-muted">
                🔒 사용 시간 기록은 이 기기에만 저장되며, 어떤 서버로도 보내지 않아요. 아이가 쉬는 화면에서 ‘부모님과 10분 더 놀기’를 누르면 계산 문제를 통과해야 10분이 늘어나요.
              </p>
            </section>
          </div>
        ) : null}

        {/* ── 백업 ──────────────────────────────────────────── */}
        {tab === 'backup' ? (
          <div className="grid gap-3 animate-slide-up">
            <section className="card">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mint-soft text-mint-deep">
                  <Download size={24} strokeWidth={2.4} />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-lg leading-tight text-ink">백업 파일 내보내기</h2>
                  <p className="mt-0.5 text-[11px] leading-snug text-muted">그림·펫·동화·설정을 파일 하나로 저장해요.</p>
                </div>
              </div>
              <ul className="mt-3 grid gap-1.5 rounded-2xl bg-cream/70 p-3.5 text-xs text-ink/80">
                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5"><Palette size={15} className="text-coral-deep" /> 그림</span>
                  <b className="font-display">{drawings.length}개</b>
                </li>
                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5"><PawPrint size={15} className="text-mint-deep" /> 펫</span>
                  <b className="font-display">{pets.length}마리</b>
                </li>
                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5"><BookOpen size={15} className="text-lilac-deep" /> 동화책</span>
                  <b className="font-display">{books.length}권</b>
                </li>
                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5"><Sparkles size={15} className="text-butter" /> 모험·꾸미기·프로필</span>
                  <b className="font-display">포함</b>
                </li>
              </ul>
              <button className="btn-primary mt-3 w-full" onClick={handleExport}>
                <Download size={19} /> 백업 내보내기
              </button>
              <p className="mt-2 text-center text-[11px] text-muted">내보낸 파일은 기기의 ‘파일/다운로드’에 저장돼요.</p>
            </section>

            <section className="card">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-soft text-sky-deep">
                  <Upload size={24} strokeWidth={2.4} />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-lg leading-tight text-ink">백업 불러오기</h2>
                  <p className="mt-0.5 text-[11px] leading-snug text-muted">이전에 내보낸 백업 파일로 되돌려요.</p>
                </div>
              </div>
              <div className="mt-3 flex items-start gap-2 rounded-2xl bg-butter-pale px-3.5 py-2.5 text-[11px] leading-relaxed text-ink/80">
                <Info size={15} className="mt-0.5 shrink-0" />
                <span>지금 기기에 있는 그림·펫·동화·설정이 모두 백업 파일의 내용으로 <b>바뀌어요</b>. 꼭 필요한 경우에만 불러와 주세요.</span>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  void handleFilePicked(file);
                }}
              />
              <button
                className="btn-secondary mt-3 w-full"
                disabled={busy}
                onClick={() => {
                  playSfx('tap');
                  fileInputRef.current?.click();
                }}
              >
                <FileUp size={19} /> 백업 파일 고르기
              </button>
            </section>

            <div className="flex items-start gap-2 rounded-2xl bg-white/80 px-4 py-3 text-[11px] leading-relaxed text-muted">
              <HardDrive size={16} className="mt-0.5 shrink-0 text-muted" />
              <span>꼬마 아틀리에의 모든 데이터는 이 기기의 브라우저 저장 공간에만 있어요. 브라우저 기록을 지우거나 기기를 바꾸면 사라질 수 있으니, 가끔 백업해 두는 것을 추천해요.</span>
            </div>
          </div>
        ) : null}

        {/* ── 개인정보 ──────────────────────────────────────── */}
        {tab === 'privacy' ? (
          <div className="grid gap-3 animate-slide-up">
            <section className="card">
              <h2 className="flex items-center gap-2 font-display text-lg text-ink">
                <ShieldCheck size={20} className="text-mint-deep" /> 아이를 위한 안전한 기본값
              </h2>
              <div className="mt-3 grid gap-2">
                {[
                  { emoji: '🗄️', title: '기기에만 저장해요', text: '그림, 색칠 데이터, 펫, 꾸미기, 모험 기록, 동화책, 프로필(이름·나이·아바타), 이용 시간은 모두 이 기기 안에만 보관돼요.' },
                  { emoji: '🚫', title: '수집하지 않아요', text: '계정, 이메일, 전화번호, 위치, 연락처, 사진첩에 접근하지 않아요. 아이의 그림을 외부로 보내지 않아요.' },
                  { emoji: '🧸', title: '광고·결제·채팅 없음', text: '아이 화면에는 광고, 인앱 결제, 채팅, 댓글, 외부 링크가 전혀 없어요.' },
                  { emoji: '🔐', title: '부모님 영역은 따로', text: '삭제·백업·설정·시간 연장은 계산 문제로 보호된 부모님 메뉴에서만 할 수 있어요.' },
                  { emoji: '🤖', title: 'AI 도우미는 선택 사항', text: aiMode.usesRemote ? '현재 원격 AI 도우미가 연결되어 있어요. 부모님이 설정한 경우에만 이야기 만들기에 필요한 최소한의 글자만 전송돼요.' : '동화 짓기와 색칠 배색 도우미는 기기 안에서 스스로 동작해요. 지금은 어떤 그림이나 이야기도 외부 서버로 보내지 않아요.' }
                ].map((row) => (
                  <div key={row.title} className="flex items-start gap-3 rounded-2xl bg-cream/70 p-3.5">
                    <span className="text-2xl">{row.emoji}</span>
                    <div className="min-w-0">
                      <p className="font-display text-sm text-ink">{row.title}</p>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">{row.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-[2rem] border-2 border-[#FFD9CF] bg-white/95 p-4 shadow-soft">
              <h2 className="flex items-center gap-2 font-display text-lg text-ink">
                <RotateCcw size={19} className="text-coral-deep" /> 모든 데이터 지우기
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                그림, 펫, 동화책, 모험 기록, 프로필, 설정이 모두 사라지고 처음 상태(샘플 데이터 포함)로 돌아가요. 이 작업은 되돌릴 수 없어요.
              </p>
              <button
                className="btn-danger mt-3 w-full"
                disabled={busy}
                onClick={() => {
                  playSfx('tap');
                  setResetGateOpen(true);
                }}
              >
                <Trash2 size={18} /> 모든 데이터를 지우고 처음부터 시작
              </button>
            </section>

            <div className="flex items-start gap-2 rounded-2xl bg-white/80 px-4 py-3 text-[11px] leading-relaxed text-muted">
              <Heart size={15} className="mt-0.5 shrink-0 text-coral" />
              <span>꼬마 아틀리에는 아이의 상상과 창작을 응원해요. 궁금한 점이 있으면 이 기기의 보호자께서 직접 확인해 주세요.</span>
            </div>
            <div className="flex items-center justify-center gap-1.5 pb-1 text-[10.5px] text-muted">
              <ExternalLink size={12} /> 꼬마 아틀리에 v1.0 · 오프라인에서도 동작하는 설치형 앱(PWA)
            </div>
          </div>
        ) : null}
      </div>

      {/* 삭제 재확인 관문 */}
      <ParentGate
        open={deleteGateOpen}
        onClose={() => {
          setDeleteGateOpen(false);
          setDeleteTarget(null);
        }}
        onSuccess={() => {
          setDeleteGateOpen(false);
          void confirmDelete();
        }}
        title="삭제 확인"
        description={deleteTarget ? `‘${deleteTarget.label}’${josa(deleteTarget.label, ['를', '을']).slice(deleteTarget.label.length)} 정말 삭제할까요?` : '삭제하려면 계산 문제를 풀어 주세요.'}
      />

      {/* 백업 복원 확인 */}
      <Modal
        open={Boolean(pendingBackup)}
        onClose={() => {
          if (!busy) setPendingBackup(null);
        }}
        title="백업으로 되돌릴까요?"
        emoji="⚠️"
      >
        {pendingBackup ? (
          <>
            <div className="rounded-2xl bg-cream px-4 py-3.5 text-center">
              <p className="font-display text-base text-ink">{pendingBackup.summary}</p>
              <p className="mt-1 text-[11px] text-muted">
                내보낸 날: {pendingBackup.payload.exportedAt ? formatRelativeDay(pendingBackup.payload.exportedAt) : '알 수 없음'}
              </p>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              지금 기기에 있는 그림·펫·동화책·설정이 모두 이 백업의 내용으로 바뀌어요. 되돌릴 수 없어요.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button className="btn-secondary" disabled={busy} onClick={() => setPendingBackup(null)}>
                그만두기
              </button>
              <button className="btn-primary" disabled={busy} onClick={() => void applyRestore()}>
                {busy ? '불러오는 중…' : '되돌리기'}
              </button>
            </div>
          </>
        ) : null}
      </Modal>

      {/* 초기화 재확인 관문 */}
      <ParentGate
        open={resetGateOpen}
        onClose={() => setResetGateOpen(false)}
        onSuccess={() => {
          setResetGateOpen(false);
          void resetEverything();
        }}
        title="초기화 확인"
        description="모든 데이터를 지우려면 계산 문제를 풀어 주세요."
      />
    </div>
  );
}
