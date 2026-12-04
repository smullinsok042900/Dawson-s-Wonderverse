// (build 182) THE ASTEROID CAVE in open space: on the 🗺️ map (🕳️), a giant hollow asteroid with a round opening; the rocket
// flies in through the hole (the rock walls push it back everywhere else); inside, glowing crystals and a golden treasure;
// flying up to the treasure finds it (saved).
// usage: NODE_PATH=$(npm root -g) node tests/space-cave.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').tap(); await sleep(1500);
  await ev(() => { const P = __DDW3.player; P.x = 120; P.y = 0; P.z = 0; }); await sleep(500); await ev(() => __DDW3.G.openRocket()); await until(() => document.querySelector('#rocketPanel.show'), null, 10000);
  const r = await page.locator('#rocketPanel .rkT[data-id=deep]').boundingBox(); await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
  await until(() => __DDW3.G.deep.active() && __DDW3.player.layer === 'deep', null, 120000); await sleep(1500);
  const cv = await ev(() => __DDW3.G.deep._t.cave());
  check('the asteroid cave is in open space, and on the picture map (🕳️)', !!cv && await ev(() => { document.querySelector('#deepMap') && document.querySelector('#deepMap').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return !!document.querySelector('.deepTile[data-id=cave]'); }));
  await ev(() => { const t = document.querySelector('.deepTile[data-id=cave]'); t && t.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });
  check('tapping it sets the autopilot for the cave', await until(() => __DDW3.G.deep.state().auto === 'cave', null, 5000));
  const [cx, cy, cz] = cv.c, [ox, , oz] = cv.open, R = cv.r;
  // a wall: just inside the rock, on the side away from the opening -> pushed back off it
  await ev(([x, y, z]) => __DDW3.G.deep._t.place(x, y, z), [cx - ox * (R + 1), cy, cz - oz * (R + 1)]); await sleep(800);
  const dWall = await ev(([x, y, z]) => { const s = __DDW3.G.deep.state(); return Math.hypot(s.x - x, s.y - y, s.z - z); }, [cx, cy, cz]);
  check('the rock is solid: flying into a wall pushes the rocket back off it', dWall > R + 3, dWall.toFixed(1));
  // in through the opening
  await ev(([x, y, z]) => __DDW3.G.deep._t.place(x, y, z), [cx + ox * (R + 8), cy, cz + oz * (R + 8)]); await sleep(500);
  for (const f of [R - 2, R - 10, R - 20]) { await ev(([x, y, z]) => __DDW3.G.deep._t.place(x, y, z), [cx + ox * f, cy, cz + oz * f]); await sleep(500); }
  const dIn = await ev(([x, y, z]) => { const s = __DDW3.G.deep.state(); return Math.hypot(s.x - x, s.y - y, s.z - z); }, [cx, cy, cz]);
  check('through the opening the rocket flies right inside the hollow asteroid', dIn < R - 15, dIn.toFixed(1));
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'space-cave.jpg'), type: 'jpeg', quality: 85 });
  await ev(([x, y, z]) => __DDW3.G.deep._t.place(x, y, z), [cx + ox * 5, cy, cz + oz * 5]);
  check('flying up to the golden treasure finds it ("You found the space treasure!")', await until(() => __DDW3.world.disc.has('asteroidcave'), null, 15000));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
