// Writing practice. Characters: Hanzi Writer quiz (stroke by stroke). Zhuyin: free tracing over a faint guide.
// Note: Hanzi Writer data comes from Make Me a Hanzi; check unusual characters against the MOE stroke order site.

export function traceHanzi(el, char, { onDone } = {}) {
  el.innerHTML = '';
  if (!window.HanziWriter) { el.textContent = 'Latihan menulis butuh internet.'; return null; }
  const size = Math.min(el.clientWidth || 280, 320);
  const w = window.HanziWriter.create(el, char, {
    width: size, height: size, padding: 12, showOutline: true, showCharacter: false,
    strokeColor: '#1b1b1f', outlineColor: '#d9d4c7', drawingColor: '#e3002c', drawingWidth: 28,
    highlightOnComplete: true, showHintAfterMisses: 2,
    charDataLoader: (c, ok, fail) => fetch(`https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/${encodeURIComponent(c)}.json`)
      .then(r => r.ok ? r.json() : Promise.reject()).then(ok).catch(fail),
    onLoadCharDataError: () => { el.textContent = 'Data goresan untuk karakter ini tidak tersedia.'; onDone?.(false); },
  });
  w.quiz({ onComplete: s => onDone?.(true, s) });
  return { demo: () => w.animateCharacter(), retry: () => w.quiz({ onComplete: s => onDone?.(true, s) }) };
}

export function traceFree(el, glyph, { onDone } = {}) {
  el.innerHTML = '';
  const size = Math.min(el.clientWidth || 280, 320);
  const wrap = document.createElement('div');
  wrap.className = 'trace-free';
  wrap.style.width = wrap.style.height = size + 'px';
  const guide = document.createElement('div');
  guide.className = 'trace-guide'; guide.textContent = glyph; guide.style.fontSize = size * 0.8 + 'px';
  const cv = document.createElement('canvas');
  const dpr = window.devicePixelRatio || 1;
  cv.width = cv.height = size * dpr; cv.style.width = cv.style.height = size + 'px';
  wrap.append(guide, cv); el.append(wrap);
  const ctx = cv.getContext('2d');
  ctx.scale(dpr, dpr); ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = size / 18; ctx.strokeStyle = '#e3002c';
  let drawing = false, strokes = 0, length = 0, last = null;
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { drawing = true; last = pos(e); cv.setPointerCapture(e.pointerId); e.preventDefault(); });
  cv.addEventListener('pointermove', e => {
    if (!drawing) return;
    const p = pos(e); ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...p); ctx.stroke();
    length += Math.hypot(p[0] - last[0], p[1] - last[1]); last = p;
  });
  const end = () => { if (drawing) { drawing = false; strokes++; if (length > size * 0.8) onDone?.(true, { strokes }); } };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  return { clear: () => { ctx.clearRect(0, 0, size, size); strokes = 0; length = 0; } };
}
