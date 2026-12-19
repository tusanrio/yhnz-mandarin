// YHNZ 華語: family Taiwan Mandarin app. Screens: who, home, session, map, family, words, settings.
import { MEMBERS, getState, me, member, chooseMe, forgetMe, saveMe, saveFamily, onChange, startSync, syncConfigured, pull } from './store.js';
import { STAGES, FUTURE, ALL_UNITS, WORDS, ZHUYIN, TONES, item, THEMES } from './curriculum.js';
import { newCard, review, isDue, today } from './srs.js';
import { SESSION, unitProgress, currentUnitIndex, dayLog, familyStreak, weekStats, questState, pendingConfirmations } from './game.js';
import { speak, voiceInfo, canRecognize, canRecord, recognize, record, playUrl, matches } from './audio.js';
import { traceHanzi, traceFree } from './trace.js';

const $app = document.getElementById('app');
const $tabs = document.getElementById('tabs');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const kind = () => member(getState().me)?.kind || 'adult';

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200);
}

// ---------- display helpers ----------
function ruby(w) {
  const chars = [...w.hz], syl = w.zy.split(' ');
  if (chars.length !== syl.length) return `<ruby>${esc(w.hz)}<rt>${esc(w.zy)}</rt></ruby>`;
  return chars.map((c, i) => `<ruby>${esc(c)}<rt>${esc(syl[i])}</rt></ruby>`).join('');
}
function sayText(it) {
  if (it.type === 'word') return it.hz;
  if (it.type === 'zhuyin') return ZY_SAY[it.s] || it.ex;
  if (it.type === 'tone') return it.hz;
  return '';
}
// Characters whose Taiwan reading matches each Zhuyin symbol's name, so text to speech can say the symbol.
const ZY_SAY = { 'ㄅ': '玻', 'ㄆ': '坡', 'ㄇ': '摸', 'ㄈ': '佛', 'ㄉ': '得', 'ㄊ': '特', 'ㄋ': '訥', 'ㄌ': '勒', 'ㄍ': '哥', 'ㄎ': '科', 'ㄏ': '喝',
  'ㄐ': '基', 'ㄑ': '七', 'ㄒ': '西', 'ㄓ': '知', 'ㄔ': '吃', 'ㄕ': '詩', 'ㄖ': '日', 'ㄗ': '資', 'ㄘ': '次', 'ㄙ': '思', 'ㄧ': '衣', 'ㄨ': '屋', 'ㄩ': '迂',
  'ㄚ': '啊', 'ㄛ': '喔', 'ㄜ': '鵝', 'ㄝ': '欸', 'ㄞ': '哀', 'ㄟ': '誒', 'ㄠ': '熬', 'ㄡ': '歐', 'ㄢ': '安', 'ㄣ': '恩', 'ㄤ': '骯', 'ㄥ': '鞥', 'ㄦ': '兒' };

function bigView(it, { meaning = true } = {}) {
  const k = kind();
  if (it.type === 'zhuyin' && !meaning) return `<div class="show"><div class="sym">${esc(it.s)}</div></div>`;
  if (it.type === 'zhuyin') return `<div class="show"><div class="sym">${esc(it.s)}</div>
    <div class="hint">Pinyin: <b>${esc(it.py)}</b> · ${esc(it.hint)}</div>
    <div class="emoji">${it.emoji}</div><div class="hz" style="font-size:40px">${ruby({ hz: it.ex, zy: it.exZy })}</div>
    ${meaning ? `<div class="mean">${esc(it.exId)}</div>` : ''}</div>`;
  if (it.type === 'tone') return `<div class="show"><div class="sym" style="color:var(--blue)">${esc(it.ex)}</div>
    <div class="mean">${esc(it.name)}</div><div class="hint">${esc(it.hint)}</div>
    ${meaning ? `<div class="hint">${esc(it.hz)} = ${esc(it.id)}</div>` : ''}</div>`;
  const pic = it.emoji && meaning ? `<div class="emoji">${it.emoji}</div>` : '';
  const word = k === 'kid6'
    ? `<div class="zy" style="font-size:40px">${esc(it.zy)}</div><div class="hz" style="font-size:34px">${esc(it.hz)}</div>`
    : `<div class="hz">${ruby(it)}</div>`;
  return `<div class="show">${pic}${word}${k === 'adult' ? `<div class="hint">${esc(it.py)}</div>` : ''}
    ${meaning ? `<div class="mean">${esc(it.id_meaning)}</div>` : ''}</div>`;
}
function optionLabel(it, mode) {
  const k = kind();
  if (mode === 'meaning' && it.type === 'zhuyin') return `<span class="emoji">${it.emoji}</span><span>${esc(it.ex)} · ${esc(it.exId)}</span>`;
  if (mode === 'meaning') return `<span>${esc(it.id_meaning)}</span>`;
  if (it.type === 'zhuyin') return `<span class="sym">${esc(it.s)}</span>`;
  if (it.type === 'tone') return `<span class="sym" style="font-size:40px;color:var(--blue)">${esc(it.ex)}</span>`;
  if (k === 'kid6') return `${it.emoji ? `<span class="emoji">${it.emoji}</span>` : ''}<span class="zy" style="font-size:20px">${esc(it.zy)}</span>`;
  return `<span class="hz">${ruby(it)}</span>`;
}

