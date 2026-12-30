// The true-shape overlap detector (tools/overlap-core.mjs) on small made-up scenes: what a person would call overlapping is
// found, also inside ONE merged mesh; what is meant to touch (a hat on a head, a post in the ground, a cup on a table,
// a trunk and its leaves) is not reported. No browser.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { shapesOf, collect, snapshot, assemble, compare, inside } from '../tools/overlap-core.mjs';

const mat = c => new THREE.MeshStandardMaterial({ color: c });
const at = (geo, x, y, z, sx = 1, sy = 1, sz = 1) => geo.clone().scale(sx, sy, sz).translate(x, y, z);
const BOX = new THREE.BoxGeometry(1, 1, 1), BALL = new THREE.SphereGeometry(.5, 16, 12), CYL = new THREE.CylinderGeometry(.5, .5, 1, 12);
const run = scene => { const { pieces, stats } = collect(scene); assemble(pieces); return { pieces, stats, ...compare(pieces) }; };
const real = r => r.candidates.filter(c => c.kind === 'partial');

test('a merged mesh is split back into the shapes it was made from', () => {
  const g = mergeGeometries([at(BOX, 0, 0, 0), at(BALL, 5, 0, 0), at(CYL, 10, 0, 0)]);
  const sh = shapesOf(g); assert.equal(sh.length, 3); assert.ok(sh.every(s => s.closed), 'a box, a ball and a cylinder are closed shapes');
  assert.equal(shapesOf(new THREE.PlaneGeometry(1, 1))[0].closed, false);
});

test('inside(): a point in a ball, and one beside it', () => {
  const scene = new THREE.Scene(); scene.add(new THREE.Mesh(at(BALL, 0, 0, 0, 2, 2, 2), mat('#f00')));
  const p = collect(scene).pieces[0]; assert.ok(inside(p, .2, .1, -.3)); assert.ok(!inside(p, 1.2, 0, 0)); assert.ok(!inside(p, .8, .8, .8), 'the corner of its box is outside the ball');
});

test('two things built apart inside ONE merged mesh that share space are found', () => {
  // a house, then (later in the same mesh) a row of trees, one of which stands in the house wall
  const parts = [at(BOX, 0, 1.5, 0, 4, 3, 3)];
  for (const x of [-9, 2.2, 9]) parts.push(at(CYL, x, 1, 0, .4, 2, .4), at(BALL, x, 2.6, 0, 2, 2, 2));
  const scene = new THREE.Scene(); scene.add(new THREE.Mesh(mergeGeometries(parts), mat('#8a5')));
  const r = run(scene); assert.equal(r.stats.meshes, 1); assert.equal(r.pieces.length, 7);
  const found = real(r); assert.ok(found.length >= 1, 'the tree in the wall was not found');
  for (const c of found) assert.ok(Math.abs(c.at[0] - 2) < 1.2, 'an overlap was reported away from the house: x ' + c.at[0]);
});

test('meant contact is not reported: hat on a head, post in the ground, cup on a table, trunk and leaves', () => {
  const scene = new THREE.Scene();
  const ground = new THREE.Mesh(at(BOX, 0, -.25, 0, 60, .5, 20), mat('#7c5')); scene.add(ground);
  const post = new THREE.Mesh(at(CYL, -6, .7, 0, .2, 2, .2), mat('#a75')); scene.add(post);                          // 30 cm into the ground
  const friend = new THREE.Group(); friend.add(new THREE.Mesh(at(BALL, 0, 1, 0, 1, 1, 1), mat('#fc9')), new THREE.Mesh(at(CYL, 0, 1.5, 0, .7, .3, .7), mat('#33f'))); scene.add(friend); // a hat pushed onto a head: one small group
  scene.add(new THREE.Mesh(mergeGeometries([at(BOX, 6, .8, 0, 2, .1, 1.2), at(CYL, 5.2, .4, 0, .1, .8, .1), at(CYL, 6.8, .4, 0, .1, .8, .1), at(CYL, 6, .98, 0, .24, .26, .24)]), mat('#c96'))); // table, legs, cup: built one after the other
  scene.add(new THREE.Mesh(mergeGeometries([at(CYL, 12, 1, 0, .4, 2, .4), at(BALL, 12, 2.4, 0, 2, 2, 2)]), mat('#5a3')));                                              // trunk up into its leaves
  const r = run(scene);
  assert.deepEqual(real(r).map(c => c.at), [], 'meant contact was reported as overlap');
});

