import Papa from 'papaparse';
import type { Deck, WordEntry } from '../types';
import { classifyOrigin, falseFriendHint, loanSource, pronunciationHint, speechLevel } from './korean';
import { getDB } from './db';

const CSV_URL = '/data/topik-vocab-zh.csv';

interface RawRow {
  no: string;
  word: string;
  pos: string;
  hanja: string;
  meaning: string;
  nikl_grade: string;
  freq_rank: string;
  example_ko: string;
  example_translation: string;
}

export function parseVocabCSV(csv: string): WordEntry[] {
  const parsed = Papa.parse<RawRow>(csv, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.replace(/^\uFEFF/, '').trim(),
  });

  return parsed.data
    .filter((r) => r.word && r.word.trim())
    .map((r) => {
      const word = r.word.trim();
      const hanja = (r.hanja ?? '').trim();
      const origin = classifyOrigin(word, hanja);
      const tags: string[] = [];
      const ff = falseFriendHint(word);
      if (ff) tags.push(`假朋友：${ff}`);
      if (hanja) tags.push('汉字词');
      if (origin === 'loan') tags.push('外来语');

      return {
        id: `nikl-${r.no}`,
        no: Number(r.no) || 0,
        word,
        pos: (r.pos ?? '').trim(),
        hanja,
        meaning: (r.meaning ?? '').trim(),
        niklGrade: (r.nikl_grade ?? '').trim(),
        freqRank: Number(r.freq_rank) || 99999,
        exampleKo: (r.example_ko ?? '').trim(),
        exampleTranslation: (r.example_translation ?? '').trim(),
        origin,
        loanSource: loanSource(word),
        pronunciation: pronunciationHint(word),
        speechLevel: speechLevel(word, (r.pos ?? '').trim()),
        forms: undefined,
        pair: undefined,
        tags,
      } satisfies WordEntry;
    });
}

function builtInDecks(words: WordEntry[]): Deck[] {
  const ids = (predicate: (w: WordEntry) => boolean) => words.filter(predicate).map((w) => w.id);
  const base = {
    builtIn: true,
    createdAt: Date.now(),
    source: '국립국어원 한국어 학습자 어휘 (NIKL, KOGL Type 1)',
    license: 'KOGL Type 1 — 署名可商用、可改作；中文释义与例句来自 topikvocab.foldalpha.com',
  };
  return [
    { ...base, id: 'deck-all', name: 'NIKL 官方 5,965 词', description: '完整官方学习词表，按词频排序', wordIds: words.map((w) => w.id) },
    { ...base, id: 'deck-a', name: '初级 A · 982 词', description: 'NIKL 初级（TOPIK I 基础）', wordIds: ids((w) => w.niklGrade.startsWith('A')) },
    { ...base, id: 'deck-b', name: '中级 B · 2,111 词', description: 'NIKL 中级（TOPIK I–II）', wordIds: ids((w) => w.niklGrade.startsWith('B')) },
    { ...base, id: 'deck-c', name: '高级 C · 2,872 词', description: 'NIKL 高级（TOPIK II）', wordIds: ids((w) => w.niklGrade.startsWith('C')) },
    { ...base, id: 'deck-freq1000', name: '高频 1,000 词', description: '按官方词频排序，真题覆盖率最高', wordIds: ids((w) => w.freqRank <= 1000) },
    { ...base, id: 'deck-sino', name: '汉字词专项', description: '中文母语者优势词群，含假朋友提示', wordIds: ids((w) => w.origin === 'sino') },
    { ...base, id: 'deck-loan', name: '外来语专项', description: '韩式英语与外来语还原', wordIds: ids((w) => w.origin === 'loan') },
  ];
}

/** 首次启动时从 CSV 导入词库与内置词书；已导入则跳过 */
export async function ensureVocabImported(): Promise<{ imported: boolean; count: number }> {
  const db = await getDB();
  const existing = await db.count('words');
  if (existing > 0) return { imported: false, count: existing };

  const res = await fetch(CSV_URL);
  if (!res.ok) throw new Error(`词库加载失败：HTTP ${res.status}`);
  const csv = await res.text();
  const words = parseVocabCSV(csv);

  const tx = db.transaction(['words', 'decks'], 'readwrite');
  const wordStore = tx.objectStore('words');
  await Promise.all(words.map((w) => wordStore.put(w)));
  await tx.done;

  const decks = builtInDecks(words);
  const tx2 = db.transaction('decks', 'readwrite');
  const deckStore = tx2.objectStore('decks');
  await Promise.all(decks.map((d) => deckStore.put(d)));
  await tx2.done;

  return { imported: true, count: words.length };
}
