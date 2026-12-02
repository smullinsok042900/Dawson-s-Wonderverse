// (build 158, the family's request) THE DEEP CAVES under the ball pit: through the glowing cave mouth in the underground she
// walks into a much bigger cave world (glow-worm cave, underground river, dinosaur cave, crystal grotto) and at the digging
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
  // (build 195, the family's request: no button at the wall) down in the underground she WALKS down the cave stairs at its far
  //  end, and at the foot of the stairs she goes straight into the deep caves
  await ev(() => { const P = __DDW3.player; P.layer = ''; P.x = 12; P.y = -6; P.vx = P.vy = 0; P.grounded = true; }); await sleep(1500);
  check('there is no button to press at the wall any more', await ev(() => !__DDW3.G.interact.some(i => i.action === 'Into the deep caves!')));
  const steps = []; await page.keyboard.down('ArrowLeft');
  const inside = await until(() => { const P = __DDW3.player; (window.__ys = window.__ys || []).push(+P.y.toFixed(2)); return P.layer === 'room'; }, null, 120000);
  await page.keyboard.up('ArrowLeft'); const ys = await ev(() => [...new Set(window.__ys)].filter(y => y < -6.1 && y > -9));
  check('she walks down the stairs, step by step', ys.some(y => y < -6.9) && ys.some(y => y < -7.9), JSON.stringify(ys.slice(0, 12)));
  const R = await ev(() => ({ layer: __DDW3.player.layer, cam: !!__DDW3.G.roomCam, x: __DDW3.player.x }));
  check('at the foot of the stairs she walks straight into the DEEP CAVES', inside && R.layer === 'room' && R.cam, JSON.stringify(R));
  await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'caves-glow.jpg'), type: 'jpeg', quality: 85 });
  const X0 = await ev(() => __DDW3.G.tunnelBounds[0] + .3);
  const go = (x, y = 0) => ev(([x, y]) => { const P = __DDW3.player; P.x = x; P.y = y; P.vx = P.vy = 0; P.grounded = true; }, [x, y]);
  // the bounce mushroom up to the ledge with its gem
  await go(X0 + 21); await room('Bounce mushroom'); check('the bounce mushroom throws her up to the high ledge: a glowing cave gem', await until(() => __DDW3.world.disc.has('cavegem'), null, 15000) || await ev(() => __DDW3.player.y > 3.5));
  // the river: walk in and she splashes back to the bank; the stepping stones carry her across
  await go(X0 + 38); await sleep(1500); check('fall into the underground river: splash, back to the bank (no losing)', await until(X0 => __DDW3.player.y >= 0 && __DDW3.player.x < X0 + 34, X0, 15000));
  await go(X0 + 43, .15); await sleep(1200); check('the stepping stones hold her above the water', await ev(() => __DDW3.player.y > .1 && __DDW3.player.grounded));
  await go(X0 + 63); await room('Dinosaur bones'); check('the dinosaur cave: a giant skeleton, RAWR', await ev(() => __DDW3.world.disc.has('dinobones')));
  await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'caves-dino.jpg'), type: 'jpeg', quality: 85 });
  await go(X0 + 81); await room('Crystals'); check('the crystal grotto: crystals that chime', await ev(() => __DDW3.world.disc.has('cavecrystals')));
  // THE SHOVEL and the digging wall
  await go(X0 + 90); await room('Take the shovel'); check('she takes the shovel (in her hand)', await ev(() => !!__DDW3.G.holding));
  const before = await ev(() => __DDW3.world.exp.digs ? __DDW3.world.exp.digs.length : 0);
  await go(X0 + 91.2); await page.keyboard.down('ArrowRight'); const dugIn = await until(X0 => __DDW3.player.x > X0 + 96, X0, 60000); await page.keyboard.up('ArrowRight');
  const after = await ev(() => (__DDW3.world.exp.digs || []).length);
  check('walking into the earth with the shovel digs a tunnel she walks along', dugIn && after >= before + 8, `dug ${after - before} bits, she is at ${(await ev(() => __DDW3.player.x)) - X0}`);
  await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'caves-dig.jpg'), type: 'jpeg', quality: 85 });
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
  await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'caves-deep.jpg'), type: 'jpeg', quality: 85 });
  check('she cannot jump up through the earth (the tunnel has a ceiling)', await ev(async () => { const P = __DDW3.player, y = P.y; P.vy = 14; P.grounded = false; await new Promise(r => setTimeout(r, 1500)); return P.y < y + 1.6; }));
  check('her tunnels are kept (saved in the game)', await ev(() => Array.isArray(__DDW3.world.exp.digs) && __DDW3.world.exp.digs.length >= 10));
  // a gem hidden in the earth: dig to it (column 6, row 5 = 98, -3) by tapping the earth around it
  const gemGot = await ev(async X0 => { const P = __DDW3.player; P.x = X0 + 98.5; P.y = -3; P.vy = 0; P.grounded = true; await new Promise(r => setTimeout(r, 800)); return true; }, X0);
  void gemGot; await room('Dig!'); await sleep(1500);
  check('the 🐾 "Dig!" button digs too', await ev(n => __DDW3.world.exp.digs.length > n, after));
  await ev(() => __DDW3.G.interact.find(i => i.layer === 'room' && i.action === 'Go outside').run()); await sleep(1500);
  check('the way back out takes her to the underground (and the shovel stays in the caves)', await ev(() => __DDW3.player.layer === '' && __DDW3.player.y < -4 && !__DDW3.G.holding));
  // (build 195) back out: she comes out at the top of the cave stairs, in the underground, and stays there (no loop back in)
  await ev(() => __DDW3.G.rooms.leave()); await sleep(2500);
  const O = await ev(() => ({ layer: __DDW3.player.layer, x: +__DDW3.player.x.toFixed(2), y: +__DDW3.player.y.toFixed(2) }));
  check('leaving the caves brings her back to the top of the stairs (and she stays out)', O.layer === '' && O.x > 8.6 && O.y > -6.1 && O.y < -5.9, JSON.stringify(O));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
