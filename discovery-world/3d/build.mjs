// Bundles src/main.js (+ Three.js) into ONE self-contained, offline index.html.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const out = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, target: ['safari15', 'chrome100'], legalComments: 'none', loader: { '.glb': 'binary', '.bin': 'binary', '.jpg': 'dataurl', '.exr': 'binary' },
  banner: { js: '(globalThis.__ddwBoot||(globalThis.__ddwBoot={})).script=Math.round(performance.now());' } /* (start-up marks) the moment the game's code first runs: everything before it is download and parsing */ });
const js = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
// (start-up) the page names its build too (<meta name="ddw-build">), so the offline helper sw.js knows which build its saved copy is
const buildNo = (readFileSync('src/main.js', 'utf8').match(/const GAME_BUILD = '([^']+)'/) || [])[1] || '0';
const html = readFileSync('src/index.template.html', 'utf8').replace('__DDW_BUILD__', buildNo).replace('/*__CSS__*/', readFileSync('src/style.css', 'utf8')).replace('/*__FRIENDS__*/{}', existsSync('src/friend-pictures.json') ? JSON.stringify(JSON.parse(readFileSync('src/friend-pictures.json', 'utf8'))) : '{}').replace('/*__JS__*/', () => js);
writeFileSync('index.html', html);
// (build 55) multiplayer's Firebase code: a separate file, fetched only when a room is created or joined
await build({ entryPoints: ['src/mp-firebase-entry.js'], bundle: true, minify: true, format: 'esm', outfile: 'mp-firebase.js', target: ['safari15', 'chrome100'], legalComments: 'none' });
// (build 51b) a tiny file that says which build is published: the running game compares it with itself when it is
// opened or brought back to the front, and reloads if a newer build is out (the Home Screen app used to keep an old one).
writeFileSync('version.json', JSON.stringify({ build: buildNo }) + '\n');
console.log(`index.html written: ${(html.length / 1024).toFixed(0)} KB`);
