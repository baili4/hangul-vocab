/**
 * 谚文拼写组合引擎
 * 把点击的字母（初声/中声/终声）组合成完整韩文音节，模拟标准韩文输入法。
 * 字母顺序与 Unicode 谚文音节表一致。
 */

export const CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'] as const;
export const JUNG = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'] as const;
export const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'] as const;

export type Jamo = string;

export interface Composition {
  cho: number;  // -1 = 无
  jung: number; // -1 = 无
  jong: number; // 0 = 无终音
}

export interface InputState {
  committed: string;
  comp: Composition;
}

export const EMPTY_COMP: Composition = { cho: -1, jung: -1, jong: 0 };
export const EMPTY_STATE: InputState = { committed: '', comp: { ...EMPTY_COMP } };

/** 双初声 → 紧音 */
const DOUBLE_CHO: Record<string, number> = { 'ㄱㄱ': 1, 'ㄷㄷ': 3, 'ㅂㅂ': 7, 'ㅅㅅ': 10, 'ㅈㅈ': 13 };
/** 终音合并表：初始终音 + 新辅音 → 复合终音索引 */
const DOUBLE_JONG: Record<string, number> = {
  'ㄱㅅ': 3, 'ㄴㅈ': 5, 'ㄴㅎ': 6,
  'ㄹㄱ': 9, 'ㄹㅁ': 10, 'ㄹㅂ': 11, 'ㄹㅅ': 12, 'ㄹㅌ': 13, 'ㄹㅍ': 14, 'ㄹㅎ': 15,
  'ㅂㅅ': 18,
};

export function jamoType(jamo: Jamo): 'cho' | 'jung' | 'jong' {
  if ((CHO as readonly string[]).includes(jamo)) return 'cho';
  if ((JUNG as readonly string[]).includes(jamo)) return 'jung';
  return 'jong';
}

/** 把组合中的音节转成字符 */
export function syllableOf(comp: Composition): string {
  if (comp.jung >= 0) {
    return String.fromCharCode(0xac00 + (comp.cho * 21 + comp.jung) * 28 + comp.jong);
  }
  if (comp.cho >= 0) return String.fromCharCode(0x3131 + comp.cho);
  return '';
}

/** 当前显示文本 = 已提交 + 正在组合（组合部分用下划线标记由 UI 处理） */
export function displayText(state: InputState): string {
  return state.committed + syllableOf(state.comp);
}

function finalize(state: InputState): InputState {
  const s = syllableOf(state.comp);
  return { committed: state.committed + s, comp: { ...EMPTY_COMP } };
}

/** 输入一个字母或执行退格 */
export function applyJamo(state: InputState, key: Jamo | 'backspace'): InputState {
  if (key === 'backspace') {
    const c = { ...state.comp };
    if (c.jong > 0) { c.jong = 0; return { ...state, comp: c }; }
    if (c.jung >= 0) { c.jung = -1; return { ...state, comp: c }; }
    if (c.cho >= 0) { c.cho = -1; return { ...state, comp: c }; }
    const committed = state.committed.slice(0, -1);
    return { committed, comp: { ...EMPTY_COMP } };
  }

  const type = jamoType(key);
  const c = { ...state.comp };

  if (type === 'jong') {
    // 复合终音（ㄳ、ㄵ、ㄺ 等）直接设为终音
    const jongIdx = (JONG as readonly string[]).indexOf(key);
    if (jongIdx > 0 && c.jung >= 0) { c.jong = jongIdx; return { ...state, comp: c }; }
    return state;
  }

  if (type === 'jung') {
    const idx = (JUNG as readonly string[]).indexOf(key);
    if (idx < 0) return state;
    if (c.cho < 0) c.cho = 11; // 元音起始时用 ㅇ
    if (c.jung < 0) { c.jung = idx; return { ...state, comp: c }; }
    // 已有元音 → 完成当前音节，新音节以 ㅇ 起始
    const done = finalize({ ...state, comp: c });
    return { committed: done.committed, comp: { cho: 11, jung: idx, jong: 0 } };
  }

  const idx = (CHO as readonly string[]).indexOf(key);
  if (idx < 0) return state;

  if (c.jung < 0) {
    if (c.cho < 0) { c.cho = idx; return { ...state, comp: c }; }
    const dbl = DOUBLE_CHO[CHO[c.cho] + key];
    if (dbl !== undefined) { c.cho = dbl; return { ...state, comp: c }; }
    // 单独的辅音先提交，再开始新音节
    const done = finalize({ ...state, comp: c });
    return { committed: done.committed, comp: { cho: idx, jung: -1, jong: 0 } };
  }

  // 已有初声+中声 → 作为终音
  if (c.jong === 0) {
    const jong = CHO_TO_JONG[idx] ?? 0;
    if (jong === 0) return state; // ㄸ/ㅃ/ㅉ 不能作终音
    c.jong = jong;
    return { ...state, comp: c };
  }
  const merged = DOUBLE_JONG[JONG[c.jong] + key];
  if (merged !== undefined) { c.jong = merged; return { ...state, comp: c }; }
  const done = finalize({ ...state, comp: c });
  return { committed: done.committed, comp: { cho: idx, jung: -1, jong: 0 } };
}

/** 初声字母 → 终音索引（Unicode 中两套索引不同；0 表示该辅音不能作终音） */
const CHO_TO_JONG: number[] = [1, 2, 4, 7, 0, 8, 16, 17, 0, 19, 20, 21, 22, 0, 23, 24, 25, 26, 27];

/** 从完整字符串初始化状态（便于编辑已有输入） */
export function fromText(text: string): InputState {
  return { committed: text, comp: { ...EMPTY_COMP } };
}

/** 常用终音（键盘上单独一组，折叠显示） */
export const COMMON_JONG = ['ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
