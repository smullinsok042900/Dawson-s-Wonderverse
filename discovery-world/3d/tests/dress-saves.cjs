// (dress-up expansion) SAVES: a save made by an older build loads unchanged (friend, colour, things worn, the very same body colours;
// no pattern, clothes or eyes); 🎲 gives a new look each time; clothes, eyes, pattern and things worn survive a reload.
// usage: NODE_PATH=$(npm root -g) node tests/dress-saves.cjs old.html index.html   (the old build must have the colours shelf: build 266+)
const { chromium } = require('playwright'); const path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (n, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const [oldF, newF] = process.argv.slice(2).map(f => 'file://' + path.resolve(f) + '?test&norender');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const boot = async f => { await p.goto(f, { timeout: 600000 }); await p.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await p.locator('#playBtn').tap(); await sleep(1500); };
  const tap = sel => p.evaluate(sel => { const el = document.querySelector(sel); if (!el) return false; el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); return true; }, sel);
  const frames = n => p.evaluate(n => new Promise(r => { let k = 0; const f = () => ++k >= n ? r() : requestAnimationFrame(f); requestAnimationFrame(f); }), n);
  const look = () => p.evaluate(() => { const D = __DDW3, k = D.player.creature, P = D.G.me().parts, g = P.mesh.geometry, c = g.attributes.color.array; let s = 0; for (let i = 0; i < c.length; i += 97) s += c[i];
    return { k, style: (D.world.styles || {})[k], wear: JSON.stringify((D.world.wear || {})[k] || {}), worn: Object.entries(P.worn || {}).filter(e => e[1]).map(e => e[0] + ':' + e[1].userData.acc).sort().join(','), colourSum: +s.toFixed(4), verts: g.attributes.position.count,
      patterns: D.world.patterns, clothes: D.world.clothes, eyes: D.world.eyes, patKey: g.userData.patKey || '' }; });
  // 1. build 280 makes a save: Sprout, painted pink, crown + scarf + cape
  await boot(oldF);
  await tap('#dressBtn'); await frames(2); await tap('#dressPanel .dKid[aria-label="sprout"]'); await frames(3);
  await tap('#dressPanel .dTab[aria-label="colours"]'); await frames(1); await tap('#dressPanel .dCol[aria-label="colour #ff6f91"]'); await frames(2);
  for (const [cat, id] of [['hats', 'crown'], ['necklaces', 'scarf'], ['wings', 'cape']]) { await tap(`#dressPanel .dTab[aria-label="${cat}"]`); await frames(1); await tap(`#dressPanel .dItem[aria-label="${id}"]`); await frames(1); }
  await tap('#dressDone'); await p.evaluate(() => __DDW3.save()); await frames(2);
  const before = await look();
  // 2. the new build loads it
  await boot(newF); const after = await look();
  check('an old save loads unchanged in the new build (friend, colour, things worn, body colours identical; no pattern/clothes/eyes)',
    after.k === before.k && after.style === before.style && after.wear === before.wear && after.worn === before.worn && after.colourSum === before.colourSum && !after.patterns && !after.clothes && !after.eyes && !after.patKey, JSON.stringify({ before, after }));
  // 3. 🎲 three times: something changes each time, saved, no errors
  await tap('#dressBtn'); await frames(2); const seen = new Set();
  for (let i = 0; i < 3; i++) { await tap('#dressPanel .dDice'); await frames(3); const l = await look(); seen.add(JSON.stringify([l.style, l.worn, l.patKey])); }
  check('🎲 three times gives three different looks', seen.size === 3, [...seen].join(' | '));
  // 4. a chosen look survives a reload
  await tap('#dressPanel .dTab[aria-label="clothes"]'); await frames(1);
  const cur = await p.evaluate(() => (__DDW3.world.clothes || {}).sprout || {});
  if (cur.skirt !== 'tutu') { await tap('#dressPanel .dItem[aria-label="tutu"]'); await frames(2); }
  await tap('#dressPanel .dTab[aria-label="eyes"]'); await frames(1); await tap('#dressPanel .dItem[aria-label="eyes #30c8e0"]'); await frames(2);
  await tap('#dressDone'); await p.evaluate(() => __DDW3.save()); const set = await look();
  await boot(newF); const back = await look();
  check('clothes, eyes, pattern, colour and things worn survive a reload, and look the same', JSON.stringify(set) === JSON.stringify(back) && back.worn.includes('skirt:tutu') && (back.eyes || {}).sprout === '#30c8e0', JSON.stringify({ set, back }));
  check('no page errors', !errs.length, errs.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
