// (start-up) Makes src/assets/trees_low.bin: the low-detail copies of the trees and bushes, which every start used to work out again on the
// device. RUN THIS AGAIN when a tree or bush model changes (tests/tree-low.test.mjs says so). usage: node tools/tree-low.mjs
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { MeshoptSimplifier } from 'meshoptimizer/simplifier'; import { MeshoptEncoder } from 'meshoptimizer/encoder'; import { plainShape, lowIndex } from '../src/tree-shapes.js';
export const FILES = ['tree_0', 'tree_1', 'tree_2', 'bush_0', 'bush_1'], OUT = new URL('../src/assets/trees_low.bin', import.meta.url);
// the shapes only: the pictures need a browser and do not matter here
async function shapes(name) {
  const b = fs.readFileSync(new URL(`../src/assets/${name}.glb`, import.meta.url)), jl = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + jl)), bin = b.subarray(20 + jl);
  delete j.materials; delete j.textures; delete j.images; delete j.samplers; for (const m of j.meshes) for (const p of m.primitives) delete p.material; j.extensionsUsed = (j.extensionsUsed || []).filter(e => /meshopt|quantization/.test(e)); j.extensionsRequired = (j.extensionsRequired || []).filter(e => /meshopt|quantization/.test(e));
  let t = Buffer.from(JSON.stringify(j)); t = Buffer.concat([t, Buffer.alloc((4 - t.length % 4) % 4, 32)]); const h = Buffer.alloc(20); h.write('glTF', 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(20 + t.length + bin.length, 8); h.writeUInt32LE(t.length, 12); h.write('JSON', 16); const all = Buffer.concat([h, t, bin]);
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder); const g = await new Promise((res, rej) => loader.parse(all.buffer.slice(all.byteOffset, all.byteOffset + all.length), '', res, rej)), out = [];
  g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isMesh) out.push({ mesh: o, geo: plainShape(o) }); }); return out;
}
export async function allShapes() { globalThis.self ??= globalThis; return (await Promise.all(FILES.map(shapes))).flat(); }
export async function make() {
  await MeshoptSimplifier.ready; await MeshoptEncoder.ready; const list = (await allShapes()).map(({ geo }) => { const idx = lowIndex(MeshoptSimplifier, geo, !!geo.attributes.color); return { full: geo.index.count, idx, packed: idx ? MeshoptEncoder.encodeIndexSequence(new Uint8Array(idx.buffer, idx.byteOffset, idx.byteLength), idx.length, 4) : new Uint8Array(0) }; });
  const head = Buffer.alloc(4 + list.length * 12); head.writeUInt32LE(list.length, 0); list.forEach((l, i) => { head.writeUInt32LE(l.full, 4 + i * 12); head.writeUInt32LE(l.idx ? l.idx.length : 0, 8 + i * 12); head.writeUInt32LE(l.packed.length, 12 + i * 12); });
  return { bytes: Buffer.concat([head, ...list.map(l => Buffer.from(l.packed))]), list };
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) { const { bytes, list } = await make(); fs.writeFileSync(OUT, bytes); console.log(`trees_low.bin: ${(bytes.length / 1024).toFixed(0)} KB`); for (const l of list) console.log(`  ${l.full / 3} -> ${l.idx ? l.idx.length / 3 : 'kept whole'} triangles, ${l.packed.length} bytes`); }
