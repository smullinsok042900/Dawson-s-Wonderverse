// (build 206) Volcano Island: THE LITTLE CRATER: climb the rocky steps to the rim, hop across the lava on three stepping stones;
// the pretend lava carries her back to the rim she came from; 🐾 on a rim puffs a smoke ring.
// usage: NODE_PATH=$(npm root -g) node tests/volcano-crater.cjs [index.html]  (DDW_FLAGS=\&norender for speed; SHOT=file.jpg for a picture)
const { chromium } = require('playwright'); const path = require('path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? '  — ' + info : ''}`); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(q => q[0] === 'volcano'))); await until(() => __DDW3.player.layer === 'space' && __DDW3.G.space.here() === 'volcano' && !__DDW3.player.ride, null, 240000);
  await ev(() => { const X = __DDW3.G.spaceBounds[0] - 1, P = __DDW3.player; P.x = X + 166; P.y = 0; });
  check('Volcano Island: the little crater is on the path', await until(() => !!__DDW3.G.littleCrater, null, 60000));
  const C = await ev(() => { const C = __DDW3.G.littleCrater; return { cx: C.cx, RIM: C.RIM, LAVA: C.LAVA, IN: C.IN }; });
  const st = () => ev(() => { const P = __DDW3.player, C = __DDW3.G.littleCrater; return { x: P.x - C.cx, y: P.y, g: P.grounded, ride: !!P.ride, from: C.from, crossed: C.crossed, bounced: C.bounced, puffs: C.puffs }; });
  const put = (dx, y = 0) => ev(([dx, y]) => { const P = __DDW3.player; P.x = __DDW3.G.littleCrater.cx + dx; P.y = y; P.vx = P.vy = 0; }, [dx, y]);
  // 1. climb: hold ▶ from the foot of the steps until she is up on the rim
  await put(-16); await ev(() => { window.__said = []; new MutationObserver(() => window.__said.push(document.getElementById('toast').textContent)).observe(document.getElementById('toast'), { childList: true, characterData: true, subtree: true }); }); // (every line the voice says)
  const up = await ev(C => new Promise(res => { const D = __DDW3, L = D.G.littleCrater; D.keys.right = true; const t0 = performance.now();
    const f = () => { const P = D.player; if (P.grounded && Math.abs(P.y - C.RIM) < .05 && P.x - L.cx < -C.IN) { D.keys.right = false; return res(true); } if (performance.now() - t0 > 60000) { D.keys.right = false; return res(false); } requestAnimationFrame(f); }; f(); }), C); // (lets go of ▶ as soon as she is up)
  check('she walks up the rocky steps to the crater\'s rim (holding ▶)', up, JSON.stringify(await st()));
  check('...the voice says she climbed up to the crater', await until(() => window.__said.some(t => t.includes('climbed up to the crater')), null, 3000), (await ev(() => window.__said)).join(' / ').slice(0, 200));
  // 2. walk off the rim into the lava: it carries her back onto the same rim
  await ev(() => { __DDW3.keys.right = true; });
  const fell = await until(() => __DDW3.G.littleCrater.bounced > 0, null, 20000); await ev(() => { __DDW3.keys.right = false; });
  check('walking off the rim, she drops into the (pretend) lava', fell);
  check('...and is carried back up onto the rim she came from (the left), not left in the crater', await until(C => { const P = __DDW3.player, L = __DDW3.G.littleCrater; return !P.ride && Math.abs(P.y - C.RIM) < .1 && P.x - L.cx < -C.IN; }, C, 20000), JSON.stringify(await st()));
  // 3. real hops: ▶ + JUMP from the rim's edge, then from each stone, until she lands on the far side
  const hop = async dir => { const key = dir > 0 ? 'right' : 'left'; await ev(k => { __DDW3.keys[k] = true; }, key); await page.keyboard.press(' '); await until(() => !__DDW3.player.grounded, null, 3000);
    const ok = await until(() => __DDW3.player.grounded || !!__DDW3.player.ride, null, 8000); await ev(k => { __DDW3.keys[k] = false; }, key); await sleep(250); return ok; };
  const cross = async dir => { const landings = []; for (let i = 0; i < 5 && (await st()).crossed === n0; i++) { await hop(dir); await until(() => !__DDW3.player.ride, null, 15000); const s = await st(); landings.push(`${s.x.toFixed(1)}/${s.y.toFixed(1)}`); } return landings; };
  let n0 = 0; await put(-C.IN - .4, C.RIM); await sleep(500); const b0 = (await st()).bounced;
  const l1 = await cross(1), s3 = await st();
  check('hopping (▶ + JUMP) from the rim and the stepping stones, she gets to the far side of the crater', s3.crossed === 1 && s3.x > C.IN, `landings ${l1.join(' ')} → ${JSON.stringify(s3)}`);
  check('...landing on the stepping stones on the way (not one jump over everything)', l1.some(q => { const [x, y] = q.split('/').map(Number); return Math.abs(x) < C.IN && Math.abs(y - (C.RIM - .3)) < .1; }), l1.join(' '));
  check('...without falling into the lava', s3.bounced === b0);
  check('...the voice cheers and it is counted', await until(() => __DDW3.world.disc.has('craterrim'), null, 5000));
  // 4. 🐾 on the rim: a smoke ring
  await put(C.IN + 1, C.RIM); await sleep(400); await ev(() => __DDW3.G.doAction());
  check('🐾 on the rim: the crater puffs a smoke ring', await until(() => __DDW3.G.littleCrater.puffs === 1 && __DDW3.world.disc.has('craterpuff'), null, 5000));
  // 5. back across the other way (◀ + JUMP)
  n0 = 1; await put(C.IN + .4, C.RIM); await sleep(500); const l2 = await cross(-1), s5 = await st();
  check('hopping back the other way (◀ + JUMP) counts as another crossing', s5.crossed === 2 && s5.x < -C.IN, `landings ${l2.join(' ')} → ${JSON.stringify(s5)}`);
  if (process.env.SHOT) { await put(-2, 0); await put(-5.6, C.RIM); await sleep(4000); await page.screenshot({ path: process.env.SHOT, type: 'jpeg', quality: 80 }); }
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
