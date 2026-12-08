// (build 181) OPEN SPACE before/after: old.html vs new.html, rounds alternating; in open space beside Jupiter, Saturn and the
// Moon (where the lost baby stars hide) and at the start; median frame time and draw calls per spot.
// Desktop, software rendering: never iPhone numbers.   usage: NODE_PATH=$(npm root -g) node tests/perf/deep.cjs old.html new.html [rounds]
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const [oldF, newF, R = 2] = process.argv.slice(2); const POS = {}; // (the planets' places, read from the new build: the same in both)
async function run(file) {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true })).newPage(); const ev = (f, a) => page.evaluate(f, a);
  await page.goto('file://' + path.resolve(file) + '?test', { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').tap(); await sleep(1500);
  await ev(() => { const P = __DDW3.player; P.x = 120; P.y = 0; P.z = 0; }); await sleep(500); await ev(() => __DDW3.G.openRocket()); await page.waitForFunction(() => document.querySelector('#rocketPanel.show'), null, { timeout: 10000 });
  const r = await page.locator('#rocketPanel .rkT[data-id=deep]').boundingBox(); await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
  await page.waitForFunction(() => __DDW3.G.deep.active() && __DDW3.player.layer === 'deep', null, { timeout: 120000 }); await sleep(9000);
  const out = {};
  for (const spot of ['start', 'jupiter', 'saturn', 'moon', 'fixit', 'comet', 'hoops']) { // (build 207: 'fixit' looks at Fix-It Station past Mars, 35 m away; the same spot in an older build is empty space)
    if (spot === 'comet') { /* (build 240) in the comet's tail, 20 m behind its head (found the same way in older builds: the ball of radius 4 with its tail glows) */
      await ev(() => { let c = null; __DDW3.scene.traverse(o => { if (!c && o.isGroup && o.children.length >= 8 && o.children[0].geometry && o.children[0].geometry.parameters && o.children[0].geometry.parameters.radius === 4) c = o; }); const s = __DDW3.G.deep._t.bodyPos('sun'); if (!c || !s) return;
        const p = c.getWorldPosition(new __DDW3.THREE.Vector3()), a = p.clone().sub(new __DDW3.THREE.Vector3(s[0], s[1], s[2])).normalize(); __DDW3.G.deep._t.place(p.x + a.x * 20, p.y + 5, p.z + a.z * 20); }); }
    else if (spot === 'hoops') { /* (build 257) behind the first hoop, looking along the trail (the next hoop pulses) */ await ev(() => { const h = __DDW3.G.deep._t.hoops()[0]; __DDW3.G.deep._t.place(h[0] - 40, h[1], h[2] + 10); }); }
    else if (spot === 'fixit') { const m = await ev(() => __DDW3.G.deep._t.bodyPos('mars')); await ev(b => __DDW3.G.deep._t.place(b[0] + 110, b[1] + 18, b[2] + 125), m); }
    else if (spot !== 'start') { const got = await ev(id => __DDW3.G.deep._t.bodyPos ? __DDW3.G.deep._t.bodyPos(id) : null, spot); if (got) POS[spot] = got; const b = POS[spot];
      await ev(b => __DDW3.G.deep._t.place(b[0] + b[3] + 40, b[1] + 8, b[2] + 30), b); }
    await sleep(5000);
    out[spot] = await ev(() => new Promise(res => { const fr = []; let last = performance.now(), calls = 0, n = 0; const R = __DDW3.renderer, t0 = last;
      const f = () => { const t = performance.now(); fr.push(t - last); last = t; calls += R.info.render.calls; n++; if (t - t0 < 5000) requestAnimationFrame(f); else { fr.sort((a, b) => a - b); res({ ms: Math.round(fr[fr.length >> 1]), calls: Math.round(calls / n) }); } }; requestAnimationFrame(f); }));
  }
  await b.close(); return out;
}
(async () => { const A = [], B = []; for (let i = 0; i < R; i++) { B.push(await run(newF)); A.push(await run(oldF)); console.log('round', i + 1, JSON.stringify({ old: A[i], new: B[i] })); }
  console.log('verdict (desktop, software rendering; not iPhone numbers):');
  for (const s of Object.keys(A[0])) { const m = L => Math.round(L.reduce((a, o) => a + o[s].ms, 0) / L.length), c = L => Math.round(L.reduce((a, o) => a + o[s].calls, 0) / L.length), d = m(B) / m(A) - 1;
    console.log(`  deep ${s}: ${m(A)} -> ${m(B)} ms (${d >= 0 ? '+' : ''}${Math.round(d * 100)}%), calls ${c(A)} -> ${c(B)}: ${d > .12 ? 'SLOWER' : d < -.12 ? 'faster' : 'same'}`); } })();
