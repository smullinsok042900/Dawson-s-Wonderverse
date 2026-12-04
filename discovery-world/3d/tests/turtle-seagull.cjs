// (build 221) SHOO THE SEAGULL on Turtle Beach: 🐾 at a nest hatches three babies and a seagull circles over them; they
// huddle by the nest until she JUMPS under it (real key); then they waddle to the sea. One nest at a time; all three: a fact.
// usage: NODE_PATH=$(npm root -g) node tests/turtle-seagull.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'turtle'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  check('three turtle nests and a seagull on the beach', await until(() => !!__DDW3.G.turtleNests && __DDW3.G.turtleNests.nests().length === 3, null, 60000));
  const nests = await ev(() => __DDW3.G.turtleNests.nests()), go = x => ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.vx = P.vy = 0; P.grounded = true; }, x);
  // (creatures are sculpted in the background and their shaders prepared when they arrive: wait until that has settled, so
  //  the check below sees only what the seagull itself might add)
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  await go(nests[0].x); await sleep(400); await page.keyboard.press('e');
  check('🐾 at a nest: the babies hatch and a seagull circles over them', await until(() => __DDW3.G.turtleNests.waiting && __DDW3.G.turtleNests.gull.visible, null, 10000));
  await sleep(2500);
  check('the babies huddle by the nest while the gull is there (no timer)', await ev(() => __DDW3.G.turtleNests.waiting && __DDW3.G.turtleNests.nests()[0].t < 0));
  check('another nest waits until this gull is gone', await ev(() => __DDW3.G.interact.filter(i => i.action === 'Turtle nest').every(i => !i.need())));
  await go(nests[0].x + 1.5); await page.keyboard.down('ArrowLeft'); await sleep(800); await page.keyboard.up('ArrowLeft');
  check('walking under it without jumping does not shoo it', await ev(() => __DDW3.G.turtleNests.waiting));
  if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'turtle-seagull.jpg'), type: 'jpeg', quality: 85 });
  await go(nests[0].x); await sleep(300); await page.keyboard.press(' ');
  check('JUMP under the gull: it flaps away and the babies set off to the sea', await until(() => !__DDW3.G.turtleNests.waiting && __DDW3.G.turtleNests.nests()[0].t >= 0, null, 10000) && await ev(() => __DDW3.world.disc.has('turtleshoo')));
  check('the babies reach the sea, the gull is gone', await until(() => __DDW3.G.turtleNests.nests()[0].t > 6 && !__DDW3.G.turtleNests.gull.visible, null, 30000));
  for (const q of nests.slice(1)) { await go(q.x); await until(() => __DDW3.player.grounded, null, 5000); await sleep(300); await page.keyboard.press('e'); await until(() => __DDW3.G.turtleNests.waiting, null, 10000); await sleep(400); await page.keyboard.press(' '); await until(() => !__DDW3.G.turtleNests.waiting, null, 10000); }
  check('all three nests: the turtle fact', await until(() => __DDW3.world.disc.has('turtlehatch') && __DDW3.G.turtleNests.hatched === 3, null, 15000));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); const who = fresh.length ? await ev(k => { const R = __DDW3.renderer, out = []; __DDW3.scene.traverse(o => { const m = o.material; if (!m || Array.isArray(m)) return; const pr = R.properties.get(m); if (pr && pr.programs && [...pr.programs.keys()].some(c => !k.includes(c))) { let p = o, ch = []; while (p && ch.length < 4) { ch.push(p.name || p.type); p = p.parent; } out.push(ch.join('<') + ' ' + m.type + ' #' + (m.color && m.color.getHexString()) + ' x' + Math.round(o.getWorldPosition(new __DDW3.THREE.Vector3()).x - __DDW3.G.spaceBounds[0])); } }); return out.slice(0, 5).join(' ; '); }, progs0) : '';
    check('the seagull makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ') + ' ' + who); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
