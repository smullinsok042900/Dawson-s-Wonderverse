// (start-up) THE OFFLINE HELPER (sw.js) AND UPDATES: the game opens from the saved copy without asking the website for
// the page, a new build still arrives by itself, and a broken download can never replace the saved game.
// It serves the game from a small local web server whose "published build" the test changes, and counts what is asked for.
// usage: NODE_PATH=$(npm root -g) node tests/sw-update.cjs [index.html]      (a state test: DDW_FLAGS is not used; frames are not drawn)
const { chromium } = require('playwright'); const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib'), crypto = require('node:crypto');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const file = path.resolve(process.argv[2] || 'index.html'), dir = path.dirname(file), HERE = path.resolve(__dirname, '..');
const html0 = fs.readFileSync(file, 'utf8'), B0 = (html0.match(/<meta name="ddw-build" content="([^"]*)"/) || [])[1];
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + m); };
if (!B0) { console.log('FAIL the page does not name its build (<meta name="ddw-build">)'); process.exit(1); }
// the same game named as another build (the page's meta and the game's own build number)
const as = b => { const re = new RegExp('(var [\\w$]+=)"' + B0 + '"(;[\\w$]+\\.build=)'); if (!re.test(html0)) throw new Error('build number not found in the game code'); return html0.replace(`<meta name="ddw-build" content="${B0}">`, `<meta name="ddw-build" content="${b}">`).replace(re, `$1"${b}"$2`); };
const site = { build: B0, html: html0, cut: false, down: false, slow: 0, log: [] };
const publish = b => { site.build = b; site.html = b === B0 ? html0 : as(b); site.zip = null; };
const srv = http.createServer((req, res) => { const u = new URL(req.url, 'http://x'); let name = u.pathname.replace(/^\/+/, '') || 'index.html';
  if (site.down) { site.log.push(name + ':down'); return req.socket.destroy(); }
  const send = (body, type, zip) => { const etag = '"' + crypto.createHash('sha1').update(body).digest('hex').slice(0, 16) + '"', head = { ETag: etag, 'Cache-Control': 'max-age=600' };
    if (req.headers['if-none-match'] === etag) { site.log.push(name + ':304'); res.writeHead(304, head); return res.end(); }
    site.log.push(name + ':200'); res.writeHead(200, { ...head, 'Content-Type': type, ...(zip ? { 'Content-Encoding': 'gzip' } : {}) }); res.end(zip ? zlib.gzipSync(body, { level: 1 }) : body); };
  if (name === 'index.html') return setTimeout(() => send(Buffer.from(site.cut ? site.html.slice(0, site.html.length >> 1) : site.html), 'text/html; charset=utf-8', true), site.slow);
  if (name === 'version.json') return send(Buffer.from(JSON.stringify({ build: site.build })), 'application/json');
  let f = path.join(dir, name); if (!fs.existsSync(f)) f = path.join(HERE, name); if (name.includes('..') || !fs.existsSync(f) || !fs.statSync(f).isFile()) { site.log.push(name + ':404'); res.writeHead(404); return res.end(); }
  send(fs.readFileSync(f), /\.js$/.test(f) ? 'text/javascript' : /\.png$/.test(f) ? 'image/png' : 'application/json'); });
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/?test&norender`;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }); const errs = [];
  const pages = n => site.log.slice(n).filter(l => l.startsWith('index.html:200')).length;
  const open = async () => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); const n = site.log.length; await p.goto(url, { waitUntil: 'commit', timeout: 600000 });
    await p.waitForFunction(() => window.__DDW3 && document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }); return { p, n }; };
  const build = p => p.evaluate(() => __DDW3.G.build), oops = p => p.evaluate(() => !document.getElementById('oops').hidden);
  const saved = p => p.evaluate(async () => { const c = await caches.open((await caches.keys())[0]), r = await c.match('./index.html'); return r ? r.headers.get('X-DDW-Build') : null; });
  const waitSaved = (p, bld) => p.waitForFunction(async bld => { for (const k of await caches.keys()) { const r = await (await caches.open(k)).match('./index.html'); if (r && r.headers.get('X-DDW-Build') === bld) return true; } return false; }, bld, { timeout: 120000, polling: 250 });
  const check = p => p.evaluate(() => { __DDW3.G.updateTest = true; __DDW3.G.checkForUpdate(); });

  // 1. a first visit: from the website; the helper then saves ONE copy
  let { p, n } = await open(); ok(await build(p) === B0, `a first visit shows build ${B0}`);
  await p.evaluate(() => navigator.serviceWorker.ready); await waitSaved(p, B0); await p.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 60000 });
  ok(pages(n) <= 2, `the first visit downloads the page for the visit and once for the saved copy, not three times (${pages(n)})`);
  ok(await p.evaluate(async () => (await caches.keys()).length) === 1, 'one saved copy store'); await p.close();

  // 2. a repeat visit: from the saved copy, the page is not asked for at all
  ({ p, n } = await open()); await check(p); await sleep(1500);
  ok(await build(p) === B0 && site.log.slice(n).every(l => !l.startsWith('index.html')), `a repeat visit opens from the saved copy without asking the website for the page (asked: ${site.log.slice(n).join(' ') || 'nothing'})`);
  ok(site.log.slice(n).some(l => l.startsWith('version.json')), 'and asks which build is published (the 20-byte file)'); await p.close();

  // 3. a new build is published: this open still starts at once from the old copy; on the start screen the new build then shows by itself
  publish('T1'); site.slow = 1500; ({ p, n } = await open()); const first = await build(p).catch(() => 'T1');
  ok(first === B0 || first === 'T1', `after a new build is published the game still opens (it showed ${first})`);
  await p.waitForFunction(() => window.__DDW3 && __DDW3.G.build === 'T1' && document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }).catch(() => { });
  ok(await build(p) === 'T1', 'on the start screen the new build is loaded by itself once it is saved'); ok(await saved(p) === 'T1', 'the saved copy is the new build');
  ok(pages(n) === 1, `the new page was downloaded once (${pages(n)})`); ok(!await oops(p), 'no Oops screen'); await p.close();

  // 4. published while she plays: nothing interrupts the play; it shows when the app comes back to the front
  ({ p, n } = await open()); await p.locator('#playBtn').tap(); await p.waitForFunction(() => __DDW3.G.started(), null, { timeout: 60000 });
  await sleep(9000); // (for 8 s after the app comes to the front, which a newly opened page also counts as, a new build may still be shown at once: that is the next check. Here she has been playing for longer)
  let navs = 0; p.on('framenavigated', f => { if (f === p.mainFrame()) navs++; });
  const before = await p.evaluate(() => { window.__heard = []; navigator.serviceWorker.addEventListener('message', e => window.__heard.push(JSON.stringify(e.data) + '@' + Math.round(performance.now()))); const c = navigator.serviceWorker.controller; return { hidden: document.hidden, started: __DDW3.G.started(), at: Math.round(performance.now()), helper: c ? c.state : 'none' }; });
  // (the helper tells the game once the whole 10 MB copy is written, which is a moment after the copy can first be seen: wait for the game to have heard, then a little longer for a reload that must not come)
  publish('T2'); await check(p); await waitSaved(p, 'T2'); await p.waitForFunction(() => (__DDW3.G.updateLog || []).length > 0, null, { timeout: 30000 }).catch(() => { }); await sleep(1500);
  const mid = await p.evaluate(() => ({ build: __DDW3.G.build, waiting: __DDW3.G.updateWaiting || '', hidden: document.hidden, started: __DDW3.G.started(), log: __DDW3.G.updateLog || [], heard: window.__heard, at: Math.round(performance.now()) })).catch(e => ({ error: e.message.slice(0, 80) }));
  ok(navs === 0 && mid.build === 'T1' && mid.waiting === 'T2', `a build that arrives in the middle of play waits (no reload under her fingers) (page loads ${navs}; before ${JSON.stringify(before)}; after ${JSON.stringify(mid)})`);
  await p.evaluate(() => { __DDW3.player.x = 33; document.dispatchEvent(new Event('visibilitychange')); });
  await p.waitForFunction(() => window.__DDW3 && __DDW3.G.build === 'T2' && document.getElementById('loading').classList.contains('done'), null, { timeout: 600000 }).catch(() => { });
  ok(await build(p) === 'T2', 'coming back to the front shows the new build'); ok(Math.abs(await p.evaluate(() => JSON.parse(localStorage.getItem('dawsons-discovery-world-3d-v1') || '{}').x) - 33) < 2, 'and the game was saved first (she is where she was)'); await p.close();

  // 5. a download that arrives broken (half a page) never replaces the saved game
  publish('T3'); site.cut = true; ({ p, n } = await open()); await check(p);
  for (let i = 0; i < 40 && !site.log.slice(n).some(l => l.startsWith('index.html:200')); i++) await sleep(250); await sleep(2500);
  ok(await build(p) === 'T2' && await saved(p) === 'T2', 'half a page is not saved: the game and its saved copy stay the last whole build'); ok(!await oops(p), 'no Oops screen'); await p.close();
  ({ p, n } = await open()); ok(await build(p) === 'T2' && !await oops(p), 'the next open, with the website still broken, opens the saved game'); await p.close();
  site.cut = false; ({ p, n } = await open()); ok(await build(p) === 'T3', 'once the website is whole again, the very next open is the new build (the website is asked first after a missed update)'); ok(await saved(p) === 'T3', 'and it is saved'); await p.close();

  // 6. no network at all: the saved game opens
  site.down = true; ({ p, n } = await open()); ok(await build(p) === 'T3' && !await oops(p), 'with no network the saved game opens'); await check(p); await sleep(1500); ok(await saved(p) === 'T3', 'and the saved copy is untouched'); await p.close(); site.down = false;

  // 7. the saved copy was cleared by the phone: the game comes from the website again and is saved again
  ({ p, n } = await open()); await p.evaluate(async () => { for (const k of await caches.keys()) await (await caches.open(k)).delete('./index.html'); }); await p.close();
  ({ p, n } = await open()); ok(await build(p) === 'T3' && site.log.slice(n).some(l => l.startsWith('index.html:')), `with the saved copy gone, the page comes from the website (asked: ${site.log.slice(n).filter(l => l.startsWith('index.html')).join(' ')}; "304" is the website saying the browser's own copy is still right)`); await waitSaved(p, 'T3').catch(() => { }); ok(await saved(p) === 'T3', 'and is saved again'); await p.close();
  ok(errs.length === 0, `no page errors (${errs.slice(0, 3).join(' / ')})`);
  console.log(`${pass}/${pass + fail} checks passed`); await b.close(); srv.close(); srv.closeAllConnections && srv.closeAllConnections(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL the test stopped: ' + e.message); process.exit(1); });
