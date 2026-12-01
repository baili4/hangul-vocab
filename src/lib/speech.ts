/**
 * 发音引擎：本地韩语语音优先；若系统未安装韩语语音包，自动回退到在线韩语 TTS。
 * 这样在没有韩语语音的 Windows / 精简系统上点击也能发声。
 */
export type AudioEngine = 'auto' | 'local' | 'online';
export type AudioStatus = 'local' | 'online' | 'failed' | 'unavailable';

let currentEngine: AudioEngine = 'auto';
export function setAudioEngine(engine: AudioEngine): void { currentEngine = engine; }
export function getAudioEngine(): AudioEngine { return currentEngine; }

let audioEnabled = true;
export function setAudioEnabled(enabled: boolean): void { audioEnabled = enabled; }

const listeners = new Set<(status: AudioStatus) => void>();
export function onAudioStatus(fn: (status: AudioStatus) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function notify(status: AudioStatus): void { listeners.forEach((fn) => fn(status)); }

let voiceCache: SpeechSynthesisVoice[] | null = null;
export function getVoices(): Promise<SpeechSynthesisVoice[]> {
  if (voiceCache?.length) return Promise.resolve(voiceCache);
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return Promise.resolve([]);
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    const now = synth.getVoices();
    if (now.length) { voiceCache = now; resolve(now); return; }
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      voiceCache = synth.getVoices();
      resolve(voiceCache);
    };
    synth.addEventListener('voiceschanged', finish, { once: true });
    setTimeout(finish, 1500);
  });
}

/** 有道词典公共发音接口（非官方，仅用于学习用途；商用请替换为授权 TTS） */
function onlineTTSUrl(text: string): string {
  return `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(text)}&le=ko`;
}

let onlineAudio: HTMLAudioElement | null = null;

function playOnline(text: string): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      if (onlineAudio) { onlineAudio.pause(); onlineAudio.src = ''; }
      const audio = new Audio(onlineTTSUrl(text));
      onlineAudio = audio;
      let settled = false;
      const done = (ok: boolean) => { if (!settled) { settled = true; resolve(ok); } };
      audio.oncanplay = () => done(true);
      audio.onerror = () => done(false);
      audio.onended = () => done(true);
      audio.play().catch(() => done(false));
      setTimeout(() => done(false), 6000);
    } catch {
      resolve(false);
    }
  });
}

/**
 * 发音主入口。调用方式不变（fire-and-forget），异步选择引擎。
 */
export function speakKo(text: string, rate = 0.9): void {
  (async () => {
    if (!audioEnabled || !text.trim()) return;
    const voices = await getVoices();
    const koVoice = voices.find((v) => /^ko/i.test(v.lang));

    if (currentEngine !== 'online' && koVoice && 'speechSynthesis' in window) {
      try {
        const synth = window.speechSynthesis;
        synth.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ko-KR';
        u.rate = rate;
        u.voice = koVoice;
        // 部分系统 speechSynthesis 会挂起，尝试恢复
        if (synth.paused) synth.resume();
        synth.speak(u);
        notify('local');
        return;
      } catch { /* 本地失败则继续回退 */ }
    }

    if (currentEngine !== 'local') {
      const ok = await playOnline(text);
      if (ok) { notify('online'); return; }
    }
    notify('failed');
  })();
}

/** 宽松判卷：忽略首尾空格、大小写、常见标点差异 */
export function normalizeAnswer(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[\s'’`´]/g, '')
    .replace(/[.,!?。！？]/g, '')
    .replace(/[“”"']/g, '');
}

export function judgeAnswer(input: string, expected: string): boolean {
  const a = normalizeAnswer(input);
  const b = normalizeAnswer(expected);
  if (!a) return false;
  return a === b || (b.includes(a) && a.length >= Math.max(2, b.length - 1));
}
