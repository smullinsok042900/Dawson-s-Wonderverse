// A small error never ends her game; a real one shows one big picture button that starts it again. Real taps.
const { chromium } = require('playwright'); const path = require('node:path'); const FILE = path.resolve(process.argv[2] || 'index.html'), T = 240000; let bad = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${d ? ' : ' + d : ''}`); if (!ok) bad++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  const ready = () => p.waitForFunction(() => window.__DDW3 && document.querySelector('#loading.done'), null, { timeout: T }), covered = () => p.evaluate(() => !document.getElementById('oops').hidden);
  await p.goto('file://' + FILE + '?test' + (process.env.DDW_FLAGS || ''), { timeout: T }); await ready(); await p.locator('#playBtn').tap();
  // one frame fails: her own position throws once when it is read
  const breakFrames = n => p.evaluate(n => { const P = __DDW3.player; let v = P.x, left = n, last = -1; Object.defineProperty(P, 'x', { configurable: true, get() { const f = performance.now(); if (left > 0 && window.__inFrame && f !== last) { last = f; left--; window.__inFrame = false; if (!left) Object.defineProperty(P, 'x', { configurable: true, writable: true, enumerable: true, value: v }); throw new Error('test mishap'); } return v; }, set(q) { v = q; } }); const mark = () => { window.__inFrame = true; if (left > 0) requestAnimationFrame(mark); }; mark(); }, n);
  await breakFrames(1); await p.waitForFunction(() => __DDW3.G.failedFrames >= 1, null, { timeout: T }); const x0 = await p.evaluate(() => __DDW3.player.x);
  await p.keyboard.down('ArrowRight'); await p.waitForFunction(x => __DDW3.player.x > x + 1, x0, { timeout: T }).catch(() => { }); await p.keyboard.up('ArrowRight');
  check('after one failed frame she still walks', await p.evaluate(x => __DDW3.player.x > x + 1, x0)); check('and nothing covers the game', !(await covered())); check('the error is still reported to the tests', errs.some(e => /test mishap/.test(e)), errs.join(' | '));
  await p.evaluate(() => { setTimeout(() => { throw new Error('test toy error'); }, 0); Promise.reject(new Error('test promise error')); }); await p.waitForTimeout(800); check('an error outside the frame does not cover it either', !(await covered()));
  await p.evaluate(() => { __DDW3.world.disc.add('calm-marker'); }); await breakFrames(50); await p.waitForFunction(() => !document.getElementById('oops').hidden, null, { timeout: T }); check('a game that is really stuck shows the button', await covered());
  const r = await p.locator('#oopsBtn').boundingBox(); check('one big round button, on screen', r.width >= 90 && r.height >= 90 && r.y >= 0 && r.y + r.height <= 390 && r.x >= 0 && r.x + r.width <= 844, `${Math.round(r.width)}x${Math.round(r.height)}`); await p.screenshot({ path: 'calm-oops.png' });
  const nav = p.waitForEvent('framenavigated', { timeout: T }); await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); await nav; await ready(); check('tapping it starts the game again, with her progress', await p.evaluate(() => __DDW3.world.disc.has('calm-marker')) && !(await covered()));
  console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
