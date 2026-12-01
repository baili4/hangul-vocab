/**
 * 自适应间隔重复调度器（FSRS 启发的 DSR 模型）
 *
 * 设计依据：FSRS / open-spaced-repetition 的 Difficulty–Stability–Retrievability
 * 三变量记忆模型。本项目使用公开模型思想与一组可调默认参数实现，接口保留
 * 后续无缝替换为完整 FSRS-6 参数优化器的空间。
 *
 * 核心公式：
 *   R(t, S) = (1 + F·t/S)^C,  C = -0.5, F = 0.9^(1/C) - 1
 *   interval(S, target) = (S/F) · (target^(1/C) - 1)
 *
 * 所有时间单位为「天」，内部用 Unix 毫秒存储。
 */
import type { MemoryState, Rating, ReviewLog, ReviewMode, Settings, WordEntry } from '../types';

export const DECAY = -0.5;
export const FACTOR = Math.pow(0.9, 1 / DECAY) - 1;
export const MS_PER_DAY = 86_400_000;

/** 可调参数：四档评分对应的初始稳定性(天)与初始难度(1–10) */
export interface SchedulerParams {
  initialStability: [number, number, number, number];
  initialDifficulty: [number, number, number, number];
  recallBoost: number;
  lapseFactor: number;
  meanReversion: number;
}

export const DEFAULT_PARAMS: SchedulerParams = {
  initialStability: [0.5, 1.4, 3.2, 7.0],
  initialDifficulty: [9.0, 7.0, 5.0, 3.0],
  recallBoost: 2.2,
  lapseFactor: 0.4,
  meanReversion: 0.06,
};

export const RATING_LABEL: Record<Rating, string> = {
  1: '忘记',
  2: '困难',
  3: '良好',
  4: '简单',
};

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** 当前可提取概率（回忆成功概率） */
export function retrievability(elapsedDays: number, stability: number): number {
  if (elapsedDays <= 0) return 1;
  return Math.pow(1 + (FACTOR * elapsedDays) / Math.max(stability, 0.05), DECAY);
}

/** 在给定目标保留率下的下次复习间隔（天） */
export function intervalForRetention(stability: number, targetRetention: number): number {
  const target = clamp(targetRetention, 0.7, 0.95);
  return (stability / FACTOR) * (Math.pow(target, 1 / DECAY) - 1);
}

/** 新建记忆状态 */
export function newMemory(wordId: string, now = Date.now()): MemoryState {
  return {
    wordId,
    stability: 0,
    difficulty: 5,
    lastReview: now,
    lastRating: 3,
    reps: 0,
    lapses: 0,
    state: 'new',
    due: now,
  };
}

/** 根据一次复习评分，计算新的记忆状态与复习日志 */
export function review(
  memory: MemoryState,
  rating: Rating,
  now: number,
  settings: Settings,
  mode: ReviewMode,
  params: SchedulerParams = DEFAULT_PARAMS,
): { memory: MemoryState; log: ReviewLog } {
  const isNew = memory.state === 'new';
  const elapsedDays = isNew ? 0 : Math.max(0, (now - memory.lastReview) / MS_PER_DAY);
  const r = isNew ? 0 : retrievability(elapsedDays, memory.stability);

  const idx = (rating - 1) as 0 | 1 | 2 | 3;
  let stability: number;
  let difficulty: number;
  let state: MemoryState['state'];

  if (isNew) {
    stability = params.initialStability[idx];
    difficulty = params.initialDifficulty[idx];
    state = rating === 1 ? 'learning' : 'review';
  } else if (rating === 1) {
    // 遗忘：稳定性显著回落，难度上升
    stability = Math.max(0.4, memory.stability * params.lapseFactor * (1 - 0.03 * (memory.difficulty - 5)));
    difficulty = clamp(memory.difficulty + 1.2, 1, 10);
    state = 'relearning';
  } else {
    // 成功回忆：越接近遗忘时回忆成功，稳定性提升越大
    const difficultyFactor = (11 - memory.difficulty) / 10;
    const ratingFactor = rating === 2 ? 0.55 : rating === 3 ? 1 : 1.65;
    const boost = 1 + params.recallBoost * difficultyFactor * (0.3 + (1 - r)) * ratingFactor;
    stability = Math.max(0.5, memory.stability * boost);
    difficulty = clamp(memory.difficulty - 0.7 * (rating - 3), 1, 10);
    state = 'review';
  }

  // 难度缓慢回归均值，避免极端漂移
  difficulty = clamp(difficulty + params.meanReversion * (5 - difficulty), 1, 10);

  const interval = intervalForRetention(stability, settings.targetRetention);
  const next: MemoryState = {
    wordId: memory.wordId,
    stability: Math.round(stability * 100) / 100,
    difficulty: Math.round(difficulty * 100) / 100,
    lastReview: now,
    lastRating: rating,
    reps: memory.reps + 1,
    lapses: memory.lapses + (rating === 1 ? 1 : 0),
    state,
    due: now + Math.max(1 / 1440, interval) * MS_PER_DAY,
  };

  const log: ReviewLog = {
    id: `${memory.wordId}-${now}-${mode}`,
    wordId: memory.wordId,
    at: now,
    rating,
    elapsedDays: Math.round(elapsedDays * 100) / 100,
    retrievability: Math.round(r * 1000) / 1000,
    intervalBefore: Math.round((memory.due - memory.lastReview) / MS_PER_DAY),
    intervalAfter: Math.round(next.due - now) / MS_PER_DAY,
    mode,
  };

  return { memory: next, log };
}

