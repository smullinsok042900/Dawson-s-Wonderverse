// (build 185) THE GOLDEN KEYS on the Adventure Trail: the treasure chests are locked; three golden keys hide on the lookout
// rocks, on the bridge and in the crystal cave; she walks into a key to carry it; a locked chest with a key opens; a used key
// goes back to its hiding place.
// usage: NODE_PATH=$(npm root -g) node tests/trail-keys.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.teleport(505)); await until(() => !!__DDW3.G.trailKeys, null, 120000); await sleep(1500);
  const chest = x => ev(x => { let hit = null; __DDW3.scene.traverse(o => { if (o.isGroup && Math.abs(o.position.x - x) < .01 && Math.abs(o.position.z + 2.2) < .01 && !hit) o.traverse(m => { if (!hit && m.userData && m.userData.tap) hit = m; }); }); if (hit) hit.userData.tap({}); return !!hit; }, x);
  const opened = () => ev(() => { let n = 0; __DDW3.scene.traverse(o => { if (o.isGroup && [500, 512, 524].some(x => Math.abs(o.position.x - x) < .01) && Math.abs(o.position.z + 2.2) < .01 && o.children[2] && o.children[2].rotation && o.children[2].rotation.x < -.5) n++; }); return n; });
  await chest(500); await sleep(1500);
  check('a chest without a key stays locked ("Find a golden key!")', (await opened()) === 0);
  const K = await ev(() => __DDW3.G.trailKeys.keys.map(k => [k.x, k.y]));
  // (wait for each pick-up: at 1–2 fps a fixed pause can end before a frame runs; she is held at the key while waiting)
  for (let i = 0; i < K.length; i++) await until(([i, x, y]) => { const P = __DDW3.player; if (__DDW3.G.trailKeys.keys[i].state !== 'here') return true; P.x = x; P.y = Math.max(0, y - .6); P.vy = 0; return false; }, [i, ...K[i]], 20000);
  check('walking into the three hidden keys picks them up (on the rocks, the bridge, the cave)', await until(() => __DDW3.G.trailKeys.carried === 3, null, 10000), String(await ev(() => __DDW3.G.trailKeys.carried)));
  await ev(() => { const P = __DDW3.player; P.x = 512; P.y = 0; }); await sleep(800); if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'trail-keys.jpg'), type: 'jpeg', quality: 85 });
  for (const x of [500, 512, 524]) { await chest(x); await sleep(400); }
  check('with a key, each chest opens (a surprise pops out)', await until(() => true, null, 100) && (await ev(() => __DDW3.G.trailKeys.carried)) === 0 && await until(() => { let n = 0; __DDW3.scene.traverse(o => { if (o.isGroup && [500, 512, 524].some(x => Math.abs(o.position.x - x) < .01) && Math.abs(o.position.z + 2.2) < .01 && o.children[2] && o.children[2].rotation.x < -.5) n++; }); return n === 3; }, null, 30000));
  check('a used key goes back to its hiding place', await until(() => __DDW3.G.trailKeys.keys.every(k => k.state === 'here'), null, 30000));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
