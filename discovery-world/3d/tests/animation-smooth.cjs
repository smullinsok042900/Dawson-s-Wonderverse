// (animation pass) SMOOTHER, MORE LIFELIKE CHARACTER ANIMATION. With the real keys (▶ ◀ and JUMP): the walk blends in
// and out (never snaps on or off), her steps follow the ground she covers, the turn-around is a swing (not a flip) and
// she banks into it, a jump stretches and the landing squashes and recovers, the second jump adds its spin (unless
// gentle movement is on), and a 2-second frozen frame leaves no broken number in any bone. Looks only: the game's
// speeds and jump heights are not changed (checked here too).
// The values come from the test hook __DDW3.G.anim (the live blend values of her friend) and __DDW3.bodyScaleY().
// usage: NODE_PATH=$(npm root -g) node tests/animation-smooth.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
// The test browser draws 1-2 frames a second: every check waits for a condition and reads what was recorded frame by
// frame inside the page, never a fixed sleep.
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  await page.locator('#playBtn').click(); await page.waitForFunction(() => window.__DDW3 && __DDW3.player && __DDW3.G.anim);

  // a recorder inside the page: one sample of the blend values per drawn frame
  await ev(() => {
    const D = window.__DDW3; window.__rec = { on: false, s: [] };
    const tick = () => { if (__rec.on) { const A = D.G.anim, P = D.player, B = D.G.playerBody; __rec.s.push({ amp: A.amp, run: A.run, phase: A.phase, turn: A.turn, tv: A.turnS.v, air: A.air, sq: A.squash.x, st: A.stretch, lean: A.lean, bank: A.bank, flip: A.flip, sit: A.sit, sy: D.bodyScaleY(), x: P.x, y: P.y, vx: P.vx, vy: P.vy, g: P.grounded, j: P.jumps, ry: B ? B.rotation.y : 0 }); } requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  const recStart = () => ev(() => { __rec.s = []; __rec.on = true; }), recStop = () => ev(() => { __rec.on = false; return __rec.s; });
  const frames = n => ev(n => new Promise(r => { let i = 0; const f = () => (++i > n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
  const finite = o => Object.values(o).every(v => typeof v !== 'number' || Number.isFinite(v));
  const fx = (v, d = 2) => (typeof v === 'number' ? v.toFixed(d) : String(v));

  // the hook
  const a0 = await ev(() => { const A = __DDW3.G.anim; return { amp: A.amp, run: A.run, turn: A.turn, air: A.air, sq: A.squash.x, lean: A.lean, bank: A.bank, sit: A.sit, flip: A.flip, st: A.stretch }; });
  check('the test hook __DDW3.G.anim gives the blend values', finite(a0) && ['amp', 'run', 'turn', 'air', 'sq', 'lean', 'bank', 'sit', 'flip', 'st'].every(k => typeof a0[k] === 'number'), JSON.stringify(a0));

  // an open, flat stretch of the home world to walk in (nothing solid, no platform, away from the ball pit and the slide)
  const spot = await ev(() => {
    const G = __DDW3.G, clear = (x0, x1) => !(G.solids || []).some(s => (s.layer || '') === '' && (s.bottom ?? 0) < 2 && s.b + .5 > x0 && s.a - .5 < x1) && !(G.platforms || []).some(z => (z.layer || '') === '' && z.b > x0 && z.a < x1 && z.y > -1 && z.y < 4);
    for (let x = 40; x < 130; x += 1) if (clear(x, x + 18)) return { x: x + 9, found: true };
    for (let x = -30; x < 8; x += 1) if (clear(x, x + 12)) return { x: x + 6, found: true };
    return { x: 60, found: false };
  });
  console.log('INFO walking stretch around x = ' + spot.x + (spot.found ? '' : '  (no clear stretch found: using a guess)'));
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.stair = null; P.layer = ''; P.x = x; P.y = y; P.vx = P.vy = 0; P.z = 0; P.grounded = true; P.jumps = 0; P.facing = 1; }, [x, y]);
  await ev(() => { __DDW3.world.comfort = { ...(__DDW3.world.comfort || {}), calm: false }; }); // (gentle movement off for the main checks; it is checked on its own below)
  await put(spot.x); const idle = await until(() => __DDW3.G.anim.amp === 0 && __DDW3.G.anim.air === 0 && Math.abs(__DDW3.G.anim.turn - .5) < .03, null, 60000);
  check('standing still: no walk in the blend, she rests at her three-quarter view', idle, JSON.stringify(await ev(() => ({ amp: __DDW3.G.anim.amp, turn: +__DDW3.G.anim.turn.toFixed(2) }))));

  // ---- 1. the walk blends in (real ▶) ----
  await recStart(); await page.keyboard.down('ArrowRight');
  const walking = await until(() => __DDW3.G.anim.amp > .95, null, 60000); await frames(4); let r = await recStop();
  check('▶: the walk reaches full stride', walking, 'amp ' + fx(r.length ? r[r.length - 1].amp : NaN));
  { const amps = r.map(s => s.amp); let mono = true, maxStep = 0; for (let i = 1; i < amps.length; i++) { if (amps[i] < amps[i - 1] - 1e-6) mono = false; maxStep = Math.max(maxStep, amps[i] - amps[i - 1]); }
    const mid = amps.filter(v => v > .02 && v < .95).length;
    check('the walk blend only rises, and never jumps from standing to full stride in one frame', mono && maxStep < .7 && mid >= 1, `${amps.length} frames, ${mid} in between, biggest step ${fx(maxStep)}: ${amps.slice(0, 10).map(v => fx(v)).join(' ')}`);
    check('the blend values stay real numbers while she walks', r.every(finite)); }
  // her steps follow the ground she covers (not the clock): radians of step cycle per metre at full speed
  await recStart(); const x1 = await ev(() => __DDW3.player.x); await until(x => __DDW3.player.x > x + 3, x1, 60000); r = await recStop();
  { const s = r.filter(q => Math.abs(q.vx) > 5 && q.g), a = s[0], z = s[s.length - 1], perM = a && z && z.x > a.x + 1 ? (z.phase - a.phase) / (z.x - a.x) : NaN;
    check('her steps follow the ground she covers (step cycle per metre at full speed)', perM > 1.3 && perM < 2.5, `${fx(perM)} rad per metre over ${a && z ? fx(z.x - a.x, 1) : '?'} m (about 2.3 expected)`);
    const top = Math.max(...r.map(q => Math.abs(q.vx)));
    check('the walking speed itself is unchanged (looks only)', top > 5.6 && top < 6.0, 'top speed ' + fx(top) + ' m/s'); }

  // ---- 2. the turn-around is a swing, not a flip (real ◀) ----
  await until(() => Math.abs(__DDW3.G.anim.turn - 1.05) < .03, null, 30000);
  await recStart(); await page.keyboard.up('ArrowRight'); await page.keyboard.down('ArrowLeft');
  const turned = await until(() => __DDW3.G.anim.turn < -1.0, null, 60000); await frames(3); r = await recStop();
  check('◀: she turns round to face the other way', turned, 'turn ' + fx(r.length ? r[r.length - 1].turn : NaN));
  { const t = r.map(s => s.turn); let mono = true; for (let i = 1; i < t.length; i++) if (t[i] > t[i - 1] + 1e-3) mono = false;
    const between = t.filter(v => v > -.9 && v < .9).length, low = Math.min(...t), bank = Math.max(...r.map(s => Math.abs(s.bank)));
    check('the turn passes through the middle (a swing over several frames, not a flip)', between >= 1, `${t.length} frames, ${between} in between: ${t.slice(0, 12).map(v => fx(v)).join(' ')}`);
    check('the turn only goes one way and does not overshoot', mono && low > -1.08, 'lowest ' + fx(low));
    check('she banks into the turn', bank > .01 && bank <= .141, 'most ' + fx(bank, 3) + ' rad');
    check('the lean stays small', r.every(s => Math.abs(s.lean) <= .25), 'most ' + fx(Math.max(...r.map(s => Math.abs(s.lean))), 3) + ' rad'); }

  // ---- 3. the walk blends out ----
  // (she is at full stride first: while the walk is still blending in, a frame drawn between "start recording" and the key coming up
  //  rises, rightly, and that is not the fade this checks)
  await until(() => 1 - __DDW3.G.anim.amp < 1e-6, null, 30000);
  await recStart(); await page.keyboard.up('ArrowLeft');
  const stopped = await until(() => __DDW3.G.anim.amp < .02 && Math.abs(__DDW3.player.vx) < .01, null, 60000); r = await recStop();
  { const amps = r.map(s => s.amp); let mono = true, maxDrop = 0; for (let i = 1; i < amps.length; i++) { if (amps[i] > amps[i - 1] + 1e-6) mono = false; maxDrop = Math.max(maxDrop, amps[i - 1] - amps[i]); }
    check('letting go: the walk fades out (it never snaps off)', amps[0] > .9 && stopped && mono && maxDrop < .7, `${amps.length} frames, biggest drop ${fx(maxDrop)}`); }

  // ---- 4. a jump: stretch on the way up, squash on landing, and it recovers (real JUMP) ----
  await put(spot.x); await until(() => __DDW3.G.anim.amp === 0 && Math.abs(__DDW3.G.anim.squash.x) < .02 && __DDW3.G.anim.air === 0, null, 60000);
  await recStart(); await page.keyboard.press(' ');
  const up = await until(() => !__DDW3.player.grounded || __rec.s.some(s => !s.g), null, 20000);
  const down = await until(() => __rec.s.some(s => !s.g) && __DDW3.player.grounded, null, 60000);
  const settled = await until(() => __DDW3.player.grounded && __DDW3.G.anim.air === 0 && Math.abs(__DDW3.G.anim.squash.x) < .03 && Math.abs(__DDW3.bodyScaleY() - 1) < .03, null, 60000); r = await recStop();
  check('JUMP: she leaves the ground and lands again', up && down);
  { const airS = r.filter(s => !s.g), i0 = r.findIndex(s => !s.g), after = r.slice(Math.max(0, r.map(s => s.g).lastIndexOf(false)));
    const peak = Math.max(...r.map(s => s.y)) - r[0].y, maxAir = Math.max(0, ...airS.map(s => s.air)), maxSt = Math.max(0, ...airS.map(s => s.st)), minSy = Math.min(...after.map(s => s.sy)), maxSyAfter = Math.max(...after.map(s => s.sy));
    check('the jump height itself is unchanged (looks only)', peak > 1.2 && peak < 2.1, 'highest sample ' + fx(peak) + ' m (1.84 m at the top)');
    check('in the air the pose blends in (not on / off)', maxAir > .5 && maxAir <= 1, 'air blend up to ' + fx(maxAir));
    check('she stretches on the way up', maxSt > .005, 'stretch up to ' + fx(maxSt, 3) + (i0 >= 0 ? ', body height at take-off ' + fx(r[i0].sy) : ''));
    check('the landing squashes her', minSy < .97, 'body squashed to ' + fx(minSy * 100, 0) + '% height');
    check('and she recovers to her own shape', settled, 'after: ' + fx(await ev(() => __DDW3.bodyScaleY()), 3) + (maxSyAfter > 1.005 ? ' (with a little bounce up to ' + fx(maxSyAfter, 3) + ')' : ''));
    check('the squash and stretch stay within the toy-like range', r.every(s => s.sy > .34 && s.sy < 1.6 && Math.abs(s.sq) < 3)); }

  // ---- 5. the double jump adds its spin, which is over when she lands ----
  await put(spot.x); await until(() => __DDW3.G.anim.air === 0 && __DDW3.player.grounded, null, 30000);
  await recStart(); await page.keyboard.press(' '); await until(() => !__DDW3.player.grounded, null, 20000); await page.keyboard.press(' ');
  const two = await until(() => __rec.s.some(s => s.j === 2), null, 20000);
  await until(() => __rec.s.some(s => !s.g) && __DDW3.player.grounded && __DDW3.G.anim.air === 0, null, 60000); await frames(3); r = await recStop();
  if (two) { const fl = Math.max(...r.map(s => s.flip)), last = r[r.length - 1];
    check('the second JUMP starts the double-jump spin', fl > 0, 'flip up to ' + fx(fl));
    check('the spin is over when she lands (she faces the way she walks again)', last.flip === 0 && Math.abs(last.ry) < 1.2, 'turn ' + fx(last.ry));
  } else console.log('INFO the second JUMP came after she landed at this frame rate: the double-jump spin was not checked');

  // ---- 6. gentle movement (the comfort setting): no spin, smaller lean ----
  await ev(() => { __DDW3.world.comfort = { ...(__DDW3.world.comfort || {}), calm: true }; });
  await put(spot.x); await until(() => __DDW3.G.anim.air === 0 && __DDW3.player.grounded, null, 30000);
  await recStart(); await page.keyboard.press(' '); await until(() => !__DDW3.player.grounded, null, 20000); await page.keyboard.press(' ');
  const twoCalm = await until(() => __rec.s.some(s => s.j === 2), null, 20000);
  await until(() => __rec.s.some(s => !s.g) && __DDW3.player.grounded && __DDW3.G.anim.air === 0, null, 60000); r = await recStop();
  if (twoCalm) check('with gentle movement on, the double jump does not spin her', r.every(s => s.flip === 0));
  else console.log('INFO gentle movement: the second JUMP came after she landed at this frame rate: not checked');
  await ev(() => { __DDW3.world.comfort = { ...(__DDW3.world.comfort || {}), calm: false }; });

  // ---- 7. a 2-second frozen frame, in the middle of a walking jump: nothing breaks ----
  await put(spot.x); await until(() => __DDW3.player.grounded, null, 30000);
  await page.keyboard.down('ArrowRight'); await until(() => __DDW3.G.anim.amp > .3, null, 30000); await page.keyboard.press(' ');
  await ev(() => { const e = performance.now() + 2200; while (performance.now() < e) { /* the page is frozen for 2.2 s */ } });
  await frames(2);
  const scan = () => ev(() => { const D = __DDW3, A = D.G.anim; let bones = 0, bad = 0; const badNames = [];
    D.G.playerBody.traverse(o => { bones++; const v = [o.position.x, o.position.y, o.position.z, o.rotation.x, o.rotation.y, o.rotation.z, o.quaternion.x, o.quaternion.y, o.quaternion.z, o.quaternion.w, o.scale.x, o.scale.y, o.scale.z]; if (!v.every(Number.isFinite) || v.some(q => Math.abs(q) > 1e3)) { bad++; if (badNames.length < 4) badNames.push(o.name || o.type); } });
    const vals = [A.amp, A.run, A.phase, A.turn, A.turnS.x, A.turnS.v, A.air, A.squash.x, A.squash.v, A.stretch, A.lean, A.bank, A.sit, A.flip, A.earS.x, A.earS.v, A.ear2.x, A.tailS.x, A.tailS.v, A.vS, A.headLead, A.shift];
    return { bones, bad, badNames, ok: vals.every(Number.isFinite), amp: A.amp, turn: A.turn, sq: A.squash.x, ear: A.earS.x, tail: A.tailS.x, sy: D.bodyScaleY() }; });
  let sc = await scan();
  check('after a 2-second frozen frame every bone still has real numbers', sc.bones > 5 && sc.bad === 0, `${sc.bones} parts, ${sc.bad} broken ${sc.badNames.join(',')}`);
  check('and the blend values are real and in range (no spring blew up)', sc.ok && sc.amp >= 0 && sc.amp <= 1.001 && Math.abs(sc.turn) < 7 && Math.abs(sc.sq) < 3 && Math.abs(sc.ear) < 6 && Math.abs(sc.tail) < 6 && sc.sy > .34 && sc.sy < 1.6, JSON.stringify({ amp: +sc.amp.toFixed(2), turn: +sc.turn.toFixed(2), sq: +sc.sq.toFixed(2), ear: +sc.ear.toFixed(2), tail: +sc.tail.toFixed(2), sy: +sc.sy.toFixed(2) }));
  await page.keyboard.up('ArrowRight');
  const calmAgain = await until(() => __DDW3.player.grounded && __DDW3.G.anim.amp < .02 && __DDW3.G.anim.air === 0 && Math.abs(__DDW3.G.anim.squash.x) < .03, null, 60000); sc = await scan();
  check('she settles back to standing afterwards', calmAgain && sc.bad === 0 && Math.abs(sc.sy - 1) < .03, 'body height ' + fx(sc.sy, 3));

  // ---- 8. (animation pass 6) the same steps on every screen: a fast one (120 pictures a second) and one whose pictures come
  //  unevenly (7 ms, then 26 ms: a busy phone). The page's own clock is set by hand here, so this does not depend on the machine.
  await ev(() => { let T = performance.now(), q = [], k = 0; const raf = window.requestAnimationFrame.bind(window); window.__steps = [1000 / 120];
    window.requestAnimationFrame = cb => { q.push(cb); return q.length; }; performance.now = () => T;
    const pump = () => { T += __steps[k++ % __steps.length]; const c = q; q = []; for (const cb of c) { try { cb(T); } catch (e) { setTimeout(() => { throw e; }); } } raf(pump); }; raf(pump); });
  for (const [name, steps] of [['120 pictures a second', [1000 / 120]], ['uneven pictures (7 and 26 ms)', [7, 26.33]]]) {
    await ev(s => { window.__steps = s; }, steps); await put(spot.x - 4); await page.keyboard.down('ArrowRight'); await until(() => __DDW3.G.anim.amp > .99 && __DDW3.player.vx > 5.7, null, 60000);
    await recStart(); const x2 = await ev(() => __DDW3.player.x); await until(x => __DDW3.player.x > x + 5, x2, 60000); r = await recStop(); await page.keyboard.up('ArrowRight');
    const s = r.filter(q => Math.abs(q.vx) > 5 && q.g), a = s[0], z = s[s.length - 1], perM = a && z && z.x > a.x + 3 ? (z.phase - a.phase) / (z.x - a.x) : NaN;
    check('her steps follow the ground just the same with ' + name, perM > 2.1 && perM < 2.5, `${fx(perM)} rad per metre over ${a && z ? fx(z.x - a.x, 1) : '?'} m`); }

  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
