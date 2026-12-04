// (build 223) THE PARROT'S TREASURE HUNT in Treasure Cove: the red crosses are hidden until she reads the treasure map; then a
// parrot flies to the first hidden spot and its cross shows. She digs there with the real ▼ key (three digs: a chest), and the
// parrot flies on to the next. Digging in the wrong place: "Not here!". The third is the big treasure; the parrot lands on it.
// usage: NODE_PATH=$(npm root -g) node tests/cove-parrot.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'cove'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const dn = async () => { await page.keyboard.down('ArrowDown'); await sleep(300); await page.keyboard.up('ArrowDown'); }; // (▼ held a moment, like a finger on the pad)
  const B = await ev(() => __DDW3.G.spaceBounds), go = x => ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.vx = P.vy = 0; P.grounded = true; }, x);
  for (let x = B[0] + 20; x < B[1] && !(await ev(() => !!__DDW3.G.coveHunt)); x += 25) { await go(x); await sleep(1500); }
  check('the three treasure spots are on the cove, their crosses hidden, no parrot yet', await until(() => !!__DDW3.G.coveHunt, null, 60000) && await ev(() => { const H = __DDW3.G.coveHunt; return H.spots().length === 3 && H.spots().every(q => !q.cross) && !H.parrot.visible; }));
  const spots = await ev(() => __DDW3.G.coveHunt.spots());
  await go(spots[0].x); await sleep(500); await dn(); await sleep(500);
  check('before the map: ▼ on a spot digs nothing', await ev(() => __DDW3.G.coveHunt.spots()[0].n === 0));
  await go(B[0] + 31); await until(() => !!__DDW3.G.interact.find(i => i.action === 'Treasure map'), null, 30000);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  await page.keyboard.press('e');
  check('🐾 at the treasure map: a parrot flies out and the first cross shows', await until(() => __DDW3.G.coveHunt.out && __DDW3.G.coveHunt.parrot.visible && __DDW3.G.coveHunt.spots()[0].cross, null, 10000) && await ev(() => __DDW3.world.disc.has('treasuremap')));
  check('only the first cross shows', await ev(() => __DDW3.G.coveHunt.spots().filter(q => q.cross).length === 1));
  await go(spots[1].x); await sleep(400); await dn(); await sleep(400);
  check('digging at the wrong spot does nothing ("Not here! Follow the parrot!")', await ev(() => __DDW3.G.coveHunt.spots()[1].n === 0));
  check('the parrot flies over the first spot', await until(x => Math.abs(__DDW3.G.coveHunt.parrot.position.x - x) < 1.5, spots[0].x, 30000));
  let opened = 0;
  for (const [i, q] of spots.entries()) { await go(q.x); await until(() => __DDW3.player.grounded, null, 5000); await sleep(300);
    for (let d = 0; d < 3; d++) { await dn(); await until(([i, d]) => __DDW3.G.coveHunt.spots()[i].n >= d + 1, [i, d], 5000); await sleep(200); }
    if (await until(i => __DDW3.G.coveHunt.spots()[i].open, i, 5000)) opened++;
    if (i === 0) { check('three ▼ digs: a treasure chest pops up', opened === 1 && await ev(() => __DDW3.world.disc.has('covechest')));
      check('the next cross shows and the parrot flies on to it', await until(x => __DDW3.G.coveHunt.spots()[1].cross && Math.abs(__DDW3.G.coveHunt.parrot.position.x - x) < 1.5, spots[1].x, 30000)); } }
  check('all three: the BIG treasure, and the parrot lands on it', opened === 3 && await ev(() => __DDW3.world.disc.has('covetreasure')) && await until(x => Math.abs(__DDW3.G.coveHunt.parrot.position.x - x) < .6 && __DDW3.G.coveHunt.parrot.position.y < 1.3, spots[2].x, 30000), `opened ${opened}`);
  if (drawn) { await go(spots[2].x - 2.6); await sleep(2500); if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'cove-parrot.jpg'), type: 'jpeg', quality: 85 });
    const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the parrot and the hunt make no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
