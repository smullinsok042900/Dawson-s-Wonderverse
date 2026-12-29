// THE BUTTON THAT MATTERS NOW (src/ridecue.js), in the real game: on a ride one button glows and a hand points at it, on the
// screen and on that button; it goes when she uses it; the voice never lists several buttons in one line; off the ride
// nothing glows. Real touches.   usage: node tests/ridecue.cjs <index.html>   (W=896 H=414; SHOTDIR= for pictures)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const W = +(process.env.W || 844), H = +(process.env.H || 390), file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
let bad = 0; const check = (n, ok, i = '') => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || !i ? '' : '  — ' + JSON.stringify(i))); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.__said = []; const S = window.speechSynthesis; if (S) { const f = S.speak.bind(S); S.speak = u => { window.__said.push(u.text); return f(u); }; } });
  const ev = (f, a) => p.evaluate(f, a), until = (f, a, ms = 30000) => p.waitForFunction(f, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await p.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await until(() => document.getElementById('loading').classList.contains('done'), null, 600000); await p.locator('#playBtn').tap(); await sleep(2500);
  const cdp = await ctx.newCDPSession(p), T = (type, q) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: Math.round(q.x), y: Math.round(q.y), id: 1 }] : [] });
  const cue = () => ev(() => { const g = [...document.querySelectorAll('.cueGlow')], h = document.getElementById('cueHand'), on = !!h && h.classList.contains('show'), R = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }; return { ids: g.map(e => e.id), btn: g[0] ? R(g[0]) : null, hand: on ? R(h) : null }; });
  const points = async (tag, id) => { check(`${tag}: ${id} glows`, await until(id => { const e = document.querySelectorAll('.cueGlow'); return e.length === 1 && e[0].id === id; }, id, 60000), await cue()); const c = await cue();
    const ok = c.btn && c.hand && c.hand.x < c.btn.x + c.btn.w && c.hand.x + c.hand.w > c.btn.x && c.hand.y < c.btn.y + c.btn.h + 10 && c.hand.y + c.hand.h > c.btn.y - 10 && c.hand.x >= 0 && c.hand.y >= 0 && c.hand.x + c.hand.w <= W && c.hand.y + c.hand.h <= H;
    check(`${tag}: one hand points at it, on the screen`, !!ok, c); if (process.env.SHOTDIR) await p.screenshot({ path: path.join(process.env.SHOTDIR, `cue-${tag.replace(/ /g, '-')}-${W}.png`) }); return c; };
  check('walking about, nothing glows', !(await cue()).ids.length);
  await ev(() => __DDW3.teleport(55, 9.6)); await sleep(1500); await ev(() => __DDW3.G.tapWhale()); await until(() => !!__DDW3.player.ride);
  { const c = await points('the sky whale', 'rightBtn'); if (c.btn) { await T('touchStart', { x: c.btn.x + c.btn.w / 2, y: c.btn.y + c.btn.h / 2 }); check('the sky whale: it goes as soon as she uses it', await until(() => !document.querySelector('.cueGlow') && !document.querySelector('#cueHand.show'), null, 8000), await cue()); await T('touchEnd'); } }
  await ev(() => __DDW3.G.getOff()); await until(() => !__DDW3.player.ride); check('off the ride, nothing glows', await until(() => !document.querySelector('.cueGlow') && !document.querySelector('#cueHand.show'), null, 15000), await cue());
  await ev(() => { const S = __DDW3.G.space; S.goTo(S.places.findIndex(q => q[0] === 'uranus')); }); await until(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, 240000); await sleep(1500);
  { const B = await ev(() => __DDW3.G.spaceBounds); for (let x = B[0] + 20; x < B[1]; x += 25) { if (await ev(() => !!__DDW3.G.interact.find(i => i.disc === 'uranusroll'))) break; await ev(x => { __DDW3.player.x = x; }, x); await sleep(1500); } }
  await ev(() => { const i = __DDW3.G.interact.find(i => i.disc === 'uranusroll'); __DDW3.player.x = i.x; i.run(); }); await until(() => !!__DDW3.player.ride);
  { const c = await points('ice bowling', 'jumpBtn'); if (c.btn) { await T('touchStart', { x: c.btn.x + c.btn.w / 2, y: c.btn.y + c.btn.h / 2 }); await sleep(80); await T('touchEnd'); check('ice bowling: one press rolls the ball and the glow goes', await until(() => !document.querySelector('.cueGlow'), null, 15000), await cue()); } }
  const said = await ev(() => window.__said), many = said.filter(s => [/\bjump\b/i, /[◀▶]|\barrows?\b/i, /\bpaw\b/i, /joystick/i, /\bflag\b/i].filter(r => r.test(s)).length > 1);
  check(`no spoken line names two or more controls (${said.length} lines)`, !many.length, many);
  check('no page errors', !errs.length, errs.slice(0, 3)); console.log(bad ? bad + ' FAILED' : 'all passed'); await b.close(); process.exit(bad ? 1 : 0);
})();