// ---------- session builder ----------
function pickNew(profile, n) {
  const out = [];
  for (const u of ALL_UNITS) {
    for (const id of u.items) {
      if (!profile.cards[id] && !out.includes(id)) out.push(id);
      if (out.length >= n) return out;
    }
  }
  return out;
}
function distractors(cardId, n = 3) {
  const it = item(cardId);
  const unit = ALL_UNITS.find(u => u.items.includes(cardId));
  let pool = unit.items.filter(x => x !== cardId && item(x).type === it.type);
  if (it.type === 'word') {
    const same = shuffle(pool);
    const more = shuffle(WORDS.filter(w => 'w:' + w.id !== cardId && w.level === it.level).map(w => 'w:' + w.id));
    pool = [...same, ...more];
  } else if (it.type === 'zhuyin') pool = [...shuffle(pool), ...shuffle(ZHUYIN.map(z => 'zy:' + z.s).filter(x => x !== cardId))];
  else pool = shuffle(TONES.map((t, i) => 't:' + i).filter(x => x !== cardId));
  const seen = new Set([it.type === 'word' ? it.id_meaning : cardId]);
  const out = [];
  for (const x of pool) {
    if (it.type === 'zhuyin' && item(x).exZy.includes(it.s)) continue; // would also be a right answer
    const key = item(x).type === 'word' ? item(x).id_meaning : x;
    if (seen.has(key)) continue;
    seen.add(key); out.push(x);
    if (out.length >= n) break;
  }
  return out;
}
function exerciseFor(cardId, card) {
  const it = item(cardId), k = kind();
  if (it.type === 'tone') return { t: 'pick', id: cardId, mode: 'listen' };
  if (it.type === 'zhuyin') return { t: 'pick', id: cardId, mode: Math.random() < 0.6 ? 'listen' : 'meaning' };
  if (k === 'kid6') return { t: 'pick', id: cardId, mode: 'listen' };
  if (k === 'adult' && card && card.box >= 2 && Math.random() < 0.6) return { t: 'recall', id: cardId };
  return { t: 'pick', id: cardId, mode: Math.random() < 0.5 ? 'listen' : 'meaning' };
}
function buildSession(profile) {
  const cfg = SESSION[kind()], now = Date.now();
  const due = Object.entries(profile.cards).filter(([, c]) => isDue(c, now)).sort((a, b) => a[1].due - b[1].due).slice(0, cfg.maxReviews);
  const steps = due.map(([id, c]) => exerciseFor(id, c));
  // New items only after reviews are under control
  const fresh = due.length >= cfg.maxReviews ? [] : pickNew(profile, cfg.newPerDay);
  for (let i = 0; i < fresh.length; i += 2) {
    const pair = fresh.slice(i, i + 2);
    pair.forEach(id => steps.push({ t: 'intro', id }));
    pair.forEach(id => steps.push({ ...exerciseFor(id, null), fresh: true }));
  }
  // Speaking and writing on today's or recent items
  const recent = fresh.length ? fresh : due.map(d => d[0]);
  const speakId = recent.find(id => item(id).type !== 'tone');
  if (speakId) steps.push({ t: 'speak', id: speakId });
  const traceId = pickTrace(profile, recent);
  if (traceId) steps.push({ t: 'trace', id: traceId });
  return steps;
}
function pickTrace(profile, recent) {
  const k = kind();
  const zys = recent.filter(id => item(id).type === 'zhuyin');
  if (zys.length) return zys[0];
  if (k === 'kid6') { const known = Object.keys(profile.cards).filter(id => id.startsWith('zy:')); return known.length ? shuffle(known)[0] : null; }
  return recent.find(id => item(id).type === 'word') || null;
}

