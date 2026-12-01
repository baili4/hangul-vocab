import type { ExportRow, WordEntry } from '../types';

function escapeCSV(v: string): string {
  if (/[",\n]/.test(v)) return `"${v.replace(/"/g, '""')}"`;
  return v;
}

export function toAnkiTSV(words: WordEntry[]): string {
  const header = '#separator:tab\n#html:true\n#notetype:Basic\n#tags:hangul-vocab\n';
  const rows = words.map((w) => {
    const front = `${w.word}${w.hanja ? ` <small>(${w.hanja})</small>` : ''}`;
    const back = [
      `<b>${w.meaning}</b>`,
      w.pos ? `<br><small>${w.pos}</small>` : '',
      w.exampleKo ? `<br><br>${w.exampleKo}` : '',
      w.exampleTranslation ? `<br><small>${w.exampleTranslation}</small>` : '',
      w.tags.length ? `<br><small>${w.tags.join(' · ')}</small>` : '',
    ].join('');
    return `${front}\t${back}\t${w.tags.join(' ')}`;
  });
  return header + rows.join('\n');
}

export function toCSV(words: WordEntry[]): string {
  const header = 'Word,Meaning,POS,Hanja,Example,Translation,Origin,Grade,FreqRank\n';
  const rows = words.map((w) =>
    [
      w.word, w.meaning, w.pos, w.hanja, w.exampleKo, w.exampleTranslation,
      w.origin, w.niklGrade, String(w.freqRank),
    ].map(escapeCSV).join(','),
  );
  return '\uFEFF' + header + rows.join('\n');
}

export function downloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const EXPORT_ROWS = (words: WordEntry[]): ExportRow[] =>
  words.map((w) => ({
    Front: w.word,
    Back: w.meaning,
    Example: w.exampleKo,
    Hanja: w.hanja,
    POS: w.pos,
    Tags: w.tags.join(' '),
  }));
