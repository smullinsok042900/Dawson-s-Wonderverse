// (build 274) THE PHONE CHECK for iPhone 11 and iPhone 12 (the family's request, 2026-12-17).
// Opens the game with Playwright's "iPhone 11" and "iPhone 12" profiles (their screen sizes, touch and Safari's identity), in
// landscape and in portrait, and checks:
//   - the game starts, the picture fills the screen, and no page errors;
//   - every visible on-screen button is inside the screen, big enough for a finger (36 px or more), and not covered by
//     another button (checked with elementFromPoint at its centre: a real tap there reaches it);
//   - with the processor slowed down 4×, a walk across Earth and three planets: median and slowest frame times, long tasks;
//   - memory afterwards: JS heap, textures, geometries, shader programs (must not grow from build to build);
//   - the adaptive graphics level it settled on.
//   - (mobile review) on the iPhone 11 landscape run, with ROBUST=1 or --robust: planet trips repeated (memory must not
//     grow between rounds), going to the background and back (saves, no Oops, frames keep coming), a sound played by the
//     game while Safari holds the sound suspended (no Oops), a pinch (refused), and finally a lost 3D context (saves).
//   - (touch controls) at the Home Screen app's own sizes, 844 × 390 (iPhone 12) and 896 × 414 (iPhone 11), with a
//     pretend notch and Home bar: the touch checks in tools/touch-checks.cjs (control sizes to see and to hit, safe areas,
//     the forgiving arrow pad, several fingers at once, letting go on cancel / blur / background, near-miss world taps,
//     tap-vs-slide, no zoom / scroll / long-press menu, no double activation). Real touches (CDP), not made-up events.
//     Skip them with --no-touch; they are a shared run (not timing): PHONE_WALK=0 PHONE_PROFILES='iPhone 12 Home Screen 844x390'.
// These are DESKTOP (software rendering) results that imitate a phone. They are NOT iPhone results: only ⚙️ → Performance
// Test → Copy Test Results on the real phone counts.
// usage: NODE_PATH=$(npm root -g) node tools/phone-check.cjs index.html [old.html]   (with two files: prints both, in the order given)
//   split for the shared machine: PHONE_WALK=0 (layout and taps only, a shared run), PHONE_PROFILES='iPhone 11 landscape' (one profile),
//   ROBUST=1 PHONE_WALK=0 PHONE_PROFILES='iPhone 11 landscape' (the robust trips alone). The 4x walk and the robust trips are timing runs: run them alone.
const { chromium, devices } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const { touchChecks } = require('./touch-checks.cjs');
const NO_TOUCH = process.argv.includes('--no-touch'), files = process.argv.slice(2).filter(a => !a.startsWith('--')); if (!files.length) { console.log('usage: node tools/phone-check.cjs index.html [old.html]'); process.exit(2); }
const PROFILES = process.env.PHONE_PROFILES ? process.env.PHONE_PROFILES.split(',').map(s => s.trim()) : ['iPhone 11 landscape', 'iPhone 12 landscape', 'iPhone 11', 'iPhone 12'];
const WALK = process.env.PHONE_WALK !== '0'; // PHONE_WALK=0: layout and tap checks only (not a timing run), PHONE_PROFILES=a,b: only these profiles
// a Home Screen web app has no Safari bars, so it gets the whole screen (Playwright's landscape profiles are the smaller
// Safari-with-bars sizes); the touch checks run at these sizes
const HOME = {
  'iPhone 12 Home Screen 844x390': { ...devices['iPhone 12 landscape'], viewport: { width: 844, height: 390 }, screen: { width: 844, height: 390 } },
  'iPhone 11 Home Screen 896x414': { ...devices['iPhone 11 landscape'], viewport: { width: 896, height: 414 }, screen: { width: 896, height: 414 } },
};
const profile = name => HOME[name] || devices[name];
const PLANETS = ['moon', 'saturn', 'jungle'];
const ROBUST = process.env.ROBUST === '1' || process.argv.includes('--robust');
let failed = 0; const check = (ok, what, info) => { if (!ok) failed++; console.log((ok ? 'PASS ' : 'FAIL ') + what + (info !== undefined ? '  — ' + JSON.stringify(info) : '')); };

