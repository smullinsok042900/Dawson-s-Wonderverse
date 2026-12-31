// (start-up) A MARK OF EVERYTHING THAT DECIDES HOW THE FRIENDS' PICTURES LOOK: the creatures' own code with all it uses (without its comments), and
// the lines of main.js that light and draw the pictures. src/friend-pictures.json keeps the mark it was made with; if they differ, the pictures are old:
// build.mjs then makes them again, or leaves them out of the page (the device draws them itself, as it used to), and tests/friend-pictures.test.mjs fails.
import { build } from 'esbuild'; import { createHash } from 'node:crypto'; import { readFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const HERE = fileURLToPath(new URL('..', import.meta.url)), PICTURES = HERE + 'src/friend-pictures.json';
const PARTS = [[/^const LIGHT = .*$/m], ['renderer.outputColorSpace =', 'renderer.shadowMap.enabled'], ['  const envScene = new THREE.Scene();', '\n}'], ['function renderPortraits(', '\n}']];
export function drawingLines(main) { return PARTS.map(([a, b]) => { if (a instanceof RegExp) { const m = main.match(a); if (!m) throw new Error('friend-mark: not found: ' + a); return m[0]; } const i = main.indexOf(a), j = main.indexOf(b, i); if (i < 0 || j < 0) throw new Error('friend-mark: not found: ' + a); return main.slice(i, j); }).join('\n').replace(/\/\*.*?\*\//gs, '').replace(/(^|\s)\/\/.*$/gm, '').replace(/\s+/g, ' '); }
const friendCode = () => build({ stdin: { contents: "import './src/new-friends.js'; import './src/new-friends-2.js'; export { makeCreature, CREATURES } from './src/creatures.js'", resolveDir: HERE }, absWorkingDir: HERE, bundle: true, minify: true, format: 'esm', write: false, legalComments: 'none', loader: { '.glb': 'binary', '.bin': 'binary', '.jpg': 'dataurl', '.exr': 'binary' } });
export async function friendMark() {
  const code = await friendCode(); return createHash('sha256').update(code.outputFiles[0].text).update(drawingLines(readFileSync(HERE + 'src/main.js', 'utf8'))).digest('hex').slice(0, 16);
}
export function friendKinds() { const read = f => readFileSync(HERE + 'src/' + f, 'utf8'), list = read('creatures.js').match(/export const CREATURES = \{\n([\s\S]*?)\n\};/)[1]; return [...list.matchAll(/^  (\w+): \{/gm), ...(read('new-friends.js') + read('new-friends-2.js')).matchAll(/^registerFriend\('(\w+)'/gm)].map(m => m[1]); }
export function savedPictures() { try { const d = JSON.parse(readFileSync(PICTURES, 'utf8')); return { mark: d.mark || '', pics: d.pics || {} }; } catch (e) { return { mark: '', pics: {} }; } }
