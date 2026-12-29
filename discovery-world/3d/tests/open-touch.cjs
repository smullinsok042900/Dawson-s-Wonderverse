// OPEN SPACE AND THE OCEAN FOR SMALL HANDS, with real touches at both Home Screen sizes, a pretend notch and Home bar:
// no picture button covers another one, JUMP, 🐾, the pad or the top buttons, and all are on the screen; a tap on a planet
// flies there and the arrows take over at once; JUMP hops the rocket up.
// usage: node tests/open-touch.cjs <index.html>
const { chromium, devices } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')); let bad = 0; const check = (n, ok, i) => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || i === undefined ? '' : '  — ' + JSON.stringify(i))); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [w, h, dev] of [[844, 390, 'iPhone 12 landscape'], [896, 414, 'iPhone 11 landscape']]) { const { defaultBrowserType, ...o } = devices[dev], tag = w + '×' + h, errs = [];
    const ctx = await b.newContext({ ...o, viewport: { width: w, height: h }, screen: { width: w, height: h }, deviceScaleFactor: 1 }), p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    const ev = (f, a) => p.evaluate(f, a), until = (f, a, ms = 30000) => p.waitForFunction(f, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
    await p.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await until(() => document.getElementById('loading').classList.contains('done'), null, 600000); await p.locator('#playBtn').tap(); await sleep(2500);
    await ev(() => { const s = document.documentElement.style; s.setProperty('--sal', '47px'); s.setProperty('--sar', '47px'); s.setProperty('--sab', '21px'); });
    const cdp = await ctx.newCDPSession(p), tap = async q => { const t = Date.now() / 1000, pt = [{ x: Math.round(q.x), y: Math.round(q.y), id: 1 }]; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt, timestamp: t }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [], timestamp: t + .08 }); };
    // every button that can be there at the same time, all shown
    const layout = async (name, sel, together) => { const L = await ev(([sel, together]) => { const was = [...document.querySelectorAll(sel)].map(e => [e, e.style.display]); for (const [e] of was) e.style.display = together.includes(e.id) ? '' : 'none';
        const vis = e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 1; }, R = e => { const r = e.getBoundingClientRect(); return { id: e.id || e.className, l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) }; };
        const mine = was.map(q => q[0]).filter(vis).map(R), rest = [document.querySelector('.dpad'), ...document.querySelectorAll('#jumpBtn, #pawBtn, #coasterSkip, #top button, #top .pill')].filter(vis).map(R); for (const [e, d] of was) e.style.display = d; return { mine, rest }; }, [sel, together]);
      const hit = (a, c) => a.l < c.r - 1 && c.l < a.r - 1 && a.t < c.b - 1 && c.t < a.b - 1, clash = []; L.mine.forEach((a, i) => { for (const c of [...L.mine.slice(i + 1), ...L.rest]) if (hit(a, c)) clash.push([a, c]); });
      check(`${tag}: ${name}: no button covers another`, L.mine.length === together.length && !clash.length, { n: L.mine.length, clash }); const out = L.mine.filter(q => q.r > w - 46 || q.b > h - 20 || q.t < 0); check(`${tag}: ${name}: all clear of the notch and the Home bar`, !out.length, out); };
    await ev(() => { const P = __DDW3.player; P.x = 120; P.y = 0; P.z = 0; }); await sleep(500); await ev(() => __DDW3.G.openRocket()); await until(() => document.querySelector('#rocketPanel.show'), null, 15000);
    await p.locator('#rocketPanel .rkT[data-id=deep]').tap(); await until(() => __DDW3.G.deep.active() && __DDW3.player.layer === 'deep', null, 180000); await sleep(1500);
    await layout('in the rocket by a planet', '#deepHud .deepBtn', ['deepMap', 'deepWalk', 'deepLand', 'deepRise', 'deepSink']); await layout('in the rocket at Star Station', '#deepHud .deepBtn', ['deepMap', 'deepWalk', 'deepDock', 'deepInside', 'deepRise', 'deepSink']); await layout('floating outside', '#deepHud .deepBtn', ['deepMap', 'deepWalk', 'deepDown']);
    if (process.env.SHOTDIR) await p.screenshot({ path: path.join(process.env.SHOTDIR, `space-${w}.png`) });
    const y0 = await ev(() => __DDW3.G.deep.state().y); await p.locator('#jumpBtn').tap(); check(`${tag}: JUMP hops the rocket up`, await until(y => __DDW3.G.deep.state().y > y + 3, y0, 60000), [y0, await ev(() => __DDW3.G.deep.state().y)]);
    // a planet somewhere on the picture, not under a button
    const see = () => ev(() => { const D = __DDW3, cv = document.getElementById('game'), near = D.G.deep.state().near, out = []; for (const id of ['sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']) { if (id === near) continue; /* (she is there already) */ const at = D.G.deep._t.screen(id); if (at && at.x > 60 && at.x < innerWidth - 60 && at.y > 20 && at.y < innerHeight - 40 && document.elementFromPoint(at.x, at.y) === cv && D.G.deep._t.targetAt(at.x, at.y) === id) out.push({ id, ...at }); } return out[0] || null; });
    let spot = await see(); for (let i = 0; i < 80 && !spot; i++) { await p.keyboard.down('ArrowLeft'); await sleep(120); await p.keyboard.up('ArrowLeft'); await sleep(900); spot = await see(); } // (she turns a little at a time until a planet she is not at is on the picture, and stops)
    check(`${tag}: a planet can be seen to tap`, !!spot, spot); if (spot) { await tap(spot); check(`${tag}: a tap on ${spot.id} flies the rocket there`, await until(id => __DDW3.G.deep.state().auto === id, spot.id, 15000), await ev(() => __DDW3.G.deep.state().auto));
      await p.keyboard.down('ArrowLeft'); check(`${tag}: the arrows take over at once`, await until(() => __DDW3.G.deep.state().auto === null, null, 15000)); await p.keyboard.up('ArrowLeft'); }
    // the ocean, from the beach boat
    await ev(() => { __DDW3.G.deep.leave && __DDW3.G.deep.leave(); __DDW3.player.ride = null; __DDW3.player.layer = ''; }); await ev(() => __DDW3.G.ocean.enter()); const sea = await until(() => __DDW3.player.layer === 'ocean' && __DDW3.G.ocean.active(), null, 180000); check(`${tag}: out on the ocean`, sea); await sleep(1200);
    if (sea) await layout('on the ocean by an island', '#oceanHud .deepBtn', ['oceanMap', 'oceanLand', 'oceanDive']);
    check(`${tag}: no page errors`, !errs.length, errs.slice(0, 3)); await ctx.close(); }
  await b.close(); console.log(bad ? bad + ' FAILED' : 'all passed'); process.exit(bad ? 1 : 0);
})();