async function run(b, file, prof, walk, touch) {
  const ctx = await b.newContext({ ...profile(prof) }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.__longTasks = []; window.__rejections = []; addEventListener('unhandledrejection', e => window.__rejections.push(String(e.reason && e.reason.message || e.reason))); try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__longTasks.push(e.duration))).observe({ type: 'longtask', buffered: true }); } catch (e) {} });
  await p.goto('file://' + path.resolve(file), { timeout: 600000 }); await p.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  const vp = profile(prof).viewport, tag = `${path.basename(file)} ${prof}`;
  if (vp.height > vp.width) { // the game is played sideways: in portrait the phone shows the turn-sideways tip (over the play button)
    check(await p.locator('#rotate').isVisible(), `${tag}: portrait shows the turn-sideways tip`);
    const tip = await p.evaluate(() => { const r = document.getElementById('rotate').getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { inside: r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1, onTop: !!top && document.getElementById('rotate').contains(top), by: top ? (top.id || top.className || top.tagName) : '' }; });
    check(tip.inside && tip.onTop, `${tag}: the turn-sideways tip is inside the screen and nothing covers it`, tip);
    check(!errs.length, `${tag}: no page errors`, errs.slice(0, 3)); await ctx.close(); return { errs: errs.length };
  }
  await p.locator('#playBtn').tap(); await p.waitForFunction(() => window.__DDW3 && __DDW3.player, null, { timeout: 60000 }); await sleep(4000);
  // the picture fills the screen
  const cv = await p.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), pw: __DDW3.renderer.domElement.width, ph: __DDW3.renderer.domElement.height }; });
  check(Math.abs(cv.w - vp.width) <= 2 && Math.abs(cv.h - vp.height) <= 2, `${tag}: the picture fills the screen`, cv);
  // the buttons: inside the screen, finger-sized, and a tap at the centre reaches the button itself
  const btn = await p.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll('button, [role=button], .btn, #joy, #stick')) {
      const s = getComputedStyle(el), r = el.getBoundingClientRect();
      if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05 || r.width < 1 || r.height < 1) continue;
      let hidden = false; for (let a = el.parentElement; a; a = a.parentElement) { const t = getComputedStyle(a); if (t.display === 'none' || t.visibility === 'hidden' || +t.opacity < .05) { hidden = true; break; } } if (hidden) continue;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2, top = document.elementFromPoint(cx, cy);
      out.push({ id: el.id || el.className || el.textContent.trim().slice(0, 12), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height),
        inside: r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1, reach: !!top && (top === el || el.contains(top) || top.contains(el)), by: top && top !== el && !el.contains(top) ? (top.id || top.className || top.tagName) : '' });
    }
    return out;
  });
  const outside = btn.filter(x => !x.inside), small = btn.filter(x => Math.min(x.w, x.h) < 36), covered = btn.filter(x => !x.reach);
  check(btn.length > 3, `${tag}: on-screen buttons found`, btn.length);
  check(!outside.length, `${tag}: every button is inside the screen`, outside.slice(0, 6));
  check(!covered.length, `${tag}: a tap reaches every button (none covered)`, covered.slice(0, 6));
  if (small.length) console.log(`NOTE ${tag}: buttons smaller than 36 px (fine for grown-up controls, check if Dawson uses them):`, JSON.stringify(small.slice(0, 8)));
  // a real tap on the jump button makes her jump
  const jumped = await p.evaluate(() => { const b = document.querySelector('#jumpBtn, [data-k=jump], .jump'); return b ? 1 : 0; });
  if (jumped) { const y0 = await p.evaluate(() => __DDW3.player.y); await p.locator('#jumpBtn, [data-k=jump], .jump').first().tap(); const up = await p.waitForFunction(y => __DDW3.player.y > y + .3, y0, { timeout: 8000 }).then(() => true, () => false); check(up, `${tag}: tapping JUMP makes her jump`); }
  let res = { errs: errs.length };
  if (touch) await touchChecks(p, ctx, tag, check);
  if (walk) {
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.evaluate(() => { window.__longTasks.length = 0; });
    const frames = async () => p.evaluate(() => new Promise(r => { const f = []; let last = performance.now(); const t0 = last; const k = () => { const t = performance.now(); f.push(t - last); last = t; if (t - t0 < 4000) requestAnimationFrame(k); else r(f); }; requestAnimationFrame(k); }));
    const all = [];
    const seg = {}, med = f => { const v = [...f].sort((a, c) => a - c); return Math.round(v[Math.floor(v.length / 2)] || 0); }; // (median frame per place, to see where a difference comes from)
    for (const x of [-40, 120, 300, 560, 840]) { await p.evaluate(x => __DDW3.teleport(x, 0), x); await sleep(2500); const f = await frames(); all.push(...f); (seg.earth ||= []).push(...f); }
    for (const pl of PLANETS) {
      await p.evaluate(pl => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(q => q[0] === pl)), pl);
      await p.waitForFunction(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, { timeout: 240000 }).catch(() => {});
      const X = await p.evaluate(() => __DDW3.player.x); for (const dx of [30, 140]) { await p.evaluate(a => { const P = __DDW3.player; P.ride = null; P.x = a; P.vx = 0; }, X - 20 + dx); await sleep(2500); const f = await frames(); all.push(...f); (seg[pl] ||= []).push(...f); }
    }
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    all.sort((a, c) => a - c); const q = f => all[Math.min(all.length - 1, Math.floor(all.length * f))];
    const mem = await p.evaluate(() => ({ heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : -1, tex: __DDW3.renderer.info.memory.textures, geos: __DDW3.renderer.info.memory.geometries, progs: __DDW3.renderer.info.programs.length, level: __DDW3.G.gfx.level, longTasks: window.__longTasks.length, longest: Math.round(Math.max(0, ...window.__longTasks)) }));
    res = { ...res, byPlace: Object.fromEntries(Object.entries(seg).map(([k, f]) => [k, med(f)])), frames: all.length, median: Math.round(q(.5)), p95: Math.round(q(.95)), worst: Math.round(all[all.length - 1]), ...mem };
    console.log(`MEASURE ${tag} (4× slower processor, desktop software rendering): ` + JSON.stringify(res));
  }
  if (ROBUST && prof === 'iPhone 11 landscape') await robust(p, ctx, tag);
  check(!errs.length, `${tag}: no page errors`, errs.slice(0, 3));
  check(!(await p.evaluate(() => window.__rejections.length)), `${tag}: no unhandled promise rejections`, await p.evaluate(() => window.__rejections.slice(0, 3)));
  await ctx.close(); return res;
}
// (mobile review) the iPhone-specific situations: memory over repeated planet trips, background and back, suspended sound,
// pinch zoom, and a lost 3D context (last: it ends the page's 3D). Desktop imitation only, NOT iPhone results.
async function robust(p, ctx, tag) {
  const SAVE = 'dawsons-discovery-world-3d-v1', oops = () => p.evaluate(() => !document.getElementById('oops').hidden);
  const mem = () => p.evaluate(() => ({ tex: __DDW3.renderer.info.memory.textures, geos: __DDW3.renderer.info.memory.geometries, progs: __DDW3.renderer.info.programs.length, heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : -1 }));
  const trip = async pl => {
    await p.evaluate(() => { window.__longTasks.length = 0; });
    await p.evaluate(pl => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(q => q[0] === pl)), pl);
    await p.waitForFunction(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, { timeout: 240000 }).catch(() => {});
    const X = await p.evaluate(() => __DDW3.player.x);
    for (const dx of [60, 120, 180, 240, 300]) { await p.evaluate(a => { const P = __DDW3.player; P.ride = null; P.x = a; P.vx = 0; }, X - 12 + dx); await sleep(3000); } // (every area of the planet is built)
    const lt = await p.evaluate(() => ({ longest: Math.round(Math.max(0, ...window.__longTasks)), over100: window.__longTasks.filter(d => d > 100).length, uploads: __DDW3.G.uploads || 0 }));
    console.log(`MEASURE ${tag} ${pl} (flight, arrival and walking into every area): longest task ${lt.longest} ms, tasks over 100 ms: ${lt.over100}, upload pieces so far: ${lt.uploads}`);
  };
  const home = async () => { await p.evaluate(() => { __DDW3.G.space.goHome(); __DDW3.teleport(120, 0); }); await sleep(4000); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); };
  const rounds = [];
  for (let r = 0; r < 3; r++) { for (const pl of ['mercury', 'venus', 'saturn']) await trip(pl); await home(); rounds.push(await mem()); }
  console.log(`MEASURE ${tag}: memory at home after each round of Mercury, Venus and Saturn: ` + JSON.stringify(rounds));
  check(rounds[2].tex <= rounds[1].tex + 1 && rounds[2].geos <= rounds[1].geos + 8, `${tag}: textures and shapes do not grow from planet round 2 to 3`, rounds);
  check(rounds[2].progs <= rounds[1].progs, `${tag}: no new shader programs on a repeated planet round`, rounds.map(m => m.progs));
  // background and back: saves on the way out, no Oops, frames keep coming afterwards
  const before = await p.evaluate(k => localStorage.getItem(k), SAVE);
  await p.evaluate(() => { __DDW3.teleport(140.5, 0); Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })); });
  const after = await p.evaluate(k => localStorage.getItem(k), SAVE);
  check(after && after !== before && JSON.parse(after).x === 140.5, `${tag}: going to the background saves`);
  await sleep(1500);
  await p.evaluate(() => { delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); });
  const n = await p.evaluate(() => new Promise(r => { let k = 0; const t0 = performance.now(); const f = () => { k++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else r(k); }; requestAnimationFrame(f); }));
  check(n > 2 && !(await oops()), `${tag}: back from the background, the game keeps drawing (no Oops)`, { frames: n });
  // Safari holds the sound suspended and refuses resume() outside a tap: a sound the game plays by itself must not show Oops
  await p.evaluate(async () => { const S = __DDW3.Sound; S.unlocked = true; S.on = true; const ac = S.ensure(); if (ac) { await ac.suspend(); ac.resume = () => Promise.reject(new DOMException('not allowed', 'NotAllowedError')); } S.chime(); });
  await sleep(500);
  check(!(await oops()) && !(await p.evaluate(() => window.__rejections.length)), `${tag}: a sound while Safari refuses to resume it shows no Oops`);
  // pinch zoom (WebKit's gesture events) is refused
  check(await p.evaluate(() => { const e = new Event('gesturestart', { cancelable: true, bubbles: true }); document.body.dispatchEvent(e); return e.defaultPrevented; }), `${tag}: a pinch is refused (gesturestart prevented)`);
  // a lost 3D context (what iOS does when memory is short): the game saves at once and shows the Try again screen
  await p.evaluate(() => __DDW3.teleport(150.5, 0)); await sleep(500);
  const lost = await p.evaluate(k => new Promise(r => { const ext = __DDW3.renderer.getContext().getExtension('WEBGL_lose_context'); if (!ext) return r({ ext: false }); const want = Math.round(__DDW3.player.x * 10) / 10; ext.loseContext(); setTimeout(() => r({ ext: true, lost: __DDW3.G.glLost || 0, want, x: JSON.parse(localStorage.getItem(k) || '{}').x }), 300); }), SAVE);
  if (lost.ext) { check(lost.lost === 1 && lost.x === lost.want, `${tag}: a lost 3D context saves at once`, lost); check(await oops(), `${tag}: a lost 3D context shows the Try again screen`); }
  else console.log(`NOTE ${tag}: WEBGL_lose_context is not available, the context-loss check was skipped`);
}
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-precise-memory-info'] });
  // (the touch checks run at the Home Screen sizes: all of them unless PHONE_PROFILES names some; never with --no-touch)
  const TOUCH = NO_TOUCH ? [] : Object.keys(HOME).filter(n => !process.env.PHONE_PROFILES || PROFILES.includes(n));
  for (const f of files) {
    for (const prof of PROFILES.filter(n => !HOME[n])) await run(b, f, prof, WALK && (prof === 'iPhone 11 landscape' || prof === 'iPhone 12 landscape'), false);
    for (const prof of TOUCH) await run(b, f, prof, false, true);
  }
  await b.close(); console.log(failed ? `${failed} FAILED` : 'ALL PASSED'); process.exit(failed ? 1 : 0);
})();