// ---------- screens ----------
let session = null;

function route() {
  const st = getState();
  if (!st.me) return whoScreen();
  document.body.className = kind();
  const view = (location.hash || '#home').slice(1);
  if (session && view === 'session') return renderStep();
  $tabs.hidden = false;
  for (const a of $tabs.querySelectorAll('a')) a.classList.toggle('on', a.dataset.tab === view);
  ({ home: homeScreen, map: mapScreen, family: familyScreen, words: wordsScreen, settings: settingsScreen }[view] || homeScreen)();
}

function whoScreen() {
  $tabs.hidden = true;
  $app.innerHTML = `<h1>Siapa yang belajar di perangkat ini?</h1>
    <p class="small">Pilih sekali saja. Bisa diganti di menu Atur.</p>
    <div class="who">${MEMBERS.map(m => `<button data-id="${m.id}" style="--c:${m.color}"><span>${m.avatar}</span>${esc(m.name)}</button>`).join('')}</div>`;
  $app.querySelectorAll('.who button').forEach(b => b.onclick = () => { chooseMe(b.dataset.id); location.hash = '#home'; pull(); });
}

function homeScreen() {
  const p = me(), m = member(p.id), cfg = SESSION[m.kind];
  const { streak, todayDone } = familyStreak();
  const ws = weekStats();
  const due = Object.values(p.cards).filter(c => isDue(c)).length;
  const log = dayLog(p);
  const unit = ALL_UNITS[currentUnitIndex(p)];
  const qs = questState(unit.id, p.id);
  const pend = pendingConfirmations(p.id);
  $app.innerHTML = `
    <section class="hero">
      <p>${greeting()}, <b>${esc(m.name)}</b> ${m.avatar}</p>
      <div class="row" style="align-items:flex-end"><div><div class="streak">${streak} 🔥</div><div>hari beruntun sekeluarga</div></div></div>
      <div class="fam">${MEMBERS.map(x => `<div class="${todayDone.includes(x.id) ? 'ok' : ''}"><b>${x.avatar}</b>${esc(x.name)}<br>${todayDone.includes(x.id) ? '✓ selesai' : 'belum'}</div>`).join('')}</div>
    </section>
    ${pend.map(c => `<div class="card quest"><b>${member(c.who).avatar} ${esc(member(c.who).name)}</b> bilang misinya sudah selesai:
      <p>${esc(ALL_UNITS.find(u => u.id === c.unit)?.quest || '')}</p>
      <div class="row"><button class="green" data-confirm="${c.who}|${c.unit}">Benar, sudah! ✓</button></div></div>`).join('')}
    <button class="big red" id="go">${log.done ? 'Latihan lagi' : 'Mulai latihan hari ini'} ▶</button>
    <p class="small" style="text-align:center">${due} kartu untuk diulang · ${cfg.newPerDay} baru · sekitar ${cfg.minutes} menit</p>
    <div class="card"><p class="small">Stasiun sekarang</p><h2 style="margin:2px 0">${esc(unit.fullTitle)}</h2>
      ${progressText(p, unit)}</div>
    <div class="card quest"><p class="small">Misi dunia nyata</p><p><b>${esc(unit.quest)}</b></p>
      ${qs.confirmed ? `<p>✅ Dikonfirmasi oleh ${esc(member(qs.by).name)}</p>`
        : qs.requested ? '<p class="small">Menunggu konfirmasi anggota keluarga lain…</p>'
        : '<button class="ghost" id="quest">Sudah kulakukan!</button>'}</div>
    <div class="card"><p class="small">Target keluarga minggu ini</p>
      <div class="goal"><i style="width:${Math.min(100, ws.total / ws.goal * 100)}%"></i></div>
      <p><b>${ws.total}</b> dari ${ws.goal} latihan bersama</p></div>`;
  document.getElementById('go').onclick = startSession;
  const q = document.getElementById('quest');
  if (q) q.onclick = () => { p.quests[unit.id] = { at: Date.now() }; saveMe(); toast('Misi dikirim untuk dikonfirmasi'); };
  $app.querySelectorAll('[data-confirm]').forEach(b => b.onclick = () => {
    const [who, unitId] = b.dataset.confirm.split('|');
    p.confirms.push({ who, unit: unitId, at: Date.now() }); saveMe(); toast('Terima kasih! Misi dikonfirmasi');
  });
}
function greeting() { const h = new Date().getHours(); return h < 11 ? '早安 Selamat pagi' : h < 18 ? '午安 Selamat siang' : '晚安 Selamat malam'; }
function progressText(p, unit) {
  const pr = unitProgress(p, unit);
  return `<div class="goal"><i style="width:${pr.learned / pr.total * 100}%;background:${unit.color}"></i></div>
    <p class="small">${pr.learned} dari ${pr.total} sudah hafal · ${pr.seen} sudah dikenal</p>`;
}

