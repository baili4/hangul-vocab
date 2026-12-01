import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, Brain, Check, ChevronRight, Lightbulb, Sparkles, Star, Volume2,
} from 'lucide-react';
import type { MemoryState, Rating, ReviewMode, Settings, WordEntry } from '../types';
import { explainReview, formatInterval, RATING_LABEL, retrievability, MS_PER_DAY } from '../lib/srs';
import { judgeAnswer, speakKo } from '../lib/speech';
import { romanize } from '../lib/korean';
import KoreanKeyboard from './KoreanKeyboard';

type Props = {
  words: WordEntry[];
  memories: Map<string, MemoryState>;
  favorites: Set<string>;
  settings: Settings;
  onReview: (wordId: string, rating: Rating, mode: ReviewMode) => void;
  onToggleFavorite: (wordId: string, favorite: boolean) => void;
  onExit: () => void;
};

const MODE_LABEL: Record<ReviewMode, string> = {
  recognize: '识别', produce: '产出', cloze: '填空', dictation: '听写',
};

function clozeSentence(word: WordEntry): { before: string; after: string } {
  const idx = word.exampleKo.indexOf(word.word);
  if (idx < 0) return { before: word.exampleKo, after: '' };
  return { before: word.exampleKo.slice(0, idx), after: word.exampleKo.slice(idx + word.word.length) };
}

