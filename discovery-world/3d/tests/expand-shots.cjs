// screenshots of the helper/expand activities, before and during their fun moment (not a test: pictures to look at)
// usage: NODE_PATH=$(npm root -g) node tests/expand-shots.cjs index.html <which>   which: jungle turtle cove toy jelly wacky bubble drums ball
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const file = path.resolve(process.argv[2]), which = process.argv[3], out = path.join(__dirname, '..', process.env.SHOTS || 'shots');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test', { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  await page.locator('#playBtn').click(); await page.waitForFunction(() => window.__DDW3 && __DDW3.player);
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, [x, y]);
  const shot = async (n, settle = 2500) => { await sleep(settle); await page.screenshot({ path: path.join(out, `${which}_${n}.jpg`), quality: 70 }); console.log('shot', n); };
  const S0 = { jungle: { at: 87.8, hook: 'junglePuddles', go: async () => { await ev(() => __DDW3.G.junglePuddles.rain()); await shot('2rain', 2500); await until(() => !__DDW3.G.junglePuddles.raining, null, 30000); await shot('3puddles', 1000);
        for (const x of await ev(() => __DDW3.G.junglePuddles.xs)) { await put(x); await sleep(400); } await put(await ev(() => __DDW3.G.junglePuddles.xs[1])); await shot('4bloom', 1500); } },
    turtle: { at: 177.8, hook: 'conchWave', go: async () => { await ev(() => __DDW3.G.conchWave.blow()); await until(() => __DDW3.G.conchWave.phase === 'out', null, 30000); await shot('2wave', 0); await until(() => __DDW3.G.conchWave.phase === 'idle', null, 30000); await shot('3treasures', 800); } },
    cove: { at: 285.8, hook: 'tidePools', go: async () => { for (let i = 0; i < 3; i++) { await put((await ev(() => __DDW3.G.tidePools.stands))[i]); await sleep(800); await ev(i => __DDW3.G.tidePools.peek(i), i); await shot('2peek' + i, 1600); await until(i => !__DDW3.G.tidePools.pools()[i].showing, i, 30000); } } },
    toy: { at: 255, hook: 'dominoes', go: async () => { await put(await ev(() => __DDW3.G.dominoes.x0 - 1.2)); await sleep(500); await ev(() => __DDW3.G.dominoes.push()); await shot('2falling', 1200); await until(() => __DDW3.G.dominoes.phase === 'down', null, 60000); await put(await ev(() => __DDW3.G.dominoes.x0 + 9)); await shot('3down', 1500); } },
    jelly: { at: 199.8, hook: 'jellyMould', go: async () => { for (let i = 1; i <= 3; i++) { await ev(() => __DDW3.G.jellyMould.go()); if (i === 1) await shot('2pour', 1200); await until(i => __DDW3.G.jellyMould.layers === i && !__DDW3.G.jellyMould.busy, i, 30000); } await shot('3done', 1500); } },
    bubble: { at: 203.8, hook: 'giantBubble', go: async () => { for (let i = 1; i <= 2; i++) await ev(() => __DDW3.G.giantBubble.blow()); await shot('2growing', 2000); await ev(() => __DDW3.G.giantBubble.blow()); await until(() => __DDW3.G.giantBubble.B.ph === 'fly' && __DDW3.G.giantBubble.B.y > 3.5, null, 60000); await shot('3floating', 0); await ev(() => __DDW3.G.giantBubble.pop(true)); await shot('4pop', 300); } },
    drums: { place: 'jelly', at: 292.8, hook: 'jellyDrums', go: async () => { for (let i = 0; i < 4; i++) { await ev(i => __DDW3.G.jellyDrums.play(i), i); if (i === 0) await shot('2bonk', 300); await sleep(600); } await shot('3tune', 800); await until(() => __DDW3.G.jellyDrums.rounds === 1, null, 60000); await shot('4done', 300); } },
    ball: { place: 'cove', at: 180.5, hook: 'beachBall', go: async () => { const kb = page.keyboard, BB = () => ev(() => { const B = __DDW3.G.beachBall; return { x: B.st.bx, ph: B.st.ph, t: B.st.t }; });
        await kb.down('ArrowRight'); await until(() => __DDW3.player.x > __DDW3.G.beachBall.PX[3] + 1, null, 60000); await shot('2pushing', 0);
        await until(() => __DDW3.player.x > __DDW3.G.beachBall.PX[6] + 2, null, 60000); await shot('3decorated', 0);
        await until(() => __DDW3.G.beachBall.st.ph === 'splash', null, 60000); await kb.up('ArrowRight'); await shot('4splash', 300);
        await until(() => __DDW3.G.beachBall.st.ph === 'crab' && __DDW3.G.beachBall.st.t > 1.2, null, 30000); await shot('5crab', 0);
        await until(() => __DDW3.G.beachBall.st.ph === 'fly' && __DDW3.G.beachBall.st.t > .5, null, 30000); await shot('6throw', 0);
        await until(() => __DDW3.G.beachBall.st.ph === 'roll', null, 30000); const b0 = await BB(); await put(b0.x + 4); await sleep(800);
        await kb.down('ArrowLeft'); await until(x => __DDW3.player.x < x, b0.x + .3, 30000); await shot('7pushleft', 0); await kb.up('ArrowLeft'); } },
    wacky: { at: 90, hook: 'wackyDrop', go: async () => { await put(await ev(() => __DDW3.G.wackyDrop.T[0].x - 1.5)); await sleep(500); await ev(() => __DDW3.G.wackyDrop.drop(0)); await shot('2moonfall', 1200); await until(() => __DDW3.G.wackyDrop.st[0].ph === 'down', null, 30000); await shot('3landed', 800); } } }, S = S0[which];
  await ev(w => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === w)), S0[which].place || which); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000); await sleep(1500);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  await put(X + S.at); await until(h => !!__DDW3.G[h], S.hook, 60000); await shot('1before', 4000);
  await S.go();
  console.log('errors', errs.length, errs.slice(0, 2).join(' | ')); await b.close();
})();
