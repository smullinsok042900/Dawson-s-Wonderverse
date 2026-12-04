// (build 208) THE PLANET HOP on the Sun: the eight planets in order from the Sun, stacked as a zig-zag climb with a golden
// shelf in front of each; landing on a shelf names its planet ("N of 8") and lights the shelf; all eight: the whole Solar
// System; above Neptune a secret: Pluto, the dwarf planet.
// usage: NODE_PATH=$(npm root -g) node tests/sun-planethop.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click();
  // record every line the voice bubble shows
  await ev(() => { window.__said = []; const t = document.getElementById('toast'); new MutationObserver(() => { const s = t.textContent; if (s && window.__said[window.__said.length - 1] !== s) window.__said.push(s); }).observe(t, { childList: true, characterData: true, subtree: true }); });
  const said = re => ev(src => window.__said.some(s => new RegExp(src).test(s)), re.source);
  await ev(() => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(q => q[0] === 'sun'))); await until(() => __DDW3.player.layer === 'space' && __DDW3.G.space.here() === 'sun' && !__DDW3.player.ride, null, 240000);
  check('the Planet Hop is on the Sun: nine planets climbing up (eight in order + Pluto)', await until(() => !!__DDW3.G.sunPlanetHop, null, 60000) && (await ev(() => { const H = __DDW3.G.sunPlanetHop; return H.spots.length === 9 && H.spots.every((s, i) => !i || s.y > H.spots[i - 1].y) && H.names.join() === 'Mercury,Venus,Earth,Mars,Jupiter,Saturn,Uranus,Neptune,Pluto'; })));
  const S = await ev(() => __DDW3.G.sunPlanetHop.spots.map(s => [s.x, s.y]));
  await until(() => window.__said.some(s => /sun sparkles/.test(s)), null, 20000); await sleep(1500); /* (the Sun's own welcome hint first: two lines in one frame would show only the last) */
  // walk up to it: the voice explains
  await ev(x => { const P = __DDW3.player; P.x = x - 3; P.y = 0; P.vy = 0; P.vx = 0; }, S[0][0]);
  check('walking up to it, the voice explains (jump up the planets in order from the Sun)', await until(() => window.__said.some(s => /Planet Hop/.test(s)), null, 20000));
  check('🐾 there says it too', await ev(() => { const it = __DDW3.G.interact.find(q => q.disc === 'sunplanethopfound'); return !!it && it.icon === '🪐'; }));
  // the real controls: jump (space) and hold ▶ / ◀ to hop from the ground onto Mercury, then up onto Venus
  // (like a player: hold the arrow and jump, let go of the arrow once over the shelf; done inside the page, because the
  //  slow test browser would react too late from outside)
  const hop = async (key, target) => { await ev(([key, x]) => new Promise(res => { const kd = (k, c) => window.dispatchEvent(new KeyboardEvent('keydown', { key: k, code: c })), ku = (k, c) => window.dispatchEvent(new KeyboardEvent('keyup', { key: k, code: c }));
      kd(key, key); kd(' ', 'Space'); setTimeout(() => ku(' ', 'Space'), 250); const t0 = performance.now();
      const f = () => { const P = __DDW3.player; if ((key === 'ArrowRight' ? P.x > x - .35 : P.x < x + .35) || /* (reached or passed: a slow frame can step over it) */ performance.now() - t0 > 8000) { ku(key, key); res(); } else requestAnimationFrame(f); }; f(); }), [key, target[0]]);
    return until(([x, y]) => { const P = __DDW3.player; return P.grounded && Math.abs(P.y - y) < .05 && Math.abs(P.x - x) < 1.25; }, target, 15000); };
  await ev(x => { const P = __DDW3.player; P.x = x - 2.2; P.y = 0; P.vy = 0; P.vx = 0; P.grounded = true; }, S[0][0]); await sleep(500);
    check('jumping with ▶ from the ground lands on Mercury\'s shelf: "Mercury! ... 1 of 8!"', await hop('ArrowRight', S[0]) && await until(() => window.__said.some(s => /Mercury.*1 of 8/.test(s)), null, 10000), JSON.stringify(await ev(() => window.__said.slice(-2))));
  check('jumping again with ▶ reaches Venus, one shelf higher: "2 of 8"', await hop('ArrowRight', S[1]) && await until(() => window.__said.some(s => /Venus.*2 of 8/.test(s)), null, 10000), JSON.stringify(await ev(() => window.__said.slice(-2))));
  // the rest of the climb: she lands on each shelf in turn (dropped just above it)
  const landOn = i => ev(([x, y]) => { const P = __DDW3.player; P.x = x; P.y = y + .6; P.vy = 0; P.vx = 0; P.grounded = false; }, S[i]).then(() => until(([y]) => { const P = __DDW3.player; return P.grounded && Math.abs(P.y - y) < .05; }, [S[i][1]], 10000));
  for (let i = 2; i < 7; i++) await landOn(i);
  check('each planet is named as she lands on it, counting up (Earth 3, Mars 4, Jupiter 5, Saturn 6, Uranus 7)', await until(() => ['Earth.*3 of 8', 'Mars.*4 of 8', 'Jupiter.*5 of 8', 'Saturn.*6 of 8', 'Uranus.*7 of 8'].every(r => window.__said.some(s => new RegExp(r).test(s))), null, 10000), JSON.stringify(await ev(() => window.__said.slice(-5))));
  check('the shelves she landed on light up, the others not yet', await ev(() => { const g = __DDW3.G.sunPlanetHop.got; return [0, 1, 2, 3, 4, 5, 6].every(i => g.includes(i)) && !g.includes(7) && !__DDW3.G.sunPlanetHop.done; }));
  await landOn(7);
  check('Neptune, the eighth: "You hopped across the whole Solar System!" (a discovery)', await until(() => __DDW3.G.sunPlanetHop.done && __DDW3.world.disc.has('sunplanethop'), null, 10000) && await said(/whole Solar System/));
  await landOn(8);
  check('above Neptune, the secret: little Pluto, the dwarf planet', await until(() => __DDW3.world.disc.has('sunpluto'), null, 10000) && await said(/dwarf planet/));
  // standing still on one shelf does not repeat it
  const before = await ev(() => window.__said.length); await sleep(1500);
  check('she stays on Pluto\'s shelf (it holds her) and the voice does not repeat', await ev(([y, n]) => __DDW3.player.grounded && Math.abs(__DDW3.player.y - y) < .05 && window.__said.length === n, [S[8][1], before]));
  // back down: she floats down to the golden ground
  await ev(x => { const P = __DDW3.player; P.x = x + 1.7; P.grounded = false; }, S[8][0]); /* (between the shelf columns) */
  check('stepping off the top she floats gently back down to the ground', await until(() => { const P = __DDW3.player; return P.grounded && P.y < .5; }, null, 30000));
  await ev(([x, y]) => { const P = __DDW3.player; P.x = x; P.y = y; P.vy = 0; }, [S[4][0], S[4][1]]); await sleep(3000);
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'sun-planethop.jpg'), type: 'jpeg', quality: 85 });
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