export default function StudyPage({
  words, memories, favorites, settings, onReview, onToggleFavorite, onExit,
}: Props) {
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<ReviewMode>(settings.defaultMode);
  const [revealed, setRevealed] = useState(false);
  const [answer, setAnswer] = useState('');
  const [correct, setCorrect] = useState(0);
  const [finished, setFinished] = useState(false);

  const word = words[index];
  const memory = word ? memories.get(word.id) : undefined;
  const isFavorite = word ? favorites.has(word.id) : false;
  const isNew = !memory || memory.state === 'new';
  const reason = useMemo(
    () => (word && memory ? explainReview(memory, Date.now(), settings) : '新词：首次学习'),
    [word, memory, settings],
  );
  const retention = useMemo(() => {
    if (!memory || isNew) return 0;
    const elapsed = (Date.now() - memory.lastReview) / MS_PER_DAY;
    return Math.round(retrievability(elapsed, memory.stability) * 100);
  }, [memory, isNew]);

  // 键盘快捷键：空格显示/提交，1–4 评分
  useEffect(() => {
    if (!word || finished) return;
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement && e.key !== 'Enter') return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (!revealed) { setRevealed(true); return; }
        if (answer.trim()) {
          if (judgeAnswer(answer, word.word)) setCorrect((c) => c + 1);
          setRevealed(true);
        }
      }
      if (revealed && ['1', '2', '3', '4'].includes(e.key)) {
        onReview(word.id, Number(e.key) as Rating, mode);
        setAnswer('');
        setRevealed(false);
        if (index + 1 >= words.length) setFinished(true);
        else setIndex((i) => i + 1);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });

  if (!words.length || finished || !word) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-600">
          <Check className="h-10 w-10" />
        </div>
        <h2 className="text-2xl font-bold">今日任务完成</h2>
        <p className="mt-2 text-sm text-slate-500">
          共复习 {words.length} 词 · 答对 {correct} 题 · 正确率 {words.length ? Math.round((correct / words.length) * 100) : 0}%
        </p>
        <div className="mt-6 rounded-2xl bg-white p-5 text-left text-sm text-slate-600 shadow-card">
          <p className="flex items-center gap-2 font-semibold text-ink"><Sparkles className="h-4 w-4 text-brand-500" /> 下一次复习</p>
          <p className="mt-2">系统已按你的记忆状态安排下次间隔，明天回来即可继续。</p>
        </div>
        <button className="btn-primary mt-8" onClick={onExit}>返回首页</button>
      </div>
    );
  }

  const progress = ((index + (revealed ? 1 : 0)) / words.length) * 100;

  function submitAnswer() {
    if (!answer.trim()) return;
    const ok = judgeAnswer(answer, word.word);
    if (ok) setCorrect((c) => c + 1);
    setRevealed(true);
  }

  function giveRating(rating: Rating) {
    onReview(word.id, rating, mode);
    setAnswer('');
    setRevealed(false);
    if (index + 1 >= words.length) setFinished(true);
    else setIndex((i) => i + 1);
  }

  const cloze = clozeSentence(word);
  const showInput = mode === 'produce' || mode === 'cloze' || mode === 'dictation';
  const autoSuggest: Rating = answer && judgeAnswer(answer, word.word) ? 3 : 1;

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="mb-5 flex items-center gap-3">
        <button className="btn-ghost !px-2.5 !py-2" onClick={onExit} aria-label="退出学习"><ArrowLeft className="h-4 w-4" /></button>
        <div className="flex-1">
          <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-500">
            <span>学习进度</span>
            <span className="tabular">{index + 1} / {words.length}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-brand-600 transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-center gap-1.5">
        {(Object.keys(MODE_LABEL) as ReviewMode[]).map((m) => (
          <button
            key={m}
            onClick={() => { setMode(m); setRevealed(false); setAnswer(''); }}
            className={`chip border ${mode === m ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-200 bg-white text-slate-500 hover:border-brand-300'}`}
          >
            {MODE_LABEL[m]}
          </button>
        ))}
        <span className="chip ml-1 bg-amber-50 text-amber-700">{isNew ? '新词' : `保留率 ${retention}%`}</span>
      </div>

      <div className="card overflow-hidden">
        <div className="border-b border-slate-100 bg-gradient-to-br from-brand-50/70 to-white px-6 py-9 text-center">
          <p className="mb-3 text-xs font-medium uppercase tracking-wider text-brand-500">
            {mode === 'recognize' ? '韩语 → 中文' : mode === 'cloze' ? '补全例句' : mode === 'dictation' ? '听音写词' : '看中文写韩语'}
          </p>
          {mode === 'recognize' ? (
            <div className="korean-text text-5xl font-bold tracking-tight text-ink sm:text-6xl">{word.word}</div>
          ) : mode === 'cloze' ? (
            <div className="korean-text text-2xl font-semibold leading-relaxed text-ink">
              {cloze.before}<span className="mx-1 rounded-lg border-b-2 border-brand-400 px-2 text-brand-600">______</span>{cloze.after}
            </div>
          ) : mode === 'dictation' ? (
            <div className="flex flex-col items-center gap-3">
              <button onClick={() => speakKo(word.word)} className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-600 text-white shadow-soft transition hover:bg-brand-700">
                <Volume2 className="h-9 w-9" />
              </button>
              <button onClick={() => speakKo(word.word, 0.55)} className="text-xs font-medium text-brand-600 hover:text-brand-700">慢速再听一遍</button>
            </div>
          ) : (
            <div className="mx-auto max-w-md">
              <div className="text-3xl font-bold text-ink">{word.meaning}</div>
              <div className="mt-2 text-sm text-slate-500">{word.pos} · 词频 #{word.freqRank}</div>
            </div>
          )}
          {mode === 'recognize' && (
            <div className="mt-4 flex items-center justify-center gap-4">
              <button
                onClick={() => speakKo(word.word)}
                className="inline-flex items-center gap-1.5 text-sm text-brand-600 hover:text-brand-700"
              >
                <Volume2 className="h-4 w-4" /> 听发音
              </button>
              <button
                onClick={() => speakKo(word.word, 0.55)}
                className="inline-flex items-center gap-1.5 text-sm text-brand-600 hover:text-brand-700"
              >
                <Volume2 className="h-3.5 w-3.5" /> 慢速
              </button>
            </div>
          )}
        </div>

        <div className="px-6 py-5">
          {showInput && !revealed ? (
            <div className="space-y-3">
              <input
                autoFocus={!settings.virtualKeyboard}
                readOnly={settings.virtualKeyboard}
                className="input korean-text text-center text-xl"
                placeholder={settings.virtualKeyboard ? '点击下方键盘拼写…' : mode === 'dictation' ? '听到什么写什么…' : '输入韩语单词…'}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') submitAnswer(); }}
              />
              {settings.virtualKeyboard && <KoreanKeyboard value={answer} onChange={setAnswer} />}
              <button className="btn-primary w-full" onClick={submitAnswer}>提交答案</button>
            </div>
          ) : !revealed ? (
            <button className="btn-primary w-full" onClick={() => setRevealed(true)}>
              显示释义 <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="korean-text text-2xl font-bold text-ink">{word.word}</span>
                    {word.hanja && <span className="korean-text text-base text-slate-500">{word.hanja}</span>}
                    <span className="chip bg-slate-100 text-slate-600">{word.pos}</span>
                  </div>
                  <p className="mt-2 text-lg font-semibold text-brand-700">{word.meaning}</p>
                </div>
                <button
                  onClick={() => onToggleFavorite(word.id, !isFavorite)}
                  className={`btn-ghost !px-2.5 ${isFavorite ? '!text-amber-500' : ''}`}
                  title={isFavorite ? '取消收藏' : '加入生词本'}
                >
                  <Star className={`h-5 w-5 ${isFavorite ? 'fill-amber-400' : ''}`} />
                </button>
              </div>

              {settings.showRomanization && (
                <p className="text-sm text-slate-500">罗马字：{romanize(word.word)}</p>
              )}

              {word.exampleKo && (
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="korean-text text-sm font-medium text-ink">{word.exampleKo}</p>
                  <p className="mt-1 text-sm text-slate-500">{word.exampleTranslation}</p>
                </div>
              )}

              {(word.tags.length > 0 || word.loanSource) && (
                <div className="flex flex-wrap gap-1.5">
                  {word.loanSource && <span className="chip bg-sky-50 text-sky-700">外来语 ← {word.loanSource}</span>}
                  {word.tags.map((t) => <span key={t} className="chip bg-slate-100 text-slate-600">{t}</span>)}
                </div>
              )}

              {word.pronunciation && (
                <p className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" /> 发音提示：{word.pronunciation}
                </p>
              )}

              <div className="flex items-start gap-2 rounded-xl bg-brand-50 p-3 text-xs text-brand-700">
                <Brain className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{reason}{memory && !isNew ? ` · 上次间隔约 ${formatInterval((memory.due - memory.lastReview) / MS_PER_DAY)}` : ''}</span>
              </div>

              {showInput && (
                <p className={`text-center text-sm font-medium ${judgeAnswer(answer, word.word) ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {judgeAnswer(answer, word.word) ? '✓ 回答正确' : `✗ 正确答案：${word.word}`} · 建议评分 {RATING_LABEL[autoSuggest]}
                </p>
              )}

              <div>
                <p className="mb-2 text-center text-xs text-slate-500">你记得怎么样？</p>
                <div className="grid grid-cols-4 gap-2">
                  {([1, 2, 3, 4] as Rating[]).map((r) => (
                    <button
                      key={r}
                      onClick={() => giveRating(r)}
                      className={`rounded-xl border py-2.5 text-sm font-semibold transition active:scale-95 ${
                        r === 1 ? 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100'
                          : r === 2 ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
                            : r === 3 ? 'border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      {RATING_LABEL[r]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-slate-400">
        快捷键：空格显示/提交 · 1–4 评分 · 所有学习数据仅存于本机
      </p>
    </div>
  );
}
