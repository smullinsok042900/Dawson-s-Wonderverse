// (build 257) OPEN SPACE: THE HOOP TRAIL, polished. The eight hoops are flown in order: the next one pulses and glows, and
// each one gives the rocket a WHOOSH of speed; all eight: a cheer, then the trail lights down for another lap (no clock).
// The test flies the rocket with the real controls (◀ ▶ ▲ ▼ keys, and the ⏫ ⏬ buttons held for up and down): a lap,
// then a second lap. Flying past a hoop out of order does not count it.
// usage: NODE_PATH=$(npm root -g) node tests/space-hoops.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').tap(); await sleep(1500);
  await ev(() => { const P = __DDW3.player; P.x = 120; P.y = 0; P.z = 0; }); await sleep(500); await ev(() => __DDW3.G.openRocket()); await until(() => document.querySelector('#rocketPanel.show'), null, 10000);
  const r = await page.locator('#rocketPanel .rkT[data-id=deep]').boundingBox(); await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
  await until(() => __DDW3.G.deep.active() && __DDW3.player.layer === 'deep', null, 120000); await sleep(1500);
  const H = await ev(() => __DDW3.G.deep._t.hoops());
  check('the hoop trail has eight hoops', H.length === 8, H.length);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  // out of order: put the rocket right in the third hoop first: it does not count (the first hoop is the glowing one)
  await ev(h => __DDW3.G.deep._t.place(h[0] - 30, h[1], h[2]), H[2]); await sleep(600); await ev(h => __DDW3.G.deep._t.place(...h), H[2]); await sleep(800);
  const o = await ev(() => __DDW3.G.deep._t.hoopRace());
  check('flying through a hoop out of order does not count it (hoop one is the glowing one)', o && o.next === 0 && (await ev(() => __DDW3.G.deep.state().got.hoops)) === 0, JSON.stringify(o));
  const s0 = await ev(() => { const h = __DDW3.G.deep._t.hoops()[0]; return h; });
  const pulse = []; for (let i = 0; i < 4; i++) { pulse.push(await ev(() => +__DDW3.G.deep._t.hoopScale(0).toFixed(3))); await sleep(300); }
  check('the next hoop pulses (it grows and shrinks)', new Set(pulse).size > 1 && pulse.some(v => v !== 1), JSON.stringify(pulse));
  // start well before the first hoop, at rest, pointing along the trail
  await ev(h => { __DDW3.G.deep._t.place(h[0] - 45, h[1], h[2] + 12); }, H[0]); await sleep(1200);
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  const held = new Set(); const want = async ks => { for (const k of [...held]) if (!ks.includes(k)) { await page.keyboard.up(k); held.delete(k); } for (const k of ks) if (!held.has(k)) { await page.keyboard.down(k); held.add(k); } };
  const btn = async id => { const bb = await page.locator('#' + id).boundingBox(); return [bb.x + bb.width / 2, bb.y + bb.height / 2]; }, rise = await btn('deepRise'), sink = await btn('deepSink');
  let climb = 0; const setClimb = async c => { if (c === climb) return; if (climb) await page.mouse.up(); climb = c; if (c) { const [x, y] = c > 0 ? rise : sink; await page.mouse.move(x, y); await page.mouse.down(); } };
  let shot = false, boosts = 0; const t0 = Date.now(), log = [];
  const flyLaps = async laps => {
    while (Date.now() - t0 < 900000) {
      const s = await ev(() => { const st = __DDW3.G.deep.state(), hr = __DDW3.G.deep._t.hoopRace(); return { x: st.x, y: st.y, z: st.z, speed: st.speed, yaw: __DDW3.G.deep._t.yaw(), ...hr }; });
      if (s.laps >= laps) break;
      if (s.reset > 0) { await want([]); await setClimb(0); await sleep(200); continue; }
      const h = H[s.next], dx = h[0] - s.x, dz = h[2] - s.z, dh = Math.hypot(dx, dz);
      // aim at a point just past the hoop's centre, along the trail, so she flies through it rather than at it
      const wantYaw = Math.atan2(-dx, -dz); let dy = wantYaw - s.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      const keys = []; if (dy > .06) keys.push('ArrowLeft'); else if (dy < -.06) keys.push('ArrowRight');
      const aim = Math.abs(dy) < .45, sp = aim ? Math.min(30, 6 + dh * .4) : 3; if (s.speed < sp - 2) keys.push('ArrowUp'); else if (s.speed > sp + 4) keys.push('ArrowDown');
      await want(keys); const vy = h[1] - s.y; await setClimb(vy > 1.2 ? 1 : vy < -1.2 ? -1 : 0);
      if (log.length < 600) log.push([s.next, Math.round(dh), Math.round(vy), Math.round(s.speed)]);
      if (drawn && !shot && s.next >= 3) { shot = true; await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'space-hoops.jpg'), type: 'jpeg', quality: 85 }); }
      await sleep(40); }
    await want([]); await setClimb(0); };
  // the WHOOSH: watch the speed jump as she goes through a hoop
  await ev(() => { window.__hb = 0; const d = __DDW3.G.deep; let n = 0, v = 0; const f = () => { const hr = d._t.hoopRace(), st = d.state(); if (hr && hr.next !== n) { if (hr.next > n && st.speed >= Math.min(90, v + 20) - .5) window.__hb++; n = hr.next; } v = st.speed; requestAnimationFrame(f); }; f(); });
  await flyLaps(1);
  const l1 = await ev(() => __DDW3.G.deep._t.hoopRace());
  check('steering with the real ◀ ▶ ▲ ▼ and ⏫ ⏬ through all eight hoops in order: a lap, and the cheer', l1.laps === 1 && (await until(() => __DDW3.world.disc.has('hoops'), null, 10000)), JSON.stringify(l1) + ' ' + JSON.stringify(log.slice(-3)));
  boosts = await ev(() => window.__hb);
  check('each hoop gives the rocket a WHOOSH of speed', boosts >= 6, 'boosts ' + boosts);
  check('after the lap the trail lights down again for another go', await until(() => { const h = __DDW3.G.deep._t.hoopRace(); return h.next === 0 && h.reset <= 0 && __DDW3.G.deep.state().got.hoops === 0; }, null, 120000));
  await ev(h => { __DDW3.G.deep._t.place(h[0] - 45, h[1], h[2] + 12); }, H[0]); await sleep(1200);
  await flyLaps(2);
  const l2 = await ev(() => __DDW3.G.deep._t.hoopRace());
  check('a second lap of the trail', l2.laps === 2, JSON.stringify(l2));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the hoop trail makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
