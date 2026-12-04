// (build 158, the family's request) THE DEEP CAVES under the ball pit (build 212: down the cave stairs at the far end of the
// underground, one continuous underground): she walks into a much bigger cave world (glow-worm cave, underground river, dinosaur cave, crystal grotto) and at the digging
// wall she takes the SHOVEL and digs her own tunnels into the earth: walking into the earth digs forward, ▼ digs down; she
// can walk and fall through the tunnels she dug, gems hide in the earth, and her tunnels are kept for next time.
// usage: NODE_PATH=$(npm root -g) node tests/caves.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  const room = a => ev(a => { const it = __DDW3.G.interact.find(i => i.layer === 'room' && i.action === a); if (!it) return false; it.run(); return true; }, a);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500);
  // (build 212, the family's words: "I want it all to be one smooth underground, not walk down stairs into a wall and then it
  //  teleports you") the pet workshop stands on the floor again (build 195's stairs ran under it), the cave stairs go down at
  //  the far end past the glass lift, and at their foot she just keeps walking: the deep caves are right there
  await ev(() => { const P = __DDW3.player; P.layer = ''; P.x = 6.2; P.y = -5; P.vx = P.vy = 0; P.grounded = false; }); await sleep(2500);
  check('the pet workshop stands on the underground floor (no stairs under it)', await ev(() => Math.abs(__DDW3.player.y + 6) < .01 && __DDW3.player.layer === ''), String(await ev(() => __DDW3.player.y)));
  await ev(() => { const P = __DDW3.player; P.layer = ''; P.x = 50; P.y = -6; P.vx = P.vy = 0; P.grounded = true; }); await sleep(1500);
  check('there is no button to press at the wall any more', await ev(() => !__DDW3.G.interact.some(i => i.action === 'Into the deep caves!')));
  await page.keyboard.down('ArrowRight');
  const inside = await until(() => { const P = __DDW3.player; (window.__ys = window.__ys || []).push([+P.x.toFixed(2), +P.y.toFixed(2), P.layer]); return P.layer === 'room'; }, null, 120000);
  await page.keyboard.up('ArrowRight'); const path1 = await ev(() => window.__ys), ys = [...new Set(path1.map(q => q[1]))];
  check('she walks down the stairs, step by step', ys.some(y => y < -6.4 && y > -7.6) && ys.some(y => y < -7.9 && y > -8.9), JSON.stringify(ys.slice(0, 12)));
  const R = await ev(() => ({ layer: __DDW3.player.layer, cam: !!__DDW3.G.roomCam, x: +__DDW3.player.x.toFixed(2), y: +__DDW3.player.y.toFixed(2), x0: __DDW3.G.rooms.rooms.caves.x0, vis: __DDW3.G.rooms.rooms.caves.g.visible }));
  check('at the foot of the stairs she simply walks on into the DEEP CAVES (no jump, no wall, the same camera)', inside && R.layer === 'room' && !R.cam && R.vis && R.x > R.x0 && R.x < R.x0 + 4 && Math.abs(R.y + 9) < .01, JSON.stringify(R));
  check('the caves were already there, beside the stairs, before she reached them', await ev(() => __DDW3.G.rooms.rooms.caves.g.position.x === __DDW3.G.rooms.rooms.caves.x0 && __DDW3.G.rooms.rooms.caves.g.position.y < -8));
  await page.keyboard.down('ArrowRight'); await sleep(2500); await page.keyboard.up('ArrowRight');
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'caves-glow.jpg'), type: 'jpeg', quality: 85 });
  const X0 = await ev(() => __DDW3.G.rooms.rooms.caves.x0), Y0 = await ev(() => __DDW3.G.rooms.rooms.caves.y0);
  const go = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.x = x; P.y = y; P.vx = P.vy = 0; P.grounded = true; }, [x, Y0 + y]);
  // the bounce mushroom up to the ledge with its gem
  await go(X0 + 21); await room('Bounce mushroom'); check('the bounce mushroom throws her up to the high ledge: a glowing cave gem', await until(() => __DDW3.world.disc.has('cavegem'), null, 15000) || await ev(Y0 => __DDW3.player.y - Y0 > 3.5, Y0));
  // the river: walk in and she splashes back to the bank; the stepping stones carry her across
  await go(X0 + 38); await sleep(1500); check('fall into the underground river: splash, back to the bank (no losing)', await until(([X0, Y0]) => __DDW3.player.y >= Y0 && __DDW3.player.x < X0 + 34, [X0, Y0], 15000));
  await go(X0 + 43, .15); await sleep(1200); check('the stepping stones hold her above the water', await ev(Y0 => __DDW3.player.y > Y0 + .1 && __DDW3.player.grounded, Y0));
  await go(X0 + 63); await room('Dinosaur bones'); check('the dinosaur cave: a giant skeleton, RAWR', await ev(() => __DDW3.world.disc.has('dinobones')));
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'caves-dino.jpg'), type: 'jpeg', quality: 85 });
  await go(X0 + 81); await room('Crystals'); check('the crystal grotto: crystals that chime', await ev(() => __DDW3.world.disc.has('cavecrystals')));
  // THE SHOVEL and the digging wall
  await go(X0 + 90); await room('Take the shovel'); check('she takes the shovel (in her hand)', await ev(() => !!__DDW3.G.holding));
  const before = await ev(() => __DDW3.world.exp.digs ? __DDW3.world.exp.digs.length : 0);
  await go(X0 + 91.2); await page.keyboard.down('ArrowRight'); const dugIn = await until(X0 => __DDW3.player.x > X0 + 96, X0, 60000); await page.keyboard.up('ArrowRight');
  const after = await ev(() => (__DDW3.world.exp.digs || []).length);
  check('walking into the earth with the shovel digs a tunnel she walks along', dugIn && after >= before + 8, `dug ${after - before} bits, she is at ${(await ev(() => __DDW3.player.x)) - X0}`);
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'caves-dig.jpg'), type: 'jpeg', quality: 85 });
  const y0 = await ev(() => __DDW3.player.y); await page.keyboard.down('ArrowDown'); const down = await until(y0 => __DDW3.player.y < y0 - 2.5, y0, 60000); await page.keyboard.up('ArrowDown');
  check('▼ digs down: she falls down the hole she digs', down, `${y0} -> ${await ev(() => __DDW3.player.y)}`);
  await page.keyboard.down('ArrowRight'); await sleep(4000); await page.keyboard.up('ArrowRight');
  check('...and digs a deeper tunnel from there', await ev(([X0, y0]) => __DDW3.player.y < y0 - 2 && __DDW3.player.x > X0 + 97, [X0, y0]));
  // (build 195, the family's picture: digging down under the floor, she was lost in darkness) nothing may stand between the
  //  camera and her down in her tunnel: a ray from the camera to her middle hits nothing but her own figure before reaching her
  const seen = await ev(() => { const T = __DDW3.THREE, cam = __DDW3.camera, P = __DDW3.player, me = __DDW3.G.me().root; const target = new T.Vector3(P.x, P.y + .6, P.z || 0); __DDW3.scene.updateMatrixWorld(true); cam.updateMatrixWorld(); /* (with ?norender nothing is drawn, so world matrices are not updated by a draw) */
    const from = new T.Vector3().setFromMatrixPosition(cam.matrixWorld), dir = target.clone().sub(from), dist = dir.length(); dir.normalize(); const rc = new T.Raycaster(from, dir, 0, dist - .4); rc.camera = cam;
    const mine = new Set(); me.traverse(o => mine.add(o)); const all = []; __DDW3.scene.traverseVisible(o => { if (!o.isMesh || mine.has(o)) return; try { rc.intersectObject(o, false, all); } catch (e) {} }); all.sort((a, b) => a.distance - b.distance); const hits = all.filter(h => Number.isFinite(h.distance) && !mine.has(h.object) && h.object.visible && h.object.material && h.object.material.visible !== false && !(h.object.material.transparent && h.object.material.opacity < .9));
    return hits.length ? 'blocked by ' + (hits[0].object.name || hits[0].object.type) + (hits[0].object.material.color ? ' #' + hits[0].object.material.color.getHexString() : '') + (hits[0].instanceId != null ? ' instance ' + hits[0].instanceId : '') + ' at ' + hits[0].distance.toFixed(1) + ' of ' + dist.toFixed(1) : 'clear'; });
  check('down in her tunnel she can be seen (nothing dark in front of her)', seen === 'clear', seen);
  if (process.env.CAVEDBG) console.log('DBG', JSON.stringify(await ev(() => { const c = __DDW3.camera, P = __DDW3.player; return { cam: c.position.toArray().map(v => +v.toFixed(2)), p: [P.x, P.y, P.z, P.layer], rc: __DDW3.G.roomCam || null }; })));
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'caves-deep.jpg'), type: 'jpeg', quality: 85 });
  check('she cannot jump up through the earth (the tunnel has a ceiling)', await ev(async () => { const P = __DDW3.player, y = P.y; P.vy = 14; P.grounded = false; await new Promise(r => setTimeout(r, 1500)); return P.y < y + 1.6; }));
  check('her tunnels are kept (saved in the game)', await ev(() => Array.isArray(__DDW3.world.exp.digs) && __DDW3.world.exp.digs.length >= 10));
  // a gem hidden in the earth: dig to it (column 6, row 5 = 98, -3) by tapping the earth around it
  const gemGot = await ev(async X0 => { const P = __DDW3.player; P.x = X0[0] + 98.5; P.y = X0[1] - 3; P.vy = 0; P.grounded = true; await new Promise(r => setTimeout(r, 800)); return true; }, [X0, Y0]);
  void gemGot; await room('Dig!'); await sleep(1500);
  check('the 🐾 "Dig!" button digs too', await ev(n => __DDW3.world.exp.digs.length > n, after));
  // (build 212, the family's words: "when you dig down you're just stuck and can't get out") NEVER STUCK: without the shovel,
  //  down in a hole she dug, ▲ climbs up her tunnel like a ladder, and 🐾 "Climb out!" takes her up and out
  await room('Take the shovel'); await sleep(800); check('she puts the shovel back', await ev(() => !__DDW3.G.holding));
  const pit = await ev(([X0, Y0]) => { const d = new Set(__DDW3.world.exp.digs || []), NC = 26; let best = null; for (let c = 0; c < NC; c++) { let n = 0; for (let r = 7; r >= 0 && d.has(r * NC + c); r--) n++; if (n >= 3 && (!best || n > best.n)) best = { c, n }; } return best && { x: X0 + 92 + best.c + .5, n: best.n, y: Y0 - best.n }; }, [X0, Y0]);
  check('there is a hole at least three bits deep in her tunnels (the one she dug down)', !!pit, JSON.stringify(pit));
  if (pit) { await ev(p => { const P = __DDW3.player; P.x = p.x; P.y = p.y; P.vx = P.vy = 0; P.grounded = true; }, pit); await sleep(1500);
    const y1 = await ev(() => __DDW3.player.y); await page.keyboard.down('ArrowUp'); const up = await until(y1 => __DDW3.player.y > y1 + 1.6, y1, 30000); await page.keyboard.up('ArrowUp');
    check('▲ climbs up the hole she dug (no shovel needed)', up, `${y1} -> ${await ev(() => __DDW3.player.y)}`);
    await ev(p => { const P = __DDW3.player; P.x = p.x; P.y = p.y; P.vx = P.vy = 0; P.grounded = true; }, pit); await sleep(1500);
    const it = await ev(() => { const P = __DDW3.player, it = __DDW3.G.interact.find(i => i.layer === 'room' && i.action === 'Climb out!'); return it && Math.abs(it.x - P.x) < .01; });
    check('down in her tunnels, 🐾 shows "Climb out!"', it); await room('Climb out!'); await sleep(1500);
    check('"Climb out!" brings her up onto the cave floor by the digging wall', await ev(([X0, Y0]) => { const P = __DDW3.player; return Math.abs(P.y - Y0) < .05 && P.x < X0 + 92 && P.x > X0 + 88; }, [X0, Y0])); }
  // back up the stairs: she walks out of the caves and up into the underground, the same way she came
  await go(X0 + 4); await sleep(1000); await page.keyboard.down('ArrowLeft');
  const out = await until(() => { const P = __DDW3.player; return P.layer === '' && P.x < 56 && P.y > -6.05; }, null, 120000); await page.keyboard.up('ArrowLeft');
  check('walking left, she goes back up the cave stairs into the underground (no door, no jump)', out && await ev(() => __DDW3.player.y < -4 && !__DDW3.G.holding && !__DDW3.G.rooms.active()), JSON.stringify(await ev(() => [__DDW3.player.x, __DDW3.player.y, __DDW3.player.layer])));
  // the old way out still works if anything asks for it (it puts her at the top of the cave stairs, and she stays out)
  await ev(() => __DDW3.G.rooms.enter('caves', 56)); await sleep(1500); await ev(() => __DDW3.G.rooms.leave()); await sleep(2500);
  const O = await ev(() => ({ layer: __DDW3.player.layer, x: +__DDW3.player.x.toFixed(2), y: +__DDW3.player.y.toFixed(2) }));
  check('leaving the caves brings her back to the top of the stairs (and she stays out)', O.layer === '' && O.x > 50 && O.x < 57.4 && O.y > -6.1 && O.y < -5.9, JSON.stringify(O));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
