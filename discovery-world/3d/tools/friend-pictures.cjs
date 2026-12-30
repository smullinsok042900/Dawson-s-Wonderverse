// THE FRIENDS' LITTLE PICTURES (start screen, dress-up, loading screen), drawn once here and put into the game by build.mjs.
// Every phone used to draw them itself on its first visit: 6 to 7 seconds before Play worked, and more behind the start
// screen (desktop, software rendering, slowed 4x). Run this again whenever a friend's looks change or a friend is added:
//   node build.mjs && NODE_PATH=$(npm root -g) node tools/friend-pictures.cjs && node build.mjs
// It opens the built game with ?drawfriends (the game then draws them with its own code, as it did) and keeps the result as WebP.
const { chromium } = require('playwright'); const path = require('node:path'), fs = require('node:fs'); const HERE = path.resolve(__dirname, '..');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(process.argv[2] || path.join(HERE, 'index.html')) + '?drawfriends&hq');
  await p.waitForFunction(() => window.__DDW3 && document.getElementById('loading').classList.contains('done'), null, { timeout: 300000, polling: 500 });
  await p.waitForFunction(() => { const all = [...document.querySelectorAll('.introPick')].map(q => q.dataset.c), have = JSON.parse(localStorage.getItem('ddw3-portraits-readback-v1') || '{}'); return all.length > 3 && all.every(k => have[k]); }, null, { timeout: 300000, polling: 500 });
  const out = await p.evaluate(async () => { const have = JSON.parse(localStorage.getItem('ddw3-portraits-readback-v1')), out = {}; for (const el of document.querySelectorAll('.introPick')) { const k = el.dataset.c, im = new Image(); im.src = have[k]; await im.decode(); const c = document.createElement('canvas'); c.width = c.height = 128; c.getContext('2d').drawImage(im, 0, 0); out[k] = c.toDataURL('image/webp', .92); } return out; });
  await b.close(); if (errs.length) throw new Error(errs.join(' / '));
  for (const [k, v] of Object.entries(out)) if (!v.startsWith('data:image/webp;base64,') || v.length < 1500) throw new Error('no picture of ' + k);
  const file = path.join(HERE, 'src/friend-pictures.json'); fs.writeFileSync(file, JSON.stringify(out, null, 1) + '\n'); console.log(`${Object.keys(out).length} friends' pictures, ${(fs.statSync(file).size / 1024).toFixed(0)} KB: ${Object.keys(out).join(', ')}`);
})().catch(e => { console.error('stopped:', e.message); process.exit(1); });
