// ===================================================================
//  SAVE COPIES: a safety net for her progress (grown-ups, ⚙️).
//  The game itself still lives in one localStorage entry. This keeps
//  the last few days' starting points in IndexedDB (its own, much
//  larger space), plus the game as it was just before "Start over" or
//  before an earlier copy was put back, so neither can lose anything.
//  A copy can also be kept as a file, and opened on another device.
//  Every storage error is caught here: a full or blocked storage must
//  never stop the game.
// ===================================================================
export const DAYS_KEPT = 7, BEFORE_KEPT = 5, MAX_COPY = 4e6;
const DB = 'ddw3-save-copies', STORE = 'copies';

/** The save text if it is a real save of this game, else null. */
export function validSave(text) {
  if (typeof text !== 'string' || !text || text.length > MAX_COPY) return null;
  try { const d = JSON.parse(text); return d && typeof d === 'object' && !Array.isArray(d) && d.v === 1 && Array.isArray(d.disc) && Array.isArray(d.bits) ? text : null; } catch (e) { return null; }
}
/** How much there is in a save, for a grown-up choosing between copies: discoveries found. */
export const foundIn = text => { try { return JSON.parse(text).disc.length; } catch (e) { return 0; } };
export const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** Which copies to drop, oldest first: days beyond the last week, and all but the newest few "before" copies. */
export const tooOld = (ids, days = DAYS_KEPT, before = BEFORE_KEPT) => { const cut = (a, n) => a.slice(0, Math.max(0, a.length - n)), at = k => +k.split('-')[1]; return [...cut(ids.filter(k => /^\d{4}-\d\d-\d\d$/.test(k)).sort(), days), ...cut(ids.filter(k => /^(erased|replaced)-\d+$/.test(k)).sort((a, b) => at(a) - at(b)), before)]; };
/** A game with nothing found yet: not worth a place among the copies. */
const isEmpty = text => { try { const d = JSON.parse(text); return !d.disc.length && !d.bits.length; } catch (e) { return true; } };

export function makeSaveCopies({ idb = globalThis.indexedDB, now = () => new Date() } = {}) {
  const ask = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const open = () => new Promise((ok, no) => { if (!idb) return no(new Error('no storage')); const r = idb.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked')); });
  const using = async (mode, fn) => { const db = await open(); try { const tx = db.transaction(STORE, mode), done = new Promise((ok, no) => { tx.oncomplete = () => ok(); tx.onerror = tx.onabort = () => no(tx.error); }); done.catch(() => { }); const v = await fn(tx.objectStore(STORE)); await done; return v; } finally { db.close(); } };
  return {
    /** Today's starting point: kept once a day, so a bad day never replaces its own good start. True when written. */
    async keepToday(text) {
      if (!validSave(text)) return false;
      try { return await using('readwrite', async s => { const at = now(), id = dayKey(at); if (await ask(s.get(id))) return false; await ask(s.put({ id, at: at.getTime(), found: foundIn(text), text })); for (const k of tooOld(await ask(s.getAllKeys()))) s.delete(k); return true; }); } catch (e) { return false; }
    },
    /** The game just before something replaces it (why: 'erased' or 'replaced'). Each gets its own place, so a second mistake never
     *  covers the first. True when it is safe to go on. */
    async keepBefore(why, text) {
      if (!validSave(text)) return false; if (isEmpty(text)) return true;
      try { await using('readwrite', async s => { const at = now().getTime(); await ask(s.put({ id: `${why}-${at}`, at, found: foundIn(text), text })); for (const k of tooOld(await ask(s.getAllKeys()))) s.delete(k); }); return true; } catch (e) { return false; }
    },
    /** Newest first, without the save texts. */
    async list() { try { return (await using('readonly', s => ask(s.getAll()))).filter(c => validSave(c.text)).map(({ id, at, found }) => ({ id, at, found })).sort((a, b) => b.at - a.at); } catch (e) { return []; } },
    async get(id) { try { const c = await using('readonly', s => ask(s.get(id))); return c ? validSave(c.text) : null; } catch (e) { return null; } },
  };
}
