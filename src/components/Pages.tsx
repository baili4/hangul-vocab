import { useMemo, useState } from 'react';
import {
  BookOpen, Brain, CalendarDays, ChevronRight, Download, Flame, Heart,
  RotateCcw, Search, Settings as SettingsIcon, Sparkles, Star,
  Target, Trash2, TrendingUp, Volume2,
} from 'lucide-react';
import type { Deck, MemoryState, ReviewLog, ReviewMode, Settings, WordEntry } from '../types';
import type { Stats, StudyQueue } from '../lib/srs';
import { MS_PER_DAY } from '../lib/srs';
import { speakKo } from '../lib/speech';

/* ---------------- 首页 ---------------- */
export function HomePage({
  stats, queue, onStart, onGoDecks, onGoFavorites, onGoHangul, words,
}: {
  stats: Stats;
  queue: StudyQueue;
  onStart: () => void;
  onGoDecks: () => void;
  onGoFavorites: () => void;
  onGoHangul: () => void;
  words: WordEntry[];
}) {
  const origin = useMemo(() => {
    const counts = { sino: 0, native: 0, loan: 0, mixed: 0, unknown: 0 };
    words.forEach((w) => { counts[w.origin] = (counts[w.origin] ?? 0) + 1; });
    return counts;
  }, [words]);
  const total = Math.max(1, words.length);

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-600 to-indigo-700 px-6 py-8 text-white shadow-soft sm:px-9">
        <div className="absolute -right-12 -top-16 h-56 w-56 rounded-full bg-white/10" />
        <div className="absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-white/5" />
        <div className="relative">
          <p className="text-sm font-medium text-white/70">오늘도 단어 한 걸음 · 今天也进一步</p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">把韩语单词，真正学进脑子里</h1>
          <p className="mt-3 max-w-lg text-sm text-white/80">
            官方权威词库 · 自适应间隔重复 · 敬语与汉字词特化 · 识别到产出闭环
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button onClick={onStart} disabled={queue.total === 0} className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-brand-700 shadow-lg transition hover:bg-brand-50 active:scale-95 disabled:opacity-60">
              {queue.total > 0 ? `开始学习 · ${queue.total} 词` : '今日已完成 ✓'}
            </button>
            <button onClick={onGoDecks} className="rounded-xl border border-white/30 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
              浏览词书
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: '已学词', value: stats.learned, icon: BookOpen, color: 'text-brand-600 bg-brand-50' },
          { label: '已掌握', value: stats.mastered, icon: Brain, color: 'text-emerald-600 bg-emerald-50' },
          { label: '平均保留率', value: `${Math.round(stats.avgRetention * 100)}%`, icon: Target, color: 'text-sky-600 bg-sky-50' },
          { label: '连续天数', value: `${stats.streak} 天`, icon: Flame, color: 'text-orange-600 bg-orange-50' },
        ].map((s) => (
          <div key={s.label} className="card p-4">
            <div className={`mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl ${s.color}`}><s.icon className="h-4.5 w-4.5" /></div>
            <div className="tabular text-2xl font-bold text-ink">{s.value}</div>
            <div className="mt-1 text-xs text-slate-500">{s.label}</div>
          </div>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold text-ink"><CalendarDays className="h-4 w-4 text-brand-500" /> 今日计划</h2>
            <span className="text-xs text-slate-400">时间预算 {queue.reviewLimit + queue.newLimit} 张卡</span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-rose-50 p-4 text-center">
              <div className="tabular text-2xl font-bold text-rose-600">{queue.due.length}</div>
              <div className="mt-1 text-xs text-rose-700">待复习</div>
            </div>
            <div className="rounded-xl bg-sky-50 p-4 text-center">
              <div className="tabular text-2xl font-bold text-sky-600">{queue.fresh.length}</div>
              <div className="mt-1 text-xs text-sky-700">新词</div>
            </div>
            <div className="rounded-xl bg-emerald-50 p-4 text-center">
              <div className="tabular text-2xl font-bold text-emerald-600">{stats.reviewsToday}</div>
              <div className="mt-1 text-xs text-emerald-700">今日已复习</div>
            </div>
          </div>
          {queue.backlogDays > 1 && (
            <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
              检测到复习积压（约 {queue.backlogDays.toFixed(1)} 天量），已自动暂停新词，优先帮你消化复习。
            </p>
          )}
        </div>

        <div className="card p-5">
          <h2 className="mb-4 flex items-center gap-2 font-bold text-ink"><TrendingUp className="h-4 w-4 text-brand-500" /> 词源构成</h2>
          {[
            { label: '汉字词（中文母语者优势）', n: origin.sino, color: 'bg-brand-500' },
            { label: '固有词', n: origin.native, color: 'bg-emerald-500' },
            { label: '外来语', n: origin.loan, color: 'bg-sky-500' },
          ].map((o) => (
            <div key={o.label} className="mb-3">
              <div className="mb-1 flex justify-between text-xs text-slate-600">
                <span>{o.label}</span><span className="tabular">{Math.round((o.n / total) * 100)}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div className={`h-full rounded-full ${o.color}`} style={{ width: `${(o.n / total) * 100}%` }} />
              </div>
            </div>
          ))}
          <button onClick={onGoHangul} className="mt-2 flex w-full items-center justify-between rounded-xl bg-emerald-50 px-3 py-2.5 text-sm font-medium text-emerald-800 hover:bg-emerald-100">
            <span className="flex items-center gap-2"><BookOpen className="h-4 w-4" /> 零基础？先学四十音</span><ChevronRight className="h-4 w-4" />
          </button>
          <button onClick={onGoFavorites} className="mt-2 flex w-full items-center justify-between rounded-xl bg-amber-50 px-3 py-2.5 text-sm font-medium text-amber-800 hover:bg-amber-100">
            <span className="flex items-center gap-2"><Star className="h-4 w-4" /> 我的生词本</span><ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      <div className="card flex items-start gap-3 p-5 text-sm">
        <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" />
        <div>
          <p className="font-semibold text-ink">今日词组小知识</p>
          <p className="mt-1 text-slate-600">“점심” 是“午餐”，不是“点心”；“공부” 是“学习”，不是“工夫”。汉字词里藏着中文母语者的先天优势，也要注意词义漂移。</p>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 词书 / 词表 ---------------- */
export function DeckPage({
  words, decks, favorites, onToggleFavorite,
}: {
  words: WordEntry[];
  decks: Deck[];
  favorites: Set<string>;
  onToggleFavorite: (id: string, fav: boolean) => void;
}) {
  const [query, setQuery] = useState('');
  const [deckId, setDeckId] = useState('deck-all');
  const [limit, setLimit] = useState(60);
  const deck = decks.find((d) => d.id === deckId);
  const set = useMemo(() => new Set(deck?.wordIds ?? []), [deck]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return words.filter((w) => set.has(w.id) && (!q || w.word.includes(q) || w.meaning.toLowerCase().includes(q) || w.hanja.includes(q)));
  }, [words, set, query]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-ink">词书与词库</h2>
        <p className="mt-1 text-sm text-slate-500">NIKL 官方 5,965 词 · 按词频与等级分类 · 数据可溯源</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {decks.map((d) => (
          <button
            key={d.id}
            onClick={() => { setDeckId(d.id); setLimit(60); }}
            className={`shrink-0 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${deckId === d.id ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-brand-300'}`}
          >
            {d.name} <span className="opacity-70">· {d.wordIds.length}</span>
          </button>
        ))}
      </div>

      {deck && <p className="rounded-xl bg-slate-100 px-4 py-2.5 text-xs text-slate-600">{deck.description}</p>}

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input className="input !pl-10" placeholder="搜索韩语词、中文释义或汉字…" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(60); }} />
      </div>

      <div className="card divide-y divide-slate-100">
        {filtered.slice(0, limit).map((w) => (
          <div key={w.id} className="flex items-start gap-3 px-4 py-3.5 hover:bg-slate-50/60">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="korean-text text-lg font-bold text-ink">{w.word}</span>
                {w.hanja && <span className="korean-text text-sm text-slate-400">{w.hanja}</span>}
                <span className="chip bg-slate-100 text-slate-500">{w.pos}</span>
                {w.origin === 'sino' && <span className="chip bg-brand-50 text-brand-600">汉字词</span>}
                {w.origin === 'loan' && <span className="chip bg-sky-50 text-sky-600">外来语</span>}
              </div>
              <p className="mt-1 text-sm font-medium text-slate-700">{w.meaning}</p>
              {w.exampleKo && <p className="korean-text mt-1 truncate text-xs text-slate-400">{w.exampleKo}</p>}
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button onClick={() => speakKo(w.word)} className="btn-ghost !p-2" title="发音"><Volume2 className="h-4 w-4" /></button>
              <button onClick={() => onToggleFavorite(w.id, !favorites.has(w.id))} className="btn-ghost !p-2" title="收藏">
                <Star className={`h-4 w-4 ${favorites.has(w.id) ? 'fill-amber-400 text-amber-500' : 'text-slate-400'}`} />
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div className="px-4 py-12 text-center text-sm text-slate-400">没有找到匹配的单词</div>}
      </div>

      {filtered.length > limit && (
        <button className="btn-outline w-full" onClick={() => setLimit((l) => l + 100)}>加载更多（剩余 {filtered.length - limit} 词）</button>
      )}
    </div>
  );
}

/* ---------------- 生词本 ---------------- */
export function FavoritesPage({
  words, favorites, onToggleFavorite, onExport, onStudy,
}: {
  words: WordEntry[];
  favorites: Set<string>;
  onToggleFavorite: (id: string, fav: boolean) => void;
  onExport: (format: 'csv' | 'anki') => void;
  onStudy: (ids: string[]) => void;
}) {
  const list = words.filter((w) => favorites.has(w.id));
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-bold text-ink"><Heart className="h-6 w-6 text-rose-500" /> 我的生词本</h2>
          <p className="mt-1 text-sm text-slate-500">共 {list.length} 词 · 收藏与取消均为幂等操作，不会重复或误标</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-outline" onClick={() => onExport('csv')}><Download className="h-4 w-4" /> CSV</button>
          <button className="btn-outline" onClick={() => onExport('anki')}><Download className="h-4 w-4" /> Anki</button>
          <button className="btn-primary" disabled={!list.length} onClick={() => onStudy(list.map((w) => w.id))}>专练这些词</button>
        </div>
      </div>
      <div className="card divide-y divide-slate-100">
        {list.map((w) => (
          <div key={w.id} className="flex items-center gap-3 px-4 py-3.5">
            <div className="min-w-0 flex-1">
              <div className="korean-text text-lg font-bold text-ink">{w.word}</div>
              <div className="text-sm text-slate-600">{w.meaning} <span className="ml-2 text-xs text-slate-400">#{w.freqRank}</span></div>
            </div>
            <button onClick={() => speakKo(w.word)} className="btn-ghost !p-2"><Volume2 className="h-4 w-4" /></button>
            <button onClick={() => onToggleFavorite(w.id, false)} className="btn-ghost !p-2 text-rose-500" title="移除"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        {!list.length && <div className="px-4 py-16 text-center text-sm text-slate-400">还没有收藏单词，去词书里点星星添加吧</div>}
      </div>
    </div>
  );
}

/* ---------------- 统计 ---------------- */
export function StatsPage({ stats, logs, memories, words }: {
  stats: Stats; logs: ReviewLog[]; memories: Map<string, MemoryState>; words: WordEntry[];
}) {
  const days = useMemo(() => {
    const arr: { label: string; count: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.now() - i * MS_PER_DAY);
      const start = new Date(d).setHours(0, 0, 0, 0);
      const end = start + MS_PER_DAY;
      arr.push({ label: `${d.getMonth() + 1}/${d.getDate()}`, count: logs.filter((l) => l.at >= start && l.at < end).length });
    }
    return arr;
  }, [logs]);
  const max = Math.max(1, ...days.map((d) => d.count));
  const dist = useMemo(() => {
    const states = words.map((w) => memories.get(w.id)).filter((m): m is MemoryState => !!m);
    return {
      new: words.length - states.length,
      learning: states.filter((m) => m.state === 'learning' || m.state === 'relearning').length,
      review: states.filter((m) => m.state === 'review' && m.stability < 30).length,
      mastered: states.filter((m) => m.stability >= 30 && m.reps >= 3).length,
    };
  }, [words, memories]);
  const ratingCount = useMemo(() => {
    const c: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
    logs.forEach((l) => { c[l.rating] = (c[l.rating] ?? 0) + 1; });
    return c;
  }, [logs]);

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-bold text-ink">学习统计</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ['总词数', stats.total], ['已学', stats.learned], ['已掌握', stats.mastered], ['待复习', stats.due],
        ].map(([label, value]) => (
          <div key={String(label)} className="card p-4 text-center">
            <div className="tabular text-2xl font-bold text-ink">{value}</div>
            <div className="mt-1 text-xs text-slate-500">{label}</div>
          </div>
        ))}
      </div>

      <div className="card p-5">
        <h3 className="mb-5 font-bold text-ink">近 14 天复习量</h3>
        <div className="flex h-40 items-end gap-1.5">
          {days.map((d) => (
            <div key={d.label} className="group flex flex-1 flex-col items-center justify-end gap-1.5">
              <span className="text-[10px] tabular text-slate-400 opacity-0 group-hover:opacity-100">{d.count}</span>
              <div className="w-full rounded-t-md bg-brand-400 transition-all group-hover:bg-brand-600" style={{ height: `${Math.max(2, (d.count / max) * 100)}%` }} />
              <span className="text-[9px] text-slate-400">{d.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <h3 className="mb-4 font-bold text-ink">记忆状态分布</h3>
          {[
            ['未学', dist.new, 'bg-slate-300'], ['学习中', dist.learning, 'bg-amber-400'],
            ['复习中', dist.review, 'bg-sky-500'], ['已掌握', dist.mastered, 'bg-emerald-500'],
          ].map(([label, n, color]) => (
            <div key={String(label)} className="mb-3 flex items-center gap-3">
              <span className="w-16 text-xs text-slate-600">{label}</span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                <div className={`h-full rounded-full ${color}`} style={{ width: `${(Number(n) / Math.max(1, words.length)) * 100}%` }} />
              </div>
              <span className="tabular w-10 text-right text-xs text-slate-500">{String(n)}</span>
            </div>
          ))}
        </div>
        <div className="card p-5">
          <h3 className="mb-4 font-bold text-ink">评分分布</h3>
          {[1, 2, 3, 4].map((r) => (
            <div key={r} className="mb-3 flex items-center gap-3">
              <span className="w-10 text-xs text-slate-600">{['忘记', '困难', '良好', '简单'][r - 1]}</span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                <div className={`h-full rounded-full ${['bg-rose-400', 'bg-amber-400', 'bg-sky-400', 'bg-emerald-400'][r - 1]}`} style={{ width: `${(ratingCount[r] / Math.max(1, logs.length)) * 100}%` }} />
              </div>
              <span className="tabular w-10 text-right text-xs text-slate-500">{ratingCount[r]}</span>
            </div>
          ))}
          <p className="mt-4 text-xs text-slate-400">共 {logs.length} 条复习记录</p>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 设置 ---------------- */
export function SettingsPage({ settings, onChange, onExport, onClear, onResetSettings }: {
  settings: Settings;
  onChange: (s: Settings) => void;
  onExport: (format: 'csv' | 'anki') => void;
  onClear: () => void;
  onResetSettings: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h2 className="flex items-center gap-2 text-2xl font-bold text-ink"><SettingsIcon className="h-6 w-6 text-brand-500" /> 学习设置</h2>

      <div className="card space-y-6 p-6">
        <div>
          <div className="mb-2 flex justify-between text-sm">
            <label className="font-medium text-ink">每日时间预算</label>
            <span className="tabular font-semibold text-brand-600">{settings.dailyMinutes} 分钟</span>
          </div>
          <input type="range" min="5" max="60" step="5" className="w-full accent-brand-600" value={settings.dailyMinutes} onChange={(e) => onChange({ ...settings, dailyMinutes: Number(e.target.value) })} />
          <p className="mt-1 text-xs text-slate-400">系统按每张卡约 12 秒推算今日可完成量</p>
        </div>

        <div>
          <div className="mb-2 flex justify-between text-sm">
            <label className="font-medium text-ink">目标保留率</label>
            <span className="tabular font-semibold text-brand-600">{Math.round(settings.targetRetention * 100)}%</span>
          </div>
          <input type="range" min="0.7" max="0.95" step="0.05" className="w-full accent-brand-600" value={settings.targetRetention} onChange={(e) => onChange({ ...settings, targetRetention: Number(e.target.value) })} />
          <p className="mt-1 text-xs text-slate-400">越高越稳，但每日复习量越大；建议 85%–90%</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">每日新词上限</label>
            <input type="number" min="0" max="200" className="input" value={settings.newWordsPerDay} onChange={(e) => onChange({ ...settings, newWordsPerDay: Number(e.target.value) })} />
            <p className="mt-1 text-xs text-slate-400">0 = 由时间预算自动决定</p>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">每日复习硬上限</label>
            <input type="number" min="20" max="500" className="input" value={settings.maxReviewsPerDay} onChange={(e) => onChange({ ...settings, maxReviewsPerDay: Number(e.target.value) })} />
            <p className="mt-1 text-xs text-slate-400">防止积压雪崩</p>
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-ink">默认学习模式</label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {([['recognize', '识别'], ['produce', '产出'], ['cloze', '填空'], ['dictation', '听写']] as [ReviewMode, string][]).map(([m, label]) => (
              <button key={m} onClick={() => onChange({ ...settings, defaultMode: m })} className={`rounded-xl border py-2 text-sm font-medium ${settings.defaultMode === m ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-600'}`}>{label}</button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-ink">发音引擎</label>
          <div className="grid grid-cols-3 gap-2">
            {([['auto', '自动（推荐）'], ['local', '仅本地'], ['online', '仅在线']] as const).map(([v, label]) => (
              <button key={v} onClick={() => onChange({ ...settings, audioEngine: v })} className={`rounded-xl border py-2 text-sm font-medium ${settings.audioEngine === v ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-600'}`}>{label}</button>
            ))}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            自动模式：系统有韩语语音包时用本地发音；没有时自动改用在线韩语发音。若点击仍无声，请切换到「仅在线」。
          </p>
        </div>

        <div className="flex flex-wrap gap-5">
          {([['showRomanization', '显示罗马字（辅助）'], ['audioEnabled', '启用发音'], ['virtualKeyboard', '虚拟谚文键盘（拼写/听写）']] as const).map(([key, label]) => (
            <label key={key} className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={settings[key] as boolean} onChange={(e) => onChange({ ...settings, [key]: e.target.checked })} />
              {label}
            </label>
          ))}
        </div>
        {settings.virtualKeyboard && (
          <p className="mt-4 rounded-xl bg-brand-50 p-3 text-xs leading-relaxed text-brand-700">
            已开启虚拟谚文键盘：在「产出 / 填空 / 听写」模式下，点选初声、中声、终声即可自动组合成韩文，无需安装韩语输入法。关闭后可使用系统输入法或手机自带键盘。
          </p>
        )}
      </div>

      <div className="card p-6">
        <h3 className="mb-4 flex items-center gap-2 font-bold text-ink"><Download className="h-4 w-4 text-brand-500" /> 导出我的数据</h3>
        <p className="mb-4 text-xs text-slate-500">导出为 Anki 可导入的 TSV，或通用 CSV。你的词库永远属于你。</p>
        <div className="flex gap-2">
          <button className="btn-outline" onClick={() => onExport('anki')}>导出 Anki TSV</button>
          <button className="btn-outline" onClick={() => onExport('csv')}>导出 CSV</button>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="mb-2 font-bold text-ink">数据来源与授权</h3>
        <p className="text-xs leading-relaxed text-slate-600">
          词汇：국립국어원（韩国国立国语院）한국어 학습자 어휘，5,965 词，KOGL Type 1（署名可商用、可改作）。<br />
          中文释义与例句：topikvocab.foldalpha.com，依其页面说明可用于学习。<br />
          算法：FSRS 启发的 DSR 间隔重复模型。软件代码：MIT 开源。
        </p>
        <div className="mt-4 flex gap-2">
          <button className="btn-ghost" onClick={onResetSettings}>恢复默认设置</button>
          {!confirm ? (
            <button className="btn-ghost !text-rose-600" onClick={() => setConfirm(true)}><RotateCcw className="h-4 w-4" /> 清空学习记录</button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-rose-600">确认清空？此操作不可恢复</span>
              <button className="btn-ghost !bg-rose-50 !text-rose-600" onClick={() => { onClear(); setConfirm(false); }}>确认清空</button>
              <button className="btn-ghost" onClick={() => setConfirm(false)}>取消</button>
            </div>
          )}
        </div>
      </div>
      <p className="text-center text-xs text-slate-400">版本 0.1.0 · 数据仅存于本机浏览器，不上传服务器</p>
    </div>
  );
}
