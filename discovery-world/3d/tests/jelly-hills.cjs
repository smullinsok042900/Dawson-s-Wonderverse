// (build 265, the family's screen recording) THE JELLY HILLS and THE WOBBLY BRIDGE in the Squishy Jelly World: walking along, she vanished
// into the see-through jelly (the hills had only a flat top in the middle, too high to step onto, so she walked straight
// through them at ground level). Now, with the real ▶ only, she walks up and over every hill, on its round top, never
// inside it, and comes down the far side; walking back with ◀ works too; jumping onto a hill still bounces her up.
// usage: NODE_PATH=$(npm root -g) node tests/jelly-hills.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const until = (fn, a, ms = 30000) => p.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await p.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await p.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await p.locator('#playBtn').tap(); await sleep(2000);
  await p.evaluate(() => { const P = __DDW3.player; P.x = 120; P.y = 0; P.z = 0; __DDW3.G.openRocket(); }); await until(() => document.querySelector('#rocketPanel.show'), null, 10000);
  await p.locator('#rocketPanel .rkT[data-id=deep]').tap(); await until(() => __DDW3.G.deep.active(), null, 120000);
  await p.evaluate(() => __DDW3.G.deep.flyTo('wh:jelly'));
  check('the wormhole takes her to the Squishy Jelly World', await until(() => __DDW3.player.layer === 'space' && __DDW3.G.space.here() === 'jelly', null, 300000));
  await sleep(1500); const JX0 = await p.evaluate(() => __DDW3.G.spaceBounds[0] - 1);
  const JH = await p.evaluate(() => { const J = __DDW3.G.jellyHills; return J ? { H0: J.H0, H1: J.H1 } : null; });
  check('the jelly hills know their round tops', !!JH, JSON.stringify(JH));
  if (JH) {
    // walk right with the real ▶ from before the first hill to past the last one, watching her every moment
    const walk = async (key, from, to) => {
      await p.evaluate(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, from); await sleep(1200);
      await p.evaluate(() => { window.__hp = []; }); await p.keyboard.down(key);
      const done = await until(([to, right]) => { const P = __DDW3.player, J = __DDW3.G.jellyHills; window.__hp.push([+P.x.toFixed(2), +P.y.toFixed(2), +J.domeY(P.x).toFixed(2), P.grounded ? 1 : 0, +(P.z || 0).toFixed(2)]); return right ? P.x > to : P.x < to; }, [to, key === 'ArrowRight'], 120000);
      await p.keyboard.up(key); const hp = await p.evaluate(() => window.__hp);
      const over = hp.filter(([x, , d]) => d > .6), inside = over.filter(([, y, d, g]) => y < d - .45 && g); // (standing well below the top of the jelly = inside it)
      return { done, n: hp.length, over: over.length, inside: inside.slice(0, 4), top: Math.max(...hp.map(q => q[1])), endY: hp[hp.length - 1][1] };
    };
    const R = await walk('ArrowRight', JH.H0 - 4, JH.H1 + 2);
    check('with ▶ she walks up and over all the jelly hills, on their round tops, never inside the jelly', R.done && R.over > 3 && !R.inside.length && R.top > 4.5, JSON.stringify(R));
    if (!/norender/.test(process.env.DDW_FLAGS || '')) { await p.evaluate(x => { const P = __DDW3.player; P.x = x; P.y = 6; P.vy = 0; P.grounded = false; }, JH.H0 + 14); await sleep(2500); await p.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'jelly-hills-top.jpg'), type: 'jpeg', quality: 85 }); }
    const L = await walk('ArrowLeft', JH.H1 + 3, JH.H0 - 2);
    check('with ◀ she walks back over them the same way', L.done && L.over > 3 && !L.inside.length && L.top > 4.5, JSON.stringify(L));
    // a jump onto a hill still bounces her (boing)
    await p.evaluate(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = __DDW3.G.jellyHills.domeY(x) + .1; P.vx = P.vy = 0; P.grounded = false; }, JH.H0 + 5.2); await sleep(1500); // (standing on top of the first hill)
    await p.evaluate(() => { window.__jb = { down: false, up: false }; });
    await p.locator('#jumpBtn').tap().catch(() => p.keyboard.press('Space'));
    const bounce = await until(() => { const P = __DDW3.player, s = window.__jb; if (P.vy < -2) s.down = true; else if (s.down && P.vy > 5) s.up = true; return s.up; }, null, 20000); // (her own jump up, down again onto the hill, and then the hill throws her up)
    check('JUMP on a jelly hill and land on it again: it bounces her up (boing)', bounce, JSON.stringify(await p.evaluate(() => { const P = __DDW3.player; return { y: +P.y.toFixed(2), vy: +P.vy.toFixed(2), s: window.__jb }; })));
  }
  // (the family's next recording) THE WOBBLY BRIDGE: walking back along it with ◀, she walked INSIDE it, down in the jam
  //  (a gap before the far candy end dropped her into the jam, too low to climb back onto the bridge). Now with ▶ and ◀ she
  //  stays on top of the bridge the whole way, and if she ever lands in the jam she splashes back up onto it.
  const BS = await p.evaluate(X => { const P = __DDW3.player; P.x = X + 150; P.y = 0; P.vy = 0; return true; }, JX0);
  await until(() => !!__DDW3.G.jellyBridge, null, 60000); const s0 = await p.evaluate(() => __DDW3.G.jellyBridge.s);
  const cross = async (key, from, to) => {
    await p.evaluate(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 2.2; P.vx = P.vy = 0; P.z = -1; P.grounded = false; }, from); await sleep(1500);
    await p.evaluate(() => { window.__bp = []; }); await p.keyboard.down(key);
    const done = await until(([to, right]) => { const P = __DDW3.player; window.__bp.push([+P.x.toFixed(2), +P.y.toFixed(2)]); return right ? P.x > to : P.x < to; }, [to, key === 'ArrowRight'], 120000);
    await p.keyboard.up(key); const bp = await p.evaluate(() => window.__bp), on = bp.filter(([x]) => x > s0 + 10.8 && x < s0 + 34.2), low = on.filter(([, y]) => y < 1.4);
    return { done, n: on.length, low: low.slice(0, 4), minY: Math.min(...on.map(q => q[1])) };
  };
  const BR = await cross('ArrowRight', s0 + 9.2, s0 + 36.2); check('with ▶ she walks along the top of the wobbly bridge the whole way', BR.done && BR.n > 2 && !BR.low.length, JSON.stringify(BR));
  const BL = await cross('ArrowLeft', s0 + 36, s0 + 9); check('with ◀ she walks back along the top of it (never inside it, down in the jam)', BL.done && BL.n > 2 && !BL.low.length, JSON.stringify(BL));
  await p.evaluate(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = .2; P.vx = P.vy = 0; P.z = -1; P.grounded = false; }, s0 + 20); await sleep(2500);
  const sp = await p.evaluate(() => { const P = __DDW3.player; return { x: +P.x.toFixed(2), y: +P.y.toFixed(2) }; });
  check('landing in the jam under the bridge: splash, back up onto the bridge (no walking about inside it)', sp.y > 1.9 && (Math.abs(sp.x - (s0 + 9.5)) < 1.3 || Math.abs(sp.x - (s0 + 35.5)) < 1.3), JSON.stringify({ ...sp, ends: [s0 + 9.5, s0 + 35.5] }));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' failed' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
