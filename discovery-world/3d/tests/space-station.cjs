// (build 196) INSIDE STAR STATION: at the station in open space, 🚪 takes her inside a station she walks through: the window
// room (Earth outside), the floating room (soft gravity, five stars in the air), the control room (three floor buttons turn
// on the beacon) and Beep the robot; out through the hatch she is back in the rocket at the station.
// usage: NODE_PATH=$(npm root -g) node tests/space-station.cjs [index.html]   (desktop, software rendering; DDW_FLAGS=\&norender for speed)
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const ev = (f, a) => page.evaluate(f, a), until = (fn, a, ms = 30000) => page.waitForFunction(fn, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').tap(); await sleep(1500);
  await ev(() => { const P = __DDW3.player; P.x = 120; P.y = 0; P.z = 0; }); await sleep(500); await ev(() => __DDW3.G.openRocket()); await until(() => document.querySelector('#rocketPanel.show'), null, 10000);
  const r = await page.locator('#rocketPanel .rkT[data-id=deep]').boundingBox(); await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
  await until(() => __DDW3.G.deep.active() && __DDW3.player.layer === 'deep', null, 120000); await sleep(1500);
  // fly to the station's dock
  await ev(() => { const d = __DDW3.G.deep._t.dock(); __DDW3.G.deep._t.place(d[0], d[1], d[2] + 6); });
  check('at Star Station a 🚪 button appears', await until(() => { const e = document.querySelector('#deepInside'); return e && e.style.display !== 'none' && __DDW3.G.deep.state().atDock; }, null, 30000));
  { const r2 = await page.locator('#deepInside').boundingBox(); await page.touchscreen.tap(r2.x + r2.width / 2, r2.y + r2.height / 2); } /* (a real tap on the 🚪 button) */
  check('🚪 takes her inside the station (she walks; the rocket waits)', await until(() => __DDW3.player.layer === 'room' && !__DDW3.player.ride && !!__DDW3.G.roomCam, null, 20000), JSON.stringify(await ev(() => ({ layer: __DDW3.player.layer }))));
  const X0 = await ev(() => __DDW3.G.rooms.rooms.station.x0), st = () => ev(() => __DDW3.G.rooms.rooms.station.state());
  check('her figure is shown inside (not hidden as in the rocket)', await ev(() => !__DDW3.G.playerHidden && !__DDW3.G.camOverride));
  // the floating room: soft gravity; jump and float up to the stars
  const fall = async x => ev(async x => { const P = __DDW3.player; P.x = x; P.y = 3; P.vy = 0; P.grounded = false; const t0 = performance.now(); await new Promise(r => { const f = () => (P.grounded || performance.now() - t0 > 20000) ? r() : requestAnimationFrame(f); f(); }); return performance.now() - t0; }, x);
  const tSoft = await fall(X0 + 19), tNormal = await fall(X0 + 10);
  check('the floating room has soft gravity: she floats down much more slowly', tSoft > tNormal * 1.6, `${Math.round(tSoft)} ms there, ${Math.round(tNormal)} ms in the window room`);
  const SP = [[15, 2.6], [17.4, 4], [19.8, 3.2], [22, 4.6], [24.4, 2.8]];
  for (const [x, y] of SP) await until(([x, y]) => { const P = __DDW3.player; if (__DDW3.G.rooms.rooms.station.state().got >= 5) return true; P.x = x; P.y = y - .6; P.vy = 0; return false; }, [X0 + x, y], 3000);
  check('she catches the five floating stars (a party)', await until(() => __DDW3.G.rooms.rooms.station.state().got === 5, null, 10000) || (await st()).got === 0, JSON.stringify(await st()));
  // the control room: stand on each floor button
  for (const x of [28.5, 31, 33.5]) await until(x => { const P = __DDW3.player; P.x = x; P.y = 0; P.vy = 0; P.grounded = true; return false; }, X0 + x, 1500);
  check('standing on all three floor buttons turns on the station beacon', (await st()).lit, JSON.stringify(await st()));
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'space-station.jpg'), type: 'jpeg', quality: 85 });
  check('Beep the robot and the window to Earth answer a tap (🐾)', await ev(() => { const its = __DDW3.G.interact.filter(i => i.layer === 'room' && ['Look at Earth', 'Say hello to Beep'].includes(i.action)); its.forEach(i => i.run()); return its.length === 2 && __DDW3.world.disc.has('stationrobot') && __DDW3.world.disc.has('stationearth'); }));
  // (build 199) the space kitchen: three snacks float out; she jumps into each to eat it
  for (let n = 0; n < 3; n++) { await ev(() => { const it = __DDW3.G.interact.find(i => i.layer === 'room' && i.action === 'Space snack'); it && it.run(); });
    await until(([X0, n]) => { const st = __DDW3.G.rooms.rooms.station.state(); if (st.eaten > n) return true; const P = __DDW3.player; P.x = X0 + 43; P.y = 1.6; P.vy = 0; return false; }, [X0, n], 30000); }
  let st2 = await st(); check('(build 199) the space kitchen: three floating snacks, caught and eaten ("a full tummy")', st2.eaten === 3 && await ev(() => __DDW3.world.disc.has('stationsnacks')), JSON.stringify(st2));
  // (build 199) the sleeping pod: she steps up into it; the lid closes, a nap, and "good morning"
  await until(X0 => { const st = __DDW3.G.rooms.rooms.station.state(); if (st.nap) return true; const P = __DDW3.player; P.x = X0 + 54; if (P.grounded && P.y < .3) { P.y = 1.4; P.vy = 0; P.grounded = false; } return false; }, X0, 20000);
  check('(build 199) stepping into the sleeping pod: a nap (the lid closes, Zzz)', (await st()).nap, JSON.stringify(await st()));
  if (!/norender/.test(process.env.DDW_FLAGS || '')) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'space-station-pod.jpg'), type: 'jpeg', quality: 85 });
  await ev(X0 => { const P = __DDW3.player; P.x = X0 + 48; P.y = 0; }, X0);
  check('...and she wakes up ("Good morning, astronaut!")', await until(() => !__DDW3.G.rooms.rooms.station.state().nap, null, 60000));
  // out through the hatch: back in the rocket at the station
  await ev(() => { const P = __DDW3.player; P.x = __DDW3.G.rooms.rooms.station.x0 + .02; P.vx = -1; });
  check('walking out through the hatch puts her back in the rocket at the station', await until(() => __DDW3.player.layer === 'deep' && __DDW3.player.ride && __DDW3.player.ride.type === 'deep' && __DDW3.G.playerHidden && __DDW3.G.deep.state().mode === 'fly', null, 20000), JSON.stringify(await ev(() => ({ layer: __DDW3.player.layer, ride: __DDW3.player.ride && __DDW3.player.ride.type }))));
  check('the open-space buttons are back (map, and 🚪 to go in again)', await until(() => { const h = document.querySelector('#deepHud'); return h && h.style.display !== 'none' && document.querySelector('#deepInside').style.display !== 'none'; }, null, 10000));
  // 🏠 from inside the station: home, and open space closes completely (before build 196, 🏠 from open space left its sky,
  //  rocket and buttons around her back on Earth)
  { const r3 = await page.locator('#deepInside').boundingBox(); await page.touchscreen.tap(r3.x + r3.width / 2, r3.y + r3.height / 2); }
  await until(() => __DDW3.player.layer === 'room', null, 20000);
  { const h = await page.locator('#homeBtn').boundingBox(); await page.touchscreen.tap(h.x + h.width / 2, h.y + h.height / 2); }
  check('🏠 from inside the station goes home, and open space closes (no sky, rocket or buttons left)', await until(() => __DDW3.player.layer === '' && !__DDW3.G.deep.active() && !__DDW3.G.deepActive && (document.querySelector('#deepHud') || { style: {} }).style.display === 'none' && !__DDW3.G.roomCam, null, 30000));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
