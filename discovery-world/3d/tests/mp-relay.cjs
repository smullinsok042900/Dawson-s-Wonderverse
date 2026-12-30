// (build 52) A tiny stand-in for the online service, for testing PLAY TOGETHER with independent browsers on one machine.
// Rooms of up to 4; each message from one player goes to the others in the room; a closed connection = "left".
// (build 56) A room also keeps the shared world (its objects) and hands it to newcomers, exactly as the database does, so
// the two-browser test can build, paint and wave together without any network.
// usage: node tests/mp-relay.cjs [port]  (or require it: start(port) -> { close })
const { WebSocketServer } = require('ws');
// (helper/mp) opts.strict: refuse what the published database rules (firebase-rules.json) refuse, as Firebase does, so a
// browser test notices a value the real rooms would never accept (e.g. a position past x = 9000). relay.rejected counts them.
const num = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) && v > lo && v < hi;
const str = (v, max) => v == null || (typeof v === 'string' && v.length < max);
function playerOk(s) {
  if (!s || typeof s !== 'object' || !num(s.x, -2000, 9000) || !num(s.y, -100, 300) || !num(s.z, -100, 100)) return false;
  if (s.f != null && s.f !== 1 && s.f !== -1) return false; for (const k of ['g', 'r', 'h']) if (s[k] != null && typeof s[k] !== 'boolean') return false;
  if (!str(s.l, 12) || !str(s.c, 12) || !str(s.ps, 60) || !str(s.a, 60) || !str(s.dk, 60) || !str(s.d, 60) || (s.d != null && !/^[0-9a-z.]*$/.test(s.d)) || (s.k != null && !num(s.k, -1, 4)) || (s.b != null && s.b !== 1)) return false;
  return Object.keys(s).every(k => ['x', 'y', 'z', 't', 'f', 'g', 'r', 'h', 'l', 'c', 'k', 'ps', 'a', 'dk', 'b', 'd'].includes(k) || s[k] == null);
}
const eventOk = e => !!e && (e.t === 'wave' || e.t === 'bubble') && Object.keys(e).every(k => ['t', 'to', 'by', 'at'].includes(k)) && str(e.to, 60);
const objOk = o => o == null || (typeof o === 'object' && ['b', 's', 'x'].includes(o.t) && Object.keys(o).every(k => ['t', 'i', 'v', 'segs', 'by', 'at'].includes(k)) && (o.t !== 'b' || (num(o.i, -1, 200) && num(o.v, -2, 11))));
function start(port = 8787, opts = {}) {
  let relay; const LAT = opts.latency || 0, STRICT = !!opts.strict; const no = what => { relay.rejected = (relay.rejected || 0) + 1; (relay.rejections = relay.rejections || []).push(what); }; /* (build 100: an optional network delay, in ms, for each message) */
  // (helper/mp) relay.refuse = n: the next n connections are turned away (a phone that cannot reach the room yet)
  const wss = new WebSocketServer({ port, verifyClient: () => { if (relay && relay.refuse > 0) { relay.refuse--; relay.refused = (relay.refused || 0) + 1; return false; } return true; } }), rooms = new Map();
  wss.on('connection', ws0 => { let room = null, id = null; const ws = LAT ? { send: m => setTimeout(() => { try { ws0.send(m); } catch (e) { } }, LAT * (.6 + Math.random() * .8)) } : ws0;
    const here = () => rooms.get(room) || new Map();
    const others = () => [...here().entries()].filter(([k]) => k !== id);
    const out = () => { if (!room) return; const r = here(); r.delete(id); /* (build 100: like the database's onDisconnect: this player's seat and the vehicles they started go too) */ if (r.live) for (const [k, v] of Object.entries(r.live)) if (k === 's_' + id || (v && v.host === id)) { delete r.live[k]; for (const [, o] of r) o.ws.send(JSON.stringify({ type: 'live', key: k, obj: null })); } for (const [, o] of r) o.ws.send(JSON.stringify({ type: 'gone', id })); if (!r.size && !Object.keys(r.objects || {}).length) rooms.delete(room); /* (helper/mp: like the database, a room keeps its world when everyone has left) */ room = null; };
    ws0.on('message', buf => { const m = JSON.parse(buf);
      if (STRICT && m.type === 'join' && !playerOk(m.state)) { no({ join: m.state }); ws.send(JSON.stringify({ type: 'joined', denied: true })); return; }
      if (STRICT && m.type === 'state' && !playerOk(m.state)) { no({ state: m.state }); return; }
      if (STRICT && m.type === 'evt' && !eventOk(m.evt)) { no({ evt: m.evt }); return; }
      if (STRICT && m.type === 'obj' && !objOk(m.obj)) { no({ obj: m.obj }); return; }
      if (m.type === 'join') { const r = rooms.get(m.room) || new Map(); if (r.size >= 4 && !r.has(m.id)) { ws.send(JSON.stringify({ type: 'joined', full: true })); return; }
        out(); room = m.room; id = m.id; rooms.set(room, r); r.set(id, { ws, state: m.state }); ws.send(JSON.stringify({ type: 'joined' }));
        for (const [k, obj] of Object.entries(r.objects || {})) ws.send(JSON.stringify({ type: 'obj', key: k, obj }));
        ws.send(JSON.stringify({ type: 'clock', t: Date.now() })); for (const [k, obj] of Object.entries(r.live || {})) ws.send(JSON.stringify({ type: 'live', key: k, obj }));
        for (const [k, o] of others()) { ws.send(JSON.stringify({ type: 'player', id: k, state: o.state })); o.ws.send(JSON.stringify({ type: 'player', id, state: m.state })); if (o.voice) ws.send(JSON.stringify({ type: 'voice', id: k, on: true })); } }
      if (m.type === 'state' && room) { const me = here().get(id); if (me) me.state = m.state; for (const [, o] of others()) o.ws.send(JSON.stringify({ type: 'player', id, state: m.state })); }
      if (m.type === 'obj' && room) { const r = here(); r.objects = { ...(r.objects || {}) }; if (m.obj == null) delete r.objects[m.key]; else r.objects[m.key] = m.obj; for (const [, o] of others()) o.ws.send(JSON.stringify({ type: 'obj', key: m.key, obj: m.obj })); }
      if (m.type === 'evt' && room) for (const [, o] of others()) o.ws.send(JSON.stringify({ type: 'evt', evt: m.evt }));
      if (m.type === 'live' && room && /^[fs]_[\w-]{1,60}$/.test(m.key)) { const r = here(); r.live = { ...(r.live || {}) }; if (m.obj == null) delete r.live[m.key]; else r.live[m.key] = m.obj; for (const [, o] of others()) o.ws.send(JSON.stringify({ type: 'live', key: m.key, obj: m.obj })); }
      // (build 62) talking: who has it on, and call set-up messages to ONE player of the same room (never anyone else)
      if (m.type === 'voice' && room) { const me = here().get(id); if (me) me.voice = !!m.on; for (const [, o] of others()) o.ws.send(JSON.stringify({ type: 'voice', id, on: !!m.on })); }
      if (m.type === 'sig' && room) { const to = here().get(m.to); if (to && m.to !== id) { to.ws.send(JSON.stringify({ type: 'sig', from: id, msg: m.msg })); relay.signals = (relay.signals || 0) + 1; } }
      if (m.type === 'leave') out(); });
    ws0.on('close', out); });
  relay = { close: () => { for (const c of wss.clients) c.terminate(); wss.close(); }, rooms, wss };
  return relay;
}
if (require.main === module) { start(+process.argv[2] || 8787); console.log('relay on', +process.argv[2] || 8787); }
module.exports = { start };