function startSession() {
  const p = me();
  const steps = buildSession(p);
  if (!steps.length) { toast('Semua beres untuk hari ini 🎉'); return; }
  session = { steps, i: 0, started: Date.now(), unitsBefore: ALL_UNITS.filter(u => unitProgress(p, u).done).map(u => u.id), correct: 0, total: 0 };
  location.hash = '#session';
}

function renderStep() {
  $tabs.hidden = true;
  const s = session.steps[session.i];
  if (!s) return finishSession();
  const pct = session.i / session.steps.length * 100;
  $app.innerHTML = `<div class="top"><button id="quit" aria-label="Keluar">✕</button><div class="bar"><i style="width:${pct}%"></i></div></div><div class="stage" id="stage"></div>`;
  document.getElementById('quit').onclick = () => { session = null; location.hash = '#home'; };
  const el = document.getElementById('stage');
  ({ intro: stepIntro, pick: stepPick, recall: stepRecall, speak: stepSpeak, trace: stepTrace }[s.t])(el, s);
}
function next() { session.i++; saveMe(); renderStep(); }

function grade(id, g, fresh) {
  const p = me();
  const card = p.cards[id] || newCard();
  p.cards[id] = review(card, g);
  const log = dayLog(p);
  if (!fresh) log.reviews++;
  session.total++; if (g >= 2) session.correct++;
  // a forgotten card comes back once more at the end of this session
  if (g === 0 && !session.steps.slice(session.i + 1).some(x => x.id === id && x.retry)) session.steps.push({ ...exerciseFor(id, p.cards[id]), retry: true });
}

function stepIntro(el, s) {
  const it = item(s.id);
  const p = me();
  if (!p.cards[s.id]) { p.cards[s.id] = newCard(); dayLog(p).fresh++; }
  el.innerHTML = `<p class="prompt">Kata baru ✨ Dengarkan, lalu ucapkan</p>${bigView(it)}
    <button class="play" id="play" aria-label="Putar suara">🔊</button>
    <div class="foot"><button class="big" id="ok">Lanjut</button></div>`;
  const play = () => speak(sayText(it));
  document.getElementById('play').onclick = play;
  document.getElementById('ok').onclick = next;
  play();
}

