import { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, BookOpen, Heart, Home, Loader2, Settings as SettingsIcon } from 'lucide-react';
import type { MemoryState, Rating, ReviewLog, ReviewMode, Settings, WordEntry } from './types';
import { DEFAULT_SETTINGS, addLog, clearLearningData, getAllMemories, getAllWords, getDecks, getFavorites, getLogs, getSettings, saveMemory, saveSettings, setFavorite } from './lib/db';
import { buildQueue, computeStats, newMemory, review } from './lib/srs';
import { ensureVocabImported } from './lib/vocab';
import { downloadText, toAnkiTSV, toCSV } from './lib/export';
import { getVoices, onAudioStatus, setAudioEnabled, setAudioEngine, type AudioStatus } from './lib/speech';
import type { Deck } from './types';
import StudyPage from './components/StudyPage';
import HangulPage from './components/HangulPage';
import { DeckPage, FavoritesPage, HomePage, SettingsPage, StatsPage } from './components/Pages';
import { Type } from 'lucide-react';

type Page = 'home' | 'study' | 'decks' | 'hangul' | 'favorites' | 'stats' | 'settings';

const NAV: { id: Page; label: string; icon: typeof Home }[] = [
  { id: 'home', label: '首页', icon: Home },
  { id: 'decks', label: '词书', icon: BookOpen },
  { id: 'hangul', label: '四十音', icon: Type },
  { id: 'favorites', label: '生词本', icon: Heart },
  { id: 'stats', label: '统计', icon: BarChart3 },
  { id: 'settings', label: '设置', icon: SettingsIcon },
];

