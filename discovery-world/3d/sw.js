// Offline helper for the home-screen app: keeps a copy of the game on the device.
// (start-up) THE GAME OPENS FROM THE SAVED COPY AT ONCE. Until build 299 every open first asked the website for the
// whole game page (11 MB; 6 MB over the air) and waited for the answer before anything could show, and after every new
// build that meant waiting for the whole download. Now:
//   * opening the game answers from the saved copy immediately (no network wait at all);
//   * in the background the helper asks the website which build is published (version.json, 20 bytes). Only when that
//     is not the saved one does it download the page, and it saves the new page ONLY when it arrived whole (it ends
//     with </html>) and names its build. One write replaces the old copy, so a half-saved game is impossible;
//   * the open page is told (a 'ddw-build' message) and shows the new build when that is kind to do: on the start
//     screen or when the app comes back to the front (main.js checkForUpdate), otherwise at the next open;
//   * and if a new build was seen but could not be saved by the next open (the phone was closed too soon, a very slow
//     network), that next open asks the website first, as before, so an update arrives no later than the following open.
// With no saved copy (a first visit, or the phone cleared it) the page comes from the website and is saved.
const CACHE = 'dawsons-world-v59';
const PAGE = './index.html', SEEN = './ddw-seen-build';
const FILES = ['./manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];
const text = (buf, from, to) => new TextDecoder().decode(new Uint8Array(buf).subarray(Math.max(0, from), to));
// the build a page names (index.template.html: <meta name="ddw-build">), and whether the page arrived whole
const buildOf = buf => (text(buf, 0, 4096).match(/<meta name="ddw-build" content="([^"]*)"/) || [])[1] || '';
const whole = buf => buf.byteLength > 1000 && /<\/html>\s*$/.test(text(buf, buf.byteLength - 64, buf.byteLength));
const savedBuild = r => r ? r.headers.get('X-DDW-Build') || '' : '';
async function download() { // the whole page from the website (the web cache is asked whether it changed), or an error
  // (asked for at the folder's own address, the one the game is opened at: on a first visit the browser already holds that
  //  answer, so the website only has to say "not changed" instead of sending the 6 MB again)
  const r = await fetch(self.registration.scope, { cache: 'no-cache' }); if (!r.ok) throw new Error('page ' + r.status);
  const buf = await r.arrayBuffer(); if (!whole(buf)) throw new Error('page not whole'); return buf;
}
async function keep(buf) { // save a whole page as THE copy: one write
  const c = await caches.open(CACHE), build = buildOf(buf);
  await c.put(PAGE, new Response(buf, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': String(buf.byteLength), 'X-DDW-Build': build } }));
  await c.delete(SEEN); return build;
}
const pageOf = buf => new Response(buf, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
const tell = async build => { for (const cl of await self.clients.matchAll({ includeUncontrolled: true })) cl.postMessage({ type: 'ddw-build', build }); };
// Is a newer build published? Then fetch and save it. One check at a time; the answer is the saved copy's build.
let checking = null;
function refresh() {
  return checking || (checking = (async () => {
    const c = await caches.open(CACHE), have = savedBuild(await c.match(PAGE)); let want = null;
    try { const r = await fetch('./version.json?t=' + Date.now(), { cache: 'no-store' }); if (r.ok) want = String((await r.json()).build || ''); } catch (e) { }
    if (want === null || have && want === have) return have;       // offline, or already the published build
    await c.put(SEEN, new Response(want));                         // (remembered: the next open asks the website first if this fails)
    const buf = await download(), got = buildOf(buf);
    if (have && got === have) { await c.delete(SEEN); return have; } // (the website still hands out the old page for a few minutes after a new build: look again at the next open)
    const build = await keep(buf); await tell(build); return build;
  })().catch(() => '').finally(() => { checking = null; }));
}
self.addEventListener('install', e => { e.waitUntil((async () => {
  const c = await caches.open(CACHE); await c.addAll(FILES);
  // the game page: downloaded once (it used to be fetched twice, as './' and './index.html')
  await keep(await download()); await self.skipWaiting();
})()); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => { if (!e.data || e.data.type !== 'ddw-check') return;
  const src = e.source; if (src) src.postMessage({ type: 'ddw-helper', v: 2 }); // (so the page knows this helper answers; an older one does not)
  e.waitUntil(refresh().then(build => { if (src && build) src.postMessage({ type: 'ddw-build', build }); })); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return; const url = new URL(req.url); if (url.origin !== location.origin) return;
  const isPage = req.mode === 'navigate' || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/');
  if (isPage) e.respondWith((async () => {
    const c = await caches.open(CACHE), copy = await c.match(PAGE), seen = await c.match(SEEN);
    const fresh = async () => { const buf = await download(); await keep(buf); return pageOf(buf); };
    if (copy && url.searchParams.has('netfirst')) return fetch(req, { cache: 'no-cache' }).catch(() => copy); // (`?netfirst`, for measuring: the page asked of the website first, as before)
    if (!copy) return fresh().catch(() => fetch(req));                       // nothing saved yet: from the website
    if (seen && (await seen.text()) !== savedBuild(copy)) return fresh().catch(() => copy); // a new build was seen last time and not saved: website first
    e.waitUntil(refresh()); return copy;                                     // the saved copy now; look for a new build in the background
  })());
  else if (url.pathname.endsWith('/version.json')) return;                   // (always from the website)
  else e.respondWith(caches.match(req).then(r => r || fetch(req)));
});
