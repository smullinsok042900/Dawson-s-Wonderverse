// (build 285, the family's request) THE BALL PIT CAN BE WALKED ACROSS. With the real ▶ and ◀ she walks over the whole pit
// (its low walls and the deep part) without sinking into the secret underground; ▼ in the deep part, and the 🐾 there,
// still take her down; swimming back up she climbs out onto the balls; no page errors.
// usage: NODE_PATH=$(npm root -g) node tests/ballpit-cross.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  await page.locator('#playBtn').click(); await page.waitForFunction(() => window.__DDW3 && __DDW3.player);
  const put = x => ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; P.grounded = true; P.swim = false; }, x);
  // the lowest she gets while walking, watched every frame inside the page
  const walk = async (key, from, to) => {
    await put(from); await sleep(400);
    const watch = ev(([to, dir]) => new Promise(r => { const P = __DDW3.player; let low = P.y, n = 0; const f = () => { low = Math.min(low, P.y); if (dir > 0 ? P.x > to : P.x < to) return r({ low, x: P.x, ok: true }); if (++n > 3000) return r({ low, x: P.x, ok: false }); requestAnimationFrame(f); }; f(); }), [to, key === 'ArrowRight' ? 1 : -1]);
    await page.keyboard.down(key); const res = await watch; await page.keyboard.up(key); return res;
  };
  let r = await walk('ArrowRight', 5, 18);
  check('walk right with ▶ across the whole ball pit, over the deep part', r.ok && r.low > -.3, `x=${r.x.toFixed(1)} lowest y=${r.low.toFixed(2)}`);
  r = await walk('ArrowLeft', 18, 5);
  check('walk back left with ◀ across it too, never sinking', r.ok && r.low > -.3, `x=${r.x.toFixed(1)} lowest y=${r.low.toFixed(2)}`);
  await put(12.6); await sleep(1500);
  check('standing still on the deep part she stays on top of the balls', await ev(() => __DDW3.player.y > -.1 && !__DDW3.player.swim), await ev(() => __DDW3.player.y.toFixed(2)));
  await page.keyboard.down('ArrowDown'); const dove = await until(() => __DDW3.player.swim || __DDW3.player.y < -1, null, 20000); await page.keyboard.up('ArrowDown');
  check('▼ on the deep part dives her into the balls', dove);
  check('and she sinks down to the secret underground', await until(() => __DDW3.player.y < -5.5, null, 60000), await ev(() => __DDW3.player.y.toFixed(2)));
  await put(12.6); await sleep(800); await page.keyboard.press('e');
  check('the 🐾 on the deep part dives her in too', await until(() => __DDW3.player.swim || __DDW3.player.y < -1, null, 20000));
  await ev(() => { const P = __DDW3.player; P.x = 12.6; P.y = -1.6; P.vy = 0; });
  const out = await ev(() => new Promise(r => { const D = __DDW3, P = D.player, bt = document.getElementById('jumpBtn'); let n = 0; const f = () => { if (n % 3 === 0) bt.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); if (P.grounded && P.y > -.05) return r([P.y, true]); if (++n > 900) return r([P.y, false]); requestAnimationFrame(f); }; f(); }));
  check('JUMP swims her back up and she stands on top of the balls again', out[1], `y=${out[0].toFixed(2)}`);
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close(); console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})();
