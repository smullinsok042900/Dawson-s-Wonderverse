// (dress-up surprises on the planets) ONE GIFT BOX per place, checked place by place (desktop, software rendering, 844×390):
//   • the dress-up shelf shows the thing as a gift box with the place's picture until it is found, and a tap there does not
//     put it on;
//   • the box is in its place, big on the screen (≥ 60 px), clear of the path's busy spots (tools: gift-audit with the
//     overlap detector), and it wobbles only while she is near;
//   • walking up to it (or tapping it) opens it: it goes, a little party, the new thing is on her at once and found for good;
//   • fly away and back: no box any more (it is never built again), and the thing is still hers after a reload.
// Saves a picture of each box (screenshots/gift-<place>.jpg) unless DDW_FLAGS has &norender.
// usage: NODE_PATH=$(npm root -g) node tests/dress-gifts.cjs [index.html] [place ...]
const { chromium } = require('playwright'); const path = require('node:path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const PLACES = { saturn: ['ringhat', 'head', 'hats', 'tap'], jelly: ['jellypack', 'back', 'other', 'walk'], bubble: ['bubbles', 'neck', 'necklaces', 'walk'], volcano: ['lavaboots', 'feet', 'clothes', 'walk'] };
let fails = 0; const check = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  — ' + info : '')); if (!ok) fails++; };
(async () => {
  const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), only = process.argv.slice(3), render = !/norender/.test(process.env.DDW_FLAGS || '');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 })).newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const boot = async () => { await page.goto('file://' + file + '?test' + (process.env.DDW_FLAGS || ''), { timeout: 600000 }); await page.waitForFunction(() => document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); await page.locator('#playBtn').click(); await sleep(2500); };
  await boot(); const ev = (f, a) => page.evaluate(f, a);
  const fly = async id => { await ev(id => __DDW3.G.space.goTo(__DDW3.G.space.places.findIndex(p => p[0] === id)), id); await page.waitForFunction(() => __DDW3.player.layer === 'space' && !__DDW3.player.ride, null, { timeout: 240000 }); await sleep(1500); return ev(() => __DDW3.G.spaceBounds[0] - 1); };
  const put = x => ev(x => { const P = __DDW3.player; P.ride = null; P.x = x; P.y = 0; P.vx = P.vy = 0; P.z = 0; P.grounded = true; }, x);
  const gift = item => ev(item => { let g = null, sc = __DDW3.G.me().root; while (sc.parent) sc = sc.parent; sc.traverse(o => { if (o.name === 'gift:' + item) g = o; }); if (!g) return null; let vis = true; for (let q = g; q; q = q.parent) if (!q.visible) vis = false;
    const T = __DDW3.THREE, bb = new T.Box3().setFromObject(g), pts = []; for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) pts.push(__DDW3.toScreen(x, y, z));
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y); return { vis, x: g.position.x, y: g.position.y, z: g.position.z, rz: g.rotation.z, w: Math.round(Math.max(...xs) - Math.min(...xs)), h: Math.round(Math.max(...ys) - Math.min(...ys)), cx: (Math.max(...xs) + Math.min(...xs)) / 2, cy: (Math.max(...ys) + Math.min(...ys)) / 2, onScreen: Math.min(...xs) > 0 && Math.max(...xs) < innerWidth && Math.min(...ys) > 0 && Math.max(...ys) < innerHeight }; }, item);
  const has = item => ev(item => !!(__DDW3.world.wearFound || {})[item], item);
  const wornNow = ([item, slot]) => ev(([item, slot]) => slot === 'feet' ? ((__DDW3.world.clothes || {})[__DDW3.player.creature] || {}).feet === item : !!((__DDW3.G.me().parts.worn || {})[slot] && __DDW3.G.me().parts.worn[slot].userData.acc === item), [item, slot]);
  const shelfCard = async ([item, , cat]) => { await page.locator('#dressBtn').click(); await sleep(500); await page.locator(`#dressPanel .dTab[aria-label="${cat}"]`).click(); await sleep(300);
    const r = await ev(item => { const el = document.querySelector(`#dressPanel .dItem[aria-label="${item}"]`); return el ? { cls: el.className, pic: !!el.querySelector('.dPl'), box: (el.textContent || '').includes('🎁') } : null; }, item);
    let wornAfterTap = null; if (r && /locked/.test(r.cls)) { await page.locator(`#dressPanel .dItem[aria-label="${item}"]`).click(); await sleep(300); wornAfterTap = await wornNow(PLACES[Object.keys(PLACES).find(k => PLACES[k][0] === item)]); }
    await page.locator('#dressDone').click(); await sleep(400); return { ...r, wornAfterTap }; };
  for (const [id, spec] of Object.entries(PLACES)) {
    if (only.length && !only.includes(id)) continue; const [item, slot, , how] = spec;
    const before = await shelfCard(spec);
    check(`${id}: before it is found, the ${item} is a gift box with the place's picture on the shelf, and a tap does not put it on`, before && /locked/.test(before.cls) && before.pic && before.box && before.wornAfterTap === false, JSON.stringify(before));
    const X = await fly(id); let g = await gift(item);
    check(`${id}: its gift box is built with the place`, !!g && g.vis, JSON.stringify(g));
    if (!g) continue;
    await put(g.x - 30); await sleep(600); const far0 = await gift(item); await sleep(500); const far1 = await gift(item);
    check(`${id}: far away the box keeps still (no work)`, far0.rz === far1.rz && far0.y === far1.y, JSON.stringify([far0.rz, far1.rz]));
    await put(g.x - 4); await sleep(1500);
    let near = [], big = await gift(item); for (let k = 0; k < 26; k++) { near.push((await gift(item)).rz); await sleep(110); }
    check(`${id}: near it, the box is on the screen and big (at least 60 px at 844×390), and it wobbles`, big.onScreen && Math.min(big.w, big.h) >= 60 && new Set(near.map(v => v.toFixed(3))).size > 2, JSON.stringify({ w: big.w, h: big.h, on: big.onScreen, wob: new Set(near.map(v => v.toFixed(3))).size }));
    if (render) await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', `gift-${id}.jpg`), type: 'jpeg', quality: 82 });
    if (how === 'tap') { g = await gift(item); await page.mouse.click(g.cx, g.cy); }
    else { await ev(() => { __DDW3.keys.right = true; }); await page.waitForFunction(item => !!(__DDW3.world.wearFound || {})[item], item, { timeout: 15000 }).catch(() => {}); await ev(() => { __DDW3.keys.right = false; }); }
    await sleep(1200); const after = await gift(item);
    check(`${id}: ${how === 'tap' ? 'tapping it' : 'walking up to it'} opens it: the box goes, the ${item} is found for good and on her at once`, await has(item) && after && !after.vis && await wornNow(spec) && await ev(i => __DDW3.world.disc.has('wear_' + i), item), JSON.stringify({ found: await has(item), vis: after && after.vis, worn: await wornNow(spec) }));
    await ev(() => __DDW3.G.space.goHome()); await page.waitForFunction(() => __DDW3.player.layer !== 'space', null, { timeout: 60000 }).catch(() => {}); await sleep(800);
    await fly(id); await sleep(800); check(`${id}: back again, there is no box any more`, !(await gift(item)), '');
    const cardAfter = await shelfCard(spec); check(`${id}: on the shelf it is its own picture now, not a gift box`, cardAfter && !/locked/.test(cardAfter.cls) && !cardAfter.pic, JSON.stringify(cardAfter));
    await ev(() => __DDW3.G.space.goHome()); await page.waitForFunction(() => __DDW3.player.layer !== 'space', null, { timeout: 60000 }).catch(() => {}); await sleep(500);
  }
  await ev(() => __DDW3.save()); await boot();
  const keep = await ev(L => Object.values(L).filter(s => !(__DDW3.world.wearFound || {})[s[0]]).map(s => s[0]), only.length ? Object.fromEntries(Object.entries(PLACES).filter(([k]) => only.includes(k))) : PLACES);
  check('after a reload, everything found stays found', keep.length === 0, JSON.stringify(keep));
  check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
