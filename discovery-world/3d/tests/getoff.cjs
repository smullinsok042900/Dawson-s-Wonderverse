// ONE WAY OFF EVERY RIDE. For a five-year-old who cannot read: the same big 🏁 button, in the same place, on every ride.
// On each ride below: the real JUMP leaves her on it, the real 🏁 (tapped with a finger) gets her off within a few seconds,
// she comes down to stand somewhere safe, the button goes away, the camera is hers again, and the ride can be started again.
// Most of these rides had no way out at all before. Also: the picture on 🐾 is what 🐾 does there.
// usage: NODE_PATH=$(npm root -g) DDW_FLAGS='&norender' node tests/getoff.cjs [index.html]   (W=896 H=414 for the iPhone 11)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const getOff = require('./getoff-helper.cjs');
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
const W = +(process.env.W || 844), H = +(process.env.H || 390), ONLY = process.env.ONLY;
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').tap(); await sleep(2500);
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.x = x; P.y = y; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, [x, y]);
  const find = async disc => { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1]; x += 25) { if (await ev(d => !!__DDW3.G.interact.find(i => i.disc === d), disc)) break; await put(x); await sleep(1500); } return until(d => !!__DDW3.G.interact.find(i => i.disc === d), disc, 60000); };
  const places = [], shot = async n => { if (process.env.SHOTDIR) await page.screenshot({ path: path.join(process.env.SHOTDIR, 'off-' + n + '.jpg'), type: 'jpeg', quality: 80 }); };
  // one ride: start it, look, press JUMP, tap 🏁, land, start it again
  const one = async (name, type, start, wait = 1500, paw = null, jump = 'stays') => {
    if (ONLY && !name.includes(ONLY)) return;
    await start(); if (!await until(t => __DDW3.player.ride && __DDW3.player.ride.type === t, type, 20000)) { check(name + ': the ride starts', false, JSON.stringify(await ev(() => ({ x: __DDW3.player.x, ride: __DDW3.player.ride && __DDW3.player.ride.type })))); return; }
    await sleep(wait); const pic = await ev(() => document.getElementById('pawLabel').textContent); if (paw) check(`${name}: 🐾 shows ${paw}`, pic === paw, pic);
    places.push([name, await ev(() => { const r = document.getElementById('coasterSkip').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)].join(); })]); await shot(type);
    const y0 = await ev(() => __DDW3.player.y), g = await getOff(page, { jump }); check(`${name}: ${jump === 'stays' ? 'JUMP leaves her on it, and ' : ''}the big 🏁 is there`, g.ok, JSON.stringify(g));
    check(`${name}: 🏁 gets her off`, await until(() => !__DDW3.player.ride, null, 20000));
    let fast = 0; const landed = await (async () => { for (let i = 0; i < 600; i++) { const s = await ev(() => ({ g: __DDW3.player.grounded, v: __DDW3.player.vy, r: !!__DDW3.player.ride })); if (s.r) return false; if (!s.g) fast = Math.min(fast, s.v); else return true; await sleep(100); } return false; })();
    await until(() => !document.getElementById('coasterSkip').classList.contains('show'), null, 10000); /* (it goes on the next drawn frame) */
    const e = await ev(() => ({ x: +__DDW3.player.x.toFixed(1), y: +__DDW3.player.y.toFixed(1), cam: !!__DDW3.G.camOverride, hid: !!__DDW3.G.playerHidden, btn: document.getElementById('coasterSkip').classList.contains('show') }));
    check(`${name}: she comes down safely, the button is gone and the picture is hers again`, landed && !e.cam && !e.hid && !e.btn, JSON.stringify({ from: +y0.toFixed(1), ...e, fast: +fast.toFixed(1) }));
    await sleep(1500); await start(); const again = await until(t => __DDW3.player.ride && __DDW3.player.ride.type === t, type, 20000); check(`${name}: it can be ridden again`, again);
    await sleep(700); await ev(() => __DDW3.G.getOff()); await until(() => !__DDW3.player.ride, null, 20000); await until(() => __DDW3.player.grounded, null, 60000); await sleep(400);
  };
  const run = disc => async () => { const [x, y] = await ev(d => { const i = __DDW3.G.interact.find(i => i.disc === d); return [i.x, i.y || 0]; }, disc); await put(x, y); await sleep(900); await ev(d => __DDW3.G.interact.find(i => i.disc === d).run(), disc); };
  // ---- on Earth ----
  await one('the carousel', 'carousel', async () => { await ev(() => __DDW3.teleport(143)); await sleep(1500); await ev(() => __DDW3.G.rideCarousel ? __DDW3.G.rideCarousel() : 0); }, 1500, '🏁');
  await one('the Ferris wheel', 'wheel', async () => { await ev(() => __DDW3.teleport(159)); await sleep(1500); await ev(() => __DDW3.G.rideWheel()); }, 300, '🏁');
  await one('the sky whale', 'whale', async () => { await ev(() => __DDW3.teleport(55, 9.6)); await sleep(1500); await ev(() => __DDW3.G.tapWhale()); }, 1500, '🏁');
  await one('the hot-air balloon, up in the air', 'hotair', async () => { await ev(() => __DDW3.teleport(-683)); await sleep(2500); await until(() => !!__DDW3.G.interact.find(i => i.disc === 'balloon' && i.x === -684), null, 120000); await put(-683); await sleep(900); await ev(() => __DDW3.G.interact.find(i => i.disc === 'balloon' && i.x === -684).run()); await ev(() => { __DDW3.keys.up = true; }); await until(() => __DDW3.player.y > 3, null, 40000); await ev(() => { __DDW3.keys.up = false; }); }, 200, '⬆️');
  // ---- the planets and islands ----
  const go = async id => { await ev(id => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === id)), id); const ok = await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000); await sleep(1500); return ok; };
  for (const [id, rides] of [
    ['uranus', [['the ice trail', 'icetrail', 'uranusicetrail', '⬆️'], ['ice bowling', 'bowlaim', 'uranusroll', '🎳', 'plays']]],
    ['neptune', [['the bungee', 'bungee', 'neptunebungeego', null], ['the big sky dive', 'skydrop', 'neptuneskydivego2', null]]],
    ['saturn', [['the Star Blaster', 'blaster', 'saturnblastergentle', '⬆️'], ['the hexagon storm', 'hexclimb', 'saturnhex', '⬆️']]],
    ['venus', [['the log ride', 'logride', 'venuslogride', '⬆️']]],
    ['sun', [['wind surfing', 'sunsurf', 'sunsurf', '🎉'], ['the launch tower', 'suntower', 'suntower', '🎉']]],
    ['volcano', [['the lava raft', 'lavaraft', 'lavaraftride', '⬆️'], ['the crater rim', 'craterrim', 'craterrimcar', '⬆️']]],
    ['jungle', [['the jungle vines', 'vine', 'jungleswing', '⬆️', 'plays']]],
  ]) { if (ONLY && !rides.some(r => r[0].includes(ONLY))) continue; if (!await go(id)) { check('flying to ' + id, false); continue; }
    for (const [name, type, disc, paw, jump] of rides) { if (ONLY && !name.includes(ONLY)) continue; if (!await find(disc)) { check(name + ': found', false, disc); continue; } await one(name, type, run(disc), 1800, paw, jump); } }
  check('🏁 was in exactly the same place on every ride', places.length > 0 && places.every(p => p[1] === places[0][1]), JSON.stringify(places));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
