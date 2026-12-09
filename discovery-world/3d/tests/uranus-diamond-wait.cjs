// (build 270) URANUS'S DIAMOND RAIN: NO LOST DIAMONDS. A diamond she does not catch in the air used to vanish when it reached
// the ground, so catching eight was a race. Now it lands with a little sparkle and waits on the ground, twinkling, until she
// walks over it. With the real keys (e = 🐾 taps the cloud, ◀ ▶ walk): she taps, walks away so most land, they stay on the
// ground, then she walks over them and gets all twelve: "diamond collector!", and the shower is over.
// usage: NODE_PATH=$(npm root -g) node tests/uranus-diamond-wait.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === 'uranus'))); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000);
  const X = await ev(() => __DDW3.G.spaceBounds[0] - 1);
  await ev(x => { __DDW3.player.x = x; }, X + 56); await until(() => !!__DDW3.G.interact.find(i => i.disc === 'diamondrain'), null, 60000); await sleep(1000);
  const gems = () => ev(() => { const out = []; __DDW3.scene.traverse(o => { if (o.isMesh && o.visible && o.geometry.type === 'OctahedronGeometry' && Math.abs(o.geometry.parameters.radius - .16) < 1e-6 && o.parent && o.parent.visible) out.push({ x: +o.position.x.toFixed(2), y: +o.position.y.toFixed(2) }); }); return out; });
  const walkTo = async (x, ms = 30000) => { const t0 = Date.now(); let held = null; while (Date.now() - t0 < ms) { const px = await ev(() => __DDW3.player.x); if (Math.abs(px - x) < .5) break; const want = px < x ? 'ArrowRight' : 'ArrowLeft'; if (want !== held) { if (held) await page.keyboard.up(held); await page.keyboard.down(want); held = want; } await sleep(30); } if (held) await page.keyboard.up(held); };
  await ev(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vx = P.vy = 0; }, X + 62); await sleep(1200);
  await page.keyboard.press('e'); check('real 🐾 under the cloud: the diamonds start to rain', await until(() => { let n = 0; __DDW3.scene.traverse(o => { if (o.isMesh && o.visible && o.geometry.type === 'OctahedronGeometry' && Math.abs(o.geometry.parameters.radius - .16) < 1e-6) n++; }); return n > 0; }, null, 15000));
  await walkTo(X + 47); // walk away (the real ◀) and let them fall
  check('the diamonds she does not catch land on the ground', await until(() => { let n = 0; __DDW3.scene.traverse(o => { if (o.isMesh && o.visible && o.geometry.type === 'OctahedronGeometry' && Math.abs(o.geometry.parameters.radius - .16) < 1e-6 && o.position.y < .4) n++; }); return n >= 4; }, null, 120000));
  const g0 = (await gems()).filter(g => g.y < .4); await sleep(8000); const g1 = (await gems()).filter(g => g.y < .4);
  check('and they stay there, twinkling, waiting for her (they used to vanish)', g0.length >= 4 && g1.length >= g0.length, `${g0.length} then ${g1.length} on the ground 8 s later`);
  for (let n = 0; n < 80; n++) { if (await ev(() => __DDW3.world.disc.has('diamondcatch') && !(__DDW3.G.diamondRain || {}).shower)) break; const all = await gems(), px = await ev(() => __DDW3.player.x); const g = all.filter(q => q.y < 1.5).sort((p, q) => Math.abs(p.x - px) - Math.abs(q.x - px))[0]; if (g) await walkTo(g.x, 20000); else await sleep(500); }
  const R = await ev(() => ({ caught: (__DDW3.G.diamondRain || {}).caught, shower: (__DDW3.G.diamondRain || {}).shower, disc: __DDW3.world.disc.has('diamondcatch') }));
  check('she walks over them with the real ◀ ▶ and gets all twelve: "You are a diamond collector!", and the shower is over', R.caught === 12 && R.disc && !R.shower, JSON.stringify(R));
  await walkTo(X + 62); await page.keyboard.press('e'); check('back under the cloud, a tap starts another shower', await until(() => (__DDW3.G.diamondRain || {}).shower > 0, null, 15000));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
