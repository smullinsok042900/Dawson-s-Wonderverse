// The one way off every ride (used by the ride tests): the real JUMP must leave her ON the ride, and then the real big 🏁
// button must be on the screen, on top, big enough for a small finger, and get her off when it is tapped. The caller then
// checks where she lands. Returns { ok, stays, shown, onTop, size }.
// { jump: 'plays' }: on this ride JUMP is the play itself and may take her to its next part (the vines, the bowling ball), so
// it is not pressed here; the 🏁 checks are the same.
module.exports = async (page, { jump = 'stays' } = {}) => {
  if (!await page.evaluate(() => { window.__gr = __DDW3.player.ride; return !!window.__gr; })) return { ok: false, why: 'she is not on a ride' };
  if (jump === 'stays') await page.keyboard.press(' ');
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 200)))));
  const stays = await page.evaluate(() => !!window.__gr && __DDW3.player.ride === window.__gr);
  const shown = await page.waitForFunction(() => { const b = document.getElementById('coasterSkip'); return !!b && b.classList.contains('show') && b.getBoundingClientRect().width > 0; }, null, { timeout: 15000 }).then(() => true, () => false);
  if (!shown) return { ok: false, stays, shown };
  const b = await page.evaluate(() => { const e = document.getElementById('coasterSkip'), r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y);
    return { x, y, size: Math.round(Math.min(r.width, r.height)), onTop: !!t && (t === e || e.contains(t)), inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight }; });
  await page.mouse.click(b.x, b.y);
  return { ok: stays && b.onTop && b.inside && b.size >= 70, stays, shown, onTop: b.onTop, inside: b.inside, size: b.size };
};
