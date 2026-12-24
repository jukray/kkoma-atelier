import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { BookRecord, DrawingRecord, MetaState, PetRecord, Stroke, ThemeId } from '../types';
import { dbGet, dbGetAll, dbPut, dbReplaceAllStores, dbReplaceMany, dbDelete } from './db';
import { createSeedData } from '../lib/seed';
import { defaultAdventureProgress } from '../domain/adventures';
import { setSoundEnabled } from '../lib/audio';
import { uid } from '../lib/utils';

export interface DrawingDraft {
  templateId: string;
  origin: 'follow' | 'template';
  strokes: Stroke[];
  themeId?: ThemeId;
}

export interface ToastMessage {
  id: string;
  message: string;
  emoji: string;
}

export interface BackupPayload {
  app: 'kkoma-atelier';
  version: 1;
  exportedAt: string;
  drawings: DrawingRecord[];
  pets: PetRecord[];
  books: BookRecord[];
  meta: MetaState;
}

interface AppContextValue {
  ready: boolean;
  loadError: string | null;
  retryLoad: () => void;
  drawings: DrawingRecord[];
  pets: PetRecord[];
  books: BookRecord[];
  meta: MetaState;
  activePet: PetRecord | null;
  draft: DrawingDraft | null;
  setDraft: (draft: DrawingDraft | null) => void;
  updateMeta: (updater: (prev: MetaState) => MetaState) => void;
  saveDrawing: (drawing: DrawingRecord) => void;
  deleteDrawing: (id: string) => Promise<void>;
  savePet: (pet: PetRecord) => void;
  deletePet: (id: string) => Promise<void>;
  saveBook: (book: BookRecord) => void;
  deleteBook: (id: string) => Promise<void>;
  unlockItems: (ids: string[]) => string[];
  exportBackup: () => BackupPayload;
  restoreBackup: (payload: unknown) => Promise<void>;
  toasts: ToastMessage[];
  toast: (message: string, emoji?: string) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function sortByCreated<T extends { createdAt: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isBackupDrawing(value: unknown): value is DrawingRecord {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.origin === 'string' &&
    isRecord(value.fills) &&
    Array.isArray(value.strokes) &&
    typeof value.rendered === 'string' &&
    isStringArray(value.colorsUsed) &&
    typeof value.createdAt === 'string'
  );
}

function isBackupPet(value: unknown): value is PetRecord {
  if (!isRecord(value)) return false;
  const stats = value.stats;
  if (!isRecord(stats)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.drawingId === 'string' &&
    typeof value.image === 'string' &&
    typeof value.createdAt === 'string' &&
    isFiniteNumber(value.xp) &&
    typeof value.stage === 'string' &&
    isFiniteNumber(stats.fullness) &&
    isFiniteNumber(stats.cleanliness) &&
    isFiniteNumber(stats.happiness) &&
    isFiniteNumber(stats.energy) &&
    isRecord(value.equipped) &&
    isFiniteNumber(value.careCount) &&
    isStringArray(value.visitedWorlds)
  );
}

function isBackupBook(value: unknown): value is BookRecord {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.petId === 'string' &&
    typeof value.petName === 'string' &&
    typeof value.worldId === 'string' &&
    typeof value.themeId === 'string' &&
    Array.isArray(value.pages) &&
    Array.isArray(value.choices) &&
    isRecord(value.selections) &&
    typeof value.createdAt === 'string'
  );
}

function isBackupMeta(value: unknown): value is MetaState {
  if (!isRecord(value)) return false;
  const profile = value.profile;
  const settings = value.settings;
  const room = value.room;
  const adventure = value.adventure;
  if (!isRecord(profile) || !isRecord(settings) || !isRecord(room) || !isRecord(adventure)) return false;
  return (
    typeof profile.name === 'string' &&
    isFiniteNumber(profile.age) &&
    typeof profile.avatar === 'string' &&
    typeof settings.sound === 'boolean' &&
    typeof settings.narration === 'boolean' &&
    isFiniteNumber(settings.voiceRate) &&
    isFiniteNumber(settings.limitMinutes) &&
    (value.activePetId === null || typeof value.activePetId === 'string') &&
    isStringArray(value.inventory) &&
    typeof room.themeId === 'string' &&
    typeof room.lighting === 'string' &&
    Array.isArray(room.items) &&
    typeof value.seeded === 'boolean' &&
    typeof value.onboarded === 'boolean' &&
    ['coral', 'space', 'playground'].every((world) => {
      const p = adventure[world];
      return isRecord(p) && Array.isArray(p.discoveries);
    })
  );
}

