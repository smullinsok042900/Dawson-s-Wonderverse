// TOUCH CONTROLS FOR SMALL HANDS: the checks shared by `tools/phone-check.cjs` and `tests/touch-controls.cjs`.
// Every touch here is a real touch sent through the browser (CDP Input.dispatchTouchEvent), never a made-up DOM event, so
// the game's own pointer handling, touch-action and pointer capture are what is being tested.
//   sizes        the pad, JUMP, 🐾 and the top buttons are big enough to see AND to hit (measured with elementFromPoint)
//   safe areas   with a pretend notch (47 px each side) and Home bar (21 px) nothing sits in them and nothing overlaps
//   pad          press between the arrows / on the ring / on the hub; slide ◀ → ▶ without lifting; slide off the pad
//   many fingers walk + JUMP + 🐾 together; lifting one finger leaves the others working
//   letting go   touchcancel, the window losing focus and the page being hidden release everything
//   world taps   a near miss reaches the nearest thing and does not walk her; empty ground walks only after a real tap
//   no accidents no long-press menu, a sliding finger does not scroll the page, a double touch on 🔊 counts once
// These are DESKTOP (software rendering) checks. They say nothing about how it feels in a real hand: see
// HELPER_TOUCH_NOTES.md for what to try on the iPhone.
// use: await touchChecks(page, context, 'label', check)   with check(ok, what, info)
const sleep = ms => new Promise(r => setTimeout(r, ms));
const SAFE = { side: 47, bottom: 21 }; // iPhone 12 held sideways (iPhone 11: 48 and 21)

