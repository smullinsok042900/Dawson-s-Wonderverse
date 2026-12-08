// (build 256) THE VENUS VOLCANO'S STOMP PUMP: an orange pedal beside each volcano, joined to it by a pipe. JUMP onto it and it
// squashes with a PSSHH and pumps the volcano (the lava rises in the crater); the fifth stomp: BOOM, the eruption and its five
// lava stars. Walking past at the ground does not pump it. With the real keys (◀ ▶ walk, space = JUMP).
// usage: NODE_PATH=$(npm root -g) node tests/venus-stomp.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'venus'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  await ev(x => { __DDW3.player.x = x; }, X + 40); await until(() => !!__DDW3.G.interact.find(i => i.disc === 'venusvolcano'), null, 60000); await sleep(1000);
  check('a stomp pump stands beside each of the two volcanoes', await until(() => (__DDW3.G.venusPumps || []).length === 2, null, 20000), JSON.stringify(await ev(X => (__DDW3.G.venusPumps || []).map(p => +(p.px - X).toFixed(1)), X)));
  const px = await ev(() => __DDW3.G.venusPumps[0].px), PV = () => ev(() => __DDW3.G.venusPumps[0].stomps);
  const crater = () => ev(() => { let y = null; __DDW3.scene.traverse(o => { if (o.isMesh && o.geometry.type === 'CircleGeometry' && o.geometry.parameters.radius === .62 && o.parent && Math.abs(o.parent.position.z + 9.5) < .01 && y === null) y = o.position.y; }); return y; });
  const starsOut = () => ev(() => { let n = 0; __DDW3.scene.traverse(o => { if (o.isMesh && o.geometry.type === 'OctahedronGeometry' && o.geometry.parameters.radius === .42 && o.visible) n++; }); return n; });
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4 && drawn; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  // walk right past it at the ground with the real ▶: no stomp
  await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; P.grounded = true; }, px - 3); await sleep(600);
  await page.keyboard.down('ArrowRight'); await until(x => __DDW3.player.x > x + 2, px, 30000); await page.keyboard.up('ArrowRight');
  check('walking past at the ground does not pump it', (await PV()) === 0, `stomps ${await PV()}`);
  // stand beside it, then JUMP onto it with the real key, and keep jumping on it
  await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; P.grounded = true; }, px); await sleep(600);
  const y0 = await crater(); const ys = []; let shot = false;
  for (let n = 1; n <= 5; n++) { await until(() => __DDW3.player.grounded, null, 10000); await sleep(350); await page.keyboard.press(' ');
    await until(n => __DDW3.G.venusPumps[0].stomps >= n, n, 15000); ys.push(await crater());
    if (drawn && !shot && n === 3) { shot = true; await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'venus-stomp.jpg'), type: 'jpeg', quality: 85 }); } }
  const st = await ev(() => ({ stomps: __DDW3.G.venusPumps[0].stomps, y: __DDW3.player.y }));
  check('each real JUMP onto the pedal is one stomp, and she stands on it between jumps', st.stomps === 5, JSON.stringify(st));
  check('the stomps pump the volcano: the lava rises in the crater', ys.length >= 4 && ys[3] > y0 + .2, JSON.stringify([y0, ...ys].map(v => v && +v.toFixed(2))));
  check('the fifth stomp: BOOM, it erupts and throws five lava stars', await until(() => { let n = 0; __DDW3.scene.traverse(o => { if (o.isMesh && o.geometry.type === 'OctahedronGeometry' && o.geometry.parameters.radius === .42 && o.visible) n++; }); return n === 5; }, null, 10000), `stars ${await starsOut()}`);
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the pump makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
