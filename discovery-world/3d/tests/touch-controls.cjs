// TOUCH CONTROLS FOR SMALL HANDS: the automated touch test (Playwright, hasTouch) for iPhone 12 and iPhone 11 held
// sideways as a Home Screen app (844 × 390 and 896 × 414: the whole screen, no Safari bars).
// usage (from discovery-world/3d): NODE_PATH=$(npm root -g) node tests/touch-controls.cjs [index.html]
//   ONLY=844 or ONLY=896 runs one screen size; DDW3_TEST_URL=http://… tests a served copy instead of the file.
// Every touch is a REAL browser touch (CDP Input.dispatchTouchEvent: the same path a finger takes, with touch-action,
// pointer capture, click and double-tap handling), never a made-up DOM event.
// The shared checks (tools/touch-checks.cjs): sizes to see and to hit, safe areas with a pretend notch and Home bar, the
// forgiving arrow pad, several fingers at once, letting go on cancel / blur / background, near-miss world taps, tap vs
// slide, no zoom / scroll / long-press menu / selection, a double touch counts once. This file adds:
//   - instant feedback: JUMP, 🐾, the pad and a top button light up in the same moment they are touched;
//   - a top button or JUMP does not also tap the 3D world under it (no walking, no tapping a toy);
//   - a wobbly double touch on 🗺️ opens the map and does NOT also travel by the picture that appears under the finger;
//   - grown-ups only: a quick tap on ⚙️ does not open the grown-ups' panel (it needs a hold), and a fast double tap on
//     "Start over" does not erase anything, and nor does a row of taps (only a 3 s hold does);
//   - the keyboard and the test hooks still work.
// DESKTOP (software rendering) results that imitate a phone. They say nothing about how it feels in a real hand: see
// HELPER_TOUCH_NOTES.md for what to try on the iPhone.
const { chromium, devices } = require('playwright'); const path = require('node:path');
const { touchChecks } = require('../tools/touch-checks.cjs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const FILE = (process.env.DDW3_TEST_URL || 'file://' + path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'))) + '?test';
const strip = d => { const { defaultBrowserType, ...o } = d; return o; };
const SIZES = [
  { name: 'iPhone 12 Home Screen 844x390', ...strip(devices['iPhone 12 landscape']), viewport: { width: 844, height: 390 }, screen: { width: 844, height: 390 }, hasTouch: true, isMobile: true },
  { name: 'iPhone 11 Home Screen 896x414', ...strip(devices['iPhone 11 landscape']), viewport: { width: 896, height: 414 }, screen: { width: 896, height: 414 }, hasTouch: true, isMobile: true },
].filter(s => !process.env.ONLY || s.name.includes(process.env.ONLY));
let failed = 0, passed = 0;
const check = (ok, what, info) => { if (ok) passed++; else failed++; console.log((ok ? 'PASS ' : 'FAIL ') + what + (info !== undefined && !ok ? '  — ' + JSON.stringify(info) : '')); };

async function run(b, size) {
  const { name, ...opts } = size, tag = name;
  const ctx = await b.newContext(opts), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(FILE, { timeout: 600000 }); await p.waitForSelector('#playBtn', { timeout: 600000 }); await sleep(2500);
  await p.locator('#playBtn').tap(); await p.waitForFunction(() => window.__DDW3 && __DDW3.player && __DDW3.G, null, { timeout: 120000 }); await sleep(3000);
  const cdp = await ctx.newCDPSession(p);
  const touch = (type, pts, ts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(q => ({ x: Math.round(q.x), y: Math.round(q.y), id: q.id || 1, radiusX: 6, radiusY: 6, force: 1 })), ...(ts ? { timestamp: ts } : {}) }); // (ts: see tools/touch-checks.cjs)
  const until = (fn, a, ms = 8000) => p.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  const centre = async sel => { const r = await p.locator(sel).first().boundingBox(); return r && { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height }; };
  const tapAt = async (q, ms = 60) => { await touch('touchStart', [{ ...q, id: 1 }]); await sleep(ms); await touch('touchEnd', []); };
  const world = () => p.evaluate(() => ({ ...__DDW3.G.tapStats, walkTo: __DDW3.G.walkTo == null ? null : __DDW3.G.walkTo, x: __DDW3.player.x, layer: __DDW3.player.layer }));
  const quiet = () => p.evaluate(() => { const D = __DDW3, x0 = D.player.x; for (const x of [x0, -40, -30, -20, 60, 70, 130, 200]) { if (x !== x0) D.teleport(x); if (!D.nearDoor() && !D.G.interact.some(it => it.layer === '' && Math.abs(it.x - x) < 7)) return x; } D.teleport(x0); return x0; });

  // ---------- the shared touch checks ----------
  await touchChecks(p, ctx, tag, check);

  // ---------- instant feedback: lit in the same moment as the touch (no waiting for a frame or a timer) ----------
  await quiet(); await sleep(1500);
  for (const [sel, lit] of [['#jumpBtn', '#jumpBtn.pressed'], ['#pawBtn', '#pawBtn.pressed'], ['#rightBtn', '.dpad.held #rightBtn.pressed']]) {
    const q = await centre(sel); await touch('touchStart', [{ ...q, id: 1 }]);
    const on = await p.evaluate(s => !!document.querySelector(s), lit); await touch('touchEnd', []);
    check(on, `${tag}: ${sel} lights up the moment it is touched`);
    await until(() => !document.querySelector('.ctrl.pressed, .dpad.held'), null, 4000); await p.evaluate(() => { __DDW3.G.closePanels && __DDW3.G.closePanels(); });
  }
  { const q = await centre('#soundBtn'); const before = await p.evaluate(() => __DDW3.Sound.on);
    await touch('touchStart', [{ ...q, id: 1 }]); const on = await p.evaluate(() => document.getElementById('soundBtn').classList.contains('tapped')); await touch('touchEnd', []);
    check(on, `${tag}: a top button flashes the moment it is touched`);
    await sleep(600); if (await p.evaluate(() => __DDW3.Sound.on) !== before) { await tapAt(q); await sleep(600); } }
  { const t = await p.evaluate(() => { const s = getComputedStyle(document.getElementById('jumpBtn')); return { d: s.transitionDuration, p: s.transitionProperty }; });
    check(t.d.split(',').every(v => parseFloat(v) === 0) || !/transform|all|filter|box-shadow/.test(t.p), `${tag}: the pressed look of JUMP has no fade-in delay`, t); }

  // ---------- a touch on a control does not also touch the 3D world ----------
  await quiet(); await sleep(1200); await p.evaluate(() => { __DDW3.G.walkTo = null; });
  { const w0 = await world();
    await tapAt(await centre('#jumpBtn')); await sleep(900); await tapAt(await centre('#soundBtn')); await sleep(600); await tapAt(await centre('#soundBtn')); await sleep(600);
    const q = await centre('#jumpBtn'); await tapAt({ x: q.x, y: q.y - q.h / 2 - 8 }); await sleep(600); // (on JUMP's invisible padding, over the picture)
    const w1 = await world();
    check(w1.direct === w0.direct && w1.near === w0.near && w1.walk === w0.walk && w1.walkTo === null, `${tag}: touching JUMP, its padding and a top button never taps the world or walks her`, { before: w0, after: w1 }); }

  // ---------- a wobbly double touch on 🗺️ opens the map and does not also travel ----------
  { const m = await centre('#mapBtn');
    if (!m) check(false, `${tag}: the map button is on the screen`);
    else {
      await quiet(); await sleep(1200); const w0 = await world();
      { const t0 = Date.now() / 1000; await touch('touchStart', [{ ...m, id: 1 }], t0); await touch('touchEnd', [], t0 + .04); await touch('touchStart', [{ ...m, id: 1 }], t0 + .11); await touch('touchEnd', [], t0 + .15); } await sleep(1500); // (two quick touches, 110 ms apart in finger time)
      const open = await p.evaluate(() => document.getElementById('mapPanel').classList.contains('show')), w1 = await world();
      check(open && Math.abs(w1.x - w0.x) < 2 && w1.layer === w0.layer, `${tag}: a double touch on 🗺️ opens the map and does not travel`, { open, before: w0, after: w1 });
      await sleep(500); const x = await centre('#mapPanel .mpX'); if (x) await tapAt(x); await sleep(500);
      check(!(await p.evaluate(() => document.getElementById('mapPanel').classList.contains('show'))), `${tag}: ✖ closes the map`);
    } }

  // ---------- the keyboard and the test hooks still work ----------
  await quiet(); await sleep(1200);
  { const x0 = await p.evaluate(() => __DDW3.player.x); await p.keyboard.down('ArrowRight'); const moved = await until(x => __DDW3.player.x > x + .5, x0, 10000); await p.keyboard.up('ArrowRight');
    check(moved && await until(() => !__DDW3.keys.right, null, 3000), `${tag}: holding the → key still walks her right`);
    await until(() => __DDW3.player.grounded, null, 4000); const y0 = await p.evaluate(() => __DDW3.player.y); await p.keyboard.press(' ');
    check(await until(y => __DDW3.player.y > y + .2 || __DDW3.player.jumps > 0, y0, 6000), `${tag}: the space bar still jumps`); }
  check(await p.evaluate(() => ['teleport', 'toScreen', 'pick', 'nearDoor'].every(k => typeof __DDW3[k] === 'function') && !!__DDW3.keys && !!__DDW3.G.tapStats), `${tag}: the test hooks are all there`);

  // ---------- grown-ups only ----------
  { const g = await centre('#gearBtn');
    if (!g) check(false, `${tag}: the grown-ups' ⚙️ button is on the screen`);
    else {
      await tapAt(g, 80); await sleep(1200);
      check(!(await p.evaluate(() => document.getElementById('perfPanel').classList.contains('show'))), `${tag}: a quick tap on ⚙️ does not open the grown-ups' panel`);
      await sleep(600); await touch('touchStart', [{ ...g, id: 1 }]); const opened = await until(() => document.getElementById('perfPanel').classList.contains('show'), null, 5000); await touch('touchEnd', []);
      check(opened, `${tag}: holding ⚙️ opens the grown-ups' panel`);
      if (opened) {
        await p.evaluate(() => { window.__notReloaded = true; document.querySelector('#perfPanel [data-a=wipe]').scrollIntoView({ block: 'center' }); }); await sleep(400);
        const w = await centre('#perfPanel [data-a=wipe]'); const d0 = Date.now() / 1000, dq = [{ ...w, id: 1 }]; await touch('touchStart', dq, d0); await touch('touchEnd', [], d0 + .04); await touch('touchStart', dq, d0 + .16); await touch('touchEnd', [], d0 + .2); await sleep(2000); // (real finger times, 0.16 s apart: at 1-2 frames a second the second tap would else really come a second later)
        const st = await p.evaluate(() => ({ kept: window.__notReloaded === true && !__DDW3.G.erasing, armed: document.querySelector('#perfPanel [data-a=wipe]').dataset.armed === '1' })).catch(() => ({ kept: false }));
        const kept = st.kept; check(kept, `${tag}: a fast double tap on "Start over" erases nothing`, st);
        // the same on a phone that is busy for 1.6 s just as the first tap is handled (a slow frame), and then, with the question
        // still showing, a whole row of quick taps and a last single one after a pause: no number of taps erases (src/hold-sure.js)
        if (kept) { await until(() => document.querySelector('#perfPanel [data-a=wipe]').dataset.armed !== '1', null, 20000);
          await p.evaluate(() => { window.__clicks = window.__downs = 0; document.getElementById('perfPanel').addEventListener('pointerdown', () => { window.__downs++; }); document.getElementById('perfPanel').addEventListener('click', () => { if (!window.__clicks++) { const t = performance.now(); while (performance.now() - t < 1600); } }); /* (added last, so it is busy just AFTER the game has asked: the dangerous moment) */ });
          const t0 = Date.now() / 1000, q = [{ ...w, id: 1 }]; await Promise.all([touch('touchStart', q, t0), touch('touchEnd', [], t0 + .04), touch('touchStart', q, t0 + .16), touch('touchEnd', [], t0 + .2)]);
          await until(() => window.__downs === undefined || window.__downs >= 2, null, 15000); await sleep(2500);
          const busy = await p.evaluate(() => ({ kept: window.__notReloaded === true && !__DDW3.G.erasing, taps: window.__downs })).catch(() => ({ kept: false }));
          check(busy.kept && busy.taps >= 2, `${tag}: a double tap on "Start over" while the phone is busy erases nothing either`, busy);
          const r0 = Date.now() / 1000; for (let i = 0; i < 12; i++) { await touch('touchStart', q, r0 + i * .25); await touch('touchEnd', [], r0 + i * .25 + .05); } await sleep(2500); { const r1 = Date.now() / 1000; await touch('touchStart', q, r1); await touch('touchEnd', [], r1 + .05); } await sleep(1500);
          const row = await p.evaluate(() => ({ kept: window.__notReloaded === true && !__DDW3.G.erasing, taps: window.__downs })).catch(() => ({ kept: false }));
          check(row.kept && row.taps >= busy.taps + 13, `${tag}: a whole row of quick taps, a pause and one more tap on "Start over" erases nothing`, row); }
        if (kept) { await sleep(4500); const c = await centre('#perfPanel [data-a=close]'); if (c) await tapAt(c); await sleep(500); }
      }
    } }

  check(!errs.length, `${tag}: no page errors`, errs.slice(0, 3));
  await ctx.close();
}

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const s of SIZES) await run(b, s).catch(e => { failed++; console.log(`FAIL ${s.name}: the test stopped: ${e.message}`); });
  await b.close(); console.log(failed ? `${failed} FAILED, ${passed} passed` : `ALL ${passed} PASSED`); process.exit(failed ? 1 : 0);
})();
