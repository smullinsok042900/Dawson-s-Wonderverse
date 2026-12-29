// NO NEW OVERLAPS on the planets, the Sun, the islands and the dimensions. Every place is built for real (as in
// tests/space-areas.test.mjs: no WebGL), split back into the shapes its merged meshes were made from, and compared by true
// shape (tools/overlap-audit.mjs). An overlap that is not in tools/overlap-baseline.json fails: move the new thing so it
// stands clear (or run `node tools/overlap-audit.mjs --rock-moves` if a scattered ground rock is in the way). Pictures of
// what it found: `node tools/overlap-audit.mjs <place> --out=DIR`. Earth: tools/overlap-tour.cjs ... earth --check (needs the page).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { loadSpace, auditPlace, entryOf, isKnown, gated, BASELINE } from '../tools/overlap-audit.mjs';
import { describe } from '../tools/overlap-core.mjs';
import { ROCK_MOVES } from '../src/rock-moves.js';

const base = JSON.parse(await readFile(BASELINE, 'utf8')), S = await loadSpace();

test('every place: no overlap that the baseline does not know', async () => {
  const fresh = []; let built = 0;
  for (const [id] of S.PLACES) {
    let R; try { R = await auditPlace(S, id); } catch (e) { assert.fail(`${id} could not be built: ${e.message}`); }
    built++; assert.ok(R.pieces.length > 40, `${id}: only ${R.pieces.length} pieces were found, the place was not built`);
    for (const c of gated(R, base.minScore)) { const e = entryOf(c, R.x0); if (!isKnown(e, base.places[id] || [])) { const d = describe(c); fresh.push(`${id} ${JSON.stringify(e)}: a ${d.small.size.join('x')} m piece shares ${Math.round(d.frac * 100)}% of itself with a ${d.large.size.join('x')} m piece`); } }
    R.leave();
  }
  assert.equal(built, S.PLACES.length);
  assert.deepEqual(fresh, [], 'new overlaps:\n' + fresh.join('\n'));
});

test('the rocks that were moved aside stay out of her path and her friends\' lanes', () => {
  for (const [id, t] of Object.entries(ROCK_MOVES)) for (const [k, [dx, dz]] of Object.entries(t)) {
    const z = +k.split(',')[1] / 100 + dz; assert.ok(Number.isFinite(dx + dz) && Math.hypot(dx, dz) <= 4.5, `${id} ${k}: moved ${Math.hypot(dx, dz).toFixed(1)} m`);
    assert.ok(z < -1.9 || z > 3.5, `${id} ${k}: a rock was moved to z ${z.toFixed(2)}, where she or her friends walk`);
  }
});