function stepPick(el, s) {
  const it = item(s.id);
  const opts = shuffle([s.id, ...distractors(s.id)]);
  const listen = s.mode === 'listen';
  const prompt = listen ? (it.type === 'tone' ? 'Dengar. Nada yang mana?' : 'Dengar. Yang mana?') : (it.type === 'zhuyin' ? 'Simbol ini ada di kata yang mana?' : 'Apa artinya?');
  el.innerHTML = `<p class="prompt">${prompt}</p>
    ${listen ? '<button class="play" id="play" aria-label="Putar suara">🔊</button>' : bigView(it, { meaning: false })}
    <div class="opts">${opts.map(o => `<button data-o="${esc(o)}">${optionLabel(item(o), listen ? 'form' : 'meaning')}</button>`).join('')}</div>
    <div class="feedback" id="fb"></div><div class="foot"><button class="big" id="ok" hidden>Lanjut</button></div>`;
  const play = () => speak(sayText(it));
  if (listen) { document.getElementById('play').onclick = play; play(); }
  let answered = false;
  el.querySelectorAll('.opts button').forEach(b => b.onclick = () => {
    if (answered) return; answered = true;
    const right = b.dataset.o === s.id;
    b.classList.add(right ? 'right' : 'wrong');
    el.querySelector(`[data-o="${CSS.escape(s.id)}"]`).classList.add('right');
    const fb = document.getElementById('fb');
    fb.className = 'feedback ' + (right ? 'ok' : 'bad');
    fb.textContent = right ? pick(['Hebat! 很棒!', 'Benar! 對!', 'Pintar! 好厲害!']) : `Belum tepat. Jawabannya: ${answerText(it)}`;
    grade(s.id, right ? 2 : 0, s.fresh);
    speak(sayText(it));
    document.getElementById('ok').hidden = false;
    if (right) setTimeout(() => { if (session && session.steps[session.i] === s) next(); }, 1200);
  });
  document.getElementById('ok').onclick = next;
}
const pick = a => a[Math.floor(Math.random() * a.length)];
function answerText(it) { return it.type === 'word' ? `${it.hz} (${it.id_meaning})` : it.type === 'zhuyin' ? `${it.s} · ${it.ex} (${it.exId})` : `${it.ex} · ${it.name}`; }

function stepRecall(el, s) {
  const it = item(s.id), card = me().cards[s.id];
  const hideZy = card.box >= 3;
  el.innerHTML = `<p class="prompt">Ingat artinya? Coba ucapkan dulu, lalu buka.</p>
    <div class="show"><div class="hz">${hideZy ? esc(it.hz) : ruby(it)}</div></div>
    <div class="foot" id="foot"><button class="big blue" id="reveal">Buka jawaban</button></div>`;
  document.getElementById('reveal').onclick = () => {
    el.innerHTML = `<p class="prompt">Seberapa ingat?</p>${bigView(it)}<button class="play" id="play">🔊</button>
      <div class="foot grades">
        <button class="red" data-g="0">Lupa<small>ulang</small></button>
        <button class="ghost" data-g="1">Sulit<small>besok</small></button>
        <button class="blue" data-g="2">Ingat<small>lebih lama</small></button>
        <button class="green" data-g="3">Mudah<small>jauh lagi</small></button></div>`;
    document.getElementById('play').onclick = () => speak(sayText(it));
    speak(sayText(it));
    el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { grade(s.id, +b.dataset.g, false); next(); });
  };
}

function stepSpeak(el, s) {
  const it = item(s.id);
  const target = it.type === 'zhuyin' ? it.ex : it.hz;
  const show = it.type === 'zhuyin' ? { type: 'word', hz: it.ex, zy: it.exZy, emoji: it.emoji, id_meaning: it.exId, py: '' } : it;
  el.innerHTML = `<p class="prompt">Giliran bicara 🎤 Dengar, lalu ucapkan</p>${bigView(show)}
    <div class="row"><button class="blue" id="hear">🔊 Dengar</button>
    ${canRecord ? '<button class="red" id="rec">⏺ Rekam suaraku</button>' : ''}
    ${canRecognize ? '<button class="green" id="check">🎤 Cek ucapanku</button>' : ''}</div>
    <div class="feedback" id="fb"></div>
    ${!canRecord && !canRecognize ? '<p class="small">Mikrofon tidak tersedia di sini. Ucapkan keras-keras, minta keluarga mendengarkan.</p>' : ''}
    <div class="foot"><button class="big" id="ok">Lanjut</button></div>`;
  const fb = document.getElementById('fb');
  document.getElementById('hear').onclick = () => speak(target);
  const rec = document.getElementById('rec');
  if (rec) rec.onclick = async () => {
    rec.disabled = true; fb.className = 'feedback'; fb.textContent = 'Merekam 3 detik… bicara sekarang';
    try {
      const url = await record(3000);
      fb.textContent = 'Suaramu:'; await playUrl(url);
      fb.textContent = 'Contoh:'; await speak(target);
      fb.textContent = 'Mirip? Coba lagi kalau mau.';
    } catch { fb.className = 'feedback bad'; fb.textContent = 'Izin mikrofon ditolak. Aktifkan di pengaturan browser.'; }
    rec.disabled = false;
  };
  const chk = document.getElementById('check');
  if (chk) chk.onclick = async () => {
    chk.disabled = true; fb.className = 'feedback'; fb.textContent = 'Mendengarkan…';
    const r = await recognize();
    chk.disabled = false;
    if (!r.ok) { fb.className = 'feedback bad'; fb.textContent = r.reason === 'not-allowed' ? 'Izin mikrofon ditolak.' : 'Tidak terdengar. Coba lagi lebih dekat.'; return; }
    const ok = matches(target, r.alts);
    fb.className = 'feedback ' + (ok ? 'ok' : 'bad');
    fb.textContent = ok ? 'Dimengerti! 很好! ✓' : `Terdengar: "${r.alts[0] || '?'}". Coba lagi.`;
    if (ok) dayLog(me()).speak++;
  };
  document.getElementById('ok').onclick = next;
}

