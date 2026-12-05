// (build 228) SATURN RING ICE on the Ring Raceway: tumbling ice chunks on the track; real JUMP hops the kart over them (five:
// the ring ice fact); bumping one only slows the kart (no losing). Also 🐾 stops a free drive.
// usage: NODE_PATH=$(npm root -g) node tests/saturn-ice.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'saturn'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1] && !(await ev(() => !!__DDW3.G.saturnRace)); x += 25) { await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, x); await sleep(1500); } }
  check('the Ring Raceway has its ice chunks on the track', await until(() => !!__DDW3.G.saturnRace && __DDW3.G.saturnRace.ice.length === 6, null, 60000));
  const pad = await ev(() => __DDW3.G.interact.find(i => i.disc === 'saturnracego').x);
  await ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, pad);
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  await ev(() => __DDW3.G.interact.find(i => i.disc === 'saturnracego').run());
  check('the race starts', await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'ringrace', null, 10000));
  // drive in the middle lane (no keys: a gentle cruise); let the first chunk bump the kart, then hop every chunk after it with the real JUMP key
  const st = () => ev(() => { const S = __DDW3.G.saturnRace, R = __DDW3.player.ride, T = Math.PI * 2, n = x => ((x % T) + T) % T; if (!R || R.type !== 'ringrace') return null;
    let best = 9; for (const c of S.ice) if (c.off <= 0 && Math.abs(S.lane - c.l) < 1.1) best = Math.min(best, n(c.a - S.na)); return { d: best * S.RR, hop: S.hop, hopped: R.hopped || 0, bumps: R.bumps || 0, laps: R.laps || 0 }; });
  let s, v0 = null, bumpSeen = false, pressed = 0; const t0 = Date.now();
  while (Date.now() - t0 < 300000) { s = await st(); if (!s) break; if (!bumpSeen && s.bumps > 0) bumpSeen = true; if (s.hopped >= 5) break;
    if (bumpSeen && !s.hop && s.d < 6) { await page.keyboard.press(' '); pressed++; await sleep(400); } else await sleep(40); }
  check('bumping a chunk only slows the kart (the race goes on)', bumpSeen && !!(await ev(() => __DDW3.player.ride && __DDW3.player.ride.type === 'ringrace')));
  check('real JUMP hops the kart over five ice chunks: the ring ice fact', (s && s.hopped >= 5) && await until(() => __DDW3.world.disc.has('saturnringice'), null, 10000), JSON.stringify(s) + ' presses ' + pressed);
  if (drawn) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'saturn-ice.jpg'), type: 'jpeg', quality: 85 });
  check('the race still finishes and brings her back down', await until(() => !__DDW3.player.ride, null, 240000));
  // free drive: JUMP hops, 🐾 stops
  await ev(x => { const P = __DDW3.player; P.x = x - 6; P.y = 0; P.z = 0; }, pad); await ev(() => __DDW3.G.interact.find(i => i.disc === 'saturnfreedrive').run());
  await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'ringrace' && __DDW3.player.ride.t > 4.5, null, 60000);
  await page.keyboard.press(' '); check('free drive: JUMP hops the kart', await until(() => __DDW3.G.saturnRace.hop > 0, null, 5000) && !!(await ev(() => __DDW3.player.ride)));
  await page.keyboard.press('e'); check('free drive: 🐾 drives back down and stops', await until(() => !__DDW3.player.ride, null, 30000));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the ice and the hops make no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
