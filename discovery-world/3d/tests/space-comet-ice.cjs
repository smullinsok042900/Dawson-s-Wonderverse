// (build 240) OPEN SPACE: CATCH THE COMET'S ICE. Six big ice sparkles ride along the comet's tail, left and right of it; she
// steers the rocket through them with the real arrows (◀ ▶ turn, ▲ faster, ▼ slower) to catch them; all six: the fact
// that comets come back again and again. A slow frame cannot jump over one (the rocket's whole path is checked).
// usage: NODE_PATH=$(npm root -g) node tests/space-comet-ice.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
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
  const c0 = await ev(() => __DDW3.G.deep._t.comet());
  check('the comet has six ice sparkles along its tail', !!c0 && c0.ice.length === 6 && c0.got === 0, c0 && c0.ice.length);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  // put the rocket just behind the comet's head, at rest, then fly it with the real arrows
  await ev(c => { const [x, y, z] = c.pos, [ax, , az] = c.away; __DDW3.G.deep._t.place(x + ax * 4, y, z + az * 4); }, c0); await sleep(1500);
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  const held = new Set(); const want = async ks => { for (const k of [...held]) if (!ks.includes(k)) { await page.keyboard.up(k); held.delete(k); } for (const k of ks) if (!held.has(k)) { await page.keyboard.down(k); held.add(k); } };
  let shot = false; const t0 = Date.now(), log = [];
  while (Date.now() - t0 < 420000) {
    const s = await ev(() => { const c = __DDW3.G.deep._t.comet(), st = __DDW3.G.deep.state(); return { ...c, x: st.x, y: st.y, z: st.z, speed: st.speed, mode: st.mode }; });
    if (s.got >= 6 || !s.ice.length) break;
    // the nearest sparkle still to catch
    let best = null, bd = 1e9; for (const p of s.ice) { const d = Math.hypot(p[0] - s.x, p[2] - s.z); if (d < bd) { bd = d; best = p; } }
    const wantYaw = Math.atan2(-(best[0] - s.x), -(best[2] - s.z)); let dy = wantYaw - s.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    const keys = []; if (dy > .08) keys.push('ArrowLeft'); else if (dy < -.08) keys.push('ArrowRight');
    const aim = Math.abs(dy) < .5, sp = aim ? Math.min(26, 8 + bd * .6) : 4; if (s.speed < sp - 2) keys.push('ArrowUp'); else if (s.speed > sp + 4) keys.push('ArrowDown');
    await want(keys); if (log.length < 400) log.push(s.got);
    if (drawn && !shot && s.got >= 3) { shot = true; await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'space-comet-ice.jpg'), type: 'jpeg', quality: 85 }); }
    await sleep(40); }
  await want([]);
  const c1 = await ev(() => __DDW3.G.deep._t.comet());
  check('steering the rocket with the real ◀ ▶ ▲ ▼ through the tail catches all six: the comets-come-back fact', c1.got === 6 && c1.ice.length === 0 && (await until(() => __DDW3.world.disc.has('cometice'), null, 10000)), 'got ' + c1.got);
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the comet ice makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
