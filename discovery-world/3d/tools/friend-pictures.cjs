// THE FRIENDS' LITTLE PICTURES (start screen, dress-up, loading screen), drawn once here and put into the game by build.mjs.
// Every phone used to draw them itself on its first visit: 6 to 7 seconds before Play worked, and more behind the start
// screen (desktop, software rendering, slowed 4x). When a friend's looks changed or a friend was added
// (tools/friend-mark.mjs), build.mjs leaves the old ones out and says so; this makes them again:  DDW_BAKE=1 NODE_PATH=$(npm root -g) node build.mjs
// It opens the built game and has it draw them with its own code, each friend at the same moment of its little idle movement (MOMENT: one at which
// no hand, star or blink is in front of a face), so the same friends always give the same pictures. Kept as WebP. `--try` only shows other moments.
const { chromium } = require('playwright'); const path = require('node:path'), fs = require('node:fs'); const HERE = path.resolve(__dirname, '..'), MOMENT = .15;
const args = process.argv.slice(2), trial = args.find(a => a.startsWith('--try=')), page = args.find(a => !a.startsWith('--')) || path.join(HERE, 'index.html');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(page) + '?hq'); await p.waitForFunction(() => window.__DDW3 && document.getElementById('loading').classList.contains('done'), null, { timeout: 300000, polling: 500 });
  const draw = moment => p.evaluate(async moment => { const kinds = [...document.querySelectorAll('.introPick')].map(q => q.dataset.c), random = Math.random; let have; Math.random = () => moment; try { have = __DDW3.G.drawFriends(kinds); } finally { Math.random = random; }
    const out = {}; for (const k of kinds) { const im = new Image(); im.src = have[k]; await im.decode(); const c = document.createElement('canvas'); c.width = c.height = 128; c.getContext('2d').drawImage(im, 0, 0); out[k] = c.toDataURL('image/webp', .92); } return out; }, moment);
  if (trial) { const all = {}; for (const m of [.05, .15, .25, .35, .45, .5, .55, .65, .75, .85, .95]) all[m] = await draw(m); await b.close(); fs.writeFileSync(trial.slice(6), JSON.stringify(all)); return; }
  const out = await draw(MOMENT), again = await draw(MOMENT); await b.close(); if (errs.length) throw new Error(errs.join(' / ')); if (JSON.stringify(out) !== JSON.stringify(again)) console.log('note: drawn twice, the pictures are not exactly the same');
  for (const [k, v] of Object.entries(out)) if (!v.startsWith('data:image/webp;base64,') || v.length < 1500) throw new Error('no picture of ' + k);
  const file = path.join(HERE, 'src/friend-pictures.json'); fs.writeFileSync(file, JSON.stringify({ mark: await (await import('./friend-mark.mjs')).friendMark(), pics: out }, null, 1) + '\n'); console.log(`${Object.keys(out).length} friends' pictures, ${(fs.statSync(file).size / 1024).toFixed(0)} KB: ${Object.keys(out).join(', ')}`);
})().catch(e => { console.error('stopped:', e.message); process.exit(1); });
