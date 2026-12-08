// (build 255) NEPTUNE'S WIND SWINGS: THE LANDING RINGS. Three glowing rings lie on the cloud cushion (near pink, middle
// green, far gold). Swing high, let go with JUMP at the top, then lean ◀ ▶ in the air to come down on a ring; how high you
// swung decides how far you fly. Each ring rings a note; all three: a fact; a landing off the rings is just a soft landing.
// With the real keys (e = 🐾 sits on a swing, ◀ ▶ lean to pump and steer, space = JUMP to let go).
// usage: NODE_PATH=$(npm root -g) node tests/neptune-swing-rings.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'neptune'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const has = () => ev(() => !!__DDW3.G.swingTargets && !!__DDW3.G.interact.find(i => i.disc === 'neptuneswing'));
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await has()); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } }
  check('the three landing rings are on the cloud cushion', await until(() => !!__DDW3.G.swingTargets && __DDW3.G.swingTargets.TX.length === 3, null, 60000));
  const sx = await ev(() => __DDW3.G.interact.find(i => i.disc === 'neptuneswing').x), TX = await ev(() => __DDW3.G.swingTargets.TX);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4 && drawn; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  let held = null; const hold = async k => { if (k === held) return; if (held) await page.keyboard.up(held); if (k) await page.keyboard.down(k); held = k; };
  // one go: sit on swing `dx` with the real 🐾, lean in time until it is really high, let go at the top with the real JUMP,
  //  then (if `ring` is given) lean ◀ ▶ in the air toward that ring; returns where she landed
  const go = async (dx, ring) => { await hold(null); await ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, sx + dx); await sleep(900);
    await page.keyboard.press('e'); if (!(await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'wswing', null, 20000))) return { sat: false };
    const lands0 = await ev(() => __DDW3.G.swingTargets.lands); let t0 = Date.now(), pressed = 0;
    while (Date.now() - t0 < 300000) { const s = await ev(() => { const R = __DDW3.player.ride; return R && R.type === 'wswing' ? { fwd: R.fwd, amp: R.amp, a: R.swing ? R.swing.rotation.z : 0, maxA: R.maxA || 0 } : null; }); if (!s) break;
      if (s.amp > 1.24 && s.maxA > 1.05 && s.fwd && s.a > .86 * s.amp) { await hold(null); await page.keyboard.press(' '); pressed++; await sleep(60); continue; }
      await hold(s.fwd ? 'ArrowRight' : 'ArrowLeft'); await sleep(30); }
    await hold(null); const flew = await ev(() => __DDW3.world.disc.has('neptuneswingfly')), glided = await ev(() => !!(__DDW3.player.ride && __DDW3.player.ride.type === 'wfly')); 
    // in the glide: where would she come down now? (from the glide's own speed and height); lean toward the ring
    t0 = Date.now(); while (Date.now() - t0 < 60000) { const s = await ev(() => { const P = __DDW3.player, R = P.ride; return { x: P.x, y: P.y, gl: !!(R && R.type === 'wfly'), vx: R && R.vx, vy: R && R.vy, lands: __DDW3.G.swingTargets.lands }; }); if (s.lands > lands0) break;
      if (ring != null && s.gl && s.vy != null) { const T = (s.vy + Math.sqrt(s.vy * s.vy + 12 * Math.max(0, s.y))) / 6, px = s.x + s.vx * T, tx = TX[ring]; await hold(px > tx + .3 ? 'ArrowLeft' : px < tx - .3 ? 'ArrowRight' : null); } await sleep(25); }
    await hold(null); return { sat: true, pressed, flew, glided, ...(await ev(() => ({ last: __DDW3.G.swingTargets.last, hit: __DDW3.G.swingTargets.hit.slice(), lands: __DDW3.G.swingTargets.lands }))) }; };
  const free = []; for (const dx of [-2.6, 0, 2.6]) free.push({ dx, ...(await go(dx, null)) });
  check('three goes on the swing: each time she lets go with the real JUMP, the wind carries her in a glide and she lands on the soft cloud cushion (no steering)', free.every(f => f.sat && f.flew && f.last && f.last.x > 7.5 && f.last.x < 16.5 && f.glided), JSON.stringify(free.map(f => ({ dx: f.dx, x: f.last && f.last.x, ring: f.last && f.last.ring }))));
  const aim = []; for (const [dx, ring] of [[-2.6, 0], [0, 1], [2.6, 2]]) { if (await ev(r => __DDW3.G.swingTargets.hit[r], ring)) { aim.push({ ring, already: true }); continue; } aim.push({ ring, ...(await go(dx, ring)) });
    if (ring === 1 && drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'neptune-swing-rings.jpg'), type: 'jpeg', quality: 85 }); }
  check('leaning ◀ ▶ in the air she comes down on each ring (pink, green, gold)', await ev(() => __DDW3.G.swingTargets.hit.every(Boolean)), JSON.stringify(aim.map(a => ({ ring: a.ring, already: a.already, x: a.last && a.last.x, got: a.last && a.last.ring }))));
  check('all three rings: the Neptune fact', await until(() => __DDW3.world.disc.has('neptuneswingrings'), null, 10000));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the rings make no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
