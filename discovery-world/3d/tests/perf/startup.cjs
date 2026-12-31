// (start-up check) HOW LONG OPENING THE GAME TAKES, as the family meets it: from opening the page to
//   (a) something on the screen, (b) a working Play button, (c) walking about,
// for a FIRST visit (nothing saved), a REPEAT visit (the home-screen copy and the browser's own copy both there) and a
// repeat visit after the phone has DROPPED the browser's own copy (the offline copy is still there), on a slow network
// with a slowed processor. It serves the game itself from a small local web server that behaves like the real website
// (gzip, ETag and "304 not changed" answers, a 10-minute web cache), slows every answer to the chosen network speed (so the
// offline helper sw.js is slowed too) and counts the bytes it sends, so a repeated download shows up as bytes, not a guess.
// The split of the work on the device comes from the marks the game sets while starting (window.__ddwBoot).
// Desktop, software rendering: never iPhone numbers. Run it ALONE (it is a timing measurement).
// usage: NODE_PATH=$(npm root -g) node tests/perf/startup.cjs [--net=4g|wifi|3g|none] [--cpu=4] [--runs=2] [--repeats=1 (repeat visits per run)] [--reverse] [--visits=first,repeat,dropped] a.html [b.html?switch ...]
//   each html is served as the game page together with the sw.js, manifest, icons and version.json beside it
//   (a file missing beside it is taken from this checkout). --json=out.json also writes the numbers.
const { chromium } = require('playwright'); const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib'), crypto = require('node:crypto'), os = require('node:os');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const arg = (n, d) => { const a = process.argv.find(q => q.startsWith('--' + n + '=')); return a ? a.slice(n.length + 3) : d; };
const files = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (!files.length) { console.log('usage: node tests/perf/startup.cjs [--net=4g] [--cpu=4] [--runs=2] [--repeats=1 (repeat visits per run)] [--reverse] [--visits=first,repeat,dropped] a.html [b.html ...]'); process.exit(2); }
// network profiles: download bits per second and the wait before each answer starts (one round trip)
const NET = { '4g': [9e6, 85], wifi: [30e6, 20], '3g': [1.6e6, 150], none: [0, 0] }[arg('net', '4g')] || [9e6, 85];
const CPU = +arg('cpu', 4), RUNS = +arg('runs', 2), VISITS = arg('visits', 'first,repeat,dropped').split(','), HERE = path.resolve(__dirname, '../..');
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.bin': 'application/octet-stream', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.glb': 'model/gltf-binary' };

function serve(htmlFile) {
  const dir = path.dirname(path.resolve(htmlFile)), cache = new Map(), log = [];
  const load = name => { if (cache.has(name)) return cache.get(name); let f = name === 'index.html' ? path.resolve(htmlFile) : path.join(dir, name); if (!fs.existsSync(f)) f = path.join(HERE, name);
    let e = null; if (fs.existsSync(f) && fs.statSync(f).isFile()) { const raw = fs.readFileSync(f), ext = path.extname(f), zip = /\.(html|js|json|webmanifest)$/.test(f); e = { body: zip ? zlib.gzipSync(raw, { level: 6 }) : raw, zip, type: TYPES[ext] || 'application/octet-stream', etag: '"' + crypto.createHash('sha1').update(raw).digest('hex').slice(0, 16) + '"', raw: raw.length }; }
    cache.set(name, e); return e; };
  const srv = http.createServer((req, res) => { const u = new URL(req.url, 'http://x'); let name = decodeURIComponent(u.pathname).replace(/^\/+/, ''); if (name === '' || name.endsWith('/')) name += 'index.html';
    const e = name.includes('..') ? null : load(name), t0 = Date.now();
    setTimeout(() => {
      if (!e) { log.push({ name, status: 404, bytes: 0 }); res.writeHead(404); return res.end(); }
      const head = { ETag: e.etag, 'Cache-Control': 'max-age=600', Vary: 'Accept-Encoding' };
      if (req.headers['if-none-match'] === e.etag) { log.push({ name, status: 304, bytes: 0 }); res.writeHead(304, head); return res.end(); }
      res.writeHead(200, { ...head, 'Content-Type': e.type, 'Content-Length': e.body.length, ...(e.zip ? { 'Content-Encoding': 'gzip' } : {}) });
      const rec = { name, status: 200, bytes: e.body.length, ms: 0 }; log.push(rec);
      if (!NET[0]) { res.end(e.body); return; }
      let off = 0; const per = Math.max(1024, Math.round(NET[0] / 8 / 50)); // 50 pieces a second
      const tick = () => { if (res.destroyed) return; res.write(e.body.subarray(off, off + per)); off += per; if (off >= e.body.length) { rec.ms = Date.now() - t0; res.end(); } else setTimeout(tick, 20); }; tick();
    }, NET[1]); });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r({ srv, log, url: `http://127.0.0.1:${srv.address().port}/`, size: () => load('index.html') })));
}

