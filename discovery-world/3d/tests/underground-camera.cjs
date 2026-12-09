// (build 265, the family's screen recording) UNDERGROUND, walking left past the Pet Workshop, the camera kept following her
// to the end wall and a big purple earth wall filled half the screen. Now the camera stops near that end: at most a thin
// strip of earth shows at the far left (behind the joystick), she stays in view, and the Pet Workshop stays on screen.
// usage: NODE_PATH=$(npm root -g) node tests/underground-camera.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errs = [];
  for (const [w, h] of [[844, 390], [667, 375], [1024, 768]]) {
    const page = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); page.on('pageerror', e => errs.push(e.message));
    const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
    await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click();
    await until(() => window.__DDW3 && __DDW3.player, null, 60000);
    // down on the underground floor, beside the Pet Workshop (where the recording starts)
    await ev(() => { const P = __DDW3.player; P.layer = ''; P.x = 9; P.y = -6; P.vx = P.vy = 0; P.grounded = true; }); await sleep(800);
    // walk left with the real ◀ (the arrow key the on-screen joystick drives) until she reaches the end wall
    await page.keyboard.down('ArrowLeft');
    const atEnd = await until(() => { const P = __DDW3.player; const s = (window.__ux = window.__ux || { x: 99, n: 0 }); if (Math.abs(P.x - s.x) < .01) s.n++; else { s.n = 0; s.x = P.x; } return s.n > 8; }, null, 90000);
    await page.keyboard.up('ArrowLeft'); await sleep(3000); // (the camera eases in)
    const R = await ev(() => { const T = __DDW3.THREE, cam = __DDW3.camera, P = __DDW3.player; cam.updateMatrixWorld();
      const sx = (x, y) => (new T.Vector3(x, y, 0).project(cam).x + 1) / 2; // (0 = left edge of the screen, 1 = right edge)
      return { x: +P.x.toFixed(2), y: +P.y.toFixed(2), layer: P.layer, wall: +sx(2, -4).toFixed(3), me: +sx(P.x, P.y + .6).toFixed(3), shop: +sx(6.5, -5).toFixed(3) }; });
    check(`[${w}x${h}] walking left underground, she reaches the end wall and stays underground`, atEnd && R.layer === '' && R.y < -5, JSON.stringify(R));
    check(`[${w}x${h}] the earth wall covers at most a thin strip at the far left (not half the screen)`, R.wall <= .26, 'earth edge at ' + Math.round(R.wall * 100) + '% of the width');
    check(`[${w}x${h}] she is still well in view`, R.me > .12 && R.me < .6, 'she is at ' + Math.round(R.me * 100) + '%');
    check(`[${w}x${h}] the Pet Workshop is on screen`, R.shop > .15 && R.shop < .85, 'workshop at ' + Math.round(R.shop * 100) + '%');
    if (w === 844 && !/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'underground-left-end.jpg'), type: 'jpeg', quality: 85 });
    // walking back right, the camera follows her as before
    await page.keyboard.down('ArrowRight'); await until(() => __DDW3.player.x > 30, null, 90000); await page.keyboard.up('ArrowRight'); await sleep(2500);
    const F = await ev(() => { const T = __DDW3.THREE, cam = __DDW3.camera, P = __DDW3.player; cam.updateMatrixWorld(); return +((new T.Vector3(P.x, P.y + .6, 0).project(cam).x + 1) / 2).toFixed(3); });
    check(`[${w}x${h}] further along, the camera follows her as before`, F > .25 && F < .75, 'she is at ' + Math.round(F * 100) + '%');
    await page.context().close();
  }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' failed' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
