// The district toy animals (piglets, beach crabs, penguins, the friends waiting at home, the pals that follow her):
// they take steps and turn round instead of sliding and flipping, and a tap is a bounce from the ground.
// Real game code (src/palwalk.js), no browser, at 60 and at 10 frames a second.
import test from 'node:test';
import assert from 'node:assert/strict';
import { palWalk } from '../src/palwalk.js';

const mk = () => { const body = { position: { y: 0 }, rotation: { z: 0 }, scale: { x: 1, y: 1, z: 1, set(x, y, z) { this.x = x; this.y = y; this.z = z; } } }; return { position: { x: 0 }, rotation: { y: 0 }, userData: { body } }; };
const O = { face: true, react: 0, stride: .3, stepH: .05, roll: .07, hopH: .25 };

for (const fps of [60, 10]) {
  const dt = 1 / fps;
  test(`walking to and fro at ${fps} fps: steps, and a turn-round over several frames (never a flip)`, () => {
    const m = mk(), b = m.userData.body; let t = 0, py = 0, pyaw = 0, top = 0, worstY = 0, worstYaw = 0, turns = 0, side = 0, first = true;
    for (let i = 0; i < 20 * fps; i++) { t += dt; O.react = 0; palWalk(m, 100 + Math.sin(t * .6) * .8, dt, O);
      if (!first) { worstY = Math.max(worstY, Math.abs(b.position.y - py)); worstYaw = Math.max(worstYaw, Math.abs(m.rotation.y - pyaw)); }
      if (m.rotation.y < -.6 && m.rotation.y > -2.5) side++; top = Math.max(top, b.position.y); py = b.position.y; pyaw = m.rotation.y; first = false; assert.equal(m.position.x, 100 + Math.sin(t * .6) * .8); assert.ok(b.position.y >= 0, 'never under the ground'); }
    assert.ok(top > .02 && top <= .05 + 1e-9, 'it lifts its feet: ' + top);
    assert.ok(worstY < .05, 'the steps are smooth: ' + worstY);
    assert.ok(worstYaw < Math.PI * (1 - Math.exp(-dt * 7)) + 1e-6 && worstYaw < 1.6, 'the turn is never done in one frame: ' + worstYaw);
    assert.ok(side >= (fps === 60 ? 8 : 2), 'it is seen side-on while it turns: ' + side + ' frames');
  });
  test(`standing still at ${fps} fps: the feet stay on the ground`, () => {
    const m = mk(), b = m.userData.body; for (let i = 0; i < fps; i++) palWalk(m, 5 + i * dt * .5, dt, O); for (let i = 0; i < 2 * fps; i++) palWalk(m, 5 + .5, dt, O);
    assert.ok(b.position.y < .002 && Math.abs(b.rotation.z) < .002, 'at rest: ' + b.position.y);
  });
  test(`a tap at ${fps} fps: bounces that start from the ground, squash, fade, and end on the ground at full size`, () => {
    const m = mk(), b = m.userData.body; let react = 0, py = 0, top = 0, low = 1, worst = 0, F = 0, firstY = null;
    for (let i = 0; i < 4 * fps; i++) { if (i === fps) react = 1.2; if (i === Math.round(1.4 * fps)) react = 1.2; /* a second tap in the middle */ react = Math.max(0, react - dt); O.react = react; F = palWalk(m, 7, dt, O);
      if (i === fps) firstY = b.position.y; worst = Math.max(worst, Math.abs(b.position.y - py)); py = b.position.y; top = Math.max(top, b.position.y); low = Math.min(low, b.scale.y); assert.ok(b.position.y >= -1e-9); assert.ok(Math.abs(b.scale.x * b.scale.x * b.scale.y - 1) < 1e-9, 'squash keeps its size'); }
    assert.ok(firstY < 2.4 * dt + .005, 'it leaves the ground at the speed of the hop itself (2.3 m/s at most), it does not begin in the air: ' + firstY);
    assert.ok(top > .15, 'a clear hop: ' + top); assert.ok(low < .95, 'a squash on landing: ' + low);
    assert.ok(worst < 3.2 * dt + .02, 'no jump between frames (also at the second tap): ' + worst);
    assert.ok(F === 0 && b.position.y === 0 && b.scale.y === 1, 'ends at rest');
  });
}
test('the planet pets keep their own body movement (o.own): only the place and the turn are set', () => {
  const m = mk(), b = m.userData.body; b.position.y = .33; for (let i = 0; i < 30; i++) palWalk(m, i * .05, 1 / 60, { face: true, own: true });
  assert.equal(b.position.y, .33); assert.ok(Math.abs(m.position.x - 1.45) < 1e-9);
});
test('two pals playing: o.turn makes it face its friend over several frames, and it turns back to its walking side after', () => {
  const m = mk(), o = { face: true, turn: null }; let worst = 0, p = 0;
  for (let i = 0; i < 30; i++) palWalk(m, i * .01, 1 / 60, o); assert.ok(Math.abs(m.rotation.y) < .01);
  o.turn = Math.PI; for (let i = 0; i < 60; i++) { p = m.rotation.y; palWalk(m, .29, 1 / 60, o); worst = Math.max(worst, Math.abs(m.rotation.y - p)); }
  assert.ok(Math.abs(m.rotation.y + Math.PI) < .02 && worst < .4, 'turned round smoothly: ' + m.rotation.y + ' ' + worst);
  o.turn = null; for (let i = 0; i < 90; i++) palWalk(m, .29 + i * .01, 1 / 60, o); assert.ok(Math.abs(m.rotation.y) < .02);
});
for (const fps of [60, 30]) test(`running beside her (5.8 m/s) at ${fps} fps: the steps stay steps, not a blur, and a last nudge into place does not turn it round`, () => {
  const m = mk(), b = m.userData.body, o = { face: true, stride: .3, stepH: .12, roll: .04 }, dt = 1 / fps; let x = 0, lands = 0, a = 0, c = 0;
  for (let i = 0; i < 4 * fps; i++) { palWalk(m, x += 5.8 * dt, dt, o); const y = b.position.y; if (i > fps && c < a && c <= y) lands++; a = c; c = y; }
  assert.ok(lands / 3 >= 3 && lands / 3 <= 5.5, 'steps a second: ' + lands / 3);
  for (let i = 0; i < 2 * fps; i++) palWalk(m, x -= .05 * dt, dt, o); assert.ok(Math.abs(m.rotation.y) < .02, 'still facing the way it ran');
});
