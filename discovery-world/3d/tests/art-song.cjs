// (build 183) FOLLOW THE LIGHTS at Art Plaza: the big drum starts a little song; a glowing star sits over the xylophone bar to
// play next; tapping that bar moves the star on; a wrong bar just plays its note; eight notes: "You played a whole song!".
// usage: NODE_PATH=$(npm root -g) node tests/art-song.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.teleport(836)); await until(() => !!__DDW3.G.xyloSong, null, 120000); await sleep(1500);
  const tapAt = (x, y) => ev(([x, y]) => { let hit = null; __DDW3.scene.traverse(o => { if (o.isMesh && o.userData.tap && Math.abs(o.position.x - x) < .02 && Math.abs(o.position.y - y) < .7 && !hit) hit = o; }); if (hit) hit.userData.tap({}); return !!hit; }, [x, y]);
  check('tap the big drum: the song starts and a star lights the first bar', await tapAt(834, .55) && await until(() => __DDW3.G.xyloSong.k === 0 && __DDW3.G.xyloSong.star.visible, null, 5000));
  await tapAt(843 + 6 * .55, .8 - 6 * .03); await sleep(200);
  check('a wrong bar just plays its note: the star stays where it is', await ev(() => __DDW3.G.xyloSong.k === 0));
  const TUNE = [0, 2, 4, 2, 4, 5, 4, 7]; let moved = true;
  for (let q = 0; q < TUNE.length; q++) { const before = await ev(() => __DDW3.G.xyloSong.k); await tapAt(843 + TUNE[q] * .55, .8 - TUNE[q] * .03); await sleep(150); if (q < TUNE.length - 1) moved = moved && (await ev(() => __DDW3.G.xyloSong.k)) === before + 1; if (q === 3) if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'art-song.jpg'), type: 'jpeg', quality: 85 }); }
  check('tapping the lit bar moves the star on, note by note', moved);
  check('all eight notes: "You played a whole song!"', await until(() => __DDW3.world.disc.has('xylosong') && __DDW3.G.xyloSong.k === -1 && !__DDW3.G.xyloSong.star.visible, null, 5000));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