function stepTrace(el, s) {
  const it = item(s.id);
  const isZy = it.type === 'zhuyin';
  const char = isZy ? it.s : [...it.hz][0];
  el.innerHTML = `<p class="prompt">Latihan menulis ✍️ ${isZy ? 'Tebalkan simbolnya' : `Tulis karakter ${esc(char)} goresan demi goresan`}</p>
    <div class="trace-box"><div id="trace" style="width:100%;max-width:320px"></div></div>
    <div class="feedback" id="fb"></div>
    <div class="row">${isZy ? '<button class="ghost" id="clear">Hapus</button>' : '<button class="ghost" id="demo">Lihat contoh</button><button class="ghost" id="again">Ulangi</button>'}</div>
    <div class="foot"><button class="big" id="ok">Lanjut</button></div>`;
  const box = document.getElementById('trace'), fb = document.getElementById('fb');
  const done = ok => { if (ok) { fb.className = 'feedback ok'; fb.textContent = 'Bagus! 寫得好!'; dayLog(me()).trace++; } };
  if (isZy) { const t = traceFree(box, char, { onDone: done }); document.getElementById('clear').onclick = () => t.clear(); }
  else {
    const t = traceHanzi(box, char, { onDone: done });
    document.getElementById('demo').onclick = () => t?.demo();
    document.getElementById('again').onclick = () => t?.retry();
  }
  document.getElementById('ok').onclick = next;
}

function finishSession() {
  const p = me(), log = dayLog(p);
  log.done = true; log.ms += Date.now() - session.started;
  const newlyDone = ALL_UNITS.filter(u => unitProgress(p, u).done && !session.unitsBefore.includes(u.id));
  for (const u of newlyDone) if (!p.stamps.includes(u.id)) p.stamps.push(u.id);
  saveMe();
  const pct = session.total ? Math.round(session.correct / session.total * 100) : 100;
  const { streak, todayDone } = familyStreak();
  const waiting = MEMBERS.filter(m => !todayDone.includes(m.id));
  $app.innerHTML = `<div class="celebrate"><div class="emoji pop">🎉</div><h1>Selesai! 做完了!</h1>
    <p>${session.total} latihan · ${pct}% benar</p>
    ${newlyDone.map(u => `<div class="card"><div class="stamps" style="justify-content:center"><span style="--c:${u.color};width:84px;height:84px;font-size:18px">${esc(u.title.slice(0, 6))}</span></div>
      <p><b>Cap stasiun baru: ${esc(u.fullTitle)}</b></p><p class="small">Misi: ${esc(u.quest)}</p></div>`).join('')}
    <div class="card"><p><b>${streak} 🔥</b> hari beruntun sekeluarga</p>
      <p class="small">${waiting.length ? 'Masih ditunggu: ' + waiting.map(m => m.avatar + ' ' + esc(m.name)).join(', ') : 'Semua sudah selesai hari ini! 全家都做完了!'}</p></div>
    <button class="big red" id="home">Kembali ke beranda</button></div>`;
  session = null;
  document.getElementById('home').onclick = () => { location.hash = '#home'; route(); };
}

