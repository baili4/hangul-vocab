/** 词性（沿用 NIKL 缩写，附加中文名） */
export type Pos = '명' | '동' | '형' | '부' | '조' | '관' | '대' | '수' | '감' | '접' | '기' | '명사' | '동사' | '형용사' | '부사' | string;

export type NiklGrade = 'A (beginner)' | 'B (intermediate)' | 'C (advanced)' | string;

/** 词条：兼容 NIKL CSV 字段 + 韩语特化扩展字段 */
export interface WordEntry {
  id: string;
  no: number;
  word: string;
  pos: Pos;
  hanja: string;
  meaning: string;
  niklGrade: NiklGrade;
  freqRank: number;
  exampleKo: string;
  exampleTranslation: string;
  /** 词源类别：固有词 / 汉字词 / 外来语 / 混合 */
  origin: 'native' | 'sino' | 'loan' | 'mixed' | 'unknown';
  /** 外来语原词（如 service ← 서비스） */
  loanSource?: string;
  /** 敬语语阶提示 */
  speechLevel?: 'format' | 'polite' | 'banmal' | 'neutral';
  /** 词尾变化链，如 ['하다', '합니다', '했어요'] */
  forms?: string[];
  /** 自动词/他动词配对 */
  pair?: string;
  /** 音变提示 */
  pronunciation?: string;
  /** 自定义标签 */
  tags: string[];
}

/** 记忆状态（DSR 模型） */
export interface MemoryState {
  wordId: string;
  /** 稳定性：记忆强度，单位天 */
  stability: number;
  /** 难度：1(易)–10(难) */
  difficulty: number;
  /** 上次复习时间（Unix ms） */
  lastReview: number;
  /** 上次复习的评分 1–4 */
  lastRating: Rating;
  /** 复习次数 */
  reps: number;
  /** 遗忘次数 */
  lapses: number;
  /** 卡片状态 */
  state: 'new' | 'learning' | 'review' | 'relearning';
  /** 下次到期时间（Unix ms） */
  due: number;
}

/** 四档评分 */
export type Rating = 1 | 2 | 3 | 4; // 1=忘记 2=困难 3=良好 4=简单

export interface ReviewLog {
  id: string;
  wordId: string;
  at: number;
  rating: Rating;
  elapsedDays: number;
  retrievability: number;
  intervalBefore: number;
  intervalAfter: number;
  mode: ReviewMode;
}

export type ReviewMode = 'recognize' | 'produce' | 'cloze' | 'dictation';

/** 用户设置 */
export interface Settings {
  /** 每日学习时间预算（分钟） */
  dailyMinutes: number;
  /** 目标保留率 0.7–0.95 */
  targetRetention: number;
  /** 新词上限（0 = 自动由时间预算推算） */
  newWordsPerDay: number;
  /** 复习硬上限（防止积压雪崩） */
  maxReviewsPerDay: number;
  /** 是否显示罗马字（仅辅助） */
  showRomanization: boolean;
  /** 是否播放音频 */
  audioEnabled: boolean;
  /** 发音引擎：自动（本地优先，无韩语语音则在线）/ 仅本地 / 仅在线 */
  audioEngine: 'auto' | 'local' | 'online';
  /** 是否启用虚拟谚文键盘（拼写/听写时用） */
  virtualKeyboard: boolean;
  /** 默认学习模式 */
  defaultMode: ReviewMode;
  /** 界面语言 */
  locale: 'zh-CN' | 'zh-TW';
}

/** 词书 */
export interface Deck {
  id: string;
  name: string;
  description: string;
  source: string;
  license: string;
  wordIds: string[];
  builtIn: boolean;
  createdAt: number;
}

/** 导出格式 */
export interface ExportRow {
  Front: string;
  Back: string;
  Example: string;
  Hanja: string;
  POS: string;
  Tags: string;
}
