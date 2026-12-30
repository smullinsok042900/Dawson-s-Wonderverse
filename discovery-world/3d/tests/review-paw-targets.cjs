// (build 274, the whole-game review) 🐾 TARGETS THAT COULD NEVER BE REACHED, and the Mercury crater camera. The audit
// (tools/audit-world.cjs) found things standing exactly on top of each other, so the real 🐾 always picked the other one:
// the cove's treasure map (under the alien), the moon buggy (under a pet), Mercury's day/night dome and Sun (under two
// friends); the jungle's first vine had a second tap action that replaced the swing; Mercury's crater camera stayed on the
// crater while she walked out of the picture. Each check uses the real keys (🐾 = E, ◀ ▶) or a real tap.
// usage: NODE_PATH=$(npm root -g) node tests/review-paw-targets.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const getOff = require('./getoff-helper.cjs');
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  const go = async id => { await ev(id => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === id)), id); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000); await sleep(1500); return ev(() => __DDW3.G.spaceBounds[0] - 1); };
  const put = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = y; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, [x, y]);
  const pawAt = async (x, disc) => { await put(x); await sleep(1500); await page.keyboard.press('e'); return until(d => __DDW3.world.disc.has(d), disc, 8000); };
  // the moon buggy and Rocky (each used to be hidden under something else)
  let X = await go('moon');
  await put(X + 300); await sleep(2500);
  check('Moon: the real 🐾 by the moon buggy starts it (a pet used to stand on it)', await pawAt(X + 304, 'moonbuggy'));
  await put(X + 35); await sleep(2500);
  await put(X + 35); await sleep(1500); await page.keyboard.press('e');
  check('Moon: the real 🐾 by Rocky greets Rocky, who runs off to play catch (it used to stand on the alien)', await until(() => { let ok = false; __DDW3.scene.traverse(o => { const c = o.userData.life; if (c && c.kind === 'rocky' && (c.run > 0 || c.act > 0)) ok = true; }); return ok; }, null, 8000));
  // Mercury: the day/night dome and the Sun, and the crater camera
  X = await go('mercury');
  const greeted = kind => until(k => { let ok = false; __DDW3.scene.traverse(o => { const c = o.userData.life; if (c && c.kind === k && c.act > 0) ok = true; }); return ok || __DDW3.world.disc.has('pet_' + k); }, kind, 8000);
  await put(X + 51); await sleep(1500); await page.keyboard.press('e');
  check('Mercury: the real 🐾 reaches the pet Quartzkit (it used to stand on the day/night dome, which always won)', await greeted('quartzkit'));
  await put(X + 65); await sleep(1500); await page.keyboard.press('e');
  check('Mercury: the real 🐾 reaches Sunny (it used to stand on the Sun, which always won)', await greeted('sunny'));
  check('Mercury: the day/night dome still answers the real 🐾', await pawAt(X + 44, 'mercurynight'));
  await ev(() => { __DDW3.G.mercuryCraterSeen = 0; __DDW3.G.camOverride = null; }); await put(X + 20); await sleep(1500);
  const t0 = await page.waitForFunction(() => __DDW3.G.camOverride && __DDW3.G.camOverride.overlook && performance.now(), null, { timeout: 10000, polling: 20 }).then(h => h.jsonValue(), () => 0);
  check('Mercury: walking up to the crater shows it (the camera reveal)', t0 > 0);
  await page.keyboard.down('ArrowLeft'); await until(x => __DDW3.player.x < x, X + 13, 15000); await page.keyboard.up('ArrowLeft');
  const t1 = await page.waitForFunction(() => !__DDW3.G.camOverride && performance.now(), null, { timeout: 10000, polling: 20 }).then(h => h.jsonValue(), () => 1e9);
  check('Mercury: walking on (real ◀) brings the camera back to her well before the 6 seconds are up', t1 - t0 < 3500, Math.round(t1 - t0) + ' ms');
  // the cove's treasure map
  X = await go('cove');
  check('Cove: the real 🐾 at the post reads the treasure map (it used to greet the alien standing there)', await pawAt(X + 34, 'treasuremap'));
  // the jungle's first vine: a real tap grabs it
  X = await go('jungle'); await put(X + 30); await sleep(2500);
  const tapped = await ev(X => { const o = __DDW3.G.taps.find(t => { let hit = false; t.traverse(m => { if (m.isMesh && m.userData.tap && Math.abs(m.getWorldPosition(new __DDW3.THREE.Vector3()).x - (X + 32)) < .5 && m.getWorldPosition(new __DDW3.THREE.Vector3()).y > 5) hit = true; }); return hit; }); if (!o) return false; let f = null; o.traverse(m => { if (m.isMesh && m.userData.tap) f = m.userData.tap; }); f(); return true; }, X);
  check('Jungle: tapping the first vine grabs it (its tap used to only say a fact)', tapped && await until(() => __DDW3.player.ride && __DDW3.player.ride.type === 'vine', null, 5000));
  check('Jungle: and the vine fact is still said on the first grab', await until(() => __DDW3.world.disc.has('vines'), null, 5000));
  // the volcano island's telescope: the 🐾 reaches it from 3 m away, but it used to stop at once (more than 2 m from the eyepiece)
  X = await go('volcano'); await put(X + 135); await sleep(2500); await until(() => !!__DDW3.G.interact.find(i => i.action === 'Look at the volcano'), null, 60000);
  await put(X + 141.4, 7); await sleep(1500);
  const tapped2 = await ev(X => { const o = __DDW3.G.taps.find(t => { let hit = false; t.traverse(m => { if (m.isMesh && m.userData.tap) { const w = m.getWorldPosition(new __DDW3.THREE.Vector3()); if (Math.abs(w.x - (X + 138)) < .3 && Math.abs(w.y - 8) < .3) hit = true; } }); return hit; }); if (!o) return false; let f = null; o.traverse(m => { if (m.isMesh && m.userData.tap) f = m.userData.tap; }); f(); return true; }, X);
  await sleep(1500);
  check('Volcano island: tapping the telescope from the far end of the lookout starts it and it stays on (it used to stop at once)', tapped2 && await ev(() => !!(__DDW3.G.scope && __DDW3.G.scope.on)));
  { const g = await getOff(page); check('JUMP leaves her on the ride, and the big flag button is there to tap', g.ok, JSON.stringify(g)); } check('and 🏁 stops looking', await until(() => !__DDW3.player.ride && !__DDW3.G.camOverride, null, 10000));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