async function visit(ctx, url, log, play) {
  const n0 = log.length, p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  const cdp = await ctx.newCDPSession(p); if (CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  const t0 = Date.now(); await p.goto(url, { waitUntil: 'commit', timeout: 900000 });
  await p.waitForFunction(() => { const l = document.getElementById('loading'), o = document.getElementById('oops'); return !!(l && l.classList.contains('done') || o && !o.hidden); } /* (the page may still be arriving: neither is there yet) */, null, { timeout: 900000, polling: 100 });
  const r = await p.evaluate(() => { const nav = performance.getEntriesByType('navigation')[0] || {}, paint = {}; for (const e of performance.getEntriesByType('paint')) paint[e.name] = Math.round(e.startTime);
    return { boot: window.__ddwBoot || null, now: Math.round(performance.now()), responseStart: Math.round(nav.responseStart || 0), responseEnd: Math.round(nav.responseEnd || 0), transfer: nav.transferSize || 0, paint, oops: !document.getElementById('oops').hidden, startupMs: window.__DDW3 && __DDW3.G.startupMs, build: window.__DDW3 && __DDW3.G.build,
      progs: window.__DDW3 ? __DDW3.renderer.info.programs.length : 0, sw: !!(navigator.serviceWorker && navigator.serviceWorker.controller) }; });
  r.wall = Date.now() - t0; r.ready = r.boot && r.boot.ready || r.now;
  if (play && !r.oops) { // (c) walking about: tap Play, then the time until the start screen is gone and three more pictures were drawn
    const t1 = await p.evaluate(() => Math.round(performance.now())); await p.locator('#playBtn').tap();
    r.play = await p.evaluate(t1 => new Promise(res => { let n = 0; const f = () => { if (document.getElementById('overlay').classList.contains('hidden') && window.__DDW3 && __DDW3.player && ++n >= 3) res(Math.round(performance.now() - t1)); else requestAnimationFrame(f); }; requestAnimationFrame(f); }), t1); r.reh = await p.evaluate(() => JSON.stringify(__DDW3.G.rehearsal || null)); }
  r.net = log.slice(n0).map(e => `${e.name}:${e.status}${e.bytes ? ':' + Math.round(e.bytes / 1024) + 'k' : ''}`); r.bytes = log.slice(n0).reduce((s, e) => s + e.bytes, 0); r.errs = errs;
  await cdp.detach().catch(() => { }); return { r, p };
}
const med = a => { const s = a.filter(v => v != null).sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };
const sec = v => v == null ? '   ? ' : (v / 1000).toFixed(1).padStart(5);

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const all = {};
  console.log(`start-up check: network ${arg('net', '4g')} (${NET[0] / 1e6} Mbit/s, ${NET[1]} ms per answer), processor slowed ${CPU}x, ${RUNS} run(s); desktop, software rendering (not iPhone numbers)`);
  // every build gets its own little website; the runs alternate the order of the builds (a b, b a, ...) so that a
  // machine that slows down during the measurement does not favour one of them
  const sites = []; for (const f of files) { const [file, query = ''] = f.split('?'), S = await serve(file), e = S.size(), name = path.basename(path.dirname(path.resolve(file))) + '/' + path.basename(file) + (query && '?' + query); S.page = S.url + (query && '?' + query); all[name] = {}; sites.push({ S, name }); console.log(`${name}: ${(e.raw / 1048576).toFixed(2)} MB, ${(e.body.length / 1048576).toFixed(2)} MB gzipped`); }
  for (let run = 0; run < RUNS; run++) for (const { S, name } of (run % 2 > 0) !== process.argv.includes('--reverse') ? [...sites].reverse() : sites) {
      const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, userAgent: UA });
      const one = async (kind, play) => { const { r, p } = await visit(ctx, S.page, S.log, play); (all[name][kind] = all[name][kind] || []).push(r); const B = r.boot || {};
        console.log(`  ${name} ${kind.padEnd(7)} run ${run + 1}: screen ${sec(r.paint['first-contentful-paint'])} s | Play works ${sec(r.ready)} s | walking ${sec(r.play)} s after the tap = ${sec(r.play == null ? null : r.ready + r.play)} s after opening | sent ${(r.bytes / 1048576).toFixed(2)} MB [${r.net.join(' ')}]${r.sw ? ' (offline helper in charge)' : ''}${r.reh && r.reh !== 'null' ? ' rehearsal ' + r.reh : ''}${r.oops ? ' OOPS SCREEN' : ''}${r.errs.length ? ' page errors: ' + r.errs.slice(0, 2).join(' / ') : ''}`);
        // the parts, in the order they were reached: each mark's name with the seconds since the one before it
        if (B.script != null) { const marks = Object.entries(B).sort((x, y) => x[1] - y[1]); console.log('          parts (s since the part before): download ends ' + sec(r.responseEnd).trim() + ' | ' + marks.map(([k, v], i) => `${k} ${i ? '+' + ((v - marks[i - 1][1]) / 1000).toFixed(1) : (v / 1000).toFixed(1)}`).join(', ') + `; shader programs ${r.progs}`); }
        return p; };
      // a first visit: nothing saved. Then wait until the offline helper has saved its copy (as it would have long before the next open).
      let p = await one('first', true);
      if (VISITS.some(v => v !== 'first')) { await p.evaluate(() => navigator.serviceWorker ? Promise.race([navigator.serviceWorker.ready.then(() => new Promise(r => setTimeout(r, 1500))), new Promise(r => setTimeout(r, 60000))]) : 0).catch(() => { }); await sleep(NET[0] ? 3000 : 500); }
      await p.close();
      if (VISITS.includes('repeat')) for (let k = 0; k < +arg('repeats', 1); k++) { p = await one('repeat', true); await sleep(2000); await p.close(); }
      if (VISITS.includes('dropped')) { const q = await ctx.newPage(), c = await ctx.newCDPSession(q); await c.send('Network.clearBrowserCache').catch(() => { }); await q.close(); p = await one('dropped', true); await sleep(1000); await p.close(); }
      await ctx.close(); }
  for (const { S } of sites) { S.srv.close(); S.srv.closeAllConnections && S.srv.closeAllConnections(); }
  console.log('\nmedians (s): screen / Play works / walking after the tap / WALKING AFTER OPENING (tapping Play as soon as it works) / MB sent');
  for (const [name, kinds] of Object.entries(all)) for (const [kind, rs] of Object.entries(kinds)) console.log(`  ${name.padEnd(16)} ${kind.padEnd(7)} ${sec(med(rs.map(r => r.paint['first-contentful-paint'])))} / ${sec(med(rs.map(r => r.ready)))} / ${sec(med(rs.map(r => r.play)))} / ${sec(med(rs.map(r => r.play == null ? null : r.ready + r.play)))} / ${(med(rs.map(r => r.bytes)) / 1048576).toFixed(2)}`);
  if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(all, null, 1));
  await b.close();
})();
