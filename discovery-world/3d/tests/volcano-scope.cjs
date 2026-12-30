// (build 220) THE TELESCOPE on Volcano Island's lookout, made hands-on: 🐾 looks through it (the volcano still puffs), real
// ◀ ▶ ▲ ▼ aim it, holding the view on the lava lizard, the rainbow fish and the cloud whale finds each; all three: a fact;
// JUMP stops looking (the camera comes back).
// usage: NODE_PATH=$(npm root -g) node tests/volcano-scope.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const getOff = require('./getoff-helper.cjs');
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'volcano'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const B = await ev(() => __DDW3.G.spaceBounds);
  for (let x = B[0] + 20; x < B[1] && !(await ev(() => !!(__DDW3.G.scope && __DDW3.G.scope.E))); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); }
  check('the telescope and its three hidden things are on the island', await until(() => !!(__DDW3.G.scope && __DDW3.G.scope.E && __DDW3.G.scope.things.length === 3), null, 60000));
  await ev(() => { const P = __DDW3.player, E = __DDW3.G.scope.E; P.ride = null; P.x = E.x; P.y = E.y - 1.5; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }); await sleep(1000);
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  await page.keyboard.press('e');
  check('🐾 by the telescope: she looks through it (and the volcano still puffs)', await until(() => !!__DDW3.G.scope.on && __DDW3.player.ride && __DDW3.player.ride.type === 'telescope' && __DDW3.G.camOverride && __DDW3.G.camOverride.scope, null, 10000) && await ev(() => __DDW3.world.disc.has('volcanolook')));
  check('the round telescope edge shows', await ev(() => document.getElementById('scopeRing').style.display === 'block'));
  check('the three hidden things show only while she looks', await ev(() => __DDW3.G.scope.mesh.visible));
  const y0 = await ev(() => __DDW3.G.scope.on.yaw); await page.keyboard.down('ArrowRight'); await sleep(800); await page.keyboard.up('ArrowRight');
  check('▶ turns the telescope', (await ev(() => __DDW3.G.scope.on.yaw)) > y0 + .01);
  check('the view zooms in (a narrow 16° view)', await ev(() => Math.abs(__DDW3.camera.fov - 16) < .01), 'fov ' + (await ev(() => __DDW3.camera.fov)));
  // aim at each thing with the real arrow keys, then hold still on it
  const aimAt = async i => {
    for (let n = 0; n < 400; n++) {
      const s = await ev(i => { const S = __DDW3.G.scope, R = S.on, t = S.things[i]; if (!R) return null; const d = t.p.clone().sub(S.E); return { got: t.got, dy: Math.atan2(d.x, -d.z) - R.yaw, dp: Math.atan2(d.y, Math.hypot(d.x, d.z)) - R.pitch }; }, i);
      if (!s || s.got) return !!s;
      const kx = Math.abs(s.dy) > .03 ? (s.dy > 0 ? 'ArrowRight' : 'ArrowLeft') : null, ky = Math.abs(s.dp) > .03 ? (s.dp > 0 ? 'ArrowUp' : 'ArrowDown') : null;
      if (!kx && !ky) { await sleep(150); continue; }
      for (const k of [kx, ky]) if (k) await page.keyboard.down(k);
      await sleep(Math.max(40, Math.min(250, Math.max(Math.abs(s.dy), Math.abs(s.dp)) * 900)));
      for (const k of [kx, ky]) if (k) await page.keyboard.up(k);
    }
    return false; };
  const names = ['lizard', 'fish', 'whale'];
  for (const [i, id] of names.entries()) { const ok = await aimAt(i); if (id === 'fish' && drawn) if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'volcano-scope.jpg'), type: 'jpeg', quality: 85 });
    if (drawn && process.env.SHOTDIR) await page.screenshot({ path: path.join(process.env.SHOTDIR, 'scope-' + id + '.jpg'), type: 'jpeg', quality: 80 });
    check(`aiming at the ${id} and holding still finds it`, ok && await until(id => __DDW3.world.disc.has('scope' + id), id, 15000)); }
  check('all three found: the telescope fact', await ev(() => __DDW3.world.disc.has('scopeall')));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('looking round the island makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  { const g = await getOff(page); check('JUMP leaves her on the ride, and the big flag button is there to tap', g.ok, JSON.stringify(g)); }
  check('🏁 stops looking: the camera, its zoom and the screen are back to normal (the hidden things hidden again)', await until(() => !__DDW3.player.ride && !__DDW3.G.camOverride && !__DDW3.G.scope.on && document.getElementById('scopeRing').style.display === 'none' && __DDW3.camera.fov > 30 && !__DDW3.G.scope.mesh.visible, null, 10000), 'fov ' + (await ev(() => __DDW3.camera.fov)));
  await page.keyboard.press('e');
  check('looking again: all three are hidden again to find', await until(() => !!__DDW3.G.scope.on, null, 10000) && await ev(() => __DDW3.G.scope.things.every(t => !t.got)));
  { const g = await getOff(page); check('JUMP leaves her on the ride, and the big flag button is there to tap', g.ok, JSON.stringify(g)); } await until(() => !__DDW3.player.ride, null, 10000);
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
