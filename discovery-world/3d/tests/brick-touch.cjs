// The brick house for small fingers (src/lego.js), with real touches at the two Home Screen sizes and a pretend notch and
// Home bar: the squares are big, everything is on the screen, a touch between two squares counts, sliding lays a row, and a
// tap anywhere in a column puts the door at the bottom of it.   use: node tests/brick-touch.cjs <index.html>
const { chromium, devices } = require('playwright'); const path = require('node:path');
const sleep = ms => new Promise(r => setTimeout(r, ms)), file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
let bad = 0, n = 0; const check = (what, ok, info) => { n++; if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + what + (ok ? '' : '  ' + JSON.stringify(info))); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [w, h, dev] of [[844, 390, 'iPhone 12 landscape'], [896, 414, 'iPhone 11 landscape']]) {
    const { defaultBrowserType, ...o } = devices[dev], tag = w + '×' + h, errs = [];
    const ctx = await b.newContext({ ...o, viewport: { width: w, height: h }, screen: { width: w, height: h }, deviceScaleFactor: 1 }), p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await p.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await p.locator('#playBtn').tap(); await sleep(2500);
    await p.evaluate(() => { const s = document.documentElement.style; s.setProperty('--sal', '47px'); s.setProperty('--sar', '47px'); s.setProperty('--sab', '21px'); localStorage.removeItem('ddw3-brickhouse'); });
    if (!await p.evaluate(() => !!__DDW3.G.brickHouse)) { await p.evaluate(() => { const S = __DDW3.G.space; S.goTo(S.places.findIndex(q => q[0] === 'toy')); }); await p.waitForFunction(() => __DDW3.G.space.here() === 'toy' && !!__DDW3.G.brickHouse, null, { timeout: 300000 }); await sleep(1500); }
    await p.evaluate(() => __DDW3.G.brickHouse.open()); await sleep(600);
    const lay = await p.evaluate(() => { const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }; return { cells: [...document.querySelectorAll('.brickCell')].map(e => ({ ...R(e), id: e.dataset.r + ',' + e.dataset.c })), tools: [...document.querySelectorAll('.brickTool')].map(e => ({ ...R(e), id: e.dataset.tool })), grid: R(document.getElementById('brickGrid')) }; });
    const all = [...lay.tools, lay.grid], C = (r, c) => lay.cells.find(q => q.id === r + ',' + c), mid = q => ({ x: Math.round((q.l + q.r) / 2), y: Math.round((q.t + q.b) / 2) }), small = Math.min(...lay.cells.map(q => Math.min(q.w, q.h)));
    check(`${tag}: every square is at least 44 px (${small.toFixed(1)})`, lay.cells.length === 84 && small >= 44, small);
    check(`${tag}: every tool button is at least 56 px`, lay.tools.length === 10 && lay.tools.every(q => Math.min(q.w, q.h) >= 56), lay.tools);
    check(`${tag}: the wall and the tools are clear of the notch and the Home bar`, all.every(q => q.l >= 46 && q.r <= w - 46 && q.t >= 0 && q.b <= h - 20), all.filter(q => !(q.l >= 46 && q.r <= w - 46 && q.t >= 0 && q.b <= h - 20)));
    const cdp = await ctx.newCDPSession(p), T = (type, q) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ ...q, id: 1 }] : [] }), tap = async q => { await T('touchStart', q); await sleep(50); await T('touchEnd'); await sleep(150); };
    const tool = id => tap(mid(lay.tools.find(q => q.id === id))), grid = () => p.evaluate(() => __DDW3.G.brickHouse.grid()), at = (g, r, c) => g[r * 12 + c];
    await tool('2'); await tap(mid(C(3, 5))); let g = await grid(); check(`${tag}: a tap lays one brick in that square`, at(g, 3, 5) === 2 && g.filter(v => v).length === 1, g);
    const gap = { x: Math.round((C(5, 2).r + C(5, 3).l) / 2), y: mid(C(5, 2)).y }; await tap(gap); g = await grid(); check(`${tag}: a touch between two squares lays a brick in one of them`, (at(g, 5, 2) === 2) !== (at(g, 5, 3) === 2) && g.filter(v => v).length === 2, g);
    await tool('1'); await T('touchStart', mid(C(1, 0))); for (let c = 1; c < 12; c++) { await T('touchMove', mid(C(1, c))); await sleep(40); } await T('touchEnd'); await sleep(200); g = await grid();
    check(`${tag}: sliding along a row lays the whole row and nothing else`, g.slice(12, 24).every(v => v === 1) && g.filter(v => v).length === 14, g);
    await tool('8'); await tap(mid(C(6, 7))); g = await grid(); check(`${tag}: with the door, a tap at the very top of a column puts it at the bottom there`, at(g, 0, 7) === 8 && at(g, 1, 7) === 8 && g.filter(v => v === 8).length === 2, g);
    await tool('3'); await T('touchStart', mid(C(0, 5))); for (const c of [6, 7, 8, 9]) { await T('touchMove', mid(C(0, c))); await sleep(40); } await T('touchEnd'); await sleep(200); g = await grid();
    check(`${tag}: sliding across the door does not take it away`, at(g, 0, 7) === 8 && at(g, 1, 7) === 8 && [5, 6, 8, 9].every(c => at(g, 0, c) === 3), g);
    if (process.env.SHOTDIR) await p.screenshot({ path: path.join(process.env.SHOTDIR, `bricks-${w}.png`) });
    await tool('done'); await sleep(500); check(`${tag}: ✅ closes it and her house stands there with its door`, await p.evaluate(() => getComputedStyle(document.getElementById('brickPanel')).display === 'none' && !__DDW3.G.activityOpen && __DDW3.G.brickHouse.built() > 14));
    check(`${tag}: no page errors`, !errs.length, errs.slice(0, 3)); await ctx.close();
  }
  await b.close(); console.log(bad ? `${bad} of ${n} FAILED` : `all ${n} passed`); process.exit(bad ? 1 : 0);
})();
