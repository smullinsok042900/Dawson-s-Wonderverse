// (start-up) THE SHAPES OF THE TREES AND BUSHES, apart from the browser, so that the tool that makes their low-detail copies
// (tools/tree-low.mjs) and the check (tests/tree-low.test.mjs) use exactly the game's own steps.
import * as THREE from 'three';

// three's own reading of one stored number (BufferAttribute.getComponent), for a whole list at once: 16- and 8-bit numbers to floats
export function plainFloats(at) {
  const n = at.itemSize, f = new Float32Array(at.count * n), src = at.array;
  if (at.isInterleavedBufferAttribute || !(src instanceof Float32Array || src instanceof Int16Array || src instanceof Uint16Array || src instanceof Int8Array || src instanceof Uint8Array)) { for (let i = 0; i < at.count; i++) for (let c = 0; c < n; c++) f[i * n + c] = at.getComponent(i, c); return f; }
  if (!at.normalized || src instanceof Float32Array) { f.set(src.subarray(0, f.length)); return f; }
  const top = src instanceof Int16Array ? 32767 : src instanceof Uint16Array ? 65535 : src instanceof Int8Array ? 127 : 255, signed = src instanceof Int16Array || src instanceof Int8Array;
  if (signed) for (let i = 0; i < f.length; i++) f[i] = Math.max(src[i] / top, -1); else for (let i = 0; i < f.length; i++) f[i] = src[i] / top;
  return f;
}
// one mesh of a model file as the game uses it: plain floats, with the place it has in the file worked in
export function plainShape(o) {
  const geo = new THREE.BufferGeometry(); // (compressed attributes are 16-bit integers: unpack to floats, then bake the node transform)
  for (const [name, at] of Object.entries(o.geometry.attributes)) geo.setAttribute(name, new THREE.BufferAttribute(at.isInterleavedBufferAttribute ? interleaved(at) : plainFloats(at), at.itemSize));
  if (o.geometry.index) geo.setIndex(new THREE.BufferAttribute(new Uint32Array(o.geometry.index.array), 1));
  return geo.applyMatrix4(o.matrixWorld);
}
// the same for numbers stored side by side with others (what the meshopt files give)
function interleaved(at) {
  const n = at.itemSize, d = at.data, s = d.stride, o = at.offset, out = new d.array.constructor(at.count * n);
  for (let i = 0, k = 0, p = o; i < at.count; i++, p += s) for (let c = 0; c < n; c++) out[k++] = d.array[p + c];
  return plainFloats(new THREE.BufferAttribute(out, n, at.normalized));
}
// LOW-DETAIL copies: how much of a leaf crown or a trunk is kept, and how far it may be off
export const LOW = leaves => leaves ? [.3, .03] : [.12, .02];
export function lowIndex(simplifier, geo, leaves) {
  if (!geo.index) return null; const [ratio, err] = LOW(leaves);
  const src = geo.index.array instanceof Uint32Array ? geo.index.array : new Uint32Array(geo.index.array), target = Math.max(3, Math.floor(src.length * ratio / 3) * 3);
  const [idx] = simplifier.simplify(src, geo.attributes.position.array, 3, target, err);
  return !idx || idx.length < 3 || idx.length > src.length * .8 ? null : idx;
}
// the file: a row of numbers [how many copies, then for each: triangle corners in the full shape, corners in the copy, bytes], then the packed lists
export function readLow(bytes, decoder) {
  const head = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), n = head.getUint32(0, true), out = []; let at = 4 + n * 12;
  for (let i = 0; i < n; i++) { const full = head.getUint32(4 + i * 12, true), count = head.getUint32(8 + i * 12, true), size = head.getUint32(12 + i * 12, true); let idx = null;
    if (count) { const raw = new Uint8Array(count * 4); decoder.decodeIndexSequence(raw, count, 4, bytes.subarray(at, at + size)); idx = new Uint32Array(raw.buffer); } out.push({ full, idx }); at += size; }
  return out;
}
