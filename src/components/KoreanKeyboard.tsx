import { useEffect, useRef, useState } from 'react';
import { Delete, Keyboard } from 'lucide-react';
import {
  applyJamo, CHO, COMMON_JONG, displayText, fromText, JUNG,
  syllableOf, type InputState,
} from '../lib/koreanKeyboard';

type Props = {
  value: string;
  onChange: (text: string) => void;
};

/** 虚拟谚文键盘：点击字母组合成韩文音节，可完全替代系统输入法 */
export default function KoreanKeyboard({ value, onChange }: Props) {
  const [state, setState] = useState<InputState>(() => fromText(value));
  const [showJong, setShowJong] = useState(false);
  const lastEmitted = useRef(value);

  // 外部清空/修改输入框时同步；自身输入产生的值不重置，以保留组合中的音节
  useEffect(() => {
    if (value !== lastEmitted.current) setState(fromText(value));
  }, [value]);

  function press(key: string) {
    const next = applyJamo(state, key);
    setState(next);
    const text = displayText(next);
    lastEmitted.current = text;
    onChange(text);
  }

  const composing = syllableOf(state.comp);

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
          <Keyboard className="h-3.5 w-3.5 text-brand-500" /> 谚文拼写键盘
          {composing && <span className="ml-1 text-brand-600">组合中：<b className="korean-text underline decoration-brand-400 decoration-2">{composing}</b></span>}
        </span>
        <button
          onClick={() => setShowJong((v) => !v)}
          className="rounded-lg px-2 py-1 text-[11px] font-medium text-brand-600 hover:bg-brand-100"
        >
          {showJong ? '收起终音' : '展开终音'} ▾
        </button>
      </div>

      <div className="mb-1.5 text-[10px] text-slate-400">初声 · 辅音</div>
      <div className="grid grid-cols-10 gap-1">
        {CHO.map((c) => (
          <button key={c} onClick={() => press(c)} className="korean-text rounded-lg border border-slate-200 bg-white py-1.5 text-base font-semibold text-ink shadow-sm transition hover:border-brand-400 hover:bg-brand-50 active:scale-95">{c}</button>
        ))}
      </div>

      <div className="mb-1.5 mt-2.5 text-[10px] text-slate-400">中声 · 元音</div>
      <div className="grid grid-cols-11 gap-1">
        {JUNG.map((j) => (
          <button key={j} onClick={() => press(j)} className="korean-text rounded-lg border border-sky-100 bg-sky-50/70 py-1.5 text-base font-semibold text-sky-800 shadow-sm transition hover:border-sky-400 hover:bg-sky-100 active:scale-95">{j}</button>
        ))}
      </div>

      {showJong && (
        <div className="mt-2.5">
          <div className="mb-1.5 text-[10px] text-slate-400">终声 · 收音（点击可组合或合并）</div>
          <div className="grid grid-cols-11 gap-1">
            {COMMON_JONG.map((j) => (
              <button key={j} onClick={() => press(j)} className="korean-text rounded-lg border border-amber-100 bg-amber-50/70 py-1.5 text-base font-semibold text-amber-800 shadow-sm transition hover:border-amber-400 hover:bg-amber-100 active:scale-95">{j}</button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-3 flex gap-2">
        <button onClick={() => press('backspace')} className="btn-ghost flex-1 !py-2 !text-xs"><Delete className="h-3.5 w-3.5" /> 退格</button>
        <button onClick={() => press('ㅇ')} className="btn-ghost !py-2 !text-xs" title="补 ㅇ 作无音初声">ㅇ</button>
        <button onClick={() => { const s = { committed: '', comp: { cho: -1, jung: -1, jong: 0 } }; setState(s); lastEmitted.current = ''; onChange(''); }} className="btn-ghost !py-2 !text-xs">清空</button>
      </div>
      <p className="mt-2 text-center text-[10px] text-slate-400">点击字母自动组合成音节，也可随时切回系统输入法</p>
    </div>
  );
}
