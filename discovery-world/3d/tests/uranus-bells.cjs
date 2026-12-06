// (build 246) URANUS'S ICE PALACE: ECHO THE ICE BELLS in the secret music room. Ringing a bell starts a little bell song (the
// bells glow and play it); she copies it by walking to each bell with the real ◀ ▶ and ringing it with the real 🐾. Right: a
// longer song (3, 4, then 5 notes); a different bell plays the song again (no losing); the third song: the sound fact.
// usage: NODE_PATH=$(npm root -g) node tests/uranus-bells.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'uranus'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1), U0 = X + 110;
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, [x, y]);
  await put(X + 150); await sleep(3000);
  check('the Ice Palace upstairs (the secret music room) is there', await until(() => !!__DDW3.G.icePalaceUp, null, 60000));
  await put(U0 + 88, 6); await sleep(800); await ev(() => __DDW3.G.interact.find(i => i.disc === 'uranussecretswitch').run());
  check('the snowflake switch opens the music room', await until(() => __DDW3.G.icePalaceUp.opened, null, 10000));
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  const bx = i => U0 + 84.4 + i * .8, song = () => ev(() => __DDW3.G.icePalaceUp.song);
  // walk with the real ◀ ▶ until she stands by bell i (the 🐾 target is the nearest thing), then the real 🐾
  const walkTo = async x => { for (let tries = 0; tries < 12; tries++) { const px = await ev(() => __DDW3.player.x); if (Math.abs(px - x) < .3) return true; const key = px < x ? 'ArrowRight' : 'ArrowLeft';
      await page.keyboard.down(key); await until(([x, r]) => r ? __DDW3.player.x >= x - .15 : __DDW3.player.x <= x + .15, [x, key === 'ArrowRight'], 8000); await page.keyboard.up(key); await sleep(250); } return Math.abs((await ev(() => __DDW3.player.x)) - x) < .4; };
  const ringAt = async i => { const ok = await walkTo(bx(i)); const tgt = await ev(() => { const P = __DDW3.player; let best = null, d = 3.2; for (const it of __DDW3.G.interact) { if (it.layer !== P.layer || (it.need && !it.need())) continue; const dd = Math.abs(it.x - P.x); if (dd < d && Math.abs((it.y || 0) - P.y) < 3) { d = dd; best = it.disc; } } return best; });
    await page.keyboard.press('e'); await sleep(350); return ok && tgt === 'uranusbell' + i; };
  const r0 = await ringAt(2); check('walking to a bell (real ◀ ▶) and ringing it (real 🐾) starts a bell song', r0 && await until(() => __DDW3.G.icePalaceUp.song.demo, null, 5000), JSON.stringify(await song()));
  await until(() => !__DDW3.G.icePalaceUp.song.demo, null, 20000);
  // a different bell plays the song again (no losing)
  let s = await song(); const wrong = (s.tune[0] + 1) % 5; await ringAt(wrong); s = await song();
  check('a different bell: "listen again" and the song plays again', s.demo && s.pos === 0 && s.lvl === 0, JSON.stringify(s));
  await until(() => !__DDW3.G.icePalaceUp.song.demo, null, 20000);
  // copy the three songs with the real keys
  let all = true, detail = [];
  for (let lv = 0; lv < 3; lv++) { s = await song(); const tune = s.tune; for (const i of tune) { const ok = await ringAt(i); if (!ok) all = false; } detail.push(JSON.stringify(await song()));
    if (lv < 2) { const next = await until(l => __DDW3.G.icePalaceUp.song.lvl === l + 1, lv, 5000); if (!next) all = false; await until(() => !__DDW3.G.icePalaceUp.song.demo, null, 20000); } }
  check('copying the songs with the real keys: 3 notes, then 4, then 5', all && (await song()).songs === 3, detail.join(' / '));
  check('the whole song: the sound-is-a-wobble fact', await until(() => __DDW3.world.disc.has('uranusbellsong'), null, 10000));
  if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'uranus-bells.jpg'), type: 'jpeg', quality: 85 });
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the glowing bells make no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
