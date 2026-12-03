// (build 201) Volcano Island's BUBBLE SPRING: bubbles rise from the hot spring; she jumps into them to pop them; five: a rainbow
// steam cloud. usage: NODE_PATH=$(npm root -g) node tests/volcano-spring.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? '  — ' + info : ''}`); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(q => q[0] === 'volcano'))); await until(() => __DDW3.player.layer === 'space' && __DDW3.G.space.here() === 'volcano' && !__DDW3.player.ride, null, 240000);
  check('Volcano Island: the bubble spring is there', await until(() => !!__DDW3.G.springBubbles, null, 60000));
  await ev(() => { const P = __DDW3.player, S = __DDW3.G.springBubbles; P.x = S.SX - 6; P.y = 0; P.vx = 0; P.grounded = true; });
  check('bubbles rise from the warm water while she is near', await until(() => __DDW3.G.springBubbles.bubbles.some(b => b.m.visible && b.m.position.y > 1), null, 60000));
  if (process.env.SHOT) { await ev(() => { const P = __DDW3.player, S = __DDW3.G.springBubbles; P.x = S.SX - 3; P.grounded = true; }); await sleep(3000); await page.screenshot({ path: process.env.SHOT, type: 'jpeg', quality: 80 }); }
  check('standing in the water does not pop them (she has to jump)', await (async () => { await ev(() => { const P = __DDW3.player, S = __DDW3.G.springBubbles; P.x = S.SX; P.y = 0; P.grounded = true; }); await sleep(4000); return (await ev(() => __DDW3.G.springBubbles.popped)) === 0; })());
  // jump into bubbles: put her where a high bubble is (as if she jumped into it)
  let tries = 0; while ((await ev(() => __DDW3.G.springBubbles.popped)) < 4 && tries++ < 200) {
    await ev(() => { const P = __DDW3.player, S = __DDW3.G.springBubbles, bb = S.bubbles.find(b => b.m.visible && b.m.position.y > 1.8 && b.m.position.y < 3); if (bb) { P.x = bb.m.position.x; P.y = bb.m.position.y - .55; P.vy = 2; P.grounded = false; } });
    await sleep(150); }
  check('jumping into a bubble pops it (and she counts them: one, two, three, four)', (await ev(() => __DDW3.G.springBubbles.popped)) === 4, String(await ev(() => __DDW3.G.springBubbles.popped)));
  check('tapping a bubble pops it too: the fifth makes the rainbow steam cloud', await (async () => { await until(() => __DDW3.G.springBubbles.bubbles.some(b => b.m.visible && b.m.position.y > 1), null, 30000);
    await ev(() => { const b = __DDW3.G.springBubbles.bubbles.find(b => b.m.visible); b.m.userData.tap(); }); return until(() => __DDW3.G.springBubbles.party && __DDW3.G.springBubbles.popped === 0, null, 5000); })());
  check('the discoveries are counted', await ev(() => { const d = __DDW3.world.disc, has = id => d.has(id); return has('springbubble') && has('springbubbles5'); }));
  await ev(() => { const P = __DDW3.player; P.x = __DDW3.G.springBubbles.SX + 30; P.y = 0; P.grounded = true; });
  check('walking away: the bubbles stop (nothing moves while she is far)', await until(() => __DDW3.G.springBubbles.bubbles.every(b => !b.m.visible), null, 20000));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