function mapScreen() {
  const { profiles } = getState();
  const here = {};
  for (const m of MEMBERS) { const u = ALL_UNITS[currentUnitIndex(profiles[m.id])]; (here[u.id] = here[u.id] || []).push(m); }
  const p = me();
  $app.innerHTML = `<h1>Peta perjalanan 🚇</h1><p class="small">Setiap jalur adalah satu tahap, setiap stasiun satu unit. Lihat di mana semua orang berada.</p>
    ${STAGES.map(s => `<section class="line" style="--c:${s.color}"><h2><b>${esc(s.short)}</b> ${esc(s.tocfl)}</h2>
      ${s.units.map(u => { const pr = unitProgress(p, u), un = ALL_UNITS.find(x => x.id === u.id);
        return `<div class="st ${pr.done ? 'done' : ''}"><div class="name">${esc(u.title)}<small>${esc(u.fullTitle)} · ${pr.learned}/${pr.total}</small></div>
        <span class="who-here">${(here[u.id] || []).map(m => m.avatar).join('')}</span>${p.stamps.includes(un.id) ? '<span class="stamp">🏅</span>' : ''}</div>`; }).join('')}
      </section>`).join('')}
    ${FUTURE.map(f => `<section class="line future" style="--c:${f.color}"><h2><b>${esc(f.name)}</b> ${esc(f.tocfl)}</h2><p class="small">${f.words} kata · segera hadir</p></section>`).join('')}`;
}

function familyScreen() {
  const ws = weekStats(), { profiles } = getState();
  $app.innerHTML = `<h1>Keluarga 👨‍👩‍👧‍👦</h1>
    <div class="card"><p class="small">Target bersama minggu ini</p><div class="goal"><i style="width:${Math.min(100, ws.total / ws.goal * 100)}%"></i></div>
      <p><b>${ws.total}</b> / ${ws.goal} latihan · ${ws.total >= ws.goal ? 'Tercapai! 🎉' : `kurang ${ws.goal - ws.total}`}</p></div>
    <h2>Poin minggu ini</h2><p class="small">Dihitung dari usaha: latihan, kata baru, misi. Anak-anak dapat bonus. Reset setiap Senin.</p>
    <div class="lb">${ws.rows.map((r, i) => `<div style="--c:${r.color}">${['🥇', '🥈', '🥉', '4'][i]} <span>${r.avatar} ${esc(r.name)}</span><span class="small">${r.reviews} ulang · ${r.fresh} baru · ${r.quests} misi</span><b>${r.points}</b></div>`).join('')}</div>
    <h2>Buku cap stasiun</h2>
    ${MEMBERS.map(m => { const st = profiles[m.id].stamps || [];
      return `<div class="card"><p><b>${m.avatar} ${esc(m.name)}</b> · ${st.length} cap</p><div class="stamps">${st.map(id => { const u = ALL_UNITS.find(x => x.id === id); return u ? `<span style="--c:${u.color}">${esc(u.title.slice(0, 6))}</span>` : ''; }).join('') || '<span class="small" style="border:0;transform:none;width:auto">Belum ada</span>'}</div></div>`; }).join('')}`;
}

function wordsScreen() {
  const p = me();
  const opts = ALL_UNITS.map((u, i) => `<option value="${i}">${esc(u.stage === 'zhuyin' ? 'Zhuyin' : u.stage === 'n1' ? 'Pemula 1' : 'Pemula 2')} · ${esc(u.fullTitle)}</option>`).join('');
  $app.innerHTML = `<h1>Kata & simbol 📚</h1><select id="u" aria-label="Pilih unit">${opts}</select><div class="wl" id="wl" style="margin-top:12px"></div>`;
  const sel = document.getElementById('u');
  sel.value = String(currentUnitIndex(p));
  const draw = () => {
    const u = ALL_UNITS[+sel.value];
    document.getElementById('wl').innerHTML = u.items.map(id => { const it = item(id), c = p.cards[id];
      const mark = !c ? '○' : c.box >= 2 ? '✅' : '🟡';
      if (it.type === 'zhuyin') return `<button data-id="${esc(id)}">${mark} <span class="hz">${esc(it.s)}</span> <span>${esc(it.py)} · ${esc(it.ex)}</span><span class="m">${esc(it.exId)}</span></button>`;
      if (it.type === 'tone') return `<button data-id="${esc(id)}">${mark} <span class="hz">${esc(it.ex)}</span><span class="m">${esc(it.name)}</span></button>`;
      return `<button data-id="${esc(id)}">${mark} ${it.emoji || ''} <span><span class="hz">${esc(it.hz)}</span><br><span class="zy">${esc(it.zy)}</span></span><span class="m">${esc(it.id_meaning)}</span></button>`; }).join('');
    document.querySelectorAll('#wl button').forEach(b => b.onclick = () => speak(sayText(item(b.dataset.id))));
  };
  sel.onchange = draw; draw();
}

