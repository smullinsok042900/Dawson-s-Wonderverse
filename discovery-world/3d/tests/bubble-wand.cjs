// (helper/expand) THE BUBBLE UNIVERSE'S GIANT BUBBLE WAND, in area 2 (x +206) before the bubble bus. With the real keys:
// three 🐾 by the wand blow a bubble bigger and bigger, the third lets it go and it floats up (standing beside it does not
// pop it); a real JUMP into it pops it
// (a discovery); the next one floats away and pops by itself up high; nothing blocks her lane; no errors.
// usage: NODE_PATH=$(npm root -g) node tests/bubble-wand.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  await page.locator('#playBtn').click(); await page.waitForFunction(() => window.__DDW3 && __DDW3.player);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'bubble'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000); await sleep(1500);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, [x, y]);
  const paw = () => ev(() => { const P = __DDW3.player; let best = null, d = 3.2; for (const it of __DDW3.G.interact) { if (it.layer !== P.layer || (it.need && !it.need())) continue; const e = Math.abs(it.x - P.x); if (e < d && Math.abs((it.y || 0) - P.y) < 3) { d = e; best = it; } } return best && best.icon; });
  await put(X + 196); check('the giant bubble wand is built when she walks near', await until(() => !!__DDW3.G.giantBubble, null, 60000));
  const CX = await ev(() => __DDW3.G.giantBubble.cx), ST = await ev(() => __DDW3.G.giantBubble.stand);
  check('it is in the empty stretch before the bubble bus', CX - X > 200 && CX - X < 212, (CX - X).toFixed(1));
  await put(ST - 6); await sleep(600); await page.keyboard.down('ArrowRight'); await until(x => __DDW3.player.x > x, ST - .4, 60000); await page.keyboard.up('ArrowRight'); await sleep(800);
  check('the 🐾 by the wand offers to blow', (await paw()) === '🫧', String(await paw()));
  const sizes = [];
  for (let i = 1; i <= 2; i++) { await page.keyboard.press('e');
    check(`the real 🐾 blows the bubble bigger (${i})`, await until(i => { const B = __DDW3.G.giantBubble.B; return B.blows === i && B.ph === 'grow' && Math.abs(B.r - B.rT) < .05; }, i, 30000), String(await ev(() => __DDW3.G.giantBubble.B.r)));
    sizes.push(await ev(() => __DDW3.G.giantBubble.B.r)); await sleep(800); }
  check('it waits there, it does not float off by itself', await ev(() => __DDW3.G.giantBubble.B.ph === 'grow' && __DDW3.G.giantBubble.mesh.visible));
  await put(CX - 1.2); await sleep(600); // (she stands right beside the ring, under where the huge bubble hangs as it lets go)
  await page.keyboard.press('e');
  check('the third blow makes it huge, and it floats up', await until(() => __DDW3.G.giantBubble.B.ph === 'fly' && __DDW3.G.giantBubble.B.y > 3, null, 60000));
  check('standing right beside it as it lets go does not pop it (only a JUMP does)', await ev(() => __DDW3.G.giantBubble.mine === 0 && __DDW3.G.giantBubble.popped === 0));
  sizes.push(await ev(() => __DDW3.G.giantBubble.B.r)); check('bigger each time', sizes[0] < sizes[1] && sizes[1] < sizes[2], sizes.map(v => v.toFixed(2)).join(' < '));
  check('while it flies, the 🐾 does not blow another', (await paw()) !== '🫧', String(await paw()));
  let popped = false;
  for (let tries = 0; tries < 3 && !popped; tries++) { // (she stands under it and jumps up into it with the real JUMP)
    const ok = await until(() => { const B = __DDW3.G.giantBubble.B; return B.ph !== 'fly' || (B.y > 3.2 && B.y < 6); }, null, 60000); if (!ok) break;
    if (!(await ev(() => __DDW3.G.giantBubble.B.ph === 'fly'))) break;
    await ev(() => { const P = __DDW3.player, B = __DDW3.G.giantBubble.B; P.ride = null; P.x = B.x; P.y = 0; P.vx = P.vy = 0; P.grounded = true; });
    await page.keyboard.down(' '); popped = await until(() => __DDW3.G.giantBubble.mine >= 1, null, 8000); await page.keyboard.up(' ');
    if (!popped && !(await ev(() => __DDW3.G.giantBubble.B.ph === 'fly'))) break; }
  check('a real JUMP into it pops it, and it is a discovery', popped && await ev(() => __DDW3.world.disc.has('bubblewandpop') && __DDW3.world.disc.has('bubblewand') && !__DDW3.G.giantBubble.mesh.visible));
  await put(ST); await sleep(800); for (let i = 1; i <= 3; i++) { await page.keyboard.press('e'); await until(i => __DDW3.G.giantBubble.B.blows === i || __DDW3.G.giantBubble.B.ph === 'fly', i, 30000); await sleep(900); }
  check('another bubble can be blown', await until(() => __DDW3.G.giantBubble.B.ph === 'fly', null, 60000));
  check('left alone, it floats away and pops by itself up high', await until(() => __DDW3.G.giantBubble.popped === 2 && __DDW3.G.giantBubble.mine === 1, null, 180000), String(await ev(() => __DDW3.G.giantBubble.B.y)));
  await put(X + 190); await sleep(800); await page.keyboard.down('ArrowRight'); const walked = await until(x => __DDW3.player.x > x, X + 214, 90000); await page.keyboard.up('ArrowRight');
  check('walking with the real ▶ past the wand (nothing in her lane)', walked);
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
