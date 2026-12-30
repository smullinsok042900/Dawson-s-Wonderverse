// (start-up) WHAT IS STILL MADE AFTER PLAY. A quicker start is only worth it if nothing it leaves out comes back as a stutter:
// this counts the shader programs made, the pictures sent to the graphics chip and the longest frames from her Play tap on.
//   minute:  tap Play the moment it works and hold "right" for a minute (part by part)
//   planets: the first trip to each planet (or --only=moon,mars), then three spots on it
// Desktop, software rendering: never iPhone numbers. Run old and new, one after the other, alone.
// usage: NODE_PATH=$(npm root -g) node tests/perf/after-play.cjs minute|planets [--only=a,b] [--shots=dir] a.html [b.html ...]
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const args = process.argv.slice(2), opt = n => (args.find(a => a.startsWith('--' + n + '=')) || '').slice(n.length + 3), [mode, ...files] = args.filter(a => !a.startsWith('--')), only = opt('only').split(',').filter(Boolean), shots = opt('shots');
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
if (!/^(minute|planets)$/.test(mode || '') || !files.length) { console.log('usage: node tests/perf/after-play.cjs minute|planets [--only=moon,mars] [--shots=dir] a.html [b.html ...]'); process.exit(2); }
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const f of files) { const name = path.basename(path.dirname(path.resolve(f))) + '/' + path.basename(f), ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, userAgent: UA }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { const P = WebGL2RenderingContext.prototype, M = window.__M = { progs: [], pics: 0, px: 0, wait: 0, frames: [], last: 0 }, src = new WeakMap(), nm = new WeakMap();
      const wrap = (k, g) => { const o = P[k]; P[k] = function (...a) { g.call(this, a); return o.apply(this, a); }; };
      wrap('shaderSource', a => { src.set(a[0], (a[1].match(/#define SHADER_NAME (\S+)/) || [])[1] || '?'); }); wrap('attachShader', a => { if (!nm.has(a[0])) nm.set(a[0], src.get(a[1])); }); wrap('linkProgram', a => { M.progs.push(nm.get(a[0])); });
      wrap('texStorage2D', a => { M.pics++; M.px += a[3] * a[4]; }); const g = P.getProgramParameter; P.getProgramParameter = function (...a) { const t = performance.now(), r = g.apply(this, a); M.wait = Math.max(M.wait, performance.now() - t); return r; };
      window.__cut = () => { const f = M.frames.splice(0).sort((a, c) => a - c), r = { progs: M.progs.splice(0), pics: M.pics, mpx: +(M.px / 1e6).toFixed(2), wait: Math.round(M.wait), n: f.length, med: Math.round(f[f.length >> 1] || 0), top: f.slice(-3).reverse().map(Math.round) }; M.pics = M.px = M.wait = 0; return r; };
      const tick = t => { if (M.last) M.frames.push(t - M.last); M.last = t; requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    // the picture of a first visit first (it only fills the caches), then the visit that counts
    await p.goto('file://' + path.resolve(f), { timeout: 600000 }); const ready = () => p.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000, polling: 50 }); await ready(); await sleep(4000); await p.reload({ timeout: 600000 }); await ready();
    await p.evaluate(() => { __DDW3.Sound.on = false; __cut(); }); let sum = { progs: 0, pics: 0, worst: 0 };
    const row = async label => { const r = await p.evaluate(() => __cut()); sum.progs += r.progs.length; sum.pics += r.pics; sum.worst = Math.max(sum.worst, r.top[0] || 0); console.log(`${name} ${label.padEnd(16)} shaders made ${r.progs.length}${r.progs.length ? ' (' + r.progs.join(' ') + ')' : ''} | pictures sent ${r.pics} (${r.mpx} M points) | longest shader wait ${r.wait} ms | frames ${r.n}, middle ${r.med} ms, longest ${r.top.join(' ')}`); };
    const shot = async label => { if (shots) { require('node:fs').mkdirSync(shots, { recursive: true }); await p.screenshot({ path: path.join(shots, `${path.basename(path.dirname(path.resolve(f)))}-${label}.jpg`), type: 'jpeg', quality: 88 }); } };
    await p.locator('#playBtn').tap(); console.log(`${name}: programs at the Play tap ${await p.evaluate(() => __DDW3.renderer.info.programs.length)}`);
    if (mode === 'minute') { await p.keyboard.down('ArrowRight'); for (let s = 0; s < 6; s++) { await sleep(s ? 10000 : 5000); if (!s) { await row('first 5 s'); await sleep(5000); } await row(`to ${s * 10 + 10} s, x ${await p.evaluate(() => Math.round(__DDW3.player.x))}`); } await p.keyboard.up('ArrowRight'); await shot('minute'); }
    else { await p.evaluate(() => { __DDW3.G.adaptFrozen = true; }); await sleep(5000); await row('start'); const places = await p.evaluate(() => __DDW3.G.space.places.map(q => q[0]));
      for (const [i, pl] of places.entries()) { if (only.length && !only.includes(pl)) continue; await p.evaluate(i => { __DDW3.G.space.goTo(i); }, i); await p.waitForFunction(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, { timeout: 240000 }); await sleep(4000); await row(pl + ' arrival'); await shot(pl);
        const B = await p.evaluate(() => __DDW3.G.spaceBounds.slice()); for (const k of [.3, .6, .9]) { await p.evaluate(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.vx = P.vy = 0; P.grounded = true; }, B[0] + (B[1] - B[0]) * k); await sleep(3000); } await row(pl + ' walk'); } }
    console.log(`${name} ALL: shaders made after Play ${sum.progs}, pictures sent ${sum.pics}, longest frame ${sum.worst} ms, page errors ${errs.length}${errs.length ? ' ' + errs[0] : ''}`); await ctx.close(); }
  await b.close(); })().catch(e => { console.log('stopped', e.message); process.exit(1); });
