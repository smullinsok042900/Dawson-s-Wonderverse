// A closed panel leaves nothing behind: once dress-up is closed (quickly, or after dressing), nothing of it is on the
// screen and nothing of it can be tapped, at 844x390 and 896x414 (iPhone 11/12 sideways). While walking about, the same
// holds for every other closed *Panel. (build 307: the 🎲 and 🪞 beside the dress-up menu stuck half out at the left edge.)
// Usage: node tests/dress-closed.cjs [index.html]   (drawn: it saves screenshots/dress-closed-<w>.jpg one second after closing)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let fails = 0;
const check = (name, ok, info) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  — ' + info)); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), render = !/norender/.test(process.env.DDW_FLAGS || '');
  const shots = path.join(__dirname, '..', 'screenshots'); fs.mkdirSync(shots, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [W, H] of [[844, 390], [896, 414]]) {
    const page = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 });
    await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 });
    await page.locator('#playBtn').click(); await sleep(2500);
    // what of the given panels shows on screen (drawn, not hidden, not see-through), and what a tap anywhere on the screen would hit
    const left = sel => page.evaluate(sel => {
      const shown = el => { for (let q = el; q && q !== document.body; q = q.parentElement) { const cs = getComputedStyle(q); if (cs.display === 'none' || +cs.opacity < .05) return false; } return getComputedStyle(el).visibility === 'visible'; };
      const panels = [...document.querySelectorAll(sel)], seen = [], hit = new Set();
      for (const p of panels) for (const el of [p, ...p.querySelectorAll('*')]) { const r = el.getBoundingClientRect(); const w = Math.min(r.right, innerWidth) - Math.max(r.left, 0), h = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
        if (w > 0 && h > 0 && shown(el)) seen.push(`${p.id}>${el.className || el.tagName}@${Math.round(r.left)},${Math.round(r.top)} ${Math.round(w)}x${Math.round(h)}`); }
      for (let x = 2; x < innerWidth; x += 6) for (let y = 2; y < innerHeight; y += 6) { const e = document.elementFromPoint(x, y); const p = e && panels.find(p => p.contains(e)); if (p) hit.add(p.id); }
      return { n: panels.length, seen: seen.slice(0, 6), seenN: seen.length, hit: [...hit] };
    }, sel);
    const closedPanels = '[id$="Panel"]:not(.show):not(.open)';
    let r = await left(closedPanels);
    check(`${W}x${H}: walking about, nothing of a closed panel is on the screen or can be tapped (${r.n} panels)`, r.seenN === 0 && !r.hit.length, JSON.stringify(r));
    // open: the 🎲 and 🪞 are there and can be tapped (so the check above can see them when they are there)
    await page.locator('#dressBtn').click(); await sleep(700);
    const open = await page.evaluate(() => ['.dDice', '.dMirror'].map(c => { const el = document.querySelector('#dressPanel ' + c); if (!el) return c + ' missing'; const r = el.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.left >= 0 && r.right <= innerWidth && e && el.contains(e) ? 'ok' : c + ' not tappable'; }));
    check(`${W}x${H}: dress-up open: the 🎲 and the 🪞 are on the screen and can be tapped`, open.every(s => s === 'ok'), JSON.stringify(open));
    // closed quickly (straight after opening), then one second later
    await page.locator('#dressDone').click(); await sleep(1000);
    r = await left('#dressPanel, #dressMirror');
    check(`${W}x${H}: closed quickly, one second later nothing of dress-up is on the screen or can be tapped`, r.seenN === 0 && !r.hit.length, JSON.stringify(r));
    if (render) await page.screenshot({ path: path.join(shots, `dress-closed-${W}.jpg`), quality: 70 });
    // dressed (🎲 and 🪞 tapped), closed, walking about
    await page.locator('#dressBtn').click(); await sleep(700); await page.locator('#dressPanel .dDice').click(); await sleep(400); await page.locator('#dressPanel .dMirror').click(); await sleep(400);
    await page.locator('#dressDone').click(); await page.keyboard.down('ArrowRight'); await sleep(1000); await page.keyboard.up('ArrowRight');
    r = await left(closedPanels + ', #dressPanel, #dressMirror');
    check(`${W}x${H}: after dressing and closing, walking on: nothing of a closed panel is on the screen or can be tapped`, r.seenN === 0 && !r.hit.length, JSON.stringify(r));
    if (render) await page.screenshot({ path: path.join(shots, `dress-closed-${W}-walk.jpg`), quality: 70 });
    check(`${W}x${H}: no page errors`, !errs.length, errs.join(' | '));
    await page.close();
  }
  await b.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