async function touchChecks(p, ctx, tag, check, opts = {}) {
  const cdp = await ctx.newCDPSession(p);
  // (ts: when the touch happened, in seconds since 1970. A double touch gets its real finger timing that way: the test
  //  browser draws 1-2 frames a second, so touches sent one after the other may otherwise land half a second apart)
  const touch = (type, pts, ts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(q => ({ x: Math.round(q.x), y: Math.round(q.y), id: q.id || 1, radiusX: 6, radiusY: 6, force: 1 })), ...(ts ? { timestamp: ts } : {}) });
  const until = (fn, a, ms = 15000) => p.waitForFunction(fn, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  const keys = () => p.evaluate(() => { const k = __DDW3.keys; return { l: !!k.left, r: !!k.right, u: !!k.up, d: !!k.down }; });
  const box = sel => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; }, sel);
  const liftAll = async () => { await touch('touchEnd', []).catch(() => {}); await sleep(120); };
  const vp = await p.evaluate(() => ({ w: innerWidth, h: innerHeight }));

  // ---------- safe areas: pretend to be a phone with a notch and a Home bar (style.css reads --sal --sar --sab) ----------
  await p.evaluate(s => { const st = document.documentElement.style; st.setProperty('--sal', s.side + 'px'); st.setProperty('--sar', s.side + 'px'); st.setProperty('--sab', s.bottom + 'px'); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }, SAFE);
  const lay = await p.evaluate(() => {
    const vis = e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); if (s.display === 'none' || s.visibility === 'hidden' || r.width < 1 || r.height < 1) return false; for (let a = e.parentElement; a; a = a.parentElement) { const t = getComputedStyle(a); if (t.display === 'none' || t.visibility === 'hidden') return false; } return true; };
    const R = (e, name) => { const r = e.getBoundingClientRect(); return { name, l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
    const main = [R(document.querySelector('.dpad'), 'pad'), R(document.getElementById('jumpBtn'), 'jump'), R(document.getElementById('pawBtn'), 'paw')];
    const arrows = ['leftBtn', 'rightBtn', 'upBtn', 'downBtn'].map(id => R(document.getElementById(id), id));
    const top = [...document.querySelectorAll('#top button, #top .pill')].filter(vis).map(e => R(e, e.id || e.className));
    // the invisible padding: a finger a little outside the picture of a button still reaches that button
    const at = (x, y) => document.elementFromPoint(x, y), pad = [];
    const j = main[1], w = main[2], d = { ...main[0], el: document.querySelector('.dpad') };
    pad.push({ what: '10 px above JUMP', ok: at(j.l + j.w / 2, j.t - 10) === document.getElementById('jumpBtn') });
    pad.push({ what: '10 px right of JUMP', ok: j.r + 10 >= innerWidth || at(j.r + 10, j.t + j.h / 2) === document.getElementById('jumpBtn') });
    pad.push({ what: '10 px above the paw', ok: !!at(w.l + w.w / 2, w.t - 10) && !!at(w.l + w.w / 2, w.t - 10).closest('#pawBtn') });
    const ringX = d.l + d.w / 2 + (d.w / 2 + 14) * Math.SQRT1_2, ringY = d.t + d.h / 2 - (d.w / 2 + 14) * Math.SQRT1_2;
    pad.push({ what: '14 px outside the rim of the pad', ok: !!at(ringX, ringY) && !!at(ringX, ringY).closest('.dpad') });
    // how far a finger can be from the centre of a control and still reach it: walk out 1 px at a time in each direction
    // until elementFromPoint no longer answers with the control (or something inside it); the screen edge also stops it
    const reach = el => { const r = el.getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top + r.height / 2, mine = q => !!q && (q === el || el.contains(q)), go = (dx, dy) => { let n = 0; for (; n < 200; n++) { const x = x0 + dx * (n + 1), y = y0 + dy * (n + 1); if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight || !mine(at(x, y))) break; } return n; };
      const l = go(-1, 0), rr = go(1, 0), u = go(0, -1), dd = go(0, 1); return { w: l + rr + 1, h: u + dd + 1, look: [Math.round(r.width), Math.round(r.height)] }; };
    const hits = { pad: reach(d.el), jump: reach(document.getElementById('jumpBtn')), paw: reach(document.getElementById('pawBtn')) };
    const pills = [...document.querySelectorAll('#top button.pill')].filter(vis), below = pills.filter(e => { const r = e.getBoundingClientRect(), h = at(r.left + r.width / 2, r.bottom + 6), o = h && h.closest && h.closest('button.pill'); return !(h && (h === e || e.contains(h) || (o && o.getBoundingClientRect().top >= r.bottom - 1))); }).map(e => e.id || e.className); // (a button on the row below also counts: the finger still reaches a button, not the world)
    // the paint colours: none of them may be under the pad or the paw (shown for this one measurement only)
    const pt = document.getElementById('paintTools'), was = pt.classList.contains('show'); pt.classList.add('show');
    const sw = [...pt.querySelectorAll('.swatch')], hidden = sw.filter(e => { const r = e.getBoundingClientRect(), h = at(r.left + r.width / 2, r.top + r.height / 2); return !(h && (h === e || e.contains(h))); }).length, ptR = R(pt, 'paint colours');
    if (!was) pt.classList.remove('show');
    const pillHits = pills.map(e => ({ id: e.id || e.className, ...reach(e) }));
    return { main, arrows, top, pad, below, hits, pillHits, pills: pills.length, swatches: sw.length, swatchesHidden: hidden, paint: ptR };
  });
  const [padB, jumpB, pawB] = lay.main, round = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v) : v]));
  // what she SEES (unchanged pictures; a short screen (360 px or less) draws the pad at 84%) ...
  const tall = vp.h > 360, H = lay.hits;
  check(padB.w >= (tall ? 170 : 140) && padB.h >= (tall ? 170 : 140), `${tag}: the arrow pad is at least ${tall ? 170 : 140} px across`, round(padB));
  check(lay.arrows.every(a => Math.min(a.w, a.h) >= (tall ? 54 : 46)), `${tag}: each arrow is at least ${tall ? 54 : 46} px`, lay.arrows.map(round));
  check(jumpB.w >= 82 && jumpB.h >= 70, `${tag}: JUMP is at least 82 × 70 px to look at`, round(jumpB));
  check(pawB.w >= 68 && pawB.h >= 68, `${tag}: the paw button is at least 68 px to look at`, round(pawB));
  // ... and what a finger can HIT (the picture plus its invisible padding)
  check(H.pad.w >= (tall ? 195 : 165) && H.pad.h >= (tall ? 190 : 160), `${tag}: the pad answers a finger across at least ${tall ? 195 : 165} px`, H.pad);
  check(H.jump.w >= 100 && H.jump.h >= 95, `${tag}: JUMP answers a finger over at least 100 × 95 px`, H.jump);
  check(H.paw.w >= 80 && H.paw.h >= 95, `${tag}: the paw answers a finger over at least 80 × 95 px`, H.paw);
  check(lay.pillHits.length > 2 && lay.pillHits.every(q => q.w >= 46 && q.h >= 48), `${tag}: every top button answers a finger over at least 46 × 48 px (a button on a second row takes the space between the rows)`, lay.pillHits.filter(q => q.w < 46 || q.h < 48));
  check(lay.top.length > 2 && lay.top.every(t => Math.min(t.w, t.h) >= 44), `${tag}: every top button is at least 44 px to look at`, lay.top.filter(t => Math.min(t.w, t.h) < 44).map(round));
  for (const q of lay.pad) check(q.ok, `${tag}: invisible padding answers ${q.what}`);
  check(!lay.below.length, `${tag}: a finger 6 px below a top button still reaches it (${lay.pills} buttons)`, lay.below);
  const out = [...lay.main, ...lay.top].filter(r => r.l < SAFE.side - 1 || r.r > vp.w - SAFE.side + 1 || r.b > vp.h - SAFE.bottom + 1 || r.t < -1);
  check(!out.length, `${tag}: with a ${SAFE.side} px notch on either side and a ${SAFE.bottom} px Home bar, every control is clear of them`, out.map(round));
  const hit = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1, clash = [];
  for (const a of lay.main) for (const b of [...lay.main, ...lay.top]) if (a !== b && hit(a, b)) clash.push(a.name + ' × ' + b.name);
  for (let i = 0; i < lay.top.length; i++) for (let k = i + 1; k < lay.top.length; k++) if (hit(lay.top[i], lay.top[k])) clash.push(lay.top[i].name + ' × ' + lay.top[k].name); // (and no two top buttons, e.g. 🥚 under ⭐)
  check(!clash.length, `${tag}: the pad, JUMP, the paw and the top buttons do not overlap (nor do any two top buttons)`, clash);
  check(padB.t + padB.h / 2 > vp.h / 2 && padB.l < vp.w / 3 && jumpB.t + jumpB.h / 2 > vp.h / 2 && jumpB.r > vp.w * 2 / 3, `${tag}: the pad is in the lower left corner and JUMP in the lower right (small thumbs reach them)`);
  check(lay.swatchesHidden === 0 && !hit(lay.paint, padB) && !hit(lay.paint, pawB), `${tag}: none of the ${lay.swatches} paint colours is under the pad or the paw`, { hidden: lay.swatchesHidden, paint: round(lay.paint) });

  // ---------- the pad ----------
  await liftAll();
  const cx = padB.l + padB.w / 2, cy = padB.t + padB.h / 2, R = padB.w / 2;
  const L = await box('#leftBtn'), Rt = await box('#rightBtn');
  const vx = () => p.evaluate(() => __DDW3.player.vx);
  // 1. slide from ◀ to ▶ without lifting
  await touch('touchStart', [{ x: L.cx, y: L.cy, id: 1 }]);
  check(await until(() => __DDW3.keys.left && __DDW3.player.vx < -.3), `${tag}: a thumb on ◀ walks her left`, await keys());
  check(await p.evaluate(() => document.querySelector('.dpad').classList.contains('held') && document.getElementById('leftBtn').classList.contains('pressed')), `${tag}: the pad and ◀ light up while touched`);
  await touch('touchMove', [{ x: cx, y: cy, id: 1 }]);
  check(await until(() => !__DDW3.keys.left && !__DDW3.keys.right, null, 4000), `${tag}: the middle of the pad is a dead zone (she stops)`, await keys());
  await touch('touchMove', [{ x: Rt.cx, y: Rt.cy, id: 1 }]);
  check(await until(() => __DDW3.keys.right && !__DDW3.keys.left && __DDW3.player.vx > .3), `${tag}: sliding on to ▶ without lifting walks her right`, { ...(await keys()), vx: await vx() });
  // 2. resting between ▶ and ▼ still walks (and does not press ▼)
  await touch('touchMove', [{ x: cx + R * .55, y: cy + R * .55, id: 1 }]); await sleep(150);
  { const k = await keys(); check(k.r && !k.d && !k.l, `${tag}: a thumb resting between ▶ and ▼ keeps walking right`, k); }
  // 3. slide off the pad: out past the ring, then far away straight above the pad (where a pad that still followed the
  //    thumb would say "up"): she keeps walking right until the thumb lifts
  await touch('touchMove', [{ x: cx + R * 1.15, y: cy, id: 1 }]); await sleep(80);
  await touch('touchMove', [{ x: cx + R * 2.4, y: cy - R * .2, id: 1 }]); await sleep(80);
  await touch('touchMove', [{ x: cx, y: Math.max(4, cy - R * 2.6), id: 1 }]); await sleep(200);
  { const k = await keys(); check(k.r && !k.u && !k.l && !k.d, `${tag}: a thumb that slides off the pad keeps the last direction`, k); }
  await touch('touchEnd', []);
  check(await until(() => { const k = __DDW3.keys; return !k.left && !k.right && !k.up && !k.down && Math.abs(__DDW3.player.vx) < .05 && !document.querySelector('.dpad.held, .ctrl.pressed'); }, null, 6000), `${tag}: lifting the thumb stops her and switches the lights off`, { ...(await keys()), vx: await vx() });
  // 4. a thumb that lands between the arrows (on the rim), on the invisible ring, or on the hub
  { const q = { x: cx - R * .6, y: cy - R * .6 }, on = await p.evaluate(q => { const e = document.elementFromPoint(q.x, q.y); return e ? (e.closest('.arrow') ? 'arrow' : e.closest('.dpad') ? 'pad' : e.id || e.tagName) : 'nothing'; }, q);
    await touch('touchStart', [{ ...q, id: 1 }]);
    check(on === 'pad' && await until(() => __DDW3.keys.left && !__DDW3.keys.up, null, 4000), `${tag}: a thumb landing between ◀ and ▲ (not on an arrow) walks left`, { on, ...(await keys()) }); await liftAll(); }
  { const q = { x: cx - R - 13, y: cy };
    if (q.x >= 2) { await touch('touchStart', [{ ...q, id: 1 }]); check(await until(() => __DDW3.keys.left, null, 4000), `${tag}: a thumb landing 13 px outside the pad's left edge still walks left`, await keys()); await liftAll(); }
    else console.log(`NOTE ${tag}: the pad is too close to the screen edge to test the ring on its left side`); }
  { await touch('touchStart', [{ x: cx, y: cy, id: 1 }]); await sleep(200); const k = await keys();
    check(!k.l && !k.r && !k.u && !k.d && await p.evaluate(() => document.querySelector('.dpad').classList.contains('held')), `${tag}: a thumb on the hub lights the pad but does not move her`, k);
    await touch('touchMove', [{ x: cx + R * .6, y: cy, id: 1 }]);
    check(await until(() => __DDW3.keys.right, null, 4000), `${tag}: ...and sliding out of the hub starts her walking`, await keys()); await liftAll(); }
  check(await until(() => { const k = __DDW3.keys; return !k.left && !k.right && !k.up && !k.down; }, null, 4000), `${tag}: nothing is held after the pad checks`, await keys());

  // ---------- many fingers at once ----------
  // (a quiet spot first: 🐾 next to a door or a toy would open it)
  await p.evaluate(() => { const D = __DDW3, x0 = D.player.x; for (const x of [x0, -40, -30, -20, 60, 70, 130, 200]) { if (x !== x0) D.teleport(x); if (!D.nearDoor() && !D.G.interact.some(it => it.layer === '' && Math.abs(it.x - x) < 7)) return x; } D.teleport(x0); return x0; });
  await sleep(800); await until(() => __DDW3.player.grounded, null, 6000);
  const J = await box('#jumpBtn'), W = await box('#pawBtn'), r1 = { x: Rt.cx, y: Rt.cy, id: 1 }, j2 = { x: J.cx, y: J.cy, id: 2 }, w3 = { x: W.cx, y: W.cy, id: 3 };
  await p.evaluate(() => { if (window.__tcPid) return; window.__tcPid = {}; addEventListener('pointerdown', e => { const b = e.target && e.target.closest && e.target.closest('#jumpBtn, #pawBtn'); if (b) window.__tcPid[b.id] = e.pointerId; }, true); });
  await touch('touchStart', [r1]);
  check(await until(() => __DDW3.keys.right), `${tag}: (many fingers) ▶ is held`, await keys());
  await p.evaluate(() => { window.__tc = { jumped: false, y0: __DDW3.player.y }; const f = () => { const P = __DDW3.player, tc = window.__tc; if (!tc) return; /* (the check is over: stop watching) */ if (P.y > tc.y0 + .2 || P.jumps > 0) tc.jumped = true; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await touch('touchStart', [r1, j2]);
  check(await until(() => window.__tc.jumped && __DDW3.keys.right, null, 8000), `${tag}: a second finger on JUMP jumps while she keeps walking`, await keys());
  await touch('touchStart', [r1, j2, w3]);
  check(await until(() => document.getElementById('pawBtn').classList.contains('pressed') && document.getElementById('jumpBtn').classList.contains('pressed') && __DDW3.keys.right, null, 4000), `${tag}: a third finger on the paw works too (all three lit, still walking)`, await keys());
  // JUMP and the paw lift; the pad's own finger stays down. (CDP cannot lift SOME fingers: a touchMove that leaves points
  // out keeps them pressed, and touchEnd lifts them all. So the lift of those two fingers is sent as the browser would
  // send it: a pointerup with each finger's own pointer id, on its own button (which holds its pointer capture).)
  await p.evaluate(() => { for (const id of ['jumpBtn', 'pawBtn']) { const el = document.getElementById(id), pid = window.__tcPid && window.__tcPid[id]; if (pid != null) el.dispatchEvent(new PointerEvent('pointerup', { pointerId: pid, pointerType: 'touch', isPrimary: false, bubbles: true, cancelable: true })); } });
  check(await until(() => !document.querySelector('#jumpBtn.pressed, #pawBtn.pressed') && __DDW3.keys.right && __DDW3.player.vx > .3, null, 6000), `${tag}: lifting the other fingers does not let go of ▶`, { ...(await keys()), vx: await vx() });
  // a second thumb on the pad takes over, and the pad is never left stuck
  await touch('touchStart', [r1, { x: L.cx, y: L.cy, id: 4 }]);
  check(await until(() => __DDW3.keys.left && !__DDW3.keys.right, null, 4000), `${tag}: a second thumb on the pad takes over (◀)`, await keys());
  await touch('touchEnd', []);
  check(await until(() => { const k = __DDW3.keys; return !k.left && !k.right && !k.up && !k.down; }, null, 4000), `${tag}: all fingers up: nothing is held`, await keys());
  await p.evaluate(() => { window.__tc = null; });

  // ---------- letting go when the touches can't be trusted ----------
  await touch('touchStart', [r1]); await until(() => __DDW3.keys.right);
  await touch('touchCancel', []);
  check(await until(() => !__DDW3.keys.right && !document.querySelector('.dpad.held, .ctrl.pressed'), null, 4000), `${tag}: a cancelled touch (touchcancel) lets go of ▶`, await keys());
  await liftAll();
  await touch('touchStart', [r1]); await until(() => __DDW3.keys.right);
  await p.evaluate(() => window.dispatchEvent(new Event('blur')));
  check(await until(() => !__DDW3.keys.right && !document.querySelector('.dpad.held, .ctrl.pressed'), null, 4000), `${tag}: the window losing focus lets go of ▶`, await keys());
  await liftAll();
  await touch('touchStart', [r1]); await until(() => __DDW3.keys.right);
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; });
  check(await until(() => !__DDW3.keys.right && !document.querySelector('.dpad.held, .ctrl.pressed'), null, 4000), `${tag}: the app going to the background lets go of ▶`, await keys());
  await liftAll();
  // a held key on a keyboard still works after all that (the tests and a grown-up's keyboard use it)
  await p.keyboard.down('ArrowRight'); const kb = await until(() => __DDW3.keys.right, null, 4000); await p.keyboard.up('ArrowRight');
  check(kb && await until(() => !__DDW3.keys.right, null, 4000), `${tag}: the keyboard arrows still work`);

  // ---------- taps in the 3D world ----------
  if (!opts.skipWorld) {
    const stats = () => p.evaluate(() => ({ ...__DDW3.G.tapStats, walkTo: __DDW3.G.walkTo == null ? null : __DDW3.G.walkTo }));
    // a spot that MISSES everything by a few px but has something tappable 14 px to its side
    const findNear = () => p.evaluate(() => {
      const D = __DDW3, cv = document.getElementById('game'), tapAt = (x, y) => { const r = D.pick(x, y); return r.length && r[0][2] === 'tap' && !r.some(q => q[2] === 'creature'); };
      for (let y = 76; y < innerHeight - 190; y += 8) for (let x = 110; x < innerWidth - 110; x += 8) {
        if (document.elementFromPoint(x, y) !== cv || D.pick(x, y).length) continue;
        if (tapAt(x + 14, y) || tapAt(x - 14, y)) return { x, y };
      }
      return null;
    });
    // a spot with nothing tappable anywhere near it (so a tap there is a tap on the ground)
    const findEmpty = () => p.evaluate(() => {
      const D = __DDW3, cv = document.getElementById('game'), me = D.toScreen(D.player.x, D.player.y, D.player.z || 0);
      for (let y = innerHeight - 200; y > 120; y -= 16) for (let x = 110; x < innerWidth - 110; x += 16) {
        if (Math.abs(x - me.x) < 130 || Math.abs(x - me.x) > 330 || document.elementFromPoint(x, y) !== cv) continue;
        // (the game's own answer, tapProbe: it knows every tap target, bubbles and door pictures included, and its own
        //  near-miss rings; pick() knows only her creature and the toys. Also clear 16 px around, as a margin.)
        let clear = D.tapProbe(x, y) === null; for (let k = 0; clear && k < 8; k++) if (D.tapProbe(x + Math.cos(k * Math.PI / 4) * 16, y + Math.sin(k * Math.PI / 4) * 16) !== null) clear = false;
        if (clear) return { x, y };
      }
      return null;
    });
    let nearOK = false, nearInfo = 'no near-miss spot found';
    for (const place of [null, 87.4, 107, 150, 256.4]) {
      if (place !== null) { await p.evaluate(x => { __DDW3.teleport(x); __DDW3.player.facing = 1; }, place); await sleep(2500); }
      for (let n = 0; n < 3 && !nearOK; n++) {
        const q = await findNear(); if (!q) break;
        const s0 = await stats(); await touch('touchStart', [{ ...q, id: 1 }]); await sleep(60); await touch('touchEnd', []);
        await until(a => __DDW3.G.tapStats.near > a || __DDW3.G.tapStats.direct > a + 1000, s0.near, 3000); await sleep(250);
        const s1 = await stats(); nearInfo = JSON.stringify({ at: q, before: s0, after: s1, place });
        nearOK = s1.near === s0.near + 1 && s1.walk === s0.walk && s1.walkTo === null;
      }
      if (nearOK) break;
    }
    check(nearOK, `${tag}: a tap that just misses reaches the nearest thing (and does not walk her there)`, nearInfo);
    await liftAll();
    // The thing that near miss reached may have taken her somewhere: into the reef (under water there is no ground to walk
    // on) or onto a ride. The next checks are about GROUND, so she is put back on the path first, and it is checked that
    // she stands there. Then a tap on empty ground must walk her, with no excuse.
    await p.evaluate(() => { const D = __DDW3, P = D.player; D.G.closePanels(); if (P.swim || P.ride || P.stair || P.layer !== '') { P.swim = false; D.teleport(107); P.facing = 1; } D.G.walkTo = null; }); await sleep(2500);
    const stands = () => p.evaluate(() => { const P = __DDW3.player; return { ok: P.grounded && !P.swim && !P.ride && !P.stair && P.layer === '' && !__DDW3.G.activityOpen, x: +P.x.toFixed(1), y: +P.y.toFixed(1), layer: P.layer, swim: !!P.swim, ride: P.ride ? P.ride.type : null }; });
    await until(() => __DDW3.player.grounded, null, 8000); { const s = await stands(); check(s.ok, `${tag}: she stands on the path for the ground checks`, s); }
    const e = await findEmpty();
    if (!e) check(false, `${tag}: found a patch of empty ground to tap`, 'none found');
    else {
      const s0 = await stats();
      await touch('touchStart', [{ ...e, id: 1 }]); await sleep(300); const sHeld = await stats();
      check(sHeld.walk === s0.walk && sHeld.near === s0.near && sHeld.direct === s0.direct, `${tag}: a finger resting on empty ground does nothing until it lifts`, { before: s0, held: sHeld });
      await touch('touchMove', [{ x: e.x + 30, y: e.y, id: 1 }]); await sleep(50); await touch('touchMove', [{ x: e.x + 60, y: e.y, id: 1 }]); await sleep(50); await touch('touchEnd', []); await sleep(300);
      const sDrag = await stats(); check(sDrag.walk === s0.walk && sDrag.walkTo === null, `${tag}: a finger that slides across the picture is not a tap (she does not walk)`, { before: s0, after: sDrag });
      // Something that moves (a bubble, a creature walking by) can come within a near miss of the spot between choosing it
      // and the finger lifting: then the tap rightly reaches that thing, and it was not a tap on empty ground. So the
      // spot is judged AT THE VERY MOMENT the finger lands, when the game decides (a capture listener, just before the game's own handler, asks
      // the game's own tapProbe). A tap on empty ground must walk her, every time; a tap that was not on empty ground
      // must have reached the thing, and another empty spot is tapped, until one really was on empty ground.
      // (the touches carry real finger times, 0.08 s apart: at 1-2 frames a second they would else look like a long press)
      await p.evaluate(() => { window.__land = null; window.__landFn = e => { __land = { probe: __DDW3.tapProbe(e.clientX, e.clientY) }; }; addEventListener('pointerdown', __landFn, true);
        // (for the report only: what the game had in front of it when the finger lifted: how far away that ground is, and what she was doing)
        window.__upFn = e => { const D = __DDW3, P = D.player, T = D.THREE, r = document.getElementById('game').getBoundingClientRect(), ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), D.camera); const g = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -(P.y + .05)), new T.Vector3());
          if (window.__land) __land.up = { away: g ? +(g.x - P.x).toFixed(1) : null, x: +P.x.toFixed(1), y: +P.y.toFixed(2), cam: D.camera.position.toArray().map(v => +v.toFixed(1)), ride: P.ride ? P.ride.type : null, stair: !!P.stair, swim: !!P.swim, open: !!D.G.activityOpen, on: e.target.id, ts: Math.round(e.timeStamp) }; }; addEventListener('pointerup', __upFn, true); });
      let q = e, ok = false; const tries = [];
      for (let n = 0; n < 6; n++) {
        if (n) { q = await findEmpty(); if (!q) { tries.push('no empty spot'); await sleep(800); continue; } }
        await p.evaluate(() => { window.__land = null; }); const s1 = await stats();
        const t0 = Date.now() / 1000; await touch('touchStart', [{ ...q, id: 1 }], t0); await sleep(60); await touch('touchEnd', [], t0 + .08);
        await until(() => !!window.__land, null, 4000); let land = await p.evaluate(() => window.__land);
        const walked = await until(a => __DDW3.G.tapStats.walk > a, s1.walk, land && land.probe === null ? 4000 : 300), s2 = await stats(); land = await p.evaluate(() => window.__land) || land;
        tries.push({ at: q, land, before: s1, after: s2 });
        if (!land || land.probe === null) { ok = !!land && walked && s2.near === s1.near && s2.direct === s1.direct; break; } // (the real thing: it counts, pass or fail)
        if (walked || s2.near + s2.direct !== s1.near + s1.direct + 1) { ok = false; break; } // (it was over something, and did not reach it)
        await sleep(600); await liftAll(); await p.evaluate(() => { __DDW3.G.closePanels(); __DDW3.G.walkTo = null; });
      }
      await p.evaluate(() => { removeEventListener('pointerdown', __landFn, true); removeEventListener('pointerup', __upFn, true); });
      check(ok, `${tag}: a real tap on empty ground walks her there`, tries);
      await p.evaluate(() => { __DDW3.G.walkTo = null; });
    }
  }

  // ---------- no accidents ----------
  const guard = await p.evaluate(() => {
    const cv = document.getElementById('game'), ta = e => getComputedStyle(e).touchAction, us = e => { const s = getComputedStyle(e); return s.userSelect || s.webkitUserSelect; };
    const menu = new MouseEvent('contextmenu', { bubbles: true, cancelable: true }); cv.dispatchEvent(menu);
    const sel = new Event('selectstart', { bubbles: true, cancelable: true }); document.getElementById('jumpBtn').dispatchEvent(sel);
    window.__tm = []; window.addEventListener('touchmove', ev => window.__tm.push(ev.defaultPrevented));
    return { canvas: ta(cv), body: ta(document.body), pad: ta(document.querySelector('.dpad')), jump: ta(document.getElementById('jumpBtn')), select: us(document.body), menu: menu.defaultPrevented, sel: sel.defaultPrevented,
      scroll: [document.documentElement.scrollHeight <= innerHeight + 1, document.documentElement.scrollWidth <= innerWidth + 1], viewport: (document.querySelector('meta[name=viewport]') || {}).content || '' };
  });
  check(guard.canvas === 'none' && guard.body === 'none' && guard.pad === 'none' && guard.jump === 'none', `${tag}: touch-action is none on the picture, the page, the pad and JUMP (no zoom, no scroll)`, guard);
  check(guard.select === 'none', `${tag}: nothing on the page can be selected`, guard.select);
  check(guard.menu && guard.sel, `${tag}: the long-press menu and text selection are refused`, { menu: guard.menu, select: guard.sel });
  check(guard.scroll[0] && guard.scroll[1] && /viewport-fit=cover/.test(guard.viewport) && /user-scalable=no/.test(guard.viewport), `${tag}: the page is exactly one screen (nothing to scroll or pull) and is not zoomable`, guard);
  { const q = { x: Math.round(vp.w / 2), y: Math.round(vp.h / 2) }; await touch('touchStart', [{ ...q, id: 1 }]); await touch('touchMove', [{ x: q.x, y: q.y + 40, id: 1 }]); await touch('touchMove', [{ x: q.x, y: q.y + 80, id: 1 }]); await touch('touchEnd', []); await sleep(100);
    const tm = await p.evaluate(() => window.__tm); check(tm.length > 0 && tm.every(Boolean), `${tag}: a finger sliding down the picture is refused as a scroll / pull-to-refresh`, tm); }
  // one wobbly double touch on 🔊 counts once (the sound ends up toggled, not toggled back)
  { const sb = await box('#soundBtn'); let once = false, info = '';
    if (!sb || sb.w < 1) info = 'the sound button is not on the screen';
    for (let n = 0; sb && sb.w >= 1 && n < 3 && !once; n++) {
      const a = await p.evaluate(() => __DDW3.Sound.on); const q = { x: sb.cx, y: sb.cy, id: 1 };
      await p.evaluate(() => { window.__sbT = []; window.__sbF = e => { if (e.target && e.target.closest && e.target.closest('#soundBtn')) window.__sbT.push(Math.round(e.timeStamp)); }; addEventListener('pointerdown', window.__sbF, true); });
      const t0 = Date.now() / 1000; // (two quick touches: down, up 60 ms later, down again 150 ms after the first, up)
      await touch('touchStart', [q], t0); await touch('touchEnd', [], t0 + .06); await touch('touchStart', [q], t0 + .15); await touch('touchEnd', [], t0 + .21); await sleep(150);
      const b = await p.evaluate(() => __DDW3.Sound.on), downs = await p.evaluate(() => { removeEventListener('pointerdown', window.__sbF, true); return window.__sbT; }); once = a !== b; info = `sound ${a} → ${b}; the touches came down at ${downs.join(', ')} ms`;
      await sleep(500); if (once) { await touch('touchStart', [q]); await touch('touchEnd', []); await sleep(150); } // (put the sound back as it was)
    }
    check(once, `${tag}: a double touch on the sound button counts once`, info); }
  await liftAll();
  await p.evaluate(() => { const st = document.documentElement.style; st.removeProperty('--sal'); st.removeProperty('--sar'); st.removeProperty('--sab'); });
  await cdp.detach().catch(() => {});
}
module.exports = { touchChecks, SAFE };
if (require.main === module) console.log('This is a library: run `node tools/phone-check.cjs index.html` or `node tests/touch-controls.cjs`.');
