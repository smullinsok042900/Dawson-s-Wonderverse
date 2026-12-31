// Bundles src/main.js (+ Three.js) into ONE self-contained, offline index.html.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { friendMark, savedPictures } from './tools/friend-mark.mjs';
import { make as makeTrees, OUT as TREES } from './tools/tree-low.mjs';
// (start-up) what is worked out here once instead of on every phone at every start is made anew when what it is made from changed
{ const { bytes } = await makeTrees(); if (!existsSync(TREES) || !readFileSync(TREES).equals(bytes)) { writeFileSync(TREES, bytes); console.log('src/assets/trees_low.bin made anew (a tree or bush changed): commit it'); } }
const out = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, target: ['safari15', 'chrome100'], legalComments: 'none', loader: { '.glb': 'binary', '.bin': 'binary', '.jpg': 'dataurl', '.exr': 'binary' },
  banner: { js: '(globalThis.__ddwBoot||(globalThis.__ddwBoot={})).script=Math.round(performance.now());' } /* (start-up marks) the moment the game's code first runs: everything before it is download and parsing */ });
const js = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
// (start-up) the page names its build too (<meta name="ddw-build">), so the offline helper sw.js knows which build its saved copy is
const buildNo = (readFileSync('src/main.js', 'utf8').match(/const GAME_BUILD = '([^']+)'/) || [])[1] || '0';
const page = pics => readFileSync('src/index.template.html', 'utf8').replace('__DDW_BUILD__', buildNo).replace('/*__CSS__*/', () => readFileSync('src/style.css', 'utf8')).replace('/*__FRIENDS__*/{}', () => JSON.stringify(pics)).replace('/*__JS__*/', () => js);
// the friends' pictures: only ones made from the friends as they look now. Old ones are LEFT OUT (the device then draws them itself, as it always did: right, but
// a first visit starts slower), with a warning. DDW_BAKE=1 makes them again (needs playwright, opens a browser for 1 to 2 minutes: not while others measure).
const mark = await friendMark(); let saved = savedPictures(), html = page(saved.mark === mark ? saved.pics : {}); writeFileSync('index.html', html);
if (saved.mark !== mark && process.env.DDW_BAKE === '1') { console.log("drawing the friends' pictures again..."); const r = spawnSync(process.execPath, ['tools/friend-pictures.cjs'], { encoding: 'utf8' }); saved = savedPictures();
  if (r.status === 0 && saved.mark === mark) { html = page(saved.pics); writeFileSync('index.html', html); console.log(r.stdout.trim() + '\nsrc/friend-pictures.json made anew: LOOK at them and commit it'); } else console.log('that failed: ' + (r.stderr || r.stdout || '').trim().slice(0, 400)); }
if (saved.mark !== mark) console.log("\n*** THE FRIENDS' PICTURES WERE LEFT OUT OF THIS PAGE: a friend's looks changed and the pictures are old. ***\n*** Not to be shipped like this. When nobody measures: DDW_BAKE=1 NODE_PATH=$(npm root -g) node build.mjs ***\n");
// (build 55) multiplayer's Firebase code: a separate file, fetched only when a room is created or joined
await build({ entryPoints: ['src/mp-firebase-entry.js'], bundle: true, minify: true, format: 'esm', outfile: 'mp-firebase.js', target: ['safari15', 'chrome100'], legalComments: 'none' });
// (build 51b) a tiny file that says which build is published: the running game compares it with itself when it is
// opened or brought back to the front, and reloads if a newer build is out (the Home Screen app used to keep an old one).
writeFileSync('version.json', JSON.stringify({ build: buildNo }) + '\n');
console.log(`index.html written: ${(html.length / 1024).toFixed(0)} KB`);
