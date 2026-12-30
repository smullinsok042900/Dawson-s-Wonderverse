// Save copies (⚙️): start over can be undone, earlier copies and files come back, bad files change nothing. Real buttons.
const { chromium } = require('playwright'); const path = require('node:path'), fs = require('node:fs'), os = require('node:os');
const FILE = path.resolve(process.argv[2] || 'index.html'), KEY = 'dawsons-discovery-world-3d-v1', T = 240000; let bad = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${d ? ' : ' + d : ''}`); if (!ok) bad++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errs = [];
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, acceptDownloads: true }), p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  const ready = () => p.waitForFunction(() => window.__DDW3 && document.querySelector('#loading.done'), null, { timeout: T });
  const open = async () => { await p.goto('file://' + FILE + '?test' + (process.env.DDW_FLAGS || ''), { timeout: T }); await ready(); };
  const settings = async () => { if (await p.locator('#overlay:not(.hidden) #playBtn').count()) await p.locator('#playBtn').tap(); const g = await p.locator('#gearBtn').boundingBox(); await p.mouse.move(g.x + g.width / 2, g.y + g.height / 2); await p.mouse.down(); await p.waitForSelector('#perfPanel.show', { timeout: 60000 }); await p.mouse.up(); await p.waitForFunction(() => document.querySelector('.ppCopyTip').textContent, null, { timeout: 60000 }); };
  const tap = s => p.locator(s).click({ timeout: 60000 }), at = async s => { const q = await p.locator(s).boundingBox(); await p.mouse.move(q.x + q.width / 2, q.y + q.height / 2); },
    // (the first tap asks, then it must be held for 3 seconds until the bar is full: src/hold-sure.js)
    sure = async s => { await tap(s); await p.waitForFunction(s => document.querySelector(s).dataset.armed === '1', s, { timeout: 60000 }); await at(s); await p.mouse.down(); await p.waitForFunction(s => document.querySelector(s).dataset.full === '1', s, { timeout: 60000 }); const nav = p.waitForEvent('framenavigated', { timeout: T }); await p.mouse.up(); await nav; await ready(); };
  const has = m => p.evaluate(m => __DDW3.world.disc.has(m), m), add = m => p.evaluate(m => { __DDW3.world.disc.add(m); __DDW3.world.crown = true; __DDW3.save(); }, m);
  await open(); await settings(); check('with no copies yet the panel says so', !(await p.locator('.ppCopies button').count()));
  await tap('#perfPanel [data-a=close]'); await add('copy-a');
  await settings(); await sure('#perfPanel [data-a=wipe]'); check('Start over starts fresh', !(await has('copy-a')) && !(await p.evaluate(() => __DDW3.world.crown)));
  await settings(); const n1 = await p.locator('.ppCopies button').count(); check('the game from before Start over is offered', n1 === 1, await p.locator('.ppCopies').textContent());
  await tap('#perfPanel [data-a=close]'); await add('copy-b'); await settings(); const back = '.ppCopies button[data-a^="back:erased"]';
  await tap(back); check('one tap only asks', !(await has('copy-a')) && await has('copy-b')); await p.waitForTimeout(8600);
  await p.locator(back).dblclick({ timeout: 60000 }); await p.waitForTimeout(1500); check('a fast double tap on a copy does nothing', !(await has('copy-a')) && await has('copy-b')); await p.waitForTimeout(8600);
  { await tap(back); for (let i = 0; i < 9; i++) { await tap(back); await p.waitForTimeout(200 + i * 250); } check('ten taps with pauses between them do nothing either', !(await has('copy-a')) && await has('copy-b')); await p.waitForTimeout(8600); }
  await sure(back);
  check('a tap and a three-second hold bring the erased game back', await has('copy-a') && await p.evaluate(() => __DDW3.world.crown) && !(await has('copy-b')));
  await settings(); check('and the game it replaced is kept too', await p.locator('.ppCopies button[data-a^="back:replaced"]').count() === 1);
  const dl = p.waitForEvent('download', { timeout: 60000 }); await tap('#perfPanel [data-a=keepfile]'); const f = path.join(os.tmpdir(), 'ddw-copy-test.json'); await (await dl).saveAs(f); check('the file holds the present game', JSON.parse(fs.readFileSync(f, 'utf8')).disc.includes('copy-a'));
  const wrong = path.join(os.tmpdir(), 'ddw-wrong.json'); fs.writeFileSync(wrong, '{"hello":1}'); const was = await p.evaluate(k => localStorage.getItem(k), KEY); await p.locator('.ppFile').setInputFiles(wrong); await p.waitForFunction(() => /not a copy/.test(document.querySelector('.ppCopyTip').textContent), null, { timeout: 60000 }); check('a wrong file changes nothing', await p.evaluate(k => localStorage.getItem(k), KEY) === was);
  await tap('#perfPanel [data-a=close]'); await p.evaluate(() => { __DDW3.world.disc.delete('copy-a'); __DDW3.world.disc.add('copy-c'); __DDW3.save(); }); await settings();
  { const nav = p.waitForEvent('framenavigated', { timeout: T }); await p.locator('.ppFile').setInputFiles(f); await nav; await ready(); } check('a copy opened from a file comes back', await has('copy-a') && !(await has('copy-c')));
  await p.waitForTimeout(11000); await settings(); check('the start of today is kept by itself', await p.locator('.ppCopies button', { hasText: 'Start of' }).count() === 1);
  { const w = await p.evaluate(() => { const q = document.querySelector('#perfPanel .pp').getBoundingClientRect(); return [...document.querySelectorAll('.ppCopies button,[data-a=keepfile],[data-a=openfile]')].every(e => { const r = e.getBoundingClientRect(); return r.height >= 36 && r.left >= q.left && r.right <= q.right + 1; }); }); check('the buttons fit the panel', w); await p.locator('[data-a=openfile]').scrollIntoViewIfNeeded(); await p.screenshot({ path: 'save-copies.png' }); }
  check('no page errors', !errs.length, errs.join(' | ')); console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
