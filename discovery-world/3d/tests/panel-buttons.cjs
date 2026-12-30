// TOUCH CONTROLS 2: the buttons INSIDE activities and panels are big enough for a five-year-old's finger.
// At the Home Screen app's sizes of iPhone 12 and iPhone 11 held sideways (844 × 390 and 896 × 414) it opens the dress-up
// (every shelf tab), 🎨, 🐾 pets, 🗺️ map, 👫 room, the Nursery, the Adventures, ten learning games, the paint colours and
// the building blocks, and checks for every button she can see:
//   - it is at least 56 px on its shorter side (the paint colours and the blocks: 48 px, so two rows / six columns fit);
//   - a tap at its centre reaches it (nothing covers it);
//   - the panel itself is inside the screen.
// A button scrolled out of its row or list is skipped (a finger scrolls to it first). Grown-ups' controls (⚙️ panel) are
// not checked. DOM only, so it runs with ?norender. Pictures of every panel go to screenshots/panel-*.png.
// usage (from discovery-world/3d): NODE_PATH=$(npm root -g) node tests/panel-buttons.cjs [index.html]   (ONLY=844 / ONLY=896)
// DESKTOP results that imitate a phone, not iPhone results.
const { chromium, devices } = require('playwright'); const path = require('node:path'); const fs = require('node:fs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const FILE = 'file://' + path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')) + '?test' + (process.env.DDW_FLAGS ?? '&norender');
const SHOTS = path.join(__dirname, '..', 'screenshots'); fs.mkdirSync(SHOTS, { recursive: true });
const strip = d => { const { defaultBrowserType, ...o } = d; return o; };
const SIZES = [
  { name: '844x390', ...strip(devices['iPhone 12 landscape']), viewport: { width: 844, height: 390 }, screen: { width: 844, height: 390 }, deviceScaleFactor: 1 },
  { name: '896x414', ...strip(devices['iPhone 11 landscape']), viewport: { width: 896, height: 414 }, screen: { width: 896, height: 414 }, deviceScaleFactor: 1 },
].filter(s => !process.env.ONLY || s.name.includes(process.env.ONLY));
let failed = 0, passed = 0;
const check = (ok, what, info) => { if (ok) passed++; else failed++; console.log((ok ? 'PASS ' : 'FAIL ') + what + (info !== undefined && !ok ? '  — ' + JSON.stringify(info) : '')); };
const SMALL_OK = '.swatch, .blk'; // (48 px: two rows of colours / six columns of blocks must still fit)

async function run(b, size) {
  const { name, ...opts } = size, ctx = await b.newContext(opts), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(FILE, { timeout: 600000 }); await p.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
  await p.locator('#playBtn').tap(); await p.waitForFunction(() => window.__DDW3 && __DDW3.player && __DDW3.G, null, { timeout: 120000 }); await sleep(2500);
  const look = async (label, root, sel = 'button, [role=button], .dItem') => {
    const r = await p.evaluate(([root, sel, SMALL_OK]) => {
      const vis = e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05 || r.width < 1 || r.height < 1) return false; for (let a = e.parentElement; a; a = a.parentElement) { const t = getComputedStyle(a); if (t.display === 'none' || t.visibility === 'hidden') return false; } return true; };
      const R = document.querySelector(root); if (!R || !vis(R)) return null;
      const box = R.getBoundingClientRect(), inside = box.left >= -1 && box.top >= -1 && box.right <= innerWidth + 1 && box.bottom <= innerHeight + 1;
      // the part of the screen where a button is really shown: its scrolling rows / lists clip it
      const shown = e => { const r = e.getBoundingClientRect(); let l = 0, t = 0, rt = innerWidth, bt = innerHeight; for (let a = e.parentElement; a; a = a.parentElement) { const s = getComputedStyle(a); if (/(auto|scroll|hidden)/.test(s.overflow + s.overflowX + s.overflowY)) { const q = a.getBoundingClientRect(); l = Math.max(l, q.left); t = Math.max(t, q.top); rt = Math.min(rt, q.right); bt = Math.min(bt, q.bottom); } } return r.left >= l - 1 && r.top >= t - 1 && r.right <= rt + 1 && r.bottom <= bt + 1; };
      const list = [...R.querySelectorAll(sel)].filter(e => vis(e) && shown(e) && !e.closest('#perfPanel')).map(e => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, top = document.elementFromPoint(x, y);
        return { id: e.id || (e.className + '').split(' ')[0] || e.tagName, lab: (e.getAttribute('aria-label') || e.textContent.trim()).slice(0, 16), w: Math.round(r.width), h: Math.round(r.height), min: e.matches(SMALL_OK) ? 48 : 56, reach: !!top && (top === e || e.contains(top)), by: top && top !== e && !e.contains(top) ? (top.id || (top.className + '').slice(0, 24) || top.tagName) : '' }; });
      return { inside, box: [box.left, box.top, box.right, box.bottom].map(Math.round), list };
    }, [root, sel, SMALL_OK]);
    if (!r) { check(false, `${name} ${label}: it opens`, root); return; }
    await p.screenshot({ path: path.join(SHOTS, `panel-${name}-${label.replace(/[^a-z0-9]+/gi, '-')}.png`) });
    const small = r.list.filter(q => Math.min(q.w, q.h) < q.min - .5), covered = r.list.filter(q => !q.reach);
    check(r.list.length > 0 && !small.length, `${name} ${label}: all ${r.list.length} buttons are big enough for a small finger (56 px; colours and blocks 48)`, small.slice(0, 8));
    check(!covered.length, `${name} ${label}: a tap reaches every button (none covered)`, covered.slice(0, 6));
    check(r.inside, `${name} ${label}: the panel is inside the screen`, r.box);
  };
  const tap = sel => p.locator(sel).first().tap({ timeout: 5000 });
  const closeAll = () => p.evaluate(() => { __DDW3.G.closePanels && __DDW3.G.closePanels(); const mp = document.querySelector('#mpPanel.show .mpX'); if (mp) mp.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); document.getElementById('mpPanel')?.classList.remove('show'); });
  // dress-up: the shelf with every tab
  await tap('#dressBtn'); await sleep(900);
  const tabs = await p.evaluate(() => [...document.querySelectorAll('#dressPanel .dTab')].map(t => t.getAttribute('aria-label')));
  for (const t of tabs) { await p.evaluate(t => { const e = document.querySelector(`#dressPanel .dTab[aria-label="${t}"]`); e.scrollIntoView({ inline: 'center', block: 'nearest' }); }, t); await sleep(150); await tap(`#dressPanel .dTab[aria-label="${t}"]`); await sleep(350); await look('dress-up ' + t, '#dressPanel'); }
  // the round 🎲, 🪞 and ✔ beside the menu: big, on the screen, and none covers another or the menu's own buttons, also with a notch on either side
  for (const inset of ['0px', '47px']) { const F = await p.evaluate(inset => { const d = document.documentElement.style; d.setProperty('--sal', inset); d.setProperty('--sar', inset); const P = document.getElementById('dressPanel'), done = document.getElementById('dressDone'), was = [P.style.cssText, done.style.cssText]; P.style.transition = 'none'; if (inset !== '0px') { P.style.left = `max(8px,${inset})`; done.style.right = `max(14px,${inset})`; }
      const box = q => { const r = q.getBoundingClientRect(); return { n: q.className + (q.id ? '#' + q.id : ''), l: r.left, t: r.top, r: r.right, b: r.bottom }; }, menu = box(P), rounds = [...P.querySelectorAll('.dDice, .dMirror'), done].map(box), all = [menu, ...rounds], hit = [], small = rounds.filter(q => Math.min(q.r - q.l, q.b - q.t) < 70), off = rounds.filter(q => q.l < 0 || q.t < 0 || q.r > innerWidth - parseFloat(inset) + 1 || q.b > innerHeight);
      all.forEach((a, i) => { for (const c of all.slice(i + 1)) if (a.l < c.r && c.l < a.r && a.t < c.b && c.t < a.b) hit.push([a.n, c.n]); }); [P.style.cssText, done.style.cssText] = was; d.removeProperty('--sal'); d.removeProperty('--sar'); return { n: rounds.length, hit, small, off }; }, inset);
    check(F.n === 3 && !F.hit.length && !F.small.length && !F.off.length, `${name} dress-up: the round 🎲, 🪞 and ✔ are at least 70 px, on the screen and clear of the menu and each other (${inset === '0px' ? 'no notch' : 'a notch'})`, F); }
  await tap('#dressDone'); await sleep(700); await closeAll();
  // a pet tile: a tap sends the pet home / brings it along once; a finger that slides on it scrolls and changes nothing
  const petTaps = async () => {
    const k = await p.evaluate(() => { const k = document.querySelector('#petsPanel .mpT').dataset.k; __DDW3.G.expansion.befriend(k); return k; });
    const on = () => p.evaluate(k => [__DDW3.G.expansion.palList().find(q => q.kind === k).follow, document.querySelector(`#petsPanel .mpT[data-k="${k}"]`).classList.contains('on')].join(), k), sel = `#petsPanel .mpT[data-k="${k}"]`;
    await tap(sel); await sleep(600); const a = await on(); await tap(sel); await sleep(600); const b2 = await on();
    check(a === 'false,false' && b2 === 'true,true', `${name} pets: a tap sends a pet home, the next brings it along`, [a, b2]);
    const cdp = await ctx.newCDPSession(p), r = await p.locator(sel).boundingBox(), x = r.x + r.width / 2, y = r.y + r.height * .8, at = y => [{ x, y, id: 1, radiusX: 8, radiusY: 8, force: 1 }];
    const slide = async (y0, y1) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(y0) }); for (let i = 1; i <= 6; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(y0 + (y1 - y0) * i / 6) }); await sleep(30); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(600); };
    await slide(y, y - 70); const top = await p.evaluate(() => document.querySelector('#petsPanel .mpGrid').scrollTop), c = await on();
    check(top > 15 && c === 'true,true', `${name} pets: a finger sliding on a pet scrolls the pets and changes nothing`, [top, c]); await cdp.detach();
  };
  // the panels behind the top buttons
  for (const [btn, panel, label] of [['#styleBtn', '#stylePanel', 'colours (🎨)'], ['#petsBtn', '#petsPanel', 'pets'], ['#mapBtn', '#mapPanel', 'map'], ['#mpBtn', '#mpPanel', 'play together'], ['#nurseryBtn', '#nurseryPanel', 'nursery'], ['#adventureBtn', '#adventurePanel', 'adventures']]) {
    await tap(btn); await sleep(1100); await look(label, panel);
    if (btn === '#petsBtn') await petTaps();
    await closeAll(); await p.evaluate(() => { for (const id of ['nurseryPanel', 'adventurePanel']) { const e = document.getElementById(id); if (e && !e.hidden) { const x = e.querySelector('[aria-label^="Close"], .adventureClose, #nurseryClose, #adventureClose'); if (x) x.click(); } } }); await sleep(500);
  }
  // the paint colours and the building blocks (shown as at the paint wall and the block wall)
  // (the game shows them only while she stands at the wall, so she goes there)
  await p.evaluate(() => { const g = __DDW3.G.paint; __DDW3.teleport((g.x1 + g.x2) / 2); });
  await p.waitForFunction(() => document.getElementById('paintTools').classList.contains('show'), null, { timeout: 30000 }).catch(() => {}); await sleep(600);
  await look('paint colours', '#paintTools', '.swatch, button');
  // (build 305) the colours must never cover what she paints or herself, nor touch the pad and the round buttons
  const clear = async (label, pts) => { const r = await p.evaluate(pts => { const D = __DDW3, P = D.player, bad = [];
    for (const [n, x, y, z] of [...pts, ['her feet', P.x, P.y + .15, P.z], ['her head', P.x, P.y + 1.5, P.z]]) { const s = D.toScreen(x, y, z), e = s.x > 0 && s.x < innerWidth && s.y > 0 && s.y < innerHeight && document.elementFromPoint(s.x, s.y); if (e && e.closest('#paintTools')) bad.push(n); }
    const a = document.getElementById('paintTools').getBoundingClientRect(); for (const q of ['.dpad', '#jumpBtn', '#pawBtn']) { const e = document.querySelector(q); if (!e) { bad.push('no ' + q); continue; } const b = e.getBoundingClientRect(); if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) bad.push('on ' + q); }
    return bad; }, pts); check(!r.length, `${name} ${label}: the paint colours cover neither the picture, nor her, nor the controls`, r); };
  await clear('paint wall', [['wall left', 57.5, 2, -3.2], ['wall right', 63, 2.9, -3.2], ['wall middle', 60.2, 1.6, -3.2]]);
  await p.evaluate(() => __DDW3.teleport(229.6)); await sleep(2500);
  await clear('colouring pictures', [[227.4, 'castle'], [233.6, 'butterfly']].flatMap(([x, n]) => [-2.1, 0, 2.1].flatMap(dx => [1.2, 2.75, 4.3].map(y => [`${n} ${dx},${y}`, x + dx, y, -2.3]))));
  await p.evaluate(() => __DDW3.teleport(208.4 + 6)); // (the block wall: meadow.js BUILD.x0 + half its width)
  await p.waitForFunction(() => document.getElementById('buildTools').classList.contains('show'), null, { timeout: 30000 }).catch(() => {}); await sleep(600);
  await look('building blocks', '#buildTools', '.blk, button');
  // (build 307) while she stands at the middle of the wall the blocks cover none of its 50 squares, nor her, nor the controls
  await sleep(2500); { const r = await p.evaluate(() => { const D = __DDW3, P = D.player, a = document.getElementById('buildTools').getBoundingClientRect(), bad = [], pts = [['her feet', P.x, P.y + .15, P.z], ['her head', P.x, P.y + 1.5, P.z]];
      for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) pts.push([`square ${r + 1} up, ${c + 1} along`, 208.4 + (c + .5) * 1.2, r + .5, -1]); let seen = 0;
      for (const [n, x, y, z] of pts) { const s = D.toScreen(x, y, z); if (s.x < 0 || s.x > innerWidth || s.y < 0 || s.y > innerHeight) continue; seen++; if (s.x > a.left && s.x < a.right && s.y > a.top && s.y < a.bottom) bad.push(n); }
      for (const q of ['.dpad', '#jumpBtn', '#pawBtn', '#upperRight']) { const b = document.querySelector(q).getBoundingClientRect(); if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) bad.push('on ' + q); } return { bad, seen }; });
    check(!r.bad.length && r.seen >= 40, `${name} block wall: the blocks cover neither the wall, nor her, nor the controls`, r); }
  // ten learning games (every third one)
  const acts = await p.evaluate(() => (__DDW3.G.learning.activities || []).map(a => a.id));
  for (const id of acts.filter((_, i) => i % 3 === 0).slice(0, 10)) {
    await p.evaluate(id => { const L = __DDW3.G.learning; L.run(L.activities.find(q => q.id === id)); }, id); await sleep(1500);
    await look('learning game ' + id, '#learn', '.lbtn, .lopt, .lmenuitem'); await p.evaluate(() => __DDW3.G.learning.close()); await sleep(500);
  }
  check(!errs.length, `${name}: no page errors`, errs.slice(0, 3));
  await ctx.close();
}
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const s of SIZES) await run(b, s).catch(e => { failed++; console.log(`FAIL ${s.name}: the test stopped: ${e.message}`); });
  await b.close(); console.log(failed ? `${failed} FAILED, ${passed} passed` : `ALL ${passed} PASSED`); process.exit(failed ? 1 : 0);
})();
