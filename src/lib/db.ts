import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Deck, MemoryState, ReviewLog, Settings, WordEntry } from '../types';

export interface FavoriteRecord {
  wordId: string;
  addedAt: number;
}

interface AppDB extends DBSchema {
  words: {
    key: string;
    value: WordEntry;
    indexes: { 'by-freq': number; 'by-grade': string };
  };
  memories: { key: string; value: MemoryState };
  logs: {
    key: string;
    value: ReviewLog;
    indexes: { 'by-at': number };
  };
  decks: { key: string; value: Deck };
  settings: { key: string; value: Settings & { key: string } };
  favorites: { key: string; value: FavoriteRecord };
}

let dbPromise: Promise<IDBPDatabase<AppDB>> | null = null;

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<AppDB>('hangul-vocab', 1, {
      upgrade(db) {
        const words = db.createObjectStore('words', { keyPath: 'id' });
        words.createIndex('by-freq', 'freqRank');
        words.createIndex('by-grade', 'niklGrade');
        db.createObjectStore('memories', { keyPath: 'wordId' });
        const logs = db.createObjectStore('logs', { keyPath: 'id' });
        logs.createIndex('by-at', 'at');
        db.createObjectStore('decks', { keyPath: 'id' });
        db.createObjectStore('settings', { keyPath: 'key' });
        db.createObjectStore('favorites', { keyPath: 'wordId' });
      },
    });
  }
  return dbPromise;
}

export const DEFAULT_SETTINGS: Settings = {
  dailyMinutes: 20,
  targetRetention: 0.9,
  newWordsPerDay: 0,
  maxReviewsPerDay: 120,
  showRomanization: false,
  audioEnabled: true,
  audioEngine: 'auto',
  virtualKeyboard: false,
  defaultMode: 'recognize',
  locale: 'zh-CN',
};

export async function getSettings(): Promise<Settings> {
  const db = await getDB();
  const saved = await db.get('settings', 'main');
  if (!saved) {
    await db.put('settings', { ...DEFAULT_SETTINGS, key: 'main' });
    return DEFAULT_SETTINGS;
  }
  const { key: _key, ...settings } = saved;
  void _key;
  // 与默认值合并，兼容旧版本设置缺少新增字段
  return { ...DEFAULT_SETTINGS, ...settings };
}

export async function saveSettings(settings: Settings): Promise<void> {
  const db = await getDB();
  await db.put('settings', { ...settings, key: 'main' });
}

export async function getAllWords(): Promise<WordEntry[]> {
  const db = await getDB();
  return db.getAll('words');
}

export async function getWord(id: string): Promise<WordEntry | undefined> {
  const db = await getDB();
  return db.get('words', id);
}

export async function getAllMemories(): Promise<Map<string, MemoryState>> {
  const db = await getDB();
  const list = await db.getAll('memories');
  return new Map(list.map((m) => [m.wordId, m]));
}

export async function saveMemory(memory: MemoryState): Promise<void> {
  const db = await getDB();
  await db.put('memories', memory);
}

export async function getLogs(): Promise<ReviewLog[]> {
  const db = await getDB();
  return db.getAll('logs');
}

export async function addLog(log: ReviewLog): Promise<void> {
  const db = await getDB();
  await db.put('logs', log);
}

export async function getFavorites(): Promise<Set<string>> {
  const db = await getDB();
  const list = await db.getAll('favorites');
  return new Set(list.map((f) => f.wordId));
}

/** 幂等收藏：重复调用结果一致，不会出现"取消反而又收藏" */
export async function setFavorite(wordId: string, favorite: boolean): Promise<void> {
  const db = await getDB();
  if (favorite) {
    const existing = await db.get('favorites', wordId);
    if (!existing) await db.put('favorites', { wordId, addedAt: Date.now() });
  } else {
    await db.delete('favorites', wordId);
  }
}

export async function getDecks(): Promise<Deck[]> {
  const db = await getDB();
  return db.getAll('decks');
}

export async function putDeck(deck: Deck): Promise<void> {
  const db = await getDB();
  await db.put('decks', deck);
}

export async function clearLearningData(): Promise<void> {
  const db = await getDB();
  await Promise.all([
    db.clear('memories'),
    db.clear('logs'),
    db.clear('favorites'),
  ]);
}