export default function App() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<Page>('home');
  const [words, setWords] = useState<WordEntry[]>([]);
  const [memories, setMemories] = useState<Map<string, MemoryState>>(new Map());
  const [logs, setLogs] = useState<ReviewLog[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [decks, setDecks] = useState<Deck[]>([]);
  const [studyWords, setStudyWords] = useState<WordEntry[]>([]);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  // 预加载语音列表，避免首次点击时异步等待导致浏览器拦截播放
  useEffect(() => { void getVoices(); }, []);
  useEffect(() => { setAudioEngine(settings.audioEngine); }, [settings.audioEngine]);
  useEffect(() => { setAudioEnabled(settings.audioEnabled); }, [settings.audioEnabled]);

  useEffect(() => {
    let last: AudioStatus | null = null;
    return onAudioStatus((status) => {
      if (status === last) return;
      last = status;
      if (status === 'online') setAudioNotice('已启用在线韩语发音（本机无韩语语音包时自动回退）');
      else if (status === 'failed') setAudioNotice('发音失败：请检查网络，或在系统设置中安装韩语语音包');
      else setAudioNotice(null);
      setTimeout(() => setAudioNotice(null), 6000);
    });
  }, []);

  const refresh = useCallback(async () => {
    const [w, m, l, f, s, d] = await Promise.all([
      getAllWords(), getAllMemories(), getLogs(), getFavorites(), getSettings(), getDecks(),
    ]);
    setWords(w); setMemories(m); setLogs(l); setFavorites(f); setSettings(s); setDecks(d);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        await ensureVocabImported();
        await refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [refresh]);

  const queue = useMemo(() => buildQueue(words, memories, settings), [words, memories, settings]);
  const stats = useMemo(() => computeStats(words, memories, logs), [words, memories, logs]);

  const startStudy = useCallback((list?: WordEntry[]) => {
    const target = list ?? [...queue.due, ...queue.fresh];
    if (!target.length) return;
    setStudyWords(target);
    setPage('study');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [queue]);

  const handleReview = useCallback(async (wordId: string, rating: Rating, mode: ReviewMode) => {
    const current = memories.get(wordId) ?? newMemory(wordId);
    const { memory, log } = review(current, rating, Date.now(), settings, mode);
    await saveMemory(memory);
    await addLog(log);
    setMemories((prev) => new Map(prev).set(wordId, memory));
    setLogs((prev) => [...prev, log]);
  }, [memories, settings]);

  const handleFavorite = useCallback(async (wordId: string, fav: boolean) => {
    await setFavorite(wordId, fav);
    setFavorites((prev) => {
      const next = new Set(prev);
      if (fav) next.add(wordId); else next.delete(wordId);
      return next;
    });
  }, []);

  const handleExport = useCallback((format: 'csv' | 'anki', list?: WordEntry[]) => {
    const target = list ?? words;
    if (format === 'anki') downloadText('hangul-vocab.anki.tsv', toAnkiTSV(target), 'text/tab-separated-values;charset=utf-8');
    else downloadText('hangul-vocab.csv', toCSV(target), 'text/csv;charset=utf-8');
  }, [words]);

  const handleClear = useCallback(async () => {
    await clearLearningData();
    await refresh();
  }, [refresh]);

  const handleSettings = useCallback(async (s: Settings) => {
    setSettings(s);
    await saveSettings(s);
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-slate-500">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
        <p className="text-sm">正在载入 NIKL 官方词库…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-lg font-bold text-ink">词库载入失败</p>
        <p className="max-w-md text-sm text-slate-500">{error}</p>
        <button className="btn-primary" onClick={() => window.location.reload()}>重试</button>
      </div>
    );
  }

  const favoritesList = words.filter((w) => favorites.has(w.id));

  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
          <button className="flex items-center gap-2.5" onClick={() => setPage('home')}>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white">한</div>
            <div className="text-left">
              <div className="text-sm font-bold leading-tight text-ink">한글 단어</div>
              <div className="text-[10px] leading-tight text-slate-400">韩语单词 · 官方词库</div>
            </div>
          </button>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="chip bg-brand-50 text-brand-700">NIKL 5,965 词</span>
            <span className="hidden sm:inline">连续 {stats.streak} 天</span>
          </div>
        </div>
      </header>

      {audioNotice && (
        <div className="fixed left-1/2 top-16 z-30 -translate-x-1/2 rounded-xl bg-amber-500 px-4 py-2.5 text-center text-sm font-medium text-white shadow-lg">
          {audioNotice}
        </div>
      )}

      <main className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
        {page === 'home' && <HomePage stats={stats} queue={queue} words={words} onStart={() => startStudy()} onGoDecks={() => setPage('decks')} onGoHangul={() => setPage('hangul')} onGoFavorites={() => setPage('favorites')} />}
        {page === 'study' && <StudyPage words={studyWords} memories={memories} favorites={favorites} settings={settings} onReview={handleReview} onToggleFavorite={handleFavorite} onExit={() => setPage('home')} />}
        {page === 'decks' && <DeckPage words={words} decks={decks} favorites={favorites} onToggleFavorite={handleFavorite} />}
        {page === 'hangul' && <HangulPage />}
        {page === 'favorites' && <FavoritesPage words={favoritesList} favorites={favorites} onToggleFavorite={handleFavorite} onExport={(f) => handleExport(f, favoritesList)} onStudy={(ids) => startStudy(ids.map((id) => words.find((w) => w.id === id)!).filter(Boolean))} />}
        {page === 'stats' && <StatsPage stats={stats} logs={logs} memories={memories} words={words} />}
        {page === 'settings' && <SettingsPage settings={settings} onChange={handleSettings} onExport={(f) => handleExport(f)} onClear={handleClear} onResetSettings={() => handleSettings(DEFAULT_SETTINGS)} />}
      </main>

      {page !== 'study' && (
        <nav className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-200 bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-lg items-center justify-around px-2 py-2">
            {NAV.map((item) => (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`flex flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition ${page === item.id ? 'text-brand-600' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <item.icon className={`h-5 w-5 ${page === item.id && item.id === 'favorites' ? 'fill-rose-500 text-rose-500' : ''}`} />
                {item.label}
              </button>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}