/** 人类可读的间隔 */
export function formatInterval(days: number): string {
  if (days < 1) return `${Math.max(1, Math.round(days * 24 * 60))} 分钟`;
  if (days < 30) return `${Math.round(days)} 天`;
  if (days < 365) return `${Math.round(days / 30)} 个月`;
  return `${Math.round(days / 365)} 年`;
}

/** 可解释的复习理由——把黑盒变成信任资产 */
export function explainReview(memory: MemoryState, now: number, settings: Settings): string {
  if (memory.state === 'new') return '新词：首次学习，建立记忆档案';
  const elapsed = (now - memory.lastReview) / MS_PER_DAY;
  const r = retrievability(elapsed, memory.stability);
  const pct = Math.round(r * 100);
  const target = Math.round(settings.targetRetention * 100);
  if (r <= settings.targetRetention) {
    return `预计还记得 ${pct}%，低于目标 ${target}%，现在复习效果最好`;
  }
  return `预计还记得 ${pct}%，已掌握得不错，可选择「简单」拉长间隔`;
}

export interface StudyQueue {
  due: WordEntry[];
  fresh: WordEntry[];
  total: number;
  backlogDays: number;
  newLimit: number;
  reviewLimit: number;
}

/**
 * 构建学习队列：复习优先，新词数由剩余时间预算推导；积压时自动降新词，防止雪崩。
 */
export function buildQueue(
  words: WordEntry[],
  memories: Map<string, MemoryState>,
  settings: Settings,
  now = Date.now(),
): StudyQueue {
  const secondsPerCard = 12; // 经验值：每张卡含思考与按键约 12 秒
  const capacity = Math.floor((settings.dailyMinutes * 60) / secondsPerCard);
  const reviewLimit = Math.min(settings.maxReviewsPerDay, capacity);

  const dueWords = words
    .filter((w) => {
      const m = memories.get(w.id);
      return m && m.state !== 'new' && m.due <= now;
    })
    .sort((a, b) => {
      const ma = memories.get(a.id)!;
      const mb = memories.get(b.id)!;
      const overdue = mb.due - ma.due; // 逾期越久越优先
      return overdue !== 0 ? overdue : a.freqRank - b.freqRank;
    });

  const due = dueWords.slice(0, reviewLimit);
  const backlogDays = dueWords.length > 0 ? dueWords.length / Math.max(1, reviewLimit) : 0;
  const remaining = Math.max(0, reviewLimit - due.length);

  const autoNew = Math.max(0, Math.floor(remaining * 0.55)); // 剩余时间的 55% 给新词
  const newLimit = settings.newWordsPerDay > 0
    ? Math.min(settings.newWordsPerDay, remaining)
    : autoNew;

  const fresh = backlogDays > 1
    ? [] // 积压保护：有严重积压时暂停新词
    : words
        .filter((w) => !memories.has(w.id))
        .sort((a, b) => a.freqRank - b.freqRank)
        .slice(0, newLimit);

  return { due, fresh, total: due.length + fresh.length, backlogDays, newLimit, reviewLimit };
}

/** 掌握度统计 */
export interface Stats {
  total: number;
  learned: number;
  learning: number;
  mastered: number;
  due: number;
  avgRetention: number;
  streak: number;
  reviewsToday: number;
}

export function computeStats(
  words: WordEntry[],
  memories: Map<string, MemoryState>,
  logs: ReviewLog[],
  now = Date.now(),
): Stats {
  const states = words.map((w) => memories.get(w.id)).filter((m): m is MemoryState => !!m);
  const todayStart = new Date(now).setHours(0, 0, 0, 0);
  const reviewsToday = logs.filter((l) => l.at >= todayStart).length;

  const daySet = new Set(logs.map((l) => new Date(l.at).toDateString()));
  let streak = 0;
  const cursor = new Date(now);
  while (daySet.has(cursor.toDateString())) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  const avgRetention = states.length
    ? states.reduce((sum, m) => {
        const elapsed = (now - m.lastReview) / MS_PER_DAY;
        return sum + retrievability(elapsed, m.stability);
      }, 0) / states.length
    : 0;

  return {
    total: words.length,
    learned: states.filter((m) => m.state !== 'new').length,
    learning: states.filter((m) => m.state === 'learning' || m.state === 'relearning').length,
    mastered: states.filter((m) => m.stability >= 30 && m.reps >= 3).length,
    due: states.filter((m) => m.due <= now).length,
    avgRetention,
    streak,
    reviewsToday,
  };
}
