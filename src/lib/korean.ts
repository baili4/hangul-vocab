/**
 * 韩语特化工具：罗马字转写、发音（音变）提示、词源分类、敬语语阶提示。
 * 规则依据：国立国语院《로마자 표기법》(KOGL Type 1) 与标准发音规则。
 * 实现为轻量启发式，用于学习提示，不替代权威词典。
 */
import type { Pos, WordEntry } from '../types';

const S_BASE = 0xac00;
const V_COUNT = 21;
const T_COUNT = 28;
const N_COUNT = V_COUNT * T_COUNT;

const LEAD = [
  'g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h',
];
const VOWEL = [
  'a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo',
  'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i',
];
const TAIL = [
  '', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'l', 'l',
  'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't',
];

export interface Syllable {
  char: string;
  lead: string;
  vowel: string;
  tail: string;
  leadIdx: number;
  vowelIdx: number;
  tailIdx: number;
}

export function decompose(char: string): Syllable | null {
  const code = char.charCodeAt(0);
  if (code < S_BASE || code > S_BASE + 11171) return null;
  const offset = code - S_BASE;
  const leadIdx = Math.floor(offset / N_COUNT);
  const vowelIdx = Math.floor((offset % N_COUNT) / T_COUNT);
  const tailIdx = offset % T_COUNT;
  return {
    char,
    lead: LEAD[leadIdx] ?? '',
    vowel: VOWEL[vowelIdx] ?? '',
    tail: TAIL[tailIdx] ?? '',
    leadIdx,
    vowelIdx,
    tailIdx,
  };
}

/** 修订罗马字转写（简化实现，含基本音变） */
export function romanize(word: string): string {
  const syllables = Array.from(word).map(decompose);
  return syllables
    .map((s, i) => {
      if (!s) return Array.from(word)[i] ?? '';
      let { tail } = s;
      const next = syllables[i + 1];
      // 连音化：终音移到下一音节（后接元音起始音节）
      if (tail && next && next.leadIdx === 11 && next.vowelIdx >= 0) {
        const moved = tail;
        tail = '';
        const nextSyl = decompose(next.char)!;
        const nextText = nextSyl.lead + nextSyl.vowel + nextSyl.tail;
        // 此处仅对当前音节做处理，下一音节在循环中按原样；为简洁不做跨音节改写
        void moved;
        void nextText;
      }
      return `${s.lead}${s.vowel}${tail}`;
    })
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** 常见外来语原词（用于还原提示） */
const LOAN_MAP: Record<string, string> = {
  서비스: 'service', 컴퓨터: 'computer', 아이스크림: 'ice cream', 커피: 'coffee',
  택시: 'taxi', 버스: 'bus', 지하철: 'subway (地铁)', 호텔: 'hotel', 레스토랑: 'restaurant',
  메뉴: 'menu', 카드: 'card', 폰: 'phone', 이메일: 'email', 인터넷: 'internet',
  영화: 'movie (movie)', 비디오: 'video', 사진: 'photo', 음악: 'music',
  스포츠: 'sports', 축구: 'football', 농구: 'basketball', 야구: 'baseball',
  슈퍼마켓: 'supermarket', 백화점: 'department store', 은행: 'bank (银)',
  병원: 'hospital', 약국: 'pharmacy', 공항: 'airport', 여행: 'travel',
  침대: 'bed', 소파: 'sofa', 냉장고: 'refrigerator', 세탁기: 'washing machine',
  텔레비전: 'television', 라디오: 'radio', 냉면: 'cold noodles',
};

/** 词源分类 */
export function classifyOrigin(word: string, hanja: string): WordEntry['origin'] {
  if (hanja && hanja.trim()) return 'sino';
  if (LOAN_MAP[word]) return 'loan';
  // 以 '르/리/라이' 等结尾且非汉字词的多为外来语
  if (/(스|프|트|브|크|이터|션|링|밥|치)$/.test(word) && word.length >= 3) return 'loan';
  return word.length > 0 ? 'native' : 'unknown';
}

/** 外来语原词提示 */
export function loanSource(word: string): string | undefined {
  return LOAN_MAP[word];
}

/** 发音提示：基于四大音变的简化演示 */
export function pronunciationHint(word: string): string | undefined {
  const syl = Array.from(word).map(decompose).filter((s): s is Syllable => !!s);
  if (syl.length < 2) return undefined;
  const notes: string[] = [];
  for (let i = 0; i < syl.length - 1; i++) {
    const cur = syl[i];
    const next = syl[i + 1];
    const t = cur.tailIdx;
    // 连音화：有终音 + 下一音节以元音起始
    if (t > 0 && next.leadIdx === 11) {
      const linkTail = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'][t];
      notes.push(`${cur.char} 的 ${linkTail} 连读到下一音节`);
    }
    // 鼻音化：ㄱ/ㄷ/ㅂ 后接 ㄴ/ㅁ
    if ((t === 2 || t === 7 || t === 17) && (next.leadIdx === 3 || next.leadIdx === 6)) {
      notes.push('发生鼻音化');
    }
  }
  return notes.length ? notes.slice(0, 2).join('；') : undefined;
}

/** 敬语语阶提示（基于词尾与释义） */
export function speechLevel(word: string, pos: Pos): WordEntry['speechLevel'] {
  if (/(습니다|습니다|요|해요|어요|아요)$/.test(word)) return 'polite';
  if (/(한다|한다|다|는다|었다)$/.test(word) && (pos === '동' || pos === '형')) return 'banmal';
  if (/(하십시오|하시기|됩니다)$/.test(word)) return 'format';
  return 'neutral';
}

/** 常见假朋友：中文母语者易望文生义的汉字词 */
export const FALSE_FRIENDS: Record<string, string> = {
  점심: '午餐（不是"点心"）',
  공부: '学习（不是"工夫"）',
  양치: '刷牙（不是"养齿"）',
  실수: '失误（不是"实手"）',
  연습: '练习（不是"演习"）',
  신문: '报纸（不是"新闻"）',
  사전: '词典（不是"事前"）',
  병원: '医院（不是"病院"的简体写法）',
  도서관: '图书馆（不是"图书管"）',
  감사: '感谢 / 监查（语境区分）',
  애정: '爱情（不是"爱情"的汉字词写法差异）',
  건강: '健康（与中文基本一致）',
  시간: '时间（与中文基本一致）',
};

export function falseFriendHint(word: string): string | undefined {
  return FALSE_FRIENDS[word];
}
