// (animation pass 2) SMOOTHER, MORE LIFELIKE RIDES, BOAT, ROCKET AND SWIMMING, with the real controls:
//  - the boat: ◀ makes it lean into the turn over several frames (it used to tip the moment the stick moved) and it comes
//    back up softly; she rocks with the boat;
//  - 🤿 into the Deep Reef: she blends into a swimming pose (not the jump pose), lies into the way she swims (▶), kicks
//    her feet, every JUMP (swim up) is one arm stroke, and the swimming pose fades out again back in the boat;
//  - the kart: ▶ pushes her back in her seat as it speeds up, and she tips forward as it slows; small and bounded;
//  - the space rocket: she walks and hops in (she does not glide in sitting), the rocket trembles on the pad, wobbles a
//    little off it and steadies, sways gently coming down, and stands straight at its own size afterwards.
// Looks only: the boat's speed, her swimming speed and the rocket's flight are not changed (checked here too).
// usage: NODE_PATH=$(npm root -g) node tests/animation-rides.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  await page.locator('#playBtn').click(); await page.waitForFunction(() => window.__DDW3 && __DDW3.player && __DDW3.G.anim);
  await ev(() => { __DDW3.world.comfort = { ...(__DDW3.world.comfort || {}), calm: false }; });
  // a recorder inside the page: one sample per frame
  await ev(() => {
    const D = window.__DDW3; window.__rec = { on: false, s: [] };
    const tick = () => { if (__rec.on) { const A = D.G.anim, P = D.player, B = D.G.me().parts.B || {}, R = P.ride, rk = R && R.type === 'rocket' ? D.G.rockets[R.key] : __rec.rk ? D.G.rockets[__rec.rk] : null;
      __rec.s.push({ swim: A.swim, air: A.air, pitch: A.pitch, strokeT: A.strokeT, sit: A.sit, amp: A.amp, lean: A.lean, legL: B.legL ? B.legL.rotation.x : 0, armL: B.armL ? B.armL.rotation.x : 0,
        x: P.x, y: P.y, vx: P.vx, vy: P.vy, layer: P.layer, ride: R ? R.type : '', phase: R ? R.phase || '' : '', roll: R && R.roll != null ? R.roll : 0,
        boat: D.G.ocean && D.G.ocean.state ? D.G.ocean.state() : null, rz: rk ? rk.g.rotation.z : 0, rsy: rk ? rk.g.scale.y : 1, rsy0: rk ? rk.g.userData.sy0 ?? rk.g.scale.y : 1, ry: rk ? rk.g.position.y - rk.baseY : 0 }); }
      requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  const recStart = () => ev(() => { __rec.s = []; __rec.on = true; }), recStop = () => ev(() => { __rec.on = false; return __rec.s; });
  const fx = (v, d = 2) => (typeof v === 'number' ? v.toFixed(d) : String(v));
  const between = (arr, lo, hi) => arr.filter(v => v > lo && v < hi).length;

  // ---- 1. the boat ----
  await ev(() => __DDW3.G.sail('home')); check('sailing the open ocean', await until(() => __DDW3.G.ocean.active(), null, 120000));
  await page.keyboard.down('ArrowUp'); await sleep(1500);
  await recStart(); await page.keyboard.down('ArrowLeft'); await until(() => __rec.s.length > 8, null, 30000); await page.keyboard.up('ArrowLeft'); await until(n => __rec.s.length > n, 16, 30000); let r = await recStop(); await page.keyboard.up('ArrowUp');
  { const rolls = r.map(s => s.roll), steps = rolls.slice(1).map((v, i) => Math.abs(v - rolls[i])), big = Math.max(...rolls.map(Math.abs));
    check('◀ on the boat: she and the boat lean into the turn over several frames (not all at once)', big > .03 && between(rolls.map(Math.abs), .005, big - .002) >= 3 && Math.max(...steps) < .08, `lean up to ${fx(big, 3)}, biggest change in one frame ${fx(Math.max(...steps), 3)}: ${rolls.slice(0, 10).map(v => fx(v, 3)).join(' ')}`);
    check('the boat still sails at its own speed (looks only)', r.some(s => s.boat && s.boat.speed > 3), 'speed ' + fx(Math.max(...r.map(s => (s.boat && s.boat.speed) || 0)), 1)); }

  // ---- 2. 🤿 into the Deep Reef: swimming ----
  await until(() => Math.abs(__DDW3.G.ocean.state().speed || 0) < .05, null, 60000);
  await recStart(); await page.locator('#oceanDive').tap();
  const inReef = await until(() => __DDW3.G.reefOn && __DDW3.player.layer === 'sea' && !__DDW3.player.ride && __DDW3.G.anim.swim > .98, null, 60000); r = await recStop();
  check('🤿 dives her into the reef and she blends into swimming (over several frames)', inReef && between(r.map(s => s.swim), .02, .95) >= 2, `${between(r.map(s => s.swim), .02, .95)} frames in between`);
  check('in the water she is not in the jump pose', r.filter(s => s.layer === 'sea' && s.swim > .9).every(s => s.air < .05), 'air blend up to ' + fx(Math.max(0, ...r.filter(s => s.swim > .9).map(s => s.air))));
  await recStart(); await page.keyboard.down('ArrowRight'); const x0 = await ev(() => __DDW3.player.x); await until(x => __DDW3.player.x > x + 4, x0, 60000); r = await recStop(); await page.keyboard.up('ArrowRight');
  { const s2 = r.filter(s => Math.abs(s.vx) > 2), p = Math.max(0, ...s2.map(s => s.pitch)), legs = s2.map(s => s.legL), kick = legs.length ? Math.max(...legs) - Math.min(...legs) : 0;
    check('▶ in the water: she lies into the way she swims', p > .25 && p < .8, 'body pitched forward up to ' + fx(p) + ' rad');
    check('and kicks her feet', kick > .15, 'leg swing ' + fx(kick) + ' rad');
    const top = Math.max(...r.map(s => Math.abs(s.vx)));
    check('her swimming speed is unchanged (looks only: the reef\'s own 5.4 m/s)', top > 5.3 && top < 5.45, 'top ' + fx(top) + ' m/s'); }
  await until(() => __DDW3.G.anim.strokeT > 1.2, null, 30000);
  await recStart(); const arm0 = await ev(() => __DDW3.G.me().parts.B.armL ? __DDW3.G.me().parts.B.armL.rotation.x : 0); await page.keyboard.press(' ');
  await until(() => __rec.s.some(s => s.strokeT < .3) && __DDW3.G.anim.strokeT > 1.1, null, 30000); r = await recStop();
  { const arms = r.map(s => s.armL), reach = arm0 - Math.min(...arms), between2 = r.filter(s => s.strokeT < 1).length;
    check('JUMP in the water: one arm stroke (reach up and forward, then pull down)', reach > .4 && between2 >= 2, `arm reach ${fx(reach)} rad over ${between2} frames, back to ${fx(arms[arms.length - 1] - arm0)} from rest`); }
  // back to the boat: the swimming pose fades out
  await recStart(); await page.locator('#reefUp').tap(); const back = await until(() => !__DDW3.G.reefOn && __DDW3.G.ocean.active() && __DDW3.G.anim.swim === 0, null, 60000); r = await recStop();
  check('⛵ back in the boat: the swimming pose fades out (it does not stay on)', back, 'swim ' + fx(r.length ? r[r.length - 1].swim : NaN));
  await page.locator('#homeBtn').tap(); await until(() => !__DDW3.G.ocean.active() && __DDW3.player.layer === '' && !__DDW3.player.ride, null, 120000); // (🏠: home again)

  // ---- 3. the kart: pushed back speeding up, tipping forward slowing ----
  await ev(() => { __DDW3.teleport(267); }); await until(() => __DDW3.G.startKart && __DDW3.player.layer === '' && !__DDW3.player.ride, null, 60000);
  await ev(() => __DDW3.G.startKart()); const inKart = await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'kart' && __DDW3.G.anim.sit > .95, null, 30000);
  await recStart(); await page.keyboard.down('ArrowRight'); await until(() => __DDW3.player.ride.v > 9, null, 60000); await page.keyboard.up('ArrowRight'); await page.keyboard.down('ArrowLeft'); await until(() => __DDW3.player.ride.v < 4, null, 60000); await page.keyboard.up('ArrowLeft'); r = await recStop();
  { const leans = r.map(s => s.lean), back = Math.min(...leans), fwd = Math.max(...leans);
    check('the kart: ▶ pushes her back in her seat, slowing tips her forward, and it stays small', inKart && back < -.01 && fwd > .005 && Math.max(...leans.map(Math.abs)) <= .135, `lean from ${fx(back, 3)} to ${fx(fwd, 3)} rad`); }
  await ev(() => __DDW3.G.doAction()); await until(() => !__DDW3.player.ride, null, 20000);

  // ---- 4. the space rocket ----
  await ev(() => { __DDW3.G.expansion.buildNow(686); __DDW3.teleport(__DDW3.G.rockets.earth.x - 4); __rec.rk = 'earth'; });
  await until(() => __DDW3.G.rockets.earth && !__DDW3.player.ride, null, 60000); await sleep(300);
  await recStart(); await ev(() => __DDW3.G.openRocket()); const seatedIn = await until(() => __DDW3.player.ride && __DDW3.player.ride.phase === 'in', null, 60000);
  await page.locator('#rocketPanel .rkT[data-id="moon"]').tap(); await page.locator('#blastBtn').tap({ force: true }); // (the big red button pulses: it is never "stable")
  const landed = await until(() => !__DDW3.player.ride && __DDW3.player.layer === 'space', null, 300000); await until(n => __rec.s.length > n, (await ev(() => __rec.s.length)) + 3, 30000); r = await recStop();
  { const board = r.filter(s => s.phase === 'board'), cnt = r.filter(s => s.phase === 'count'), lift = r.filter(s => s.phase === 'lift'), land = r.filter(s => s.phase === 'land');
    check('she gets into the rocket', seatedIn);
    check('she walks and hops in (not gliding in a sitting pose)', !board.length || board.every(s => s.sit < .5), board.length + ' frames boarding, sitting at most ' + fx(Math.max(0, ...board.map(s => s.sit))));
    check('on the pad the rocket trembles (a little)', !cnt.length || (cnt.some(s => Math.abs(s.rz) > 1e-4) && cnt.every(s => Math.abs(s.rz) <= .0075)), cnt.length + ' frames, tilt up to ' + fx(Math.max(0, ...cnt.map(s => Math.abs(s.rz))), 4));
    check('off the pad it wobbles a little and steadies', lift.every(s => Math.abs(s.rz) <= .035 && s.rsy / s.rsy0 < 1.04 && s.rsy / s.rsy0 > .96), lift.length + ' frames, tilt up to ' + fx(Math.max(0, ...lift.map(s => Math.abs(s.rz))), 3));
    check('it still flies up (the flight is unchanged)', Math.max(0, ...lift.map(s => s.ry)) > 1, 'up to ' + fx(Math.max(0, ...lift.map(s => s.ry)), 1) + ' m in the lift-off frames');
    check('the rocket lands on the new planet and she climbs out', landed);
    check('coming down it sways gently and settles on its legs', land.every(s => Math.abs(s.rz) <= .026 && s.rsy / s.rsy0 >= .955), land.length + ' frames, squash down to ' + fx(Math.min(1, ...land.map(s => s.rsy / s.rsy0)), 3)); }
  const rest = await ev(() => { const out = []; for (const k in __DDW3.G.rockets) { const g = __DDW3.G.rockets[k].g; out.push([k, +g.rotation.z.toFixed(4), +(g.scale.y / (g.userData.sy0 ?? g.scale.y)).toFixed(4)]); } return out; });
  check('afterwards every rocket stands straight at its own size', rest.every(([, z, s]) => z === 0 && s === 1), JSON.stringify(rest));

  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