function settingsScreen() {
  const st = getState(), m = member(st.me), v = voiceInfo();
  $app.innerHTML = `<h1>Pengaturan ⚙️</h1>
    <div class="card"><p>Perangkat ini: <b>${m.avatar} ${esc(m.name)}</b></p><button class="ghost" id="switch">Ganti orang</button></div>
    <div class="card"><p><b>Suara</b></p><p class="small">${esc(v.label)}</p>
      ${v.ok && !v.tw ? '<p class="small">Untuk logat Taiwan: iPhone/iPad → Pengaturan → Aksesibilitas → Konten Lisan → Suara → Mandarin (Taiwan). Android → Pengaturan → Bahasa → Output text-to-speech.</p>' : ''}
      <button class="blue" id="test">🔊 Tes suara</button></div>
    <div class="card"><p><b>Mikrofon</b></p><p class="small">Rekam: ${canRecord ? 'bisa' : 'tidak tersedia'} · Cek ucapan: ${canRecognize ? 'bisa' : 'tidak tersedia di browser ini'}</p></div>
    <div class="card"><p><b>Sinkron keluarga</b></p><p class="small">${!syncConfigured() ? 'Belum diatur: kemajuan hanya tersimpan di perangkat ini.' : st.online ? 'Tersambung ✓' : 'Offline, akan sinkron saat ada internet.'}</p>
      ${syncConfigured() ? '<button class="ghost" id="sync">Sinkron sekarang</button>' : ''}</div>
    ${m.kind === 'adult' ? `<div class="card"><p><b>Nama anggota keluarga</b></p><p class="small">Disimpan di sinkron keluarga, tidak di kode situs.</p>
      ${MEMBERS.map(x => `<div class="row" style="margin:6px 0"><span style="flex:0 0 40px;font-size:28px">${x.avatar}</span><input id="name-${x.id}" value="${esc(x.name)}" maxlength="20" aria-label="Nama"></div>`).join('')}
      <button id="saveNames">Simpan nama</button></div>
      <div class="card"><p><b>Target mingguan keluarga</b></p><div class="row"><input id="goal" type="number" min="50" step="50" value="${st.family.weekGoal || 300}" inputmode="numeric"><button id="saveGoal">Simpan</button></div></div>` : ''}
    <p class="small">Daftar kata: TOCFL 2023 (Steering Committee for the Test Of Proficiency-Huayu). Data goresan: Hanzi Writer / Make Me a Hanzi (Arphic Public License). Arti bahasa Indonesia: draf keluarga.</p>`;
  document.getElementById('switch').onclick = () => { forgetMe(); route(); };
  document.getElementById('test').onclick = () => speak('你好，歡迎來到臺灣！');
  const sy = document.getElementById('sync'); if (sy) sy.onclick = () => pull().then(() => toast('Sudah sinkron'));
  const sn = document.getElementById('saveNames');
  if (sn) sn.onclick = () => { const names = {}; for (const x of MEMBERS) names[x.id] = document.getElementById('name-' + x.id).value.trim() || x.name; saveFamily({ names }); toast('Nama disimpan'); };
  const sg = document.getElementById('saveGoal'); if (sg) sg.onclick = () => { saveFamily({ weekGoal: Math.max(50, +document.getElementById('goal').value || 300) }); toast('Target disimpan'); };
}

// ---------- boot ----------
window.addEventListener('hashchange', route);
let redrawTimer = null;
onChange(() => { if (location.hash !== '#session') { clearTimeout(redrawTimer); redrawTimer = setTimeout(route, 50); } });
if (location.hash === '#session') location.hash = '#home';
route();
startSync();
