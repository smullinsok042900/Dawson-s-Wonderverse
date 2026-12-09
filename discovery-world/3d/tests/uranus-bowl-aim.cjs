// (build 239) URANUS BOWLING: AIM THE ROLL. 🐾 at the ball and she crouches behind it; a glowing arrow sweeps across the lane;
// ▲ ▼ move it (then it stays put), JUMP rolls the ball along it. The ball knocks only the pins it really meets (and a falling
// pin topples the pins right behind it): down the middle is a STRIKE; at the edge only two or three fall and the voice says
// roll again; the next roll can clear the rest (no losing). Left alone, it waits for her (build 270); ◀ ▶ walk away. Real keys.
// usage: NODE_PATH=$(npm root -g) node tests/uranus-bowl-aim.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), drawn = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'uranus'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  await ev(x => { __DDW3.player.x = x; }, X + 42); check('the bowling ball and its aiming arrow are on Uranus', await until(() => !!__DDW3.G.uranusBowl && !!__DDW3.G.interact.find(i => i.disc === 'uranusroll'), null, 60000)); await sleep(1000);
  const bx = () => ev(() => __DDW3.G.interact.find(i => i.disc === 'uranusroll').x), home = await bx();
  const pinsDown = () => ev(() => { let m = null; __DDW3.scene.traverse(o => { if (o.isInstancedMesh && o.count === 5 && o.geometry.type === 'LatheGeometry') m = o; }); if (!m) return -1; const M = new __DDW3.THREE.Matrix4(), e = new __DDW3.THREE.Euler(), q = new __DDW3.THREE.Quaternion(), p = new __DDW3.THREE.Vector3(), s = new __DDW3.THREE.Vector3(); let n = 0; for (let i = 0; i < 5; i++) { m.getMatrixAt(i, M); M.decompose(p, q, s); e.setFromQuaternion(q); if (Math.abs(e.z) > 1) n++; } return n; });
  for (let n = 0, last = -1, same = 0; n < 60 && same < 4; n++) { const c = await ev(() => __DDW3.renderer.info.programs.length); same = c === last ? same + 1 : 0; last = c; await sleep(1000); }
  const progs0 = await ev(() => __DDW3.renderer.info.programs.map(p => p.cacheKey));
  const start = async () => { await ev(x => { const P = __DDW3.player; P.ride = null; P.x = x - 1.5; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, home); await sleep(600); await page.keyboard.press('e'); return until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'bowlaim', null, 20000); };
  const aimTo = async target => { let held = null; const t0 = Date.now(); while (Date.now() - t0 < 60000) { const a = await ev(() => __DDW3.G.uranusBowl.aim), want = Math.abs(a - target) < .12 ? null : a > target ? 'ArrowUp' : 'ArrowDown';
      if (want !== held) { if (held) await page.keyboard.up(held); if (want) await page.keyboard.down(want); held = want; } if (!want) break; await sleep(40); } if (held) await page.keyboard.up(held); };
  const settle = () => until(h => { const B = __DDW3.G.interact.find(i => i.disc === 'uranusroll'); return Math.abs(B.x - h) < .05 && !__DDW3.player.ride; }, home, 120000);
  // 1) real 🐾: she crouches behind the ball; the arrow sweeps by itself
  check('real 🐾 at the ball: she crouches to aim and the arrow sweeps across the lane', await start() && await until(() => Math.abs(__DDW3.G.uranusBowl.aim) > .3, null, 20000));
  // 2) aimed at the edge with the real ▲ ▼, then the real JUMP: only some pins fall, "roll again"
  await aimTo(1.05); const a1 = await ev(() => __DDW3.G.uranusBowl.aim); await sleep(1500); const held1 = await ev(() => __DDW3.G.uranusBowl.aim);
  check('▲ ▼ move the arrow and then it stays where she put it', Math.abs(held1 - a1) < .05 && a1 > .9, a1.toFixed(2) + ' then ' + held1.toFixed(2));
  await page.keyboard.press(' '); await until(h => __DDW3.G.interact.find(i => i.disc === 'uranusroll').x > h + 37.5, home, 90000); await sleep(2500); const d1 = await pinsDown();
  check('rolled at the edge with the real JUMP, it knocks only the pins it meets (not a strike)', d1 >= 1 && d1 < 5 && !(await ev(() => __DDW3.world.disc.has('uranusstrike'))), d1 + ' down');
  await settle(); const left = await pinsDown();
  // 3) the next roll down the middle clears the rest: "all the pins down" (no losing)
  await start(); await aimTo(0); await page.keyboard.press(' '); await until(() => __DDW3.G.uranusBowl.spares >= 1, null, 90000); const s2 = await ev(() => ({ ...__DDW3.G.uranusBowl }));
  check('the next roll down the middle knocks the rest: "all the pins down!"', s2.spares === 1 && s2.strikes === 0, left + ' were down; ' + JSON.stringify(s2));
  await settle(); check('the ball rolls home and the pins stand up again', await until(() => true) && (await pinsDown()) === 0 || await until(() => true) && (await (async () => { await sleep(4000); return (await pinsDown()) === 0; })()));
  // 4) down the middle from a full set of pins: STRIKE
  await start(); await aimTo(0); let shot = false; await page.keyboard.press(' ');
  const st = await until(() => __DDW3.world.disc.has('uranusstrike'), null, 90000); await sleep(1500); const d3 = await pinsDown();
  if (drawn && !shot) { shot = true; await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'uranus-bowl-aim.jpg'), type: 'jpeg', quality: 85 }); }
  check('aimed down the middle with ▲ ▼ and rolled with JUMP: all five pins: STRIKE!', st && d3 === 5 && (await ev(() => __DDW3.G.uranusBowl.strikes)) === 1, d3 + ' down');
  // 5) (build 270) left alone, it waits for her (it used to roll by itself after 6 s); the voice reminds her; ◀ walks away
  await settle(); await sleep(4000); await start(); const r0 = await ev(() => __DDW3.G.uranusBowl.rolls);
  const waited = await until(() => { const R = __DDW3.player.ride; return !!(R && R.type === 'bowlaim' && R.t > 10 && R.hinted); }, null, 120000);
  const still = await ev(h => Math.abs(__DDW3.G.interact.find(i => i.disc === 'uranusroll').x - h) < .05, home);
  check('left alone for ten seconds, the ball waits for her (no roll by itself) and the voice reminds her', waited && still);
  await page.keyboard.down('ArrowLeft'); const off = await until(() => !__DDW3.player.ride, null, 20000); await page.keyboard.up('ArrowLeft'); await sleep(1500);
  const after = await ev(h => ({ rolls: __DDW3.G.uranusBowl.rolls, home: Math.abs(__DDW3.G.interact.find(i => i.disc === 'uranusroll').x - h) < .05, ride: !!__DDW3.player.ride }), home);
  check('the real ◀ walks her away without rolling (never stuck)', off && after.rolls === r0 && after.home && !after.ride, JSON.stringify(after));
  if (drawn) { const fresh = await ev(k => __DDW3.renderer.info.programs.map(p => p.cacheKey).filter(c => !k.includes(c)).map(c => c.slice(0, 60)), progs0); check('the aiming arrow makes no new shader (no freeze)', fresh.length === 0, fresh.join(' | ')); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
