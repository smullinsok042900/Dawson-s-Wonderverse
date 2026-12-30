// (helper/mp) PLAY TOGETHER everywhere: two independent browsers through the local relay in STRICT mode (it refuses what
// the published database rules refuse, as Firebase does). Checks: a friend in a dimension or on an island is still sent
// (the rules allow x < 9000 only) and keeps their outfit; one player on a planet and the other on Earth do not see each
// other, and do on the same planet; friends on neighbouring planets do not see each other; sailing friends see each other
// in a boat; tapping a friend tickles them on both screens; "go to a friend" (🚀) flies you to their planet; a room keeps
// its world when everyone leaves; nothing from the room is in the saved game; no page errors.
// usage: NODE_PATH=$(npm root -g) node tests/multiplayer-extra.cjs [index.html]
const { chromium } = require('playwright'); const path = require('path'); const { start } = require('./mp-relay.cjs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0; const check = (name, ok, info = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? '  — ' + info : ''}`); ok ? pass++ : fail++; };
(async () => {
  const PORT = 18807, relay = start(PORT, { strict: true }), file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const open = async () => { const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage(); p.setDefaultTimeout(120000); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.goto(`file://${file}?test&mp=ws://127.0.0.1:${PORT}`, { timeout: 600000 }); await p.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await p.locator('#playBtn').tap(); await sleep(1500); return p; };
  const until = (p, fn, arg, ms = 30000) => p.waitForFunction(fn, arg, { timeout: ms, polling: 150 }).then(() => true, () => false);
  const goPlace = (p, id) => p.evaluate(id => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(q => q[0] === id)), id);
  const onPlace = (p, id) => until(p, id => __DDW3.player.layer === 'space' && __DDW3.G.space.here() === id, id, 180000);
  const friend = (p, id) => p.evaluate(id => { const o = __DDW3.G.mp.others.get(id); if (!o || !o.model) return null; const st = o.interp.at(performance.now()); const R = o.model.root; return { vis: R.visible, x: R.position.x, z: R.position.z, st: st && { x: st.x, z: st.z, l: st.l }, boat: !!(o.boat && o.boat.visible), pets: o.petModels.map(q => q.root.visible) }; }, id);
  const stand = (p, x) => p.evaluate(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.z = 0; P.vx = 0; P.grounded = true; }, x);
  const relayState = id => { for (const r of relay.rooms.values()) { const me = r.get(id); if (me) return me.state; } return null; };
  try {
    const A = await open(), B = await open();
    const save0 = await B.evaluate(() => localStorage.getItem('world') || '');
    await A.evaluate(() => __DDW3.G.mp._action('create'));
    const room = await A.evaluate(() => new Promise(res => { const f = () => __DDW3.G.mp.room ? res(__DDW3.G.mp.room) : setTimeout(f, 100); f(); }));
    await B.evaluate(r => __DDW3.G.mp._join(r), room);
    check('two players in one room (strict relay)', await until(A, () => __DDW3.G.mp.others.size === 1) && await until(B, () => __DDW3.G.mp.others.size === 1), room);
    for (const p of [A, B]) await p.evaluate(() => document.getElementById('mpPanel').classList.remove('show'));
    const idA = await A.evaluate(() => __DDW3.G.mp._id()), idB = await B.evaluate(() => __DDW3.G.mp._id());

    // ---- the colours shelf: B picks a colour: A's copy of B is rebuilt in that colour, and an older game would skip it
    const kindB = await B.evaluate(() => { const P = __DDW3.player, k = P.creature || 'pip'; __DDW3.world.styles = __DDW3.world.styles || {}; __DDW3.world.styles[k] = '#b58cff'; return k; });
    check('B picks a colour on the colours shelf: A sees B in that colour', await until(A, id => { const o = __DDW3.G.mp.others.get(id); return o && o.body === '#b58cff' && o.model; }, idB, 20000), JSON.stringify({ kindB, ps: (relayState(idB) || {}).ps }));
    check('…sent inside the pets text, under the rules\' 60 letters', /(^|,)#b58cff$/.test((relayState(idB) || {}).ps || '') && ((relayState(idB) || {}).ps || '').length < 60);
    // ---- B dresses up, then goes to a dimension (x past 9000): still sent, outfit too, and A (on Earth) does not see B there
    await B.evaluate(() => { const P = __DDW3.player, w = __DDW3.world; w.wear = w.wear || {}; w.wear[P.creature || 'pip'] = { head: 'crown' }; });
    await goPlace(B, 'toy'); const inToy = await onPlace(B, 'toy');
    const bx = await B.evaluate(() => __DDW3.player.x);
    check('B flies to the Toy dimension (past x = 9000): the room accepts every state B sends', inToy && bx > 9000 && await until(A, ([id, x]) => { const o = __DDW3.G.mp.others.get(id), st = o && o.interp.at(performance.now()); return st && st.l === 'space' && Math.abs(st.x - x) < 5; }, [idB, bx], 30000) && !relay.rejected, JSON.stringify({ bx, rejected: relay.rejected, why: (relay.rejections || []).slice(0, 2) }));
    check('…and B\'s outfit is still sent from there', /crown/.test((relayState(idB) || {}).a || ''), JSON.stringify(relayState(idB)));
    check('…and A\'s copy of B wears it, in B\'s colour', await until(A, id => { const o = __DDW3.G.mp.others.get(id); return o && o.body === '#b58cff' && /crown/.test(o.wornCode || ''); }, idB, 20000));
    const fA = await friend(A, idB); check('A on Earth does not see B, who is in another world (nor B\'s pets)', fA && !fA.vis && fA.pets.every(v => !v), JSON.stringify(fA));
    check('B is not dropped as "left" while away (after 25 s)', await (async () => { await sleep(25000); return A.evaluate(id => __DDW3.G.mp.others.has(id), idB); })());

    // ---- A goes to the same dimension: A sees B there
    await goPlace(A, 'toy'); await onPlace(A, 'toy');
    await B.evaluate(() => { __DDW3.player.x = __DDW3.player.x + 3; });
    check('A flies to the same dimension: A sees B there, in the right place', await until(A, id => { const o = __DDW3.G.mp.others.get(id); return o && o.model && o.model.root.visible && Math.abs(o.model.root.position.x - __DDW3.player.x) < 20; }, idB, 30000), JSON.stringify(await friend(A, idB)));

    // ---- a shared moment in a dimension too (build 283's toy dominoes): A pushes them, B 5 m away sees the chain fall
    { const putX = (p, x) => p.evaluate(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.z = 0; P.vx = 0; P.grounded = true; }, x);
      const near = await until(A, () => !!__DDW3.G.dominoes, null, 5000) || (await A.evaluate(() => __DDW3.G.spaceBounds[0] - 1 + 245).then(x => putX(A, x)), await until(A, () => !!__DDW3.G.dominoes, null, 60000));
      const dx0 = near ? await A.evaluate(() => __DDW3.G.dominoes.x0) : 0;
      if (near) { await putX(A, dx0 - 1); await putX(B, dx0 + 4); await until(A, () => __DDW3.G.dominoes.phase === 'up', null, 30000); await until(B, () => !!__DDW3.G.dominoes, null, 60000); await sleep(2000); }
      const w1 = await B.evaluate(id => { const o = __DDW3.G.mp.others.get(id); return o ? o.waveAt || 0 : -1; }, idA);
      if (near) await A.evaluate(() => __DDW3.G.dominoes.push());
      check('A pushes the toy dominoes in the Toy dimension: B, beside them, sees the chain fall too', near && await until(B, ([id, w]) => { const o = __DDW3.G.mp.others.get(id); return o && o.waveAt > w; }, [idA, w1], 20000), JSON.stringify({ near, dx0 })); }
    // ---- neighbouring planets: A at the far end of the Moon, B just arrived on Mercury (about 70–80 m along): not seen
    await goPlace(A, 'moon'); await goPlace(B, 'mercury'); await onPlace(A, 'moon'); await onPlace(B, 'mercury');
    await A.evaluate(() => { const P = __DDW3.player, bnd = __DDW3.G.spaceBounds; P.x = bnd[1] - 1; P.vx = 0; });
    await sleep(2500); const nb = await friend(A, idB);
    check('friends on neighbouring planets do not see each other', nb && !nb.vis, JSON.stringify({ nb, ax: await A.evaluate(() => __DDW3.player.x) }));

    // ---- go to a friend: A taps the 🚀 picture for B in the room panel and lands on Mercury, where B is
    await A.locator('#mpBtn').tap(); await sleep(400);
    const goBtn = await A.locator(`#mpPanel [data-a="go:${idB}"]`).count();
    check('the room panel shows a 🚀 picture to go to the friend on another planet', goBtn === 1 && /🚀/.test(await A.locator(`#mpPanel [data-a="go:${idB}"]`).textContent()));
    if (goBtn) await A.locator(`#mpPanel [data-a="go:${idB}"]`).tap();
    check('…tapping it flies A to the friend\'s planet, and A sees B there', await onPlace(A, 'mercury') && await until(A, id => { const o = __DDW3.G.mp.others.get(id); return o && o.model && o.model.root.visible; }, idB, 60000));

    // ---- tickle: A taps B's creature: B gets the tickle (hearts and a giggle), A's own creature is not the one tickled
    const bxM = await B.evaluate(() => __DDW3.player.x); await stand(A, bxM - 4); /* (a tap from further away than a high five) */ await until(A, ([id, x]) => { const o = __DDW3.G.mp.others.get(id), st = o && o.interp.at(performance.now()); return st && Math.abs(st.x - x) < .3 && Math.abs(__DDW3.player.x - x) > 3; }, [idB, bxM], 20000);
    await A.evaluate(id => { const o = __DDW3.G.mp.others.get(id); o.model.root.userData.tap({ point: o.model.root.position }); }, idB);
    check('A taps B: B is tickled (on B\'s screen)', await until(B, () => /tickles you/.test(document.getElementById('toast').textContent), null, 20000));
    check('a friend\'s creature is tappable and is not taken for my own creature', await A.evaluate(id => { const o = __DDW3.G.mp.others.get(id); let mine = false; o.model.root.traverse(q => { if (q.userData.creature) mine = true; }); return !mine && __DDW3.G.taps.includes(o.model.root); }, idB));

    // ---- HIGH FIVE: A walks right up to B (▶), then taps B on the screen: both raise a paw, a clap and sparkles, on both phones
    await stand(A, bxM - 3); await A.keyboard.down('ArrowRight'); await until(A, x => __DDW3.player.x > x - 1.3, bxM, 20000); await A.keyboard.up('ArrowRight');
    await until(A, () => Math.abs(__DDW3.player.vx) < .05, null, 10000); await A.evaluate(() => { document.getElementById('toast').textContent = ''; }); await B.evaluate(() => { document.getElementById('toast').textContent = ''; });
    const close = await until(A, id => { const o = __DDW3.G.mp.others.get(id), st = o && o.interp.at(performance.now()); return st && o.model.root.visible && Math.abs(st.x - __DDW3.player.x) < 1.6; }, idB, 20000);
    await new Promise(r => setTimeout(r, 1300)); /* (the tickle above: one tap game per 1.2 s) */
    const onScreen = id => { const o = __DDW3.G.mp.others.get(id), c = __DDW3.camera, v = o.model.root.getWorldPosition(new __DDW3.THREE.Vector3()); v.y += .9; c.updateMatrixWorld(); v.project(c); return Math.abs(v.x) < .8 && Math.abs(v.y) < .8 && v.z < 1; };
    await until(A, onScreen, idB, 20000); /* (the camera can still be settling after the flight to this planet) */
    const pt = await A.evaluate(id => { const o = __DDW3.G.mp.others.get(id), c = __DDW3.camera, w = o.model.root.getWorldPosition(new __DDW3.THREE.Vector3()), v = w.clone(); v.y += .9; c.updateMatrixWorld(); v.project(c); const r = __DDW3.renderer.domElement.getBoundingClientRect(); const k = q => Math.round(q * 100) / 100; return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height, w: [k(w.x), k(w.y), k(w.z)], cam: [k(c.position.x), k(c.position.y), k(c.position.z)], me: [k(__DDW3.player.x), k(__DDW3.player.y), k(__DDW3.player.z)], fov: c.fov, aspect: k(c.aspect), view: [r.width, r.height] }; }, idB);
    await A.touchscreen.tap(pt.x, pt.y);
    check('A walks right up to B and taps B on the screen: a high five (✋, B raises a paw) on A\'s phone, not a tickle', close && await until(A, id => { const o = __DDW3.G.mp.others.get(id); return o && o.fives === 1 && /High five/.test(document.getElementById('toast').textContent) && o.model.anim.act === 'wave'; }, idB, 20000), JSON.stringify({ close, pt, f: await friend(A, idB), ax: await A.evaluate(() => __DDW3.player.x) }));
    check('…and on B\'s phone: B sees A raise a paw and gets the high five too (✋, B\'s own paw up), no tickle', await until(B, id => { const o = __DDW3.G.mp.others.get(id); return o && o.fives === 1 && /High five/.test(document.getElementById('toast').textContent) && __DDW3.G.anim.act === 'wave'; }, idA, 20000) && !(await B.evaluate(() => /tickles/.test(document.getElementById('toast').textContent))));
    // …and standing right on top of B (the finger meets both creatures): still a high five, not a tickle of A's own creature
    await stand(A, bxM + .05); await sleep(1300); await until(A, onScreen, idB, 20000); const f0 = await A.evaluate(id => __DDW3.G.mp.others.get(id).fives || 0, idB); await A.evaluate(() => { document.getElementById('toast').textContent = ''; });
    const pt2 = await A.evaluate(id => { const o = __DDW3.G.mp.others.get(id), c = __DDW3.camera, v = o.model.root.getWorldPosition(new __DDW3.THREE.Vector3()); v.y += .9; c.updateMatrixWorld(); v.project(c); const r = __DDW3.renderer.domElement.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; }, idB);
    await A.touchscreen.tap(pt2.x, pt2.y);
    check('…standing right on top of B, a tap on B is a high five too (not a tickle of A\'s own creature)', await until(A, ([id, f0]) => { const o = __DDW3.G.mp.others.get(id); return o && (o.fives || 0) === f0 + 1 && /High five/.test(document.getElementById('toast').textContent); }, [idB, f0], 20000) && !(await A.evaluate(() => /tickles/i.test(document.getElementById('toast').textContent))), JSON.stringify({ pt2, ax: await A.evaluate(() => __DDW3.player.x), bx: bxM }));
    // ---- SHARED MOMENTS: on Venus, A wakes a volcano in the Volcano Garden: B, 6 m away, sees it (and a 👋 over A); not
    //      when B is 60 m away; and B gets no discovery from A's volcano (only pictures and sounds)
    for (const p of [A, B]) await goPlace(p, 'venus'); await onPlace(A, 'venus'); await onPlace(B, 'venus');
    const VX = await A.evaluate(() => __DDW3.G.spaceBounds[0] - 1);
    const put = (p, x) => p.evaluate(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.z = 0; P.vx = P.vy = 0; P.grounded = true; }, x);
    await put(A, VX + 229); await put(B, VX + 235);
    const built = await until(A, () => !!__DDW3.G.volcanoGarden, null, 90000) && await until(B, () => !!__DDW3.G.volcanoGarden, null, 90000); await sleep(1500);
    const fxSeen = () => B.evaluate(id => { const o = __DDW3.G.mp.others.get(id); return o ? o.waveAt || 0 : -1; }, idA);
    const erupt = () => A.evaluate(() => { const v = __DDW3.G.volcanoGarden.list[0], it = __DDW3.G.interact.find(i => i.icon === '🌋' && Math.abs(i.x - v.x) < .5); it.run(); return v.x; });
    let w0 = await fxSeen(); await erupt();
    check('A wakes a Venus volcano: B, standing nearby, sees the eruption too (with a 👋 over A)', built && await until(B, ([id, w]) => { const o = __DDW3.G.mp.others.get(id); return o && o.waveAt > w; }, [idA, w0], 20000));
    check('…and it gives B no discovery of its own (pictures and sounds only)', !(await B.evaluate(() => __DDW3.world.disc.has('venusvolcano_red'))));
    await put(B, VX + 170); await sleep(2500); w0 = await fxSeen(); await sleep(2200); await A.evaluate(() => { const v = __DDW3.G.volcanoGarden.list[1], it = __DDW3.G.interact.find(i => i.icon === '🌋' && Math.abs(i.x - v.x) < .5); it.run(); });
    await sleep(5000); check('…a friend 60 m away does not see it', (await fxSeen()) === w0);
    check('the shared moment went through the rules (a wave aimed at fx:volcano:<x>)', !relay.rejected);

    // ---- back to Earth, both sail out: each sees the other in a boat, and the states fit the rules
    for (const p of [A, B]) await p.evaluate(() => __DDW3.G.space.goHome());
    await until(A, () => __DDW3.player.layer === '', null, 60000); await until(B, () => __DDW3.player.layer === '', null, 60000);
    // ---- RIDES TOGETHER (helper/mp): B gets on with the real 🐾; A, standing by, sees B on the same carousel horse of A's
    //  own carousel, in B's own kart, and flying the sky whale
    const tp = (p, x, y = 0) => p.evaluate(([x, y]) => { __DDW3.teleport(x, y); }, [x, y]);
    await tp(A, 138); await tp(B, 144); await until(B, () => !!__DDW3.G.interact.find(i => i.disc === 'carousel' || Math.abs(i.x - 144) < .5), null, 60000);
    await B.keyboard.press('e'); const onC = await until(B, () => __DDW3.player.ride && __DDW3.player.ride.type === 'carousel', null, 20000);
    const hi = onC ? await B.evaluate(() => __DDW3.player.ride.i) : -1;
    check('B rides the carousel (🐾): A sees B sitting on that same horse of A\'s carousel', onC && await until(A, ([id, i]) => { const o = __DDW3.G.mp.others.get(id); if (!o || !o.model || !o.model.root.visible) return false; const V = new o.model.root.position.constructor(); __DDW3.G.carousel.mounts[i].seat.getWorldPosition(V); return V.distanceTo(o.model.root.position) < .3; }, [idB, hi], 30000), JSON.stringify({ onC, hi, f: await friend(A, idB) }));
    await tp(A, 150); await tp(B, 160); await until(B, () => !!__DDW3.G.interact.find(i => i.disc === 'wheel' || Math.abs(i.x - 160) < .5), null, 60000);
    await B.keyboard.press('e'); const onF = await until(B, () => __DDW3.player.ride && __DDW3.player.ride.type === 'wheel' && __DDW3.player.ride.phase === 'ride', null, 60000);
    const fi = onF ? await B.evaluate(() => __DDW3.player.ride.i) : -1;
    check('B rides the Ferris wheel (🐾): A sees B sitting in that car of A\'s own wheel', onF && await until(A, ([id, i]) => { const o = __DDW3.G.mp.others.get(id); if (!o || !o.model || !o.model.root.visible) return false; const V = new o.model.root.position.constructor(); __DDW3.G.wheelSeat(i, V); return V.distanceTo(o.model.root.position) < .3; }, [idB, fi], 30000), JSON.stringify({ onF, fi, f: await friend(A, idB) }));
    const kx = await B.evaluate(() => { const k = __DDW3.G.interact.find(i => i.disc === 'kart'); return k ? k.x : null; });
    await tp(A, kx - 4); await tp(B, kx); await B.keyboard.press('e'); const inK = await until(B, () => __DDW3.player.ride && __DDW3.player.ride.type === 'kart', null, 20000);
    check('B drives a kart (🐾): A sees B in a kart of B\'s own design, under B as B goes', inK && await until(A, id => { const o = __DDW3.G.mp.others.get(id); return o && o.model && o.model.root.visible && o.rideM && o.rideM.visible && /^!k/.test(o.rideKey) && Math.hypot(o.rideM.position.x - o.model.root.position.x, o.rideM.position.z - o.model.root.position.z) < .5 && Math.abs(o.rideM.position.y - (o.model.root.position.y - .5)) < .3; }, idB, 30000), JSON.stringify({ inK, f: await friend(A, idB) }));
    await B.keyboard.press('e'); await until(B, () => !__DDW3.player.ride, null, 20000);
    check('…B parks (🐾): A\'s kart under B goes away again', await until(A, id => { const o = __DDW3.G.mp.others.get(id); return o && !o.rideM; }, idB, 30000));
    const wy = await B.evaluate(() => __DDW3.G.whale.y - 1.9); await tp(A, 50); await tp(B, 56, wy); await until(B, () => !!__DDW3.G.interact.find(i => i.disc === 'whale'), null, 60000);
    await B.keyboard.press('e'); const onW = await until(B, () => __DDW3.player.ride && __DDW3.player.ride.type === 'whale', null, 20000);
    check('B rides the sky whale (🐾): A sees a whale under B', onW && await until(A, id => { const o = __DDW3.G.mp.others.get(id); return o && o.model && o.model.root.visible && o.rideM && o.rideM.visible && o.rideKey === '!w' && Math.abs(o.rideM.position.y - (o.model.root.position.y - 1.55)) < .1; }, idB, 30000), JSON.stringify({ onW, f: await friend(A, idB) }));
    // ---- INSIDE TOGETHER: both go into the igloo with the real 🐾 at its round door, B walks in with ▶: A sees B inside,
    //  where B stands (the rooms lie west of x = -2000, past the database's limit: they are sent 5000 m nearer, '<')
    for (const p of [A, B]) await p.evaluate(() => __DDW3.teleport(-380));
    for (const p of [A, B]) await until(p, () => !!__DDW3.G.interact.find(i => Math.abs(i.x + 380) < .2 && i.action === 'Go inside!'), null, 120000);
    for (const p of [A, B]) { await p.evaluate(() => { const P = __DDW3.player; P.x = -380; P.y = 0; P.vx = 0; P.grounded = true; }); await p.keyboard.press('e'); }
    const inIgloo = await until(A, () => __DDW3.player.layer === 'room' && __DDW3.player.x < -5000, null, 30000) && await until(B, () => __DDW3.player.layer === 'room' && __DDW3.player.x < -5000, null, 30000);
    const bx0 = await B.evaluate(() => __DDW3.player.x); await B.keyboard.down('ArrowRight'); await until(B, x => __DDW3.player.x > x + 2, bx0, 20000); await B.keyboard.up('ArrowRight');
    await until(B, () => Math.abs(__DDW3.player.vx) < .05, null, 10000); const bIn = await B.evaluate(() => __DDW3.player.x);
    check('both go into the igloo with the 🐾: A sees B inside the igloo, where B walked to', inIgloo && await until(A, ([id, x]) => { const o = __DDW3.G.mp.others.get(id); return o && o.model && o.model.root.visible && Math.abs(o.model.root.position.x - x) < 1 && o.ring.position.y < .5; }, [idB, bIn], 30000) && !relay.rejected, JSON.stringify({ inIgloo, bIn, f: await friend(A, idB), rejected: relay.rejected }));
    for (const p of [A, B]) { await p.keyboard.down('ArrowLeft'); await until(p, () => __DDW3.player.layer === '', null, 40000); await p.keyboard.up('ArrowLeft'); }
    check('…both walk out of the door: A sees B outside again, at the igloo', await until(A, id => { const o = __DDW3.G.mp.others.get(id); return o && o.model && o.model.root.visible && Math.abs(o.model.root.position.x + 380) < 4; }, idB, 30000), JSON.stringify(await friend(A, idB)));
    for (const p of [A, B]) await p.evaluate(() => __DDW3.G.ocean.enter('home'));
    const sailing = await until(A, () => __DDW3.G.ocean.active(), null, 180000) && await until(B, () => __DDW3.G.ocean.active(), null, 180000);
    const rej0 = relay.rejected || 0;
    check('both sail the open ocean: A sees B sitting in a boat', sailing && await until(A, id => { const o = __DDW3.G.mp.others.get(id); return o && o.model && o.model.root.visible && o.boat && o.boat.visible; }, idB, 60000), JSON.stringify(await friend(A, idB)));
    await B.evaluate(() => __DDW3.G.ocean.sailTo('jungle')); await sleep(6000);
    const sail = await friend(A, idB), bpos = await B.evaluate(() => ({ x: __DDW3.player.x, z: __DDW3.player.z }));
    check('…B sails away: A sees B where B really is (and the room accepted every state)', sail && sail.st && Math.abs(sail.st.x - bpos.x) < 25 && Math.abs(sail.st.z - bpos.z) < 25 && (relay.rejected || 0) === rej0, JSON.stringify({ sail, bpos, rejected: relay.rejected }));
    check('…B\'s pets are not drawn on the water', sail && sail.pets.every(v => !v));
    // ---- SCUBA DIVING TOGETHER (build 282): both tap the real 🤿 on their boats and swim in the Deep Reef; B swims with ▶:
    //  A sees B down there, where B swims, breathing scuba bubbles
    for (const p of [A, B]) await p.locator('#oceanDive').tap();
    const diving = await until(A, () => __DDW3.G.reefOn && __DDW3.player.layer === 'sea', null, 30000) && await until(B, () => __DDW3.G.reefOn && __DDW3.player.layer === 'sea', null, 30000);
    const sx0 = await B.evaluate(() => __DDW3.player.x); await B.keyboard.down('ArrowRight'); await until(B, x => __DDW3.player.x > x + 3, sx0, 20000); await B.keyboard.up('ArrowRight');
    const bub0 = await A.evaluate(id => { const o = __DDW3.G.mp.others.get(id); return o ? o.bubN || 0 : 0; }, idB);
    check('both dive with 🤿: A sees B swimming in the Deep Reef, where B is, breathing bubbles', diving && await until(A, ([id, b0]) => { const o = __DDW3.G.mp.others.get(id); if (!o || !o.model || !o.model.root.visible || (o.bubN || 0) < b0 + 2) return false; const R = o.model.root.position; return R.y < -1 && Math.abs(R.x - __DDW3.player.x) < 30; }, [idB, bub0], 30000) && Math.abs((await friend(A, idB) || {}).x - await B.evaluate(() => __DDW3.player.x)) < 3, JSON.stringify({ diving, f: await friend(A, idB), b: await B.evaluate(() => [__DDW3.player.x, __DDW3.player.y]) }));

    // ---- the shared world stays in the room after everyone has left
    await A.evaluate(() => __DDW3.G.mp.block(11, 3)); await until(B, () => __DDW3.world.build[11] === 3, null, 20000);
    for (const p of [A, B]) await p.evaluate(() => __DDW3.G.mp._leave(true));
    await B.evaluate(() => { __DDW3.world.build[11] = -1; });
    await B.evaluate(r => __DDW3.G.mp._join(r), room);
    check('a room keeps its world: everyone left, B joins again and the block is back', await until(B, () => __DDW3.world.build[11] === 3, null, 30000));

    check('the saved game holds nothing from the room (no room code, no friend ids)', !(await B.evaluate(([r, a]) => { const w = localStorage.getItem('world') || ''; return w.includes(r) || w.includes(a); }, [room, idA])), `save was ${save0.length} letters`);
    check('the room refused nothing that was sent', !relay.rejected, JSON.stringify((relay.rejections || []).slice(0, 3)));
    check('no page errors', !A.errs.length && !B.errs.length, [...A.errs, ...B.errs].join(' | '));
  } catch (e) { console.error(e); fail++; }
  await b.close(); relay.close(); console.log(`${pass}/${pass + fail} multiplayer-extra checks passed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
