// (build 192) LEAD THE DUCKLINGS HOME at the Happy Farm: three ducklings have wandered off; she walks up to each and it follows
// her in a line; leading them to the pond brings each one home; all three: a swim party; a tap on the mother duck sends them
// off to play again.
// usage: NODE_PATH=$(npm root -g) node tests/farm-ducklings.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.teleport(-528)); await until(() => !!__DDW3.G.farmDucks, null, 120000);
  const D = () => ev(() => ({ st: __DDW3.G.farmDucks.states.join(','), home: __DDW3.G.farmDucks.home }));
  check('three ducklings are lost around the farm', (await D()).st === 'lost,lost,lost', JSON.stringify(await D()));
  // walk her (step by step, so the ducklings see her pass) to x
  const walk = async x => { await until(x => { const P = __DDW3.player; const d = x - P.x; P.y = 0; P.vy = 0; if (Math.abs(d) < .3) return true; P.x += Math.sign(d) * Math.min(.5, Math.abs(d)); return false; }, x, 60000); };
  const LX = await ev(() => __DDW3.G.farmDucks.kids.map(k => k.hx));
  // (the pond is between the ducklings by the tractor field and the other two: lead that one first, then the other two together)
  await walk(LX[2]); await until(() => __DDW3.G.farmDucks.states[2] === 'follow', null, 20000);
  check('walking up to a duckling: it follows her', (await D()).st === 'lost,lost,follow', JSON.stringify(await D()));
  await walk(LX[2] - 5); const fx = await ev(() => [__DDW3.player.x, __DDW3.G.farmDucks.kids[2].m.position.x]);
  check('it waddles along behind her', Math.abs(fx[0] - fx[1]) < 3, JSON.stringify(fx));
  await walk(-514); await until(() => __DDW3.G.farmDucks.home >= 1, null, 20000);
  check('led to the pond, it goes home to its mother', (await D()).st === 'lost,lost,home', JSON.stringify(await D()));
  await walk(LX[1]); await until(() => __DDW3.G.farmDucks.states[0] === 'follow' && __DDW3.G.farmDucks.states[1] === 'follow', null, 20000);
  check('she can lead two at once in a line', (await D()).st === 'follow,follow,home', JSON.stringify(await D()));
  await walk(-514); await until(() => __DDW3.G.farmDucks.home === 3, null, 20000);
  check('all three home: a swim party', (await D()).home === 3, JSON.stringify(await D()));
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'farm-ducklings.jpg'), type: 'jpeg', quality: 85 });
  await ev(() => { let hit = null; __DDW3.scene.traverse(o => { if (!hit && o.userData && o.userData.tap && o.userData.toySymbol === '🦆') hit = o; }); const S = __DDW3.G.expansion._S.find(s => s.d.id === 'farm'); const it = S.inter.find(i => i.x === -514); (it ? it.run : hit.userData.tap)({}); });
  check('a tap on the mother duck sends them off to play again', (await D()).st === 'lost,lost,lost', JSON.stringify(await D()));
  check('the farm smoke-test hook still finds the ducks', await ev(() => __DDW3.world.disc.has('ducks')));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
