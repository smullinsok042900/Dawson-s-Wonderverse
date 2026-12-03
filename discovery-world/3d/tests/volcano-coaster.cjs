// (build 164, the family's request) THE VOLCANO ISLAND ROLLER COASTER, ridden all the way round as ONE ride, in first person:
// board at the station → first-person camera; up round the OUTSIDE of the volcano; IN through the hole in its side, with the
// lava chamber drawn and the camera really inside; out again; UNDER THE WATER with the underwater world drawn and the camera
// under the surface; back up; home to the station; off → the normal camera back. 🐾 grabs the stars on the way.
// usage: NODE_PATH=$(npm root -g) node tests/volcano-coaster.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(q => q[0] === 'volcano'))); await until(() => __DDW3.player.layer === 'space' && __DDW3.G.space.here() === 'volcano' && !__DDW3.player.ride, null, 240000);
  check('Volcano Island: the volcano coaster is built (one continuous track)', await until(() => __DDW3.G.volcanoCoaster && __DDW3.G.volcanoCoaster.ready, null, 120000), await ev(() => { const C = __DDW3.G.volcanoCoaster; return C ? `${Math.round(C.len)} m, ${C.holes.length} holes in the volcano, ${Math.round(C.time)} s` : 'none'; }));
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  await ev(X => { const P = __DDW3.player; P.x = X + 80; P.y = 0; P.vx = 0; P.grounded = true; __DDW3.G.interact.find(i => i.disc === 'volcanocoasterride').run(); }, X);
  check('she boards at the station', await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'coaster' && __DDW3.player.ride.C === __DDW3.G.volcanoCoaster, null, 10000));
  check('(build 197) the THIRD-PERSON camera: she is seen riding in the train (her creature shown, the camera following, not her eyes)', await until(() => { const o = __DDW3.G.camOverride; return !!(o && o.coaster && !o.fp && !__DDW3.G.playerHidden); }, null, 10000));
  const seen = { asked: 0, notWater: 0, lift: 0, inVolc: 0, insideDrawn: 0, camInside: 0, under: 0, seaDrawn: 0, camUnder: 0, maxY: 0, loopUp: 0, critters: new Set() }; let shots = 0, last = -1, stuck = 0;
  for (let n = 0; n < 20000; n++) {
    const s = await ev(() => { const P = __DDW3.player, R = P.ride; if (!R || R.type !== 'coaster') return null; const C = R.C, j = Math.floor(R.i), cam = __DDW3.camera.position, VX = __DDW3.G.volcanoX;
      const rCam = Math.hypot(cam.x - VX, cam.z + 150), inC = cam.y < 54 && rCam < 14 + 44 * Math.max(0, Math.min(1, 1 - cam.y / 55)) - 4;
      let insideVis = false, seaVis = false; for (const g of C.cars[0].parent.children) { if (g.isGroup && g.children.length > 2 && g.visible) { if (g.children.some(m => m.geometry && m.geometry.type === 'CircleGeometry' && m.position.y > 2)) insideVis = true; if (g.children.some(m => m.isInstancedMesh)) seaVis = true; } }
      const near = C.stars.find(q => !q.got && R.i > q.i - 30 && R.i < q.i + 10);
      const crit = (C.seaCritters || []).filter(c => c.m.position.distanceTo(cam) < 24).map(c => c.kind);
      return { i: R.i, N: C.N, f: C.flag[j], inV: C.inVolc[j], uw: C.underW[j], y: C.pos[j * 3 + 1], up: C.up[j * 3 + 1] /* (build 197: the track's up where the train is: upside down in the loop) */, camIn: inC, camUnder: cam.y < -.5, insideVis, seaVis, star: !!near, crit, ask: __DDW3.G.volcanoFork.shown, route: __DDW3.G.volcanoFork.route }; });
    if (!s) break;
    if (s.f === 'L') seen.lift = 1; if (s.inV) seen.inVolc = 1; if (s.inV && s.insideVis) seen.insideDrawn = 1; if (s.inV && s.camIn) seen.camInside = 1;
    if (s.uw && s.seaVis) for (const c of s.crit) seen.critters.add(c); if (s.uw) seen.under = 1; if (s.uw && s.seaVis) seen.seaDrawn = 1; if (s.uw && s.camUnder) seen.camUnder = 1; seen.maxY = Math.max(seen.maxY, s.y); if (s.up < -.3) seen.loopUp = 1;
    if (s.ask) seen.asked = 1; if (s.route !== 'water') seen.notWater = 1;
    if (s.star) { await ev(() => __DDW3.G.doAction()); shots++; }
    if (s.i === last) { if (++stuck > 200) break; } else stuck = 0; last = s.i;
    await sleep(60);
  }
  check('it climbs high round the OUTSIDE of the volcano (a chain lift)', seen.lift && seen.maxY > 70, `top ${seen.maxY.toFixed(0)} m`);
  check('it goes INTO the volcano through the hole in its side, and the inside (the lava chamber) is drawn', seen.inVolc && seen.insideDrawn);
  check('...with the camera following her really inside the volcano (close behind the train)', seen.camInside);
  check('it dives UNDER THE WATER, and the underwater world is drawn', seen.under && seen.seaDrawn);
  check('...with the camera really under the surface', seen.camUnder);
  check('(build 177) a big SPLASH where it plunges into the lagoon and where it bursts back out', (await ev(() => __DDW3.G.coasters.volcano.splashes())) >= 2, String(await ev(() => __DDW3.G.coasters.volcano.splashes())));
  check('(build 176) sea creatures swim past the glass tunnel: turtles, manta rays, the octopus, jellyfish (at least three kinds seen up close)', seen.critters.size >= 3, [...seen.critters].join(','));
  check('the train goes upside down in the loop', seen.loopUp);
  const stars = await ev(() => __DDW3.G.volcanoCoaster.stars.filter(q => q.got).length);
  check('🐾 grabs the stars on the way', stars >= 4, `${stars} of 6 (${shots} taps)`);
  check('the train comes home and she gets off at the station', await until(() => !__DDW3.player.ride, null, 60000) && await ev(X => Math.abs(__DDW3.player.x - (X + 83)) < 3, X));
  check('the normal third-person camera is back (not rolled, her creature shown)', await ev(() => !__DDW3.G.camOverride && !__DDW3.G.playerHidden && __DDW3.camera.up.y === 1));
  check('🔁 ride again is offered', await ev(() => document.getElementById('coasterReplay') && document.getElementById('coasterReplay').classList.contains('show')));
  // (build 200) THE FORK: 🌊 the water or 🔥 the fire?
  check('(build 200) before the fork the voice asks "the water or the fire?" with two picture buttons; with no choice she goes the 🌊 water way (under the sea, as before)', seen.asked && !seen.notWater && seen.under);
  await ev(() => document.getElementById('coasterReplay').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  check('(build 200) 🔁 starts the ride again', await until(() => __DDW3.player.ride && __DDW3.player.ride.C === __DDW3.G.volcanoCoaster, null, 10000));
  check('(build 200) the 🌊 and 🔥 buttons appear before the fork', await until(() => __DDW3.G.volcanoFork.shown, null, 240000), await ev(() => `train at ${Math.round(__DDW3.player.ride.i)}, fork at ${__DDW3.G.volcanoFork.F}`));
  await ev(() => document.querySelector('#vforkPick [data-route=fire]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  check('(build 200) tapping 🔥 takes the fire way (the buttons go away)', await ev(() => __DDW3.G.volcanoFork.route === 'fire' && !__DDW3.G.volcanoFork.shown));
  check('(build 200) the fire track joins up smoothly: no gap or kink anywhere along it', await ev(() => { const C = __DDW3.G.volcanoCoaster, p = C.pos, t = C.tan; let gap = 0, kink = 1; for (let i = 1; i < C.N; i++) { gap = Math.max(gap, Math.hypot(p[i * 3] - p[i * 3 - 3], p[i * 3 + 1] - p[i * 3 - 2], p[i * 3 + 2] - p[i * 3 - 1])); kink = Math.min(kink, t[i * 3] * t[i * 3 - 3] + t[i * 3 + 1] * t[i * 3 - 2] + t[i * 3 + 2] * t[i * 3 - 1]); } window.__fk = `largest step ${gap.toFixed(2)} m, sharpest bend ${(Math.acos(Math.min(1, kink)) * 57.3).toFixed(1)}° per step`; return gap < .75 && kink > .99; }), await ev(() => window.__fk));
  const fire = { minY: 1e9, under: 0, rings: 0, said: 0 }; last = -1; stuck = 0;
  for (let n = 0; n < 20000; n++) { const s = await ev(() => { const R = __DDW3.player.ride, F = __DDW3.G.volcanoFork; if (!R || R.type !== 'coaster') return null; const C = R.C, j = Math.floor(R.i);
      return { i: R.i, inFork: j >= F.F && j < F.bB, y: C.pos[j * 3 + 1], uw: C.underW[j] || __DDW3.camera.position.y < -.5 && j >= F.F && j < F.bB, rings: F.rings }; });
    if (!s) break; if (s.inFork) fire.minY = Math.min(fire.minY, s.y); if (s.uw) fire.under = 1; fire.rings = s.rings;
    if (s.i === last) { if (++stuck > 200) break; } else stuck = 0; last = s.i; await sleep(60); }
  check('(build 200) the fire way flies HIGH over the lagoon (never under the water)', fire.minY > 5 && !fire.under, `lowest ${fire.minY.toFixed(1)} m`);
  check('(build 200) the train goes through all three 🔥 fire rings', fire.rings === 3, `${fire.rings} of 3`);
  check('(build 200) ...and comes home to the station on the same track as before', await until(() => !__DDW3.player.ride, null, 60000) && await ev(X => Math.abs(__DDW3.player.x - (X + 83)) < 3, X));
  check('(build 200) after the ride the track is the usual one again (the next ride starts with the choice again)', await ev(() => __DDW3.G.volcanoFork.route === 'water' && __DDW3.G.volcanoCoaster.N === __DDW3.G.volcanoCoaster.inVolc.length && __DDW3.G.volcanoCoaster.flag.indexOf('W') > 0));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
