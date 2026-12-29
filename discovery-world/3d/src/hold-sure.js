// "ARE YOU SURE?" FOR THE BUTTONS THAT CAN TAKE HER GAME AWAY (⚙️ Start over, and "put this copy back"). NO NUMBER OF TAPS
// EVER DOES IT: the first tap only asks, and then the button must be HELD for three seconds and let go on the button.
//   - It counts the time the finger was really down, by the finger's own times, AND the frames drawn meanwhile (a frame counts
//     for STEP at most). So a busy phone, which handles two quick taps seconds apart, can never make them look like a hold.
//   - Letting go early, sliding off, a second finger, a cancelled touch, a scroll, a hidden page, or 8 s without a hold:
//     back to the start, and it must be asked again.
// tests/hold-sure.test.mjs checks makeHold without a browser (env gives it a pretend clock); tests/start-over-sure.cjs with real touches.
export const HOLD = 3000, FORGET = 8000, STEP = 250;
/** ui: { bar(0..1), full(), off() } draws the question; `key` is the button, `id` the finger (or mouse, or keyboard) */
export function makeHold(env = { frame: f => requestAnimationFrame(f), later: (f, ms) => setTimeout(f, ms), cancel: i => clearTimeout(i) }) {
  let key = null, ui = null, endT = 0, id = null, t0 = 0, got = 0, turn = 0;
  const back = () => { env.cancel(endT); turn++; key = id = null; const u = ui; ui = null; u && u.off(); };
  return {
    back, asking: k => key !== null && key === k, holding: () => id !== null,
    ask(k, show) { if (key === k) return; back(); key = k; ui = show(); endT = env.later(back, FORGET); },
    /** a finger comes down on button k; alone = no other finger is on the screen. true = a hold has begun */
    down(k, i, ts, alone = true) {
      if (key === null) return false;
      if (key !== k || id !== null || !alone) { back(); return false; }
      env.cancel(endT); id = i; t0 = ts; got = 0; const t = ++turn; let prev = null;
      const step = now => { if (t !== turn) return; if (prev !== null && got < HOLD) { got += Math.min(STEP, Math.max(0, now - prev)); ui.bar(Math.min(1, got / HOLD)); if (got >= HOLD) ui.full(); } prev = now; env.frame(step); };
      env.frame(step); return true;
    },
    /** the finger is lifted. true = it was a whole hold: do it */
    up(i, ts, inside = true) { if (id === null) return false; const ok = i === id && inside && got >= HOLD && ts - t0 >= HOLD; back(); return ok; }
  };
}
/** the buttons inside `root` for which words(b) gives { ask, full, go }: ask = "Hold for 3 seconds...", full = "Now let go...", go() does it */
export function holdButtons(root, words) {
  const H = makeHold(); let cur = null, box = null, live = null, eat = false;
  const find = e => { const b = e.target.closest && e.target.closest('button'); return b && words(b) ? b : null; };
  const show = b => { const was = b.textContent; b.textContent = words(b).ask; b.dataset.armed = '1';
    return { bar: f => b.style.setProperty('--hold', (f * 100).toFixed(1) + '%'), full: () => { b.textContent = words(b).full; b.dataset.full = '1'; },
      off: () => { if (live) live.abort(); live = null; b.textContent = was; b.dataset.armed = b.dataset.full = ''; b.style.removeProperty('--hold'); b.style.minWidth = ''; } }; };
  const inside = e => cur.isConnected && e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
  const lift = (i, ts, on) => { const b = cur, w = words(b); if (H.up(i, ts, on)) w.go(b); };
  const begin = (b, i, ts, alone) => { if (!H.down(b, i, ts, alone)) return; cur = b; box = b.getBoundingClientRect(); b.style.minWidth = box.width + 'px'; // (new words never make the button smaller under the finger)
    live = new AbortController(); const o = { capture: true, signal: live.signal }, stop = () => H.back();
    addEventListener('pointerdown', stop, o); addEventListener('pointercancel', stop, o); root.addEventListener('scroll', stop, o); // (a second finger; Safari or a scroll took the touch)
    addEventListener('resize', stop, o); addEventListener('blur', e => { if (e.target === window || e.target === b) stop(); }, o); addEventListener('pagehide', stop, o); document.addEventListener('visibilitychange', stop, o);
    addEventListener('pointermove', e => { if (e.pointerId === i && (!e.buttons || !inside(e))) stop(); }, o);
    addEventListener('pointerup', e => { if (e.pointerId === i) lift(i, e.timeStamp, inside(e)); else stop(); }, o);
    addEventListener('keyup', e => { if (i !== 'key') return; e.preventDefault(); e.stopPropagation(); if (e.key === 'Enter' || e.key === ' ') lift(i, e.timeStamp, b.isConnected); else stop(); }, o); };
  root.addEventListener('pointerdown', e => { eat = false; const b = find(e); if (!b || !H.asking(b)) { if (!b) H.back(); return; } eat = true; if (e.button) { H.back(); return; } try { b.setPointerCapture(e.pointerId); } catch (x) { } begin(b, e.pointerId, e.timeStamp, e.isPrimary); });
  // (while it asks, the touch is ours alone: no long-press menu, magnifier or scroll of Safari's, which would cancel the hold)
  root.addEventListener('touchstart', e => { if (eat && find(e) && e.cancelable) e.preventDefault(); }, { passive: false });
  root.addEventListener('contextmenu', e => { if (find(e)) e.preventDefault(); });
  root.addEventListener('keydown', e => { const b = find(e); if (!b || !H.asking(b)) return; if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) begin(b, 'key', e.timeStamp, true); });
  root.addEventListener('click', e => { const b = find(e); if (!b) return; if (eat && e.detail) { eat = false; return; } H.ask(b, () => show(b)); }); // (the click that ends a hold does not ask again)
  return H;
}
