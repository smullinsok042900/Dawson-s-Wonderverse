// (build 236) PLUTO'S INFLATABLE PARK: BOUNCE A SONG. 🐾 by the musical bounce pads starts a tune; a glowing ring floats over
// the pad to bounce on next; steering with the real ◀ ▶ onto each ringed pad plays the song (C C G G A A G); a wrong pad only
// sings its own note; all seven: the far-away-Sun fact. All with the real keys (e = 🐾, arrows).
// usage: NODE_PATH=$(npm root -g) node tests/pluto-song.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'pluto'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await ev(() => !!__DDW3.G.plutoSong)); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } }
  check('the musical bounce pads are on Pluto', await until(() => !!__DDW3.G.plutoSong, null, 60000));
  const pads = await ev(() => __DDW3.G.plutoSong.pads), gx = await ev(() => __DDW3.G.interact.find(i => i.disc === 'plutosonggo').x);
  await ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, gx); await sleep(800);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  // (she may be bouncing on a pad already; stand her between pads, by the start spot)
  await page.keyboard.press('e'); check('real 🐾 by the pads starts the song: the ring shows the first pad', await until(() => __DDW3.G.plutoSong.on && __DDW3.G.plutoSong.i === 0, null, 15000));
  // a wrong pad first: only its own note, the song waits
  const steer = async target => { let held = null; const t0 = Date.now(); while (Date.now() - t0 < 60000) { const s = await ev(() => ({ x: __DDW3.player.x, i: __DDW3.G.plutoSong.i })); const dx = target - s.x, want = Math.abs(dx) < .35 ? null : dx > 0 ? 'ArrowRight' : 'ArrowLeft';
      if (want !== held) { if (held) await page.keyboard.up(held); if (want) await page.keyboard.down(want); held = want; } if (!want) break; await sleep(60); } if (held) await page.keyboard.up(held); };
  await steer(pads[5]); await sleep(2500); const wrong = await ev(() => __DDW3.G.plutoSong.i);
  check('a wrong pad only sings its own note: the song waits (no losing)', wrong === 0, 'i=' + wrong);
  // then the right pads, steering with the real ◀ ▶ to whichever pad the ring is over
  let shot = false; const t0 = Date.now(); while (Date.now() - t0 < 300000) { const s = await ev(() => ({ on: __DDW3.G.plutoSong.on, i: __DDW3.G.plutoSong.i })); if (!s.on) break;
    const tgt = await ev(() => { const S = __DDW3.G.plutoSong; return S.pads[[0, 0, 3, 3, 4, 4, 3][S.i]]; }); await steer(tgt); const i0 = s.i; await until(i => __DDW3.G.plutoSong.i > i || !__DDW3.G.plutoSong.on, i0, 20000);
    if (!shot && drawn && i0 === 3) { shot = true; await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'pluto-song.jpg'), type: 'jpeg', quality: 85 }); } }
  const res = await ev(() => ({ on: __DDW3.G.plutoSong.on, i: __DDW3.G.plutoSong.i, done: __DDW3.G.plutoSong.done }));
  check('steering with the real ◀ ▶ onto each ringed pad plays all seven notes: the far-away-Sun fact', res.done >= 1 && !res.on && (await until(() => __DDW3.world.disc.has('plutosongdone'), null, 10000)), JSON.stringify(res));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the song ring makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