test('two separate objects pushed into each other are found, and where', () => {
  const scene = new THREE.Scene();
  // (built at different times: something else was made in between. Two things made one straight after the other that touch
  //  count as one built thing, which is the detector's known blind spot; see HELPER_OVERLAP_NOTES.md)
  scene.add(new THREE.Mesh(at(BOX, 0, 1, 0, 2, 2, 2), mat('#e55')), new THREE.Mesh(at(BOX, 30, 1, 0, 1, 1, 1), mat('#5e5')), new THREE.Mesh(at(BALL, 1.1, .8, .4, 1.6, 1.6, 1.6), mat('#55e')));
  const found = real(run(scene)); assert.equal(found.length, 1); assert.ok(found[0].at[0] > .3 && found[0].at[0] < 1.1); assert.ok(found[0].frac > .1 && found[0].frac < .8);
});

test('the same joint three times is a design, not three overlaps', () => {
  const scene = new THREE.Scene();
  for (const x of [0, 8, 16, 24]) scene.add(new THREE.Mesh(at(CYL, x, 2, 0, 2, 4, 2), mat('#ddd')));
  for (const x of [0, 8, 16, 24]) scene.add(new THREE.Mesh(at(BALL, x + .9, 3.2, 0, 1.4, 1.4, 1.4), mat('#e5a')));
  const r = run(scene); assert.equal(real(r).length, 0); assert.ok(r.candidates.some(c => c.kind.startsWith('pattern')));
});

test('what moves by itself is left out (found by watching, not by a flag)', () => {
  const scene = new THREE.Scene(), still = new THREE.Mesh(at(BOX, 0, 1, 0, 2, 2, 2), mat('#e55')), ride = new THREE.Mesh(at(BALL, 0, 1, 0, 1.6, 1.6, 1.6), mat('#55e')); ride.position.x = 1; scene.add(still, ride);
  const snap = snapshot(scene); ride.position.x = 1.4; snapshot(scene, snap);
  const { pieces, stats } = collect(scene, { moving: o => snap.get(o).moved }); assert.equal(stats.moving, 1); assert.equal(pieces.length, 1);
});

test('two soft round lumps of about one size are a clump (a bush, a cloud, a rock pile); a lump in a wall is an overlap', () => {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(at(BALL, 0, .6, 0, 1.6, 1.3, 1.6), mat('#3a3')));
  s.add(new THREE.Mesh(at(BOX, 20, 0, 0), mat('#888'))); // (something else built in between: two different things)
  s.add(new THREE.Mesh(at(BALL, .8, .7, .3, 1.4, 1.2, 1.4), mat('#4b4')));
  s.add(new THREE.Mesh(at(BOX, 40, 1, 0, 3, 2, .6), mat('#c9a')));
  s.add(new THREE.Mesh(at(BOX, 60, 0, 0), mat('#888')));
  s.add(new THREE.Mesh(at(BALL, 40.6, .9, .35, 1.6, 1.4, 1.6), mat('#3a3')));
  const r = run(s);
  assert.equal(r.candidates.filter(c => c.kind.startsWith('clump:')).length, 1, 'the two leafy lumps');
  assert.equal(real(r).length, 1, 'the lump in the wall'); assert.ok(Math.abs(real(r)[0].at[0] - 40.4) < .6);
});
