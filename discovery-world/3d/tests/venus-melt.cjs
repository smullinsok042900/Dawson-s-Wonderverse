// (build 215) WHAT MELTS ON VENUS? 🐾 picks up a thing from the little stone table, she really walks it to the glowing hot
// rock, 🐾 puts it down: the ice, chocolate, crayon and tin soldier melt (the thermometer climbs a step each), the rock does
// not; all four: a party; then everything is back on the table. Put down away from the hot rock: it goes back.
// usage: NODE_PATH=$(npm root -g) node tests/venus-melt.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'venus'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1); const M = () => ev(() => __DDW3.G.venusMelt);
  check('the melting table is there on Venus', await until(() => !!__DDW3.G.venusMelt && __DDW3.G.venusMelt.things().length === 5, null, 60000));
  const things = await ev(() => __DDW3.G.venusMelt.things()); const put = x => ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.vx = P.vy = 0; P.grounded = true; }, x);
  const walkTo = async tx => { for (let n = 0; n < 120; n++) { const x = await ev(() => __DDW3.player.x), d = tx - x; if (Math.abs(d) < .6) break; const k = d > 0 ? 'ArrowRight' : 'ArrowLeft'; await page.keyboard.down(k); await sleep(Math.min(350, 60 + Math.abs(d) * 25)); await page.keyboard.up(k); await sleep(60); } };
  const paw = () => page.keyboard.press('e');
  // pick up the ice and put it down AWAY from the hot rock: it goes back to the table
  await put(things[0].x); await sleep(400); await paw(); check('🐾 by the ice cube picks it up (carried over her head)', await until(() => __DDW3.G.venusMelt.holding === 'ice', null, 8000));
  await walkTo(X + 40.5); await paw(); check('🐾 away from the hot rock puts it back on the table', await until(() => !__DDW3.G.venusMelt.holding && __DDW3.G.venusMelt.things()[0].melt === 0, null, 8000), JSON.stringify((await ev(() => __DDW3.G.venusMelt.things()))[0]));
  // each thing: pick up, WALK to the hot rock, 🐾 put down
  for (let i = 0; i < 5; i++) { const t = (await ev(() => __DDW3.G.venusMelt.things()))[i]; await put(t.x); await sleep(400); await paw(); const held = await until(id => __DDW3.G.venusMelt.holding === id, t.id, 8000);
    await walkTo(X + 55); await paw(); const melted = await until(i => __DDW3.G.venusMelt.things()[i].done, i, 40000); const s = (await ev(() => __DDW3.G.venusMelt.things()))[i];
    if (i === 4) check('the rock does NOT melt (it stays a rock on the hot rock)', held && melted && s.x === +(X + 55).toFixed(2), JSON.stringify(s));
    else check(`carry the ${t.id} to the hot rock: it melts`, held && melted, JSON.stringify(s) + ' heat ' + (await ev(() => __DDW3.G.venusMelt.heat))); }
  check('the thermometer climbed a step for each melted thing', (await ev(() => __DDW3.G.venusMelt.heat)) === 4 || (await ev(() => __DDW3.world.disc.has('venusmeltall'))));
  check('all four melted: the party and the fact', await ev(() => __DDW3.world.disc.has('venusmeltall')));
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'venus-melt.jpg'), type: 'jpeg', quality: 85 });
  check('a little later everything is back on the table', await until(() => __DDW3.G.venusMelt.things().every(t => !t.done && !t.melt), null, 60000));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