export function isBackupPayload(value: unknown): value is BackupPayload {
  if (!isRecord(value)) return false;
  return (
    value.app === 'kkoma-atelier' &&
    value.version === 1 &&
    Array.isArray(value.drawings) &&
    value.drawings.every(isBackupDrawing) &&
    Array.isArray(value.pets) &&
    value.pets.every(isBackupPet) &&
    Array.isArray(value.books) &&
    value.books.every(isBackupBook) &&
    isBackupMeta(value.meta)
  );
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadTick, setLoadTick] = useState(0);
  const [drawings, setDrawings] = useState<DrawingRecord[]>([]);
  const [pets, setPets] = useState<PetRecord[]>([]);
  const [books, setBooks] = useState<BookRecord[]>([]);
  const [meta, setMeta] = useState<MetaState | null>(null);
  const [draft, setDraft] = useState<DrawingDraft | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const metaRef = useRef<MetaState | null>(null);
  const petsRef = useRef<PetRecord[]>([]);
  petsRef.current = pets;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoadError(null);
      try {
        const [storedDrawings, storedPets, storedBooks, storedMeta] = await Promise.all([
          dbGetAll<DrawingRecord>('drawings'),
          dbGetAll<PetRecord>('pets'),
          dbGetAll<BookRecord>('books'),
          dbGet<MetaState>('meta', 'app')
        ]);
        if (cancelled) return;
        if (storedMeta && storedMeta.seeded) {
          metaRef.current = storedMeta;
          setMeta(storedMeta);
          setDrawings(sortByCreated(storedDrawings));
          setPets(sortByCreated(storedPets));
          setBooks(sortByCreated(storedBooks));
        } else {
          // 첫 실행: 샘플 그림/펫/동화를 만들어 아이가 바로 시작할 수 있게 한다.
          const seed = await createSeedData();
          if (cancelled) return;
          await Promise.all([
            dbReplaceMany('drawings', seed.drawings),
            dbReplaceMany('pets', seed.pets),
            dbReplaceMany('books', seed.books),
            dbPut('meta', seed.meta, 'app')
          ]);
          if (cancelled) return;
          metaRef.current = seed.meta;
          setMeta(seed.meta);
          setDrawings(sortByCreated(seed.drawings));
          setPets(sortByCreated(seed.pets));
          setBooks(sortByCreated(seed.books));
        }
        setReady(true);
      } catch (err) {
        if (cancelled) return;
        console.error(err);
        setLoadError('저장 공간을 열지 못했어요. 사파리 설정에서 저장 공간이 허용되어 있는지 확인해 주세요.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadTick]);

  useEffect(() => {
    if (meta) setSoundEnabled(meta.settings.sound);
  }, [meta]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, emoji = '✨') => {
      const id = uid('toast');
      setToasts((prev) => [...prev.slice(-2), { id, message, emoji }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 2800);
    },
    []
  );

  const commitMeta = useCallback((next: MetaState) => {
    metaRef.current = next;
    setMeta(next);
    void dbPut('meta', next, 'app').catch((e) => console.warn('meta save failed', e));
  }, []);

  const updateMeta = useCallback(
    (updater: (prev: MetaState) => MetaState) => {
      const prev = metaRef.current;
      if (!prev) return;
      commitMeta(updater(prev));
    },
    [commitMeta]
  );

  const saveDrawing = useCallback((drawing: DrawingRecord) => {
    setDrawings((prev) => sortByCreated([drawing, ...prev.filter((d) => d.id !== drawing.id)]));
    void dbPut('drawings', drawing).catch((e) => console.warn('drawing save failed', e));
  }, []);

  const deleteDrawing = useCallback(async (id: string) => {
    setDrawings((prev) => prev.filter((d) => d.id !== id));
    await dbDeleteSafe('drawings', id);
  }, []);


  const savePet = useCallback((pet: PetRecord) => {
    setPets((prev) => sortByCreated([pet, ...prev.filter((p) => p.id !== pet.id)]));
    void dbPut('pets', pet).catch((e) => console.warn('pet save failed', e));
  }, []);

  const deletePet = useCallback(async (id: string) => {
    setPets((prev) => prev.filter((p) => p.id !== id));
    await dbDeleteSafe('pets', id);
    const prev = metaRef.current;
    if (prev && prev.activePetId === id) {
      // 남은 펫 중 가장 최근 펫을 대표로 지정
      const remaining = petsRef.current.filter((p) => p.id !== id);
      commitMeta({ ...prev, activePetId: remaining[0]?.id ?? null });
    }
  }, [commitMeta]);

  const saveBook = useCallback((book: BookRecord) => {
    setBooks((prev) => sortByCreated([book, ...prev.filter((b) => b.id !== book.id)]));
    void dbPut('books', book).catch((e) => console.warn('book save failed', e));
  }, []);

  const deleteBook = useCallback(async (id: string) => {
    setBooks((prev) => prev.filter((b) => b.id !== id));
    await dbDeleteSafe('books', id);
  }, []);

  const unlockItems = useCallback(
    (ids: string[]): string[] => {
      const prev = metaRef.current;
      if (!prev) return [];
      const fresh = ids.filter((id) => id && !prev.inventory.includes(id));
      if (fresh.length > 0) {
        commitMeta({ ...prev, inventory: [...prev.inventory, ...fresh] });
      }
      return fresh;
    },
    [commitMeta]
  );

  const exportBackup = useCallback((): BackupPayload => {
    return {
      app: 'kkoma-atelier',
      version: 1,
      exportedAt: new Date().toISOString(),
      drawings,
      pets,
      books,
      meta: metaRef.current ?? {
        profile: { name: '친구', age: 5, avatar: '🐻' },
        settings: { sound: true, narration: true, voiceRate: 0.9, limitMinutes: 30 },
        activePetId: null,
        inventory: [],
        adventure: defaultAdventureProgress(),
        room: { themeId: 'cream', lighting: 'day', items: [] },
        seeded: true,
        onboarded: true
      }
    };
  }, [drawings, pets, books]);

  const restoreBackup = useCallback(async (payload: unknown) => {
    if (!isBackupPayload(payload)) {
      throw new Error('꼬마 아틀리에 백업 파일이 아니에요.');
    }
    await dbReplaceAllStores({
      drawings: payload.drawings,
      pets: payload.pets,
      books: payload.books,
      meta: payload.meta
    });
    metaRef.current = payload.meta;
    setMeta(payload.meta);
    setDrawings(sortByCreated(payload.drawings));
    setPets(sortByCreated(payload.pets));
    setBooks(sortByCreated(payload.books));
  }, []);

  const activePet = useMemo(() => {
    if (!meta) return null;
    return pets.find((p) => p.id === meta.activePetId) ?? pets[0] ?? null;
  }, [meta, pets]);

  const value = useMemo<AppContextValue | null>(() => {
    if (!meta) return null;
    return {
      ready,
      loadError,
      retryLoad: () => setLoadTick((n) => n + 1),
      drawings,
      pets,
      books,
      meta,
      activePet,
      draft,
      setDraft,
      updateMeta,
      saveDrawing,
      deleteDrawing,
      savePet,
      deletePet,
      saveBook,
      deleteBook,
      unlockItems,
      exportBackup,
      restoreBackup,
      toasts,
      toast,
      dismissToast
    };
  }, [
    ready,
    loadError,
    drawings,
    pets,
    books,
    meta,
    activePet,
    draft,
    updateMeta,
    saveDrawing,
    deleteDrawing,
    savePet,
    deletePet,
    saveBook,
    deleteBook,
    unlockItems,
    exportBackup,
    restoreBackup,
    toasts,
    toast,
    dismissToast
  ]);

  if (loadError) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-cream p-6">
        <div className="card max-w-sm text-center">
          <div className="mb-3 text-5xl">🧸</div>
          <h1 className="font-display text-xl text-ink">잠깐만요!</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">{loadError}</p>
          <button className="btn-primary mt-5 w-full" onClick={() => setLoadTick((n) => n + 1)}>
            다시 열어보기
          </button>
        </div>
      </div>
    );
  }

  if (!ready || !value) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-cream">
        <div className="relative">
          <div className="flex h-24 w-24 items-center justify-center rounded-[2rem] bg-white shadow-card">
            <span className="animate-wiggle text-5xl">🎨</span>
          </div>
          <span className="absolute -right-2 -top-2 animate-twinkle text-2xl">✨</span>
        </div>
        <p className="font-display text-lg text-ink">꼬마 아틀리에를 준비하고 있어요…</p>
      </div>
    );
  }

  return (
    <AppContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-[max(1rem,env(safe-area-inset-top))] z-[90] flex flex-col items-center gap-2 px-4">
        {toasts.map((t) => (
          <button
            key={t.id}
            onClick={() => dismissToast(t.id)}
            className="pointer-events-auto flex max-w-[92vw] animate-pop-in items-center gap-2 rounded-full border border-white bg-white/95 px-5 py-3 font-display text-sm text-ink shadow-pop"
          >
            <span className="text-lg">{t.emoji}</span>
            <span>{t.message}</span>
          </button>
        ))}
      </div>
    </AppContext.Provider>
  );
}

async function dbDeleteSafe(store: 'drawings' | 'pets' | 'books', id: string): Promise<void> {
  try {
    await dbDelete(store, id);
  } catch (e) {
    console.warn('delete failed', e);
  }
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
