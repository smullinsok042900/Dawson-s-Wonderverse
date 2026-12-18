// (helper/mp) The test relay itself, without a browser: it forwards to the room only, keeps a room's world when everyone
// leaves (as the database does), and in strict mode refuses what the published database rules refuse.
import test from 'node:test'; import assert from 'node:assert/strict'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { start } = require('./mp-relay.cjs'); const WebSocket = require('ws');
const client = (port, room, id, state = { x: 1, y: 0, z: 0 }) => new Promise((res, rej) => { const ws = new WebSocket(`ws://127.0.0.1:${port}`); ws.got = []; ws.on('error', rej);
  ws.on('message', d => { const m = JSON.parse(d); ws.got.push(m); if (m.type === 'joined') res({ ws, m }); }); ws.on('open', () => ws.send(JSON.stringify({ type: 'join', room, id, state }))); });
const wait = ms => new Promise(r => setTimeout(r, ms));
test('a room keeps its world after everyone leaves; voice and call messages stay inside the room', async () => {
  const relay = start(0); await wait(50); const P = relay.wss.address().port;
  const a = await client(P, 'ABCD', 'a'), b = await client(P, 'ABCD', 'b'), s = await client(P, 'MMMM', 'stranger');
  a.ws.send(JSON.stringify({ type: 'obj', key: 'b3', obj: { t: 'b', i: 3, v: 2 } })); await wait(100);
  assert.ok(b.ws.got.some(m => m.type === 'obj' && m.key === 'b3'));
  s.ws.send(JSON.stringify({ type: 'sig', to: 'a', msg: { t: 'h' } })); b.ws.send(JSON.stringify({ type: 'sig', to: 'a', msg: { t: 'h' } })); b.ws.send(JSON.stringify({ type: 'voice', on: true })); await wait(100);
  assert.equal(a.ws.got.filter(m => m.type === 'sig').length, 1); assert.equal(a.ws.got.filter(m => m.type === 'sig')[0].from, 'b');
  assert.ok(a.ws.got.some(m => m.type === 'voice' && m.id === 'b' && m.on) && !s.ws.got.some(m => m.type === 'voice'));
  a.ws.close(); b.ws.close(); await wait(150);
  const c = await client(P, 'ABCD', 'c'); await wait(100);
  assert.ok(c.ws.got.some(m => m.type === 'obj' && m.key === 'b3' && m.obj.v === 2), 'the block is still in the room');
  c.ws.close(); s.ws.close(); relay.close();
});
test('strict mode refuses what the database rules refuse (a position past x = 9000, text in an event)', async () => {
  const relay = start(0, { strict: true }); await wait(50); const P = relay.wss.address().port;
  const bad = await client(P, 'ABCD', 'far', { x: 9500, y: 0, z: 0 }); assert.equal(bad.m.denied, true);
  const a = await client(P, 'ABCD', 'a'), b = await client(P, 'ABCD', 'b');
  a.ws.send(JSON.stringify({ type: 'state', state: { x: 12000, y: 0, z: 0, l: 'space' } })); a.ws.send(JSON.stringify({ type: 'evt', evt: { t: 'chat', text: 'hi' } }));
  a.ws.send(JSON.stringify({ type: 'state', state: { x: 4000, y: 0, z: 0, l: 'space^' } })); await wait(100);
  assert.equal(relay.rejected, 3); const seen = b.ws.got.filter(m => m.type === 'player' && m.id === 'a').pop(); assert.equal(seen.state.x, 4000);
  for (const q of [bad, a, b]) q.ws.close(); relay.close();
});
