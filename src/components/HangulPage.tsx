import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Headphones, Volume2, VolumeX } from 'lucide-react';
import { GROUPS, HANGUL_JAMO, type HangulJamo } from '../data/hangul';
import { CHO, JUNG } from '../lib/koreanKeyboard';
import { speakKo } from '../lib/speech';

const STORAGE_KEY = 'hangul-learned-jamo';

function sampleSyllable(jamo: HangulJamo): string {
  if (jamo.type === 'consonant') {
    const idx = (CHO as readonly string[]).indexOf(jamo.jamo);
    if (idx >= 0) return String.fromCharCode(0xac00 + idx * 21 * 28); // 辅音 + ㅏ
  } else {
    const idx = (JUNG as readonly string[]).indexOf(jamo.jamo);
    if (idx >= 0) return String.fromCharCode(0xac00 + (11 * 21 + idx) * 28); // ㅇ + 元音
  }
  return jamo.examples[0]?.word ?? jamo.jamo;
}

function loadLearned(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch { return new Set(); }
}

export default function HangulPage() {
  const [groupId, setGroupId] = useState<HangulJamo['group']>('basicConsonant');
  const [selected, setSelected] = useState<HangulJamo>(HANGUL_JAMO[0]);
  const [learned, setLearned] = useState<Set<string>>(loadLearned);
  const [quiz, setQuiz] = useState<{ target: HangulJamo; options: HangulJamo[] } | null>(null);
  const [quizDone, setQuizDone] = useState<string | null>(null);

  const groupWords = useMemo(() => HANGUL_JAMO.filter((j) => j.group === groupId), [groupId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...learned]));
  }, [learned]);

  function markLearned(jamo: HangulJamo) {
    setLearned((prev) => new Set(prev).add(jamo.jamo));
  }

  function play(jamo: HangulJamo, slow = false) {
    speakKo(sampleSyllable(jamo), slow ? 0.55 : 0.95);
  }

  function startQuiz() {
    const pool = [...HANGUL_JAMO].sort(() => Math.random() - 0.5);
    setQuiz({ target: pool[0], options: pool.slice(0, 4).sort(() => Math.random() - 0.5) });
    setQuizDone(null);
    setTimeout(() => speakKo(sampleSyllable(pool[0]), 0.7), 250);
  }

  function answer(jamo: HangulJamo) {
    if (!quiz) return;
    setQuizDone(jamo.jamo);
    if (jamo.jamo === quiz.target.jamo) setLearned((prev) => new Set(prev).add(jamo.jamo));
  }

  function move(delta: number) {
    const all = HANGUL_JAMO;
    const idx = all.findIndex((j) => j.jamo === selected.jamo);
    const next = all[(idx + delta + all.length) % all.length];
    setSelected(next);
    setGroupId(next.group);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-ink">谚文四十音 · 발음 학습</h2>
          <p className="mt-1 text-sm text-slate-500">19 个辅音 + 21 个元音 · 点击听发音，可切换慢速跟读</p>
        </div>
        <button className="btn-primary" onClick={startQuiz}><Headphones className="h-4 w-4" /> 听音小测</button>
      </div>

      <div className="card flex items-center gap-4 p-4">
        <div className="flex-1">
          <div className="mb-1.5 flex justify-between text-xs text-slate-600">
            <span>已学会 {learned.size} / 40 音</span>
            <span>{Math.round((learned.size / 40) * 100)}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${(learned.size / 40) * 100}%` }} />
          </div>
        </div>
      </div>

      {quiz && (
        <div className="card border-brand-200 bg-brand-50/50 p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="flex items-center gap-2 text-sm font-semibold text-brand-700"><Headphones className="h-4 w-4" /> 听音选字母</p>
            <button className="btn-ghost !py-1.5 !text-xs" onClick={() => { setQuiz(null); setQuizDone(null); }}>结束</button>
          </div>
          <button onClick={() => speakKo(sampleSyllable(quiz.target), 0.7)} className="btn-outline !bg-white">
            <Volume2 className="h-4 w-4" /> 再听一次
          </button>
          <div className="mt-4 grid grid-cols-4 gap-2">
            {quiz.options.map((o) => (
              <button
                key={o.jamo}
                onClick={() => answer(o)}
                className={`korean-text rounded-xl border py-3 text-2xl font-bold transition ${
                  quizDone ? (o.jamo === quiz.target.jamo ? 'border-emerald-400 bg-emerald-100 text-emerald-700' : o.jamo === quizDone ? 'border-rose-300 bg-rose-50 text-rose-500' : 'border-slate-200 bg-white text-slate-400')
                    : 'border-slate-200 bg-white text-ink hover:border-brand-400 hover:bg-brand-50'
                }`}
              >{o.jamo}</button>
            ))}
          </div>
          {quizDone && (
            <p className="mt-3 text-center text-sm font-medium">
              {quizDone === quiz.target.jamo ? '✓ 答对了！已加入已学' : `✗ 正确答案为 ${quiz.target.jamo}（${sampleSyllable(quiz.target)}）`}
            </p>
          )}
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-1">
        {GROUPS.map((g) => (
          <button
            key={g.id}
            onClick={() => setGroupId(g.id)}
            className={`shrink-0 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${groupId === g.id ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-brand-300'}`}
          >
            {g.label} <span className="opacity-70">· {g.hint}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-2 sm:grid-cols-8">
        {groupWords.map((j) => (
          <button
            key={j.jamo}
            onClick={() => { setSelected(j); play(j); }}
            className={`relative rounded-xl border py-3 text-center transition active:scale-95 ${selected.jamo === j.jamo ? 'border-brand-500 bg-brand-50' : 'border-slate-200 bg-white hover:border-brand-300'}`}
          >
            <span className="korean-text block text-3xl font-bold text-ink">{j.jamo}</span>
            <span className="mt-1 block text-[10px] text-slate-400">{j.roman}</span>
            {learned.has(j.jamo) && <Check className="absolute right-1.5 top-1.5 h-3 w-3 text-emerald-500" />}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-br from-brand-50/60 to-white px-6 py-6">
          <button onClick={() => move(-1)} className="btn-ghost !p-2" aria-label="上一个"><ChevronLeft className="h-5 w-5" /></button>
          <div className="text-center">
            <div className="korean-text text-6xl font-bold text-ink">{selected.jamo}</div>
            <div className="mt-2 flex items-center justify-center gap-2 text-sm text-slate-500">
              <span>{selected.name}</span><span className="chip bg-white">{selected.type === 'consonant' ? '辅音' : '元音'}</span>
            </div>
            <div className="mt-3 flex justify-center gap-2">
              <button onClick={() => play(selected)} className="btn-primary !py-2 !text-xs"><Volume2 className="h-3.5 w-3.5" /> 常速发音</button>
              <button onClick={() => play(selected, true)} className="btn-outline !py-2 !text-xs"><VolumeX className="h-3.5 w-3.5" /> 慢速跟读</button>
            </div>
          </div>
          <button onClick={() => move(1)} className="btn-ghost !p-2" aria-label="下一个"><ChevronRight className="h-5 w-5" /></button>
        </div>
        <div className="space-y-4 px-6 py-5">
          <div>
            <p className="mb-1 text-xs font-semibold text-brand-600">发音要点</p>
            <p className="text-sm leading-relaxed text-slate-700">{selected.sound}</p>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold text-brand-600">例词（点击听发音）</p>
            <div className="flex flex-wrap gap-2">
              {selected.examples.filter((e) => e.word).map((ex) => (
                <button key={ex.word} onClick={() => speakKo(ex.word)} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left transition hover:border-brand-300 hover:bg-brand-50">
                  <span className="korean-text block text-base font-semibold text-ink">{ex.word}</span>
                  <span className="block text-xs text-slate-500">{ex.meaning}</span>
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={() => markLearned(selected)}
            disabled={learned.has(selected.jamo)}
            className={`btn w-full ${learned.has(selected.jamo) ? 'bg-emerald-50 text-emerald-600' : 'btn-primary'}`}
          >
            <Check className="h-4 w-4" /> {learned.has(selected.jamo) ? '已学会' : '标记为已学会'}
          </button>
        </div>
      </div>
    </div>
  );
}
