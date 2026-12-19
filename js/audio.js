// Text to speech with a Taiwan (zh-TW) voice where the device has one.
let voice = null, voiceLang = null;

function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices();
  const by = l => vs.filter(v => v.lang.replace('_', '-').toLowerCase() === l);
  const tw = by('zh-tw');
  voice = tw.find(v => /mei-jia|meijia|hanhan|yating|zhiwei|google/i.test(v.name)) || tw[0]
    || by('cmn-hant-tw')[0] || by('zh-hk')[0] || by('zh-cn')[0] || vs.find(v => v.lang.startsWith('zh')) || null;
  voiceLang = voice ? voice.lang : null;
}
if ('speechSynthesis' in window) {
  pickVoice();
  speechSynthesis.onvoiceschanged = pickVoice;
}

export function voiceInfo() {
  if (!('speechSynthesis' in window)) return { ok: false, label: 'Perangkat ini tidak bisa memutar suara.' };
  if (!voice) pickVoice();
  if (!voice) return { ok: false, label: 'Suara Mandarin belum terpasang di perangkat ini.' };
  const tw = /tw/i.test(voiceLang);
  return { ok: true, tw, label: tw ? `Suara Taiwan: ${voice.name}` : `Suara ${voice.name} (bukan logat Taiwan)` };
}

export function speak(text, { rate = 0.8 } = {}) {
  return new Promise(resolve => {
    if (!('speechSynthesis' in window)) return resolve(false);
    if (!voice) pickVoice();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = voiceLang || 'zh-TW';
    if (voice) u.voice = voice;
    u.rate = rate;
    u.onend = () => resolve(true);
    u.onerror = () => resolve(false);
    speechSynthesis.speak(u);
  });
}

// --- Microphone: recognition (does the phone understand you?) and recording (hear yourself) ---
const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canRecognize = !!Rec;
export const canRecord = !!(navigator.mediaDevices && window.MediaRecorder);

export function recognize(timeoutMs = 6000) {
  return new Promise(resolve => {
    if (!Rec) return resolve({ ok: false, reason: 'unsupported' });
    const r = new Rec();
    r.lang = 'zh-TW';
    r.interimResults = false;
    r.maxAlternatives = 5;
    let done = false;
    const finish = res => { if (!done) { done = true; try { r.stop(); } catch {} resolve(res); } };
    r.onresult = e => {
      const alts = [];
      for (const res of e.results) for (const a of res) alts.push(a.transcript.trim());
      finish({ ok: true, alts });
    };
    r.onerror = e => finish({ ok: false, reason: e.error });
    r.onend = () => finish({ ok: false, reason: 'no-speech' });
    setTimeout(() => finish({ ok: false, reason: 'timeout' }), timeoutMs);
    try { r.start(); } catch { finish({ ok: false, reason: 'start-failed' }); }
  });
}

let stream = null;
export async function record(ms = 3000) {
  if (!canRecord) return null;
  stream = stream || await navigator.mediaDevices.getUserMedia({ audio: true });
  const type = ['audio/webm', 'audio/mp4', 'audio/aac'].find(t => MediaRecorder.isTypeSupported?.(t)) || '';
  const mr = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
  const chunks = [];
  mr.ondataavailable = e => e.data.size && chunks.push(e.data);
  const stopped = new Promise(r => (mr.onstop = r));
  mr.start();
  await new Promise(r => setTimeout(r, ms));
  mr.stop();
  await stopped;
  return URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/mp4' }));
}

export function playUrl(url) {
  return new Promise(resolve => { const a = new Audio(url); a.onended = resolve; a.onerror = resolve; a.play().catch(resolve); });
}

// Loose match: Taiwan speech engines may return Traditional or Simplified, with punctuation.
const S2T = { '们': '們', '妈': '媽', '爸': '爸', '谢': '謝', '对': '對', '这': '這', '吗': '嗎', '么': '麼', '个': '個', '说': '說', '书': '書', '车': '車', '学': '學', '师': '師', '买': '買', '钱': '錢', '电': '電', '话': '話', '饭': '飯', '鱼': '魚', '鸡': '雞', '欢': '歡', '湾': '灣', '台': '臺', '见': '見', '时': '時', '间': '間', '国': '國', '语': '語', '来': '來', '哥': '哥', '儿': '兒', '东': '東', '贵': '貴', '吃': '吃', '茶': '茶', '面': '麵', '汤': '湯', '杯': '杯' };
export function matches(target, alts) {
  const norm = s => [...s.replace(/[\s，。！？、,.!?]/g, '')].map(c => S2T[c] || c).join('');
  const t = norm(target);
  return alts.some(a => { const n = norm(a); return n.includes(t) || (t.length > 1 && t.includes(n) && n.length >= t.length - 1); });
}
