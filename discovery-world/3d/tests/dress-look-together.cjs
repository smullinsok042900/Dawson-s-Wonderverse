// Play Together: friends see her LOOK (colour, pattern, eye colour, clothes), not just the things she wears. Three
// independent browsers in one room (the local test relay, in its strict mode: it refuses what firebase-rules.json refuses):
//   A (this build) plays Pip in pink with stars, blue eyes, a dress, a tutu, sneakers and a crown;
//   B (this build) plays Pip in the same pink with SPOTS: on B's screen A looks exactly like that, and B keeps her spots
//     (the same shape and colour in another look never repaints her), with no more draws than A's own character;
//   C (an OLDER game, given as the second file) still sees A as Pip in the crown, with no page errors.
// Then A changes her pattern and B sees the change.
// usage: NODE_PATH=$(npm root -g) node tests/dress-look-together.cjs index.html older.html   (desktop, software rendering)
const { chromium } = require('playwright'); const path = require('path'); const { start } = require('./mp-relay.cjs');
let fail = 0; const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? '  — ' + info : ''}`); if (!ok) fail++; };
(async () => {
  const PORT = 18797, relay = start(PORT, { strict: true });
  const [newF, oldF] = [process.argv[2] || path.join(__dirname, '..', 'index.html'), process.argv[3]].map(f => f && path.resolve(f));
  if (!oldF) { console.log('usage: node tests/dress-look-together.cjs index.html older.html'); process.exit(2); }
  const flags = process.env.DDW_FLAGS || '';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const open = async file => { const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage(); p.setDefaultTimeout(120000); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.goto(`file://${file}?test${flags}&mp=ws://127.0.0.1:${PORT}`, { timeout: 300000 }); await p.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await p.locator('#playBtn').tap();
    await p.waitForFunction(() => window.__DDW3 && __DDW3.G && __DDW3.G.me && __DDW3.G.me(), null, { timeout: 120000 }); return p; };
  const until = (p, fn, arg, ms = 60000) => p.waitForFunction(fn, arg, { timeout: ms, polling: 200 }).then(() => true, () => false);
  const frames = (p, n) => p.evaluate(n => new Promise(r => { let k = 0; const f = () => ++k >= n ? r() : requestAnimationFrame(f); requestAnimationFrame(f); }), n);
  const tap = async (p, sel) => { const ok = await p.evaluate(sel => { const el = document.querySelector(sel); if (!el) return false; el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); return true; }, sel); if (!ok) console.log('  (missing: ' + sel + ')'); await frames(p, 2); return ok; };
  const A = await open(newF), B = await open(newF), C = await open(oldF);
  // everyone into one room (A makes it, B and C type its four pictures)
  await A.locator('#mpBtn').tap(); await A.locator('#mpPanel .mpBig[data-a=create]').tap();
  const room = await A.evaluate(() => new Promise(res => { const f = () => __DDW3.G.mp.room ? res(__DDW3.G.mp.room) : setTimeout(f, 100); f(); }));
  for (const p of [B, C]) { await p.locator('#mpBtn').tap(); await p.locator('#mpPanel .mpBig[data-a=join]').tap(); for (const i of [...room].map(ch => 'ABCDEFGHJKMN'.indexOf(ch))) await p.locator(`#mpPanel .mpKey[data-k="${i}"]`).tap(); }
  check('all three are in one room', await until(A, () => __DDW3.G.mp.others.size === 2) && await until(B, () => __DDW3.G.mp.others.size === 2) && await until(C, () => __DDW3.G.mp.others.size === 2));
  for (const p of [A, B, C]) await p.evaluate(() => { const pn = document.getElementById('mpPanel'); pn && pn.classList.remove('show'); });
  const aId = await A.evaluate(() => __DDW3.G.mp._id());
  // A dresses Pip up; B gives her own Pip the same pink with spots
  const dress = async (p, steps) => { await tap(p, '#dressBtn'); await tap(p, '#dressPanel .dKid[aria-label="pip"]'); for (const [tab, item] of steps) { await tap(p, `#dressPanel .dTab[aria-label="${tab}"]`); await tap(p, `#dressPanel [aria-label="${item}"]`); } await tap(p, '#dressDone'); };
  await dress(A, [['colours', 'colour #ff6f91'], ['patterns', 'pattern stars'], ['eyes', 'eyes #2f6fff'], ['clothes', 'dress'], ['clothes', 'tutu'], ['clothes', 'sneakers'], ['hats', 'crown']]);
  await dress(B, [['colours', 'colour #ff6f91'], ['patterns', 'pattern spots']]);
  const mine = p => p.evaluate(() => { const P = __DDW3.G.me().parts; let n = 0; P.root.updateMatrixWorld(true); P.root.traverse(o => { if (!o.isMesh) return; for (let q = o; q; q = q.parent) if (!q.visible) return; n++; });
    return { patKey: P.mesh.geometry.userData.patKey || '', draws: n, iris: P.eyes[0].userData.gaze.children[0].material.uuid, d: __DDW3.G.mp._state().d }; });
  const a = await mine(A);
  check('A sends her look in the new field, short', typeof a.d === 'string' && a.d.length < 60 && /stars/.test(a.d) && /tutu/.test(a.d), JSON.stringify(a));
  const friend = (p, id) => p.evaluate(id => { const o = __DDW3.G.mp.others.get(id); if (!o || !o.model || !o.model.parts) return null; const P = o.model.parts, R = o.model.root;
    let n = 0; const vis = R.visible; R.visible = true; R.updateMatrixWorld(true); R.traverse(q => { if (!q.isMesh) return; for (let u = q; u; u = u.parent) if (!u.visible) return; n++; }); R.visible = vis;
    const w = P.worn || {}; return { kind: o.kind, patKey: P.mesh.geometry.userData.patKey || '', draws: n, head: w.head && w.head.userData.acc, skirt: w.skirt && w.skirt.userData.acc, iris: P.eyes[0].userData.gaze.children[0].material, myIris: __DDW3.G.me().parts.eyes[0].userData.gaze.children[0].material.uuid, shared: P.mesh.geometry === __DDW3.G.me().parts.mesh.geometry }; }, id).then(r => r && { ...r, iris: r.iris && r.iris.uuid });
  const seen = await until(B, id => { const o = __DDW3.G.mp.others.get(id), P = o && o.model && o.model.parts; return !!(P && o.kind === 'pip' && /^stars\|/.test(P.mesh.geometry.userData.patKey || '') && P.worn && P.worn.skirt && P.worn.head); }, aId);
  const f = await friend(B, aId), bMe = await mine(B);
  check('on B\'s screen A is Pip in pink with stars, the dress and sneakers painted on, the tutu and the crown', seen && f.kind === 'pip' && f.patKey === a.patKey && /#ff6f91/.test(f.patKey) && /~dress\.sneakers\.$/.test(f.patKey) && f.skirt === 'tutu' && f.head === 'crown', JSON.stringify({ f, a: a.patKey }));
  check('her blue eyes: not B\'s own Pip eyes', f.iris && f.iris !== f.myIris, JSON.stringify(f));
  check('B keeps her own spots (the same shape and colour in another look never repaints her)', /^spots\|/.test(bMe.patKey) && !f.shared, JSON.stringify({ bMe, f }));
  check('A on B\'s screen takes no more draws than A\'s own character', f.draws <= a.draws, `friend ${f.draws}, A's own ${a.draws}`);
  // the older game: A is still Pip with the crown
  const old = await until(C, id => { const o = __DDW3.G.mp.others.get(id), w = o && o.model && o.model.parts && o.model.parts.worn; return !!(o && o.kind === 'pip' && w && w.head && w.head.userData.acc === 'crown'); }, aId);
  check('an older game still sees A as Pip in the crown (it simply ignores the look)', old);
  // A changes her pattern: B sees it
  await dress(A, [['patterns', 'pattern hearts']]);
  check('A picks hearts: B sees the hearts (the tutu and crown stay)', await until(B, id => { const o = __DDW3.G.mp.others.get(id), P = o && o.model && o.model.parts; return !!(P && /^hearts\|/.test(P.mesh.geometry.userData.patKey || '') && P.worn.skirt && P.worn.head); }, aId));
  check('B still has her spots', /^spots\|/.test((await mine(B)).patKey));
  check('the relay (strict, as the new database rules) refused nothing', !relay.rejected, JSON.stringify((relay.rejections || []).slice(0, 2)));
  check('no page errors (two new games, one older)', !A.errs.length && !B.errs.length && !C.errs.length, [...A.errs, ...B.errs, ...C.errs].slice(0, 3).join(' | '));
  console.log(fail ? `${fail} FAILED` : 'ALL PASSED'); await b.close(); relay.close(); process.exit(fail ? 1 : 0);
})();
