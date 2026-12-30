// (animation pass 3) MORE LIFELIKE CREATURES AND FRIENDS, with the real controls (arrow keys to walk, a real touch to tap):
//  - she walks up to a friend: it does a happy double hop (a little crouch, up, a soft landing, a smaller hop), once each
//    time she arrives; a planet friend does the same (it used to give a jerky wiggle with its hello);
//  - she taps a friend: its bounces start from the ground and squash softly on each landing (a planet friend's used to
//    start part-way into a bounce and a wiggle, jumping in one frame); a twirl speeds up, goes round whole turns and slows
//    to a stop facing the way it began (it used to stop part-way round and snap back);
//  - left alone, a friend looks around: quick glances that hold, now and then a tilt or a look up (it used to sway its head
//    on one slow sine), and a resting planet friend glances about instead of standing frozen.
// Everything is checked frame by frame for smoothness: no jump between two frames bigger than the motion's own speed allows.
// usage: NODE_PATH=$(npm root -g) node tests/animation-friends.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  await page.locator('#playBtn').click(); await page.waitForFunction(() => window.__DDW3 && __DDW3.player && __DDW3.G.life);
  await ev(() => { __DDW3.world.comfort = { ...(__DDW3.world.comfort || {}), calm: false }; });
  const fx = (v, d = 2) => (typeof v === 'number' ? v.toFixed(d) : String(v));
  // a recorder inside the page: one sample per frame of the creature being watched (an Earth friend's agent, or a planet friend)
  await ev(() => {
    const D = window.__DDW3; window.__rec = { on: false, s: [], who: null, last: 0 };
    const tick = () => { const now = performance.now(), dt = (now - __rec.last) / 1000; __rec.last = now;
      if (__rec.on && __rec.who) { const w = __rec.who, P = D.player;
        if (w.agent) { const a = w.agent, h = a.B && (a.B.head || a.B.neck);
          __rec.s.push({ dt, gt: a.who ? a.who.t : 0 /* (the friend's own clock) */, lift: a.root.position.y - a.baseY, sy: a.root.scale.y, arm: a.who && a.who.parts && a.who.parts.arm ? a.who.parts.arm.rotation.z * (a.who.parts.armS || 1) /* (the free hand waves: the right arm turns the other way) */ : 0, head: h ? h.rotation.y : 0, happy: a.happy, tapped: a.tapped, state: a.state, dx: P.x - a.x }); }
        else { const c = w.c, g = c.g, body = g.userData.body;
          __rec.s.push({ dt, lift: body.position.y, sy: body.scale.y, yaw: g.rotation.y, hap: c.hap || 0, act: c.act, twirl: c.twirl || 0, moving: Math.hypot(c.tx - c.x, c.tz - c.z) > .15, dx: P.x - c.x }); } }
      requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  const recStart = () => ev(() => { __rec.s = []; __rec.on = true; }), recStop = () => ev(() => { __rec.on = false; return __rec.s; });
  // the biggest speed between two frames (per second), skipping a frame that took far too long (the page paused)
  const rate = (r, key) => { let m = 0; for (let i = 1; i < r.length; i++) { const d = r[i].dt; if (d > 0 && d < .25) m = Math.max(m, Math.abs(r[i][key] - r[i - 1][key]) / Math.max(d, 1 / 60)); } return m; };
  const wrap = v => { v = (v + Math.PI) % (Math.PI * 2); if (v < 0) v += Math.PI * 2; return v - Math.PI; };
  const yawRate = r => { let m = 0; for (let i = 1; i < r.length; i++) { const d = r[i].dt; if (d > 0 && d < .25) m = Math.max(m, Math.abs(wrap(r[i].yaw - r[i - 1].yaw)) / Math.max(d, 1 / 60)); } return m; };
  // glances: moments where the head (or body) turns by more than `by` within `win` seconds, counted without overlap
  const glances = (r, key, by, win) => { let n = 0, i = 0; while (i < r.length) { let t = 0, j = i; while (j + 1 < r.length && t < win) { j++; t += r[j].dt; } if (Math.abs(wrap(r[j][key] - r[i][key])) > by) { n++; i = j; } else i++; } return n; };
  const walkUntil = async (key, fn, a, ms = 20000) => { await page.keyboard.down(key); const ok = await until(fn, a, ms); await page.keyboard.up(key); return ok; };

  const ONLY = process.env.ONLY || '';
  // ---- 1. an Earth friend: the Painter Bunny in the studio ----
  await ev(() => { __DDW3.teleport(44); }); await sleep(2500);
  const found = await ev(() => { const a = __DDW3.G.life.agents.find(a => a.who && a.who.kind === 'bunny'); if (!a) return false; a.state = 'idle'; a.timer = 6; a.sleep = 0; window.__rec.who = { agent: a }; return true; });
  check('the Painter Bunny lives in the studio', found);
  await recStart();
  await ev(() => { window.__waved = false; const f = () => { const A = __DDW3.G.anim; if (A && (A.act === 'wave' || A.act === 'jiggle')) window.__waved = true; else requestAnimationFrame(f); }; requestAnimationFrame(f); });
  const reached = await walkUntil('ArrowRight', () => { const a = __rec.who.agent; return Math.abs(__DDW3.player.x - a.x) < 1.2; });
  const wavedBack = await until(() => window.__waved, null, 6000);
  await sleep(1200); let r = await recStop();
  { const hop = r.filter(s => s.happy > 0), lift = Math.max(0, ...hop.map(s => s.lift)), lo = Math.min(1, ...hop.map(s => s.sy)), hi = Math.max(1, ...hop.map(s => s.sy));
    check('▶ walking up to the Painter Bunny: it does a happy hop (up, a squash on landing, a stretch)', reached && hop.length > 3 && lift > .12 && lo < .97 && hi > 1.02, `frames ${hop.length}, lift ${fx(lift)}, squash ${fx(lo, 3)}, stretch ${fx(hi, 3)}`);
    check('...smoothly: no jump between two frames', rate(r, 'lift') < 4 && rate(r, 'sy') < 9, `up to ${fx(rate(r, 'lift'))} m/s, squash ${fx(rate(r, 'sy'))}/s`); }

  // ---- 1b. (animation pass 4) the hello wave: the arm swings up, waves, and comes back down by itself while she still stands there ----
  { const up = r.filter(s => s.arm > 1.2).length, first = r.findIndex(s => s.arm > .25);
    // the most the arm may turn in one frame of d seconds: the swing up eases at 9 a second over 2.1 rad, the wave itself turns
    // at 6 rad/s at most (so 0.33 rad in a 60 fps frame; never the whole 1.6 rad at once unless a frame lasts a quarter second)
    let over = 0, worst = 0; for (let i = 1; i < r.length; i++) { const d = r[i].gt - r[i - 1].gt /* (the time the friend itself moved on: whole physics steps, so a 17 ms picture can hold two of them) */, step = Math.abs(r[i].arm - r[i - 1].arm), most = 2.1 * (1 - Math.exp(-9 * d)) + 6 * d + .03; if (step > most) over++; worst = Math.max(worst, step / most); }
    check('the Painter Bunny waves hello: the arm swings up (it does not jump up in one frame)', up > 2 && first > 0 && over === 0, `${up} frames with the arm up, ${over} frames too fast, the fastest at ${fx(100 * worst, 0)}% of what the ease allows`);
    const down = await until(() => { const a = __rec.who.agent; return Math.abs(__DDW3.player.x - a.x) < 3 && a.who.parts.arm.rotation.z * (a.who.parts.armS || 1) < .3; }, null, 12000);
    check('...and the wave ends by itself while she still stands near', down, JSON.stringify(await ev(() => { const a = __rec.who.agent; return { arm: +(a.who.parts.arm.rotation.z * (a.who.parts.armS || 1)).toFixed(2), dx: +(__DDW3.player.x - a.x).toFixed(2) }; }))); }

  check('...and her own friend waves back when she stops beside it', wavedBack);

  // ---- 2. she taps it (a real touch on the screen) ----
  // she steps back so she does not stand in front of it on the screen
  await ev(() => { const a = __rec.who.agent; a.state = 'idle'; a.timer = 30; a.cool = 30; }); // (it stays where it is: a curious bunny would follow her and she would stand in front of it again)
  await walkUntil('ArrowLeft', () => __DDW3.player.x < __rec.who.agent.x - 2.2); await sleep(900);
  // (with ?norender nothing is drawn, so nothing moves the bunny's bones to where it stands and a finger cannot find it:
  //  do here what drawing a frame does, and only that)
  await ev(() => { const a = __rec.who.agent; a.root.updateMatrixWorld(true); a.root.traverse(o => { if (o.isSkinnedMesh) { o.skeleton.update(); o.boundingSphere = null; o.boundingBox = null; } }); });
  const spot = await ev(() => { const a = __rec.who.agent; return __DDW3.toScreen(a.x, a.baseY + .9, a.z); });
  await recStart(); await page.touchscreen.tap(spot.x, spot.y);
  await until(() => __rec.s.some(s => s.tapped > 0), null, 5000); await sleep(1900); r = await recStop();
  const tapInfo = await ev(sp => { const a = __rec.who.agent, P = __DDW3.player, el = document.elementFromPoint(sp.x, sp.y); return { px: +P.x.toFixed(2), ax: +a.x.toFixed(2), az: +a.z.toFixed(2), state: a.state, under: el ? el.tagName + '#' + el.id + '.' + String(el.className).slice(0, 30) : null, ride: !!P.ride, layer: P.layer }; }, spot);
  { const i0 = r.findIndex(s => s.tapped > 0), tap = r.filter(s => s.tapped > 0), lift = Math.max(0, ...tap.map(s => s.lift)), lo = Math.min(1, ...tap.map(s => s.sy));
    const first = i0 > 0 ? Math.abs(r[i0].lift - r[i0 - 1].lift) : 9, firstMax = i0 > 0 ? 3.3 * Math.min(.25, r[i0].dt) + .02 : 0;
    check('a real tap on the Painter Bunny: it bounces, squashing softly on each landing', i0 > 0 && lift > .25 && lo < .97, `lift ${fx(lift)}, squash ${fx(lo, 3)}` + (i0 > 0 ? '' : ' tap at ' + JSON.stringify(spot) + ' ' + JSON.stringify(tapInfo)));
    check('...the bounce starts from the ground (no jump on the first frame) and stays smooth', first <= firstMax && rate(r, 'lift') < 4 && rate(r, 'sy') < 9, `first frame ${fx(first, 3)} m (at most ${fx(firstMax, 3)} for a ${fx(1000 * (r[i0] ? r[i0].dt : 0), 0)} ms frame), up to ${fx(rate(r, 'lift'))} m/s, squash ${fx(rate(r, 'sy'))}/s`); }

  // ---- 3. left alone, it looks around ----
  await walkUntil('ArrowLeft', () => Math.abs(__DDW3.player.x - __rec.who.agent.x) > 9);
  await ev(() => { const a = __rec.who.agent; a.state = 'idle'; a.timer = 30; a.cool = 30; }); await sleep(800);
  // (16 seconds of the game's own time, not 10 on the wall clock: on a busy machine the game runs slower than the clock, and in
  //  the 2-3 seconds that were left a friend who happens to look to the front twice shows no glance at all: 1 run in 3)
  await recStart(); await until(() => { let t = 0; for (const s of __rec.s) t += Math.min(s.dt, .25); return t > 16; }, null, 180000); r = await recStop();
  const gameSecs = r.reduce((t, s) => t + Math.min(s.dt, .25), 0), away = await ev(() => Math.abs(__DDW3.player.x - __rec.who.agent.x));
  { const idle = r.filter(s => s.state === 'idle'), heads = idle.map(s => s.head), range = Math.max(...heads) - Math.min(...heads);
    let still = 0; for (let i = 1; i < idle.length; i++) if (Math.abs(idle[i].head - idle[i - 1].head) / Math.max(idle[i].dt, 1 / 60) < .15) still++;
    const n = glances(idle, 'head', .2, .6);
    check('resting, the Painter Bunny looks around: quick glances that hold', idle.length > 20 && n >= 1 && still / idle.length > .35, `${n} glances, holding ${fx(100 * still / Math.max(1, idle.length), 0)}% of frames, head range ${fx(range)}, ${idle.length} resting frames in ${fx(gameSecs, 0)} s of game time, she is ${fx(away, 1)} m away`);
    check('...never snapping', rate(idle, 'head') < 12, `up to ${fx(rate(idle, 'head'))} rad/s`); }

  // ---- 3b. (animation pass 4) her buttons come first: walking off in the middle of the wave back stops the wave at once ----
  await ev(() => { window.__waved = false; const f = () => { const A = __DDW3.G.anim; if (A && (A.act === 'wave' || A.act === 'jiggle')) window.__waved = true; else requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await walkUntil('ArrowRight', () => Math.abs(__DDW3.player.x - __rec.who.agent.x) < 1.4);
  const again = await until(() => window.__waved, null, 6000);
  await ev(() => { window.__w = { t0: performance.now(), moved: 0, stopped: 0, x0: __DDW3.player.x }; const f = () => { const D = __DDW3, A = D.G.anim, w = window.__w, t = performance.now() - w.t0; if (!w.moved && Math.abs(D.player.x - w.x0) > .05) w.moved = t; if (!w.stopped && A.act !== 'wave' && A.act !== 'jiggle') w.stopped = t; if (t < 3000 && !(w.moved && w.stopped)) requestAnimationFrame(f); else w.done = true; }; requestAnimationFrame(f); });
  await page.keyboard.down('ArrowLeft'); await until(() => window.__w.done, null, 6000); await page.keyboard.up('ArrowLeft');
  { const w = await ev(() => window.__w); check('◀ in the middle of her wave back: she walks at once and the wave stops (the buttons come first)', again && w.moved > 0 && w.moved < 700 && w.stopped > 0 && w.stopped < 700, JSON.stringify({ waved: again, movedAfterMs: Math.round(w.moved), waveStoppedAfterMs: Math.round(w.stopped) })); }

  // (animation pass 6) a friend she cannot see does no work, and is alive again the moment she is back
  { const span = () => ev(() => new Promise(res => { const h = __rec.who.agent.who.parts.head; let lo = 9, hi = -9, n = 0; const f = () => { lo = Math.min(lo, h.rotation.z); hi = Math.max(hi, h.rotation.z); if (++n < 50) requestAnimationFrame(f); else res(hi - lo); }; requestAnimationFrame(f); }));
    const x0 = await ev(() => __DDW3.player.x); const near1 = await span();
    await ev(x => { __DDW3.teleport(x + 150); }, x0); await sleep(2500); const far = await span();
    await ev(x => { __DDW3.teleport(x); }, x0); await sleep(1500); const near2 = await span();
    check('a friend 150 m away is left alone (no blinks, ears or head work), and moves again when she is back', near1 > .002 && far === 0 && near2 > .002, `head sway near ${near1.toFixed(4)}, far ${far.toFixed(4)}, back ${near2.toFixed(4)} rad`); }
  if (ONLY === 'bunny') { console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0); }
  // ---- 4. a planet friend: the Pink Chalk Friend (Earth, x 827) ----
  await ev(() => { __DDW3.teleport(827 - 9); __DDW3.G.expansion.buildNow(827); }); await sleep(2500);
  const pal = await ev(() => { let s = __DDW3.G.me().root; while (s.parent) s = s.parent; let c = null; s.traverse(o => { if (!c && o.userData.kind === 'chalkpink' && o.userData.life) c = o.userData.life; }); if (!c) return false; window.__rec.who = { c }; return true; });
  check('the Pink Chalk Friend lives in the town', pal);
  await recStart();
  const came = await walkUntil('ArrowRight', () => { const c = __rec.who.c; return Math.abs(__DDW3.player.x - c.x) < 3.2; });
  await sleep(1200); r = await recStop();
  { const hop = r.filter(s => s.hap > 0), lift = Math.max(0, ...hop.map(s => s.lift)), lo = Math.min(1, ...hop.map(s => s.sy)), hi = Math.max(0, ...hop.map(s => s.sy));
    check('▶ walking up to the Pink Chalk Friend: a happy hop too', came && hop.length > 3 && lift > .15 && lo < .97, `frames ${hop.length}, lift ${fx(lift)}, squash ${fx(lo, 3)}, stretch ${fx(hi, 3)}`);
    check('...smoothly', rate(r, 'lift') < 4.5 && yawRate(r) < 25, `up to ${fx(rate(r, 'lift'))} m/s, turning up to ${fx(yawRate(r))} rad/s`); }
  const pspot = await ev(() => { const c = __rec.who.c, g = c.g; return __DDW3.toScreen(g.position.x, g.position.y + .9, g.position.z); });
  await recStart(); await page.touchscreen.tap(pspot.x, pspot.y);
  await until(() => __rec.s.some(s => s.twirl > 0), null, 5000); await until(() => __rec.s.length > 5 && __rec.s[__rec.s.length - 1].twirl <= 0 && __rec.s[__rec.s.length - 1].act <= 0, null, 8000); await sleep(600); r = await recStop();
  { const i0 = r.findIndex(s => s.act > 0 || s.twirl > 0), first = i0 > 0 ? Math.abs(r[i0].lift - r[i0 - 1].lift) : 9, firstMax = i0 > 0 ? 3.3 * Math.min(.25, r[i0].dt) + .02 : 0, turned = Math.max(...r.map(s => s.yaw)) - Math.min(...r.map(s => s.yaw));
    const iEnd = r.findIndex((s, i) => i > i0 && s.twirl <= 0 && r[i - 1].twirl > 0), endStep = iEnd > 0 ? Math.abs(wrap(r[iEnd].yaw - r[iEnd - 1].yaw)) : 9;
    check('a real tap on the Pink Chalk Friend: it twirls and bounces', i0 > 0 && turned > 6 && Math.max(...r.map(s => s.lift)) > .2, `turned ${fx(turned, 1)} rad, lift ${fx(Math.max(...r.map(s => s.lift)))}`);
    check('...the bounce starts from the ground (no jump on the first frame)', first <= firstMax, `first frame ${fx(first, 3)} m (at most ${fx(firstMax, 3)} for a ${fx(1000 * (r[i0] ? r[i0].dt : 0), 0)} ms frame)`);
    check('...the twirl slows to a stop facing the way it began (no snap back at the end)', iEnd > 0 && endStep < .35 && yawRate(r) < 40, `last step ${fx(endStep, 3)} rad, turning up to ${fx(yawRate(r))} rad/s`); }
  // left alone, it glances about instead of standing frozen
  await walkUntil('ArrowLeft', () => Math.abs(__DDW3.player.x - __rec.who.c.x) > 8);
  await ev(() => { const c = __rec.who.c; c.tx = c.x; c.tz = c.z; c.rest = 30; c.copy = 0; }); await sleep(1500);
  await recStart(); await sleep(10000); r = await recStop();
  { const rest = r.filter(s => !s.moving && s.act <= 0 && s.twirl <= 0), n = glances(rest, 'yaw', .25, .8);
    check('resting, the Pink Chalk Friend glances about', rest.length > 20 && n >= 1, `${n} glances in ${rest.length} resting frames`);
    check('...gently', yawRate(rest) < 12, `turning up to ${fx(yawRate(rest))} rad/s`); }

  // ---- 5. (animation pass 4) the tap boing: a real touch on a thing that can be tapped; it squashes, springs up taller, and comes to rest exactly as it was ----
  await ev(() => { __DDW3.teleport(30); }); await sleep(2500);
  const things = await ev(() => { const D = __DDW3, V = new D.THREE.Vector3(), B = new D.THREE.Box3(), out = [];
    for (const o of D.G.taps) { if (!o.visible || !o.parent) continue; let top = o; while (top.parent) top = top.parent; if (top !== D.scene) continue; if (D.G.life.agents.some(a => a.root === o) || o === D.G.me().root) continue;
      B.setFromObject(o); if (B.isEmpty()) continue; B.getCenter(V); if (Math.abs(V.x - D.player.x) > 9 || Math.abs(V.x - D.player.x) < 1.5 || V.y > 4) continue; const sc = D.toScreen(V.x, V.y, V.z); if (sc.x < 80 || sc.x > 760 || sc.y < 70 || sc.y > 320) continue; out.push({ x: sc.x, y: sc.y }); } return out; });
  let boing = null;
  for (const th of things.slice(0, 6)) { await ev(() => { window.__bo = null; const D = __DDW3; const f = () => { const b = D.G.boings[0]; if (b && !window.__bo) window.__bo = { o: b.o, s0: [b.s0.x, b.s0.y, b.s0.z], p0: null, s: [] }; if (window.__bo && !window.__bo.done) { const q = window.__bo; q.s.push(q.o.scale.y / q.s0[1]); if (!D.G.boings.length) { q.done = true; q.end = [q.o.scale.x, q.o.scale.y, q.o.scale.z]; } } if (!window.__bo || !window.__bo.done) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    await page.touchscreen.tap(th.x, th.y); if (await until(() => window.__bo && window.__bo.done, null, 6000)) { boing = await ev(() => ({ s: __bo.s, s0: __bo.s0, end: __bo.end })); break; } await ev(() => { window.__bo = { done: true }; }); await sleep(300); }
  check('a real tap on a thing: it boings (squashes down, then springs up taller)', !!boing && Math.min(...boing.s) < .93 && Math.max(...boing.s) > 1.02, boing ? `down to ${fx(Math.min(...boing.s), 3)}, up to ${fx(Math.max(...boing.s), 3)}, ${boing.s.length} frames` : `nothing boinged (${things.length} things tried)`);
  check('...and comes to rest exactly as it was', !!boing && boing.end.every((v, i) => Math.abs(v - boing.s0[i]) < 1e-9), boing ? JSON.stringify({ end: boing.end, was: boing.s0 }) : '');

  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
