// ===================================================================
// multiplayer.js (build 56): PLAY TOGETHER, a WORLD you share.
//
// (build 55) 2–4 people on different phones, tablets or computers play in one private family room: they see each other's
// creatures walking and jumping around the world.
// (build 56) The room now keeps the WORLD itself, not just where the players are, so everyone plays in the same place:
//   • Block Builder blocks are shared: build a tower together, and climb on what your friends built;
//   • the big paint wall in the Studio is shared: everyone's lines appear, and 🗑️ clears it for everyone;
//   • each player's pets follow them, and are drawn on the other devices too;
//   • a 👋 wave says hello (a picture and a sound: no chat, nothing to read);
//   • a room's world stays in the database when everyone leaves, so it is still there next time.
//
// - Rooms: a grown-up taps "Create" and gets a code made of FOUR ANIMAL PICTURES (12 animals: 20,736 codes). Others
//   tap "Join" and press the same four pictures. No public lobby, no chat, no names.
// - Backend: Firebase Realtime Database with anonymous sign-in (see MULTIPLAYER.md and src/mp-config.js). For the
//   automated two-client test, `?mp=ws://host:port` uses a tiny local relay (tests/mp-relay.cjs) instead.
// - Nothing connects until someone presses Create or Join, so solo and offline play are exactly as before.
// - What is shared is what the world shows. Each device still keeps its own saves, rewards and progress; the blocks and
//   paint lines of a room are the one exception (they are kept in your own saved world too, so they are still there
//   after you leave).
// - Smooth: each other player is drawn about 150 ms in the past, between two received positions (interpolation).
//   Others are only drawn (and animated) when they are in the same place as you and within 80 m.
// - Small: a room only ever carries small validated values (see shared.js), so it can never carry text or chat.
// ===================================================================
import { wear, wearClothes, outfitCode, outfitFrom, lookCode, lookFrom, lookStyle, savedLook } from './accessories.js'; // (build 101) friends see your outfit (Play Together look: colour, pattern, eyes, clothes)
import * as THREE from 'three';
import { FIREBASE_CONFIG, VOICE_CONFIG } from './mp-config.js';
import { createVoice, voiceSupported, VOICE_ALLOWED_KEY, VOLUMES } from './voicechat.js';
import { buildPet } from './friends.js';
import { freeLater } from './dispose.js';
import { buildKart } from './kart.js'; // (helper/mp: a friend's own kart under them)
import { SPACE } from './space.js'; // (helper/mp: which planet a friend is on)
import { LIMITS, isCode, codeFromPics, picsFromCode, petKey, recipeFromKey, sanitizeObject, sanitizeEvent, makePaintBatch, packPos, unpackPos, fxText, writeState } from './shared.js';

export const MAX_PLAYERS = 4;
export const ANIMALS = [['🐶', 'dog'], ['🐱', 'cat'], ['🐰', 'bunny'], ['🦊', 'fox'], ['🐻', 'bear'], ['🐼', 'panda'], ['🐸', 'frog'], ['🐵', 'monkey'], ['🦁', 'lion'], ['🐷', 'pig'], ['🐮', 'cow'], ['🐔', 'chicken']];
export const COLOURS = ['#ff4f9a', '#2fa8ff', '#3cc46e', '#ffb000'];
export const validCode = isCode;
export { codeFromPics, picsFromCode }; // (kept exported: the 👫 panel and the test relay use them)

const ROOM_KEY = 'ddw3-mp-room';
// (build 56) a path of our own, so rooms of an older build can never collide with these
const ROOM_PATH = 'dw3/rooms';
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(9)), b => (b % 36).toString(36)).join('');

// ---------- the two ways to connect (the same small interface) ----------
// connect() -> my id; join(code, state) -> { ok, full }; send(state); leave(); setShared(key, obj); sendEvent(evt);
// events: onPlayer(id, data | null), onStatus(online), onShared(key, obj | null), onEvent(evt)
// (build 62, talking) setVoice(on) -> Promise; signal(to, msg); events onVoice(id, on), onSignal(from, msg)
function relayTransport(url) {
  const id = newId(); let ws = null, room = null, last = null, wantOpen = false, timer = 0, voiceOn = false;
  const T = { id, onPlayer: () => { }, onStatus: () => { }, onShared: () => { }, onEvent: () => { }, onVoice: () => { }, onSignal: () => { }, onLive: () => { }, offset: 0 };
  const open = () => new Promise(res => { ws = new WebSocket(url); ws.onopen = () => { T.onStatus(true); if (room) { ws.send(JSON.stringify({ type: 'join', room, id, state: last })); if (voiceOn) ws.send(JSON.stringify({ type: 'voice', on: true })); } res(true); };
    ws.onmessage = e => { const m = JSON.parse(e.data);
      if (m.type === 'player') T.onPlayer(m.id, m.state);
      else if (m.type === 'gone') T.onPlayer(m.id, null);
      else if (m.type === 'joined') T._joined && T._joined(m);
      else if (m.type === 'obj') T.onShared(m.key, m.obj);
      else if (m.type === 'evt') T.onEvent(m.evt);
      else if (m.type === 'voice') T.onVoice(m.id, !!m.on);
      else if (m.type === 'sig') T.onSignal(m.from, m.msg);
      else if (m.type === 'live') T.onLive(m.key, m.obj);           /* (build 100) shared rides: one small record per vehicle and per seat */
      else if (m.type === 'clock') T.offset = m.t - Date.now(); };
    ws.onclose = () => { T.onStatus(false); if (wantOpen) { clearTimeout(timer); timer = setTimeout(open, 1000); } res(false); }; ws.onerror = () => { }; });
  T.connect = async () => { wantOpen = true; await open(); return id; };
  T.join = async (code, state) => { wantOpen = true; if (!ws || ws.readyState > 1) await open(); return new Promise(res => { room = code; last = state; T._joined = m => { if (m.full || m.denied) room = null; res({ ok: !m.full && !m.denied, full: !!m.full }); }; /* (helper/mp: a full room is not re-joined on the next reconnect) */ if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'join', room, id, state })); else { room = null; res({ ok: false }); } }); };
  T.send = state => { last = state; if (ws && ws.readyState === 1 && room) ws.send(JSON.stringify({ type: 'state', state })); };
  T.setShared = (key, obj) => { if (ws && ws.readyState === 1 && room) ws.send(JSON.stringify({ type: 'obj', key, obj })); };
  T.sendEvent = evt => { if (ws && ws.readyState === 1 && room) ws.send(JSON.stringify({ type: 'evt', evt: { ...evt, by: id } })); }; /* (helper/mp: who sent it, as the database stamps it: a shared moment is shown only for a friend in the same place) */
  T.setLive = (key, obj) => { if (ws && ws.readyState === 1 && room) ws.send(JSON.stringify({ type: 'live', key, obj: obj == null ? null : { ...obj, at: T.serverNow() } })); };
  T.serverNow = () => Date.now() + (T.offset || 0);
  T.setVoice = async on => { voiceOn = !!on; if (ws && ws.readyState === 1 && room) ws.send(JSON.stringify({ type: 'voice', on: voiceOn })); };
  T.signal = (to, msg) => { if (ws && ws.readyState === 1 && room) ws.send(JSON.stringify({ type: 'sig', to, msg })); };
  T.leave = () => { wantOpen = false; room = null; voiceOn = false; if (ws) { try { ws.send(JSON.stringify({ type: 'leave' })); } catch (e) { } ws.close(); } };
  T.drop = () => { if (ws) ws.close(); }; // (tests: simulate losing the connection; it comes back by itself)
  return T;
}
function firebaseTransport(cfg) {
  const T = { onPlayer: () => { }, onStatus: () => { }, onShared: () => { }, onEvent: () => { }, onVoice: () => { }, onSignal: () => { }, onLive: () => { }, offset: 0 };
  let fb = null, me = null, meRef = null, room = null, last = null, voiceOn = false; const offs = [];
  T.connect = async () => {
    const url = new URL('mp-firebase.js', location.href).href; const M = await import(/* fetched only now */ url); const [{ initializeApp }, A, D] = [M.appMod, M.authMod, M.dbMod];
    const app = (M.appMod.getApps ? M.appMod.getApps().find(a => a.name === 'ddw3-mp') : null) || initializeApp(cfg, 'ddw3-mp'); /* (helper/mp: a second try after a failed sign-in reuses the app; making it twice threw 'duplicate-app' until a reload) */ const auth = A.getAuth(app); const cred = await A.signInAnonymously(auth); const db = D.getDatabase(app);
    fb = { D, db }; me = cred.user.uid; T.id = me;
    // (the connection comes and goes on phones: when it comes back, put myself back in the room)
    offs.push(D.onValue(D.ref(db, '.info/connected'), s => { const on = !!s.val(); T.onStatus(on); if (on && room) putMe(); }));
    offs.push(D.onValue(D.ref(db, '.info/serverTimeOffset'), s => { T.offset = Number(s.val()) || 0; })); /* (build 100: one clock for everyone, for shared rides) */
    return me;
  };
  const put = (write, st) => writeState(T, write, st); /* (older database rules: the newer fields are dropped, see shared.js writeState) */
  const putMe = () => { const { D, db } = fb; meRef = D.ref(db, `${ROOM_PATH}/${room}/players/${me}`); D.onDisconnect(meRef).remove(); const p = put(st => D.set(meRef, { ...st, t: D.serverTimestamp() }), last); if (voiceOn) p.then(() => putVoice(true)).catch(() => { }); return p; };
  // (build 62) talking: who has it on (voice/<uid>), and each player's private inbox for setting up calls (sig/<uid>)
  const putVoice = async on => { const { D, db } = fb, ref = D.ref(db, `${ROOM_PATH}/${room}/voice/${me}`); if (on) { await D.set(ref, true); D.onDisconnect(ref).remove(); } else { D.onDisconnect(ref).cancel(); await D.remove(ref); } };
  T.join = async (code, state) => {
    const { D, db } = fb; const base = `${ROOM_PATH}/${code}`, playersRef = D.ref(db, `${base}/players`);
    const snap = await D.get(playersRef); const n = snap.exists() ? Object.keys(snap.val()).filter(k => k !== me).length : 0;
    if (n >= MAX_PLAYERS) return { ok: false, full: true };
    room = code; last = state; try { await putMe(); } catch (e) { room = null; meRef = null; throw e; } /* (helper/mp: a refused join leaves no room behind, so a reconnect does not put a ghost of me in it) */
    const each = s => { if (s.key !== me) T.onPlayer(s.key, s.val()); };
    offs.push(D.onChildAdded(playersRef, each), D.onChildChanged(playersRef, each), D.onChildRemoved(playersRef, s => { if (s.key !== me) T.onPlayer(s.key, null); }));
    // (build 56) the room's shared world: what everyone has built and painted in it
    const objectsRef = D.ref(db, `${base}/objects`);
    offs.push(D.onChildAdded(objectsRef, s => T.onShared(s.key, s.val())), D.onChildChanged(objectsRef, s => T.onShared(s.key, s.val())), D.onChildRemoved(objectsRef, s => T.onShared(s.key, null)));
    offs.push(D.onChildAdded(D.ref(db, `${base}/events`), s => T.onEvent(s.val())));
    // (build 100) SHARED RIDES: live/<key>: a vehicle record (f_...) or one player's seat (s_<uid>). Quiet if the room's rules are
    //  older than build 100 (then shared rides just do not appear, and everything else works as before).
    { const liveRef = D.ref(db, `${base}/live`), quietL = () => { };
      offs.push(D.onChildAdded(liveRef, s => T.onLive(s.key, s.val()), quietL), D.onChildChanged(liveRef, s => T.onLive(s.key, s.val()), quietL), D.onChildRemoved(liveRef, s => T.onLive(s.key, null), quietL)); }
    // (build 62) talking. The rules let only players of this room write to an inbox, and only its owner read it.
    const quiet = () => { };
    const voiceRef = D.ref(db, `${base}/voice`);
    offs.push(D.onChildAdded(voiceRef, s => { if (s.key !== me) T.onVoice(s.key, true); }, quiet), D.onChildRemoved(voiceRef, s => { if (s.key !== me) T.onVoice(s.key, false); }, quiet));
    const inbox = D.ref(db, `${base}/sig/${me}`);
    await D.remove(inbox).catch(quiet); D.onDisconnect(inbox).remove().catch(quiet);
    offs.push(D.onChildAdded(inbox, s => { const v = s.val(); D.remove(s.ref).catch(quiet); if (!v || typeof v.d !== 'string' || v.d.length > 20000 || typeof v.f !== 'string') return; let msg; try { msg = JSON.parse(v.d); } catch (e) { return; } T.onSignal(v.f, msg); }, quiet));
    return { ok: true };
  };
  T.send = state => { last = state; if (meRef) { const ref = meRef; put(st => fb.D.update(ref, { ...st, t: fb.D.serverTimestamp() }), state).catch(() => { }); } };
  T.setShared = (key, obj) => {
    if (!fb || !room) return;
    const { D, db } = fb, ref = D.ref(db, `${ROOM_PATH}/${room}/objects/${key}`);
    if (obj == null) { D.remove(ref).catch(() => { }); return; }
    D.set(ref, { ...obj, by: me, at: D.serverTimestamp() }).catch(() => { });
  };
  T.sendEvent = evt => {
    if (!fb || !room) return;
    const { D, db } = fb, ref = D.ref(db, `${ROOM_PATH}/${room}/events/e${newId()}`);
    D.set(ref, { ...evt, by: me, at: D.serverTimestamp() }).catch(() => { });
    setTimeout(() => { try { D.remove(ref).catch(() => { }); } catch (e) { } }, 30000); // (a wave is a moment, not a history)
  };
  T.setLive = (key, obj) => {
    if (!fb || !room || !/^[fs]_[\w-]{1,60}$/.test(key)) return;
    const { D, db } = fb, ref = D.ref(db, `${ROOM_PATH}/${room}/live/${key}`);
    if (obj == null) { D.onDisconnect(ref).cancel().catch(() => { }); D.remove(ref).catch(() => { }); return; }
    D.set(ref, { ...obj, at: D.serverTimestamp() }).catch(() => { }); D.onDisconnect(ref).remove().catch(() => { }); /* (a seat or a vehicle never outlives its player's connection) */
  };
  T.serverNow = () => Date.now() + (T.offset || 0);
  T.setVoice = async on => { voiceOn = !!on; if (fb && room) await putVoice(voiceOn); };
  T.signal = (to, msg) => { if (!fb || !room || typeof to !== 'string' || !/^[\w-]{1,60}$/.test(to)) return; const { D, db } = fb; D.push(D.ref(db, `${ROOM_PATH}/${room}/sig/${to}`), { f: me, d: JSON.stringify(msg), at: D.serverTimestamp() }).catch(() => { }); };
  T.leave = () => { for (const f of offs.splice(2)) try { f(); } catch (e) { } if (fb && room) { const { D, db } = fb; if (voiceOn) putVoice(false).catch(() => { }); D.remove(D.ref(db, `${ROOM_PATH}/${room}/sig/${me}`)).catch(() => { }); } voiceOn = false; if (meRef) { fb.D.onDisconnect(meRef).cancel(); fb.D.remove(meRef).catch(() => { }); } meRef = null; room = null; };
  T.drop = () => { if (fb) { fb.D.goOffline(fb.db); setTimeout(() => fb.D.goOnline(fb.db), 1500); } };
  return T;
}
export function pickTransport(search = location.search) {
  const m = /[?&]mp=(wss?:\/\/[^&]+)/.exec(search); if (m) return () => relayTransport(decodeURIComponent(m[1]));
  if (FIREBASE_CONFIG && FIREBASE_CONFIG.databaseURL) return () => firebaseTransport(FIREBASE_CONFIG);
  return null;
}

// ---------- smooth movement: draw others ~150 ms in the past, between two received positions ----------
export function makeInterp(delay = 150) {
  const buf = []; return {
    push(t, s) { buf.push({ t, s }); if (buf.length > 30) buf.shift(); },
    at(now) { const rt = now - delay; if (!buf.length) return null; while (buf.length > 2 && buf[1].t <= rt) buf.shift(); const a = buf[0], b = buf[1];
      if (!b || rt <= a.t) return { ...a.s }; const k = Math.min(1, (rt - a.t) / Math.max(1, b.t - a.t)); const o = { ...b.s }; for (const f of ['x', 'y', 'z']) o[f] = a.s[f] + (b.s[f] - a.s[f]) * k;
      if (a.s.dk && b.s.dk) { o.dk = b.s.dk.map((v, i) => i < 3 ? a.s.dk[i] + (v - a.s.dk[i]) * k : a.s.dk[3] + Math.atan2(Math.sin(v - a.s.dk[3]), Math.cos(v - a.s.dk[3])) * k); } /* (build 127) a friend's rocket in open space glides smoothly too */ o.vx = (b.s.x - a.s.x) / Math.max(.03, (b.t - a.t) / 1000); o.vy = (b.s.y - a.s.y) / Math.max(.03, (b.t - a.t) / 1000); if (Math.abs(b.s.x - a.s.x) > (a.s.r && b.s.r ? 6 + .045 * (b.t - a.t) : 6)) { o.x = b.s.x; o.vx = 0; } return o; }, /* (helper/mp: a jump of more than 6 m is a teleport, drawn at once; but a friend on a fast ride (the express train, 36 m/s) can cover that between two late messages: then it is still a glide) */
    size: () => buf.length };
}

// ---------- the game side ----------
export function initMultiplayer(G, api) {
  const { scene, player: P, makeCreature, toy, Sound } = api; const world = api.world || {}; const make = pickTransport();
  const others = new Map(); let T = null, room = null, online = false, sendT = 0, lastSent = '', myColour = 0, joining = false;
  let lastPaintAt = 0;
  const strokeKeys = [], clearedKeys = new Set(); let lastClearAt = 0;
  const say = (m, speak) => api.toast(m, speak);
  // (build 58) A room problem must never crash the game: say what happened, in a picture message, and keep playing.
  function roomProblem(e) {
    const text = String((e && (e.code || e.message)) || e || '');
    console.warn('Play Together:', e && (e.code || e.message) || e);
    if (/PERMISSION_DENIED|permission/i.test(text)) return '🔒 The room service said no. A grown-up needs to paste the database rules (MULTIPLAYER.md, step 3).';
    if (/operation-not-allowed|unauthorized-domain|admin-restricted|auth\//i.test(text)) return '🔑 Rooms need sign-in turned on for this game (MULTIPLAYER.md, step 4).';
    if (/network|offline|unavailable|timeout|disconnect/i.test(text)) return '📶 The internet had a hiccup. Try again in a moment!';
    return '📶 Could not open a room just now. Try again in a moment!';
  }
  // (build 56) the room's world, applied on this device (no-ops when playing alone, or before the game has its hooks)
  const applyBlock = (i, v) => { try { api.applyBlock && api.applyBlock(i, v); } catch (e) { } };
  const applyPaint = segs => { try { api.applyPaint && api.applyPaint(segs); } catch (e) { } };
  const applyClear = () => { try { api.applyClear && api.applyClear(); } catch (e) { } };

  // ----- the 👫 button and the picture panel -----
  const btn = document.createElement('button'); btn.className = 'pill'; btn.id = 'mpBtn'; btn.setAttribute('aria-label', 'play together'); btn.textContent = '👫';
  if (!make) btn.style.display = 'none'; // (not set up yet: see MULTIPLAYER.md; solo play is untouched)
  document.getElementById('upperLeft').appendChild(btn);
  const panel = document.createElement('div'); panel.id = 'mpPanel'; panel.innerHTML = '<div class="mpIn"><button class="mpX" aria-label="close">✖</button><div class="mpBody"></div></div>'; document.body.appendChild(panel);
  const body = panel.querySelector('.mpBody'); let pressed = [];

  // ----- (build 62) TALK TOGETHER: live voices between the players of this room (voicechat.js) -----
  const voiceIds = new Set(); // (friends in the room who have talking turned on)
  let iceP = null;
  const loadIce = () => iceP || (iceP = (async () => {
    const C = VOICE_CONFIG || {}, list = [];
    if (C.stun && C.stun.length) list.push({ urls: C.stun });
    for (const t of C.turn || []) if (t && t.urls) list.push(t);
    if (C.turnCredentialsUrl) { try { const ctl = new AbortController(), k = setTimeout(() => ctl.abort(), 5000); const r = await fetch(C.turnCredentialsUrl, { signal: ctl.signal }); clearTimeout(k); const j = await r.json(); for (const t of Array.isArray(j) ? j : j.iceServers || []) if (t && t.urls) list.push(t); } catch (e) { iceP = null; } }
    return list; })());
  const voiceAllowed = () => { try { return localStorage.getItem(VOICE_ALLOWED_KEY) === '1'; } catch (e) { return false; } };
  const vc = createVoice({
    signal: (to, msg) => { if (T && T.signal && room) T.signal(to, msg); },
    myId: () => (T && T.id) || '', allowedPeer: id => !!room && others.has(id), iceServers: loadIce,
    audioCtx: () => { try { if (!Sound.ac) Sound.ac = new (window.AudioContext || window.webkitAudioContext)(); return Sound.ac; } catch (e) { return null; } },
    say: m => say(m, true), onChange: () => voiceChanged(),
  });
  // the 🎤 button next to 👫, shown while talking is on: one tap mutes / unmutes; it glows while the microphone is live
  const vcBtn = document.createElement('button'); vcBtn.className = 'pill'; vcBtn.id = 'vcBtn'; vcBtn.setAttribute('aria-label', 'microphone: tap to mute or unmute'); vcBtn.innerHTML = '<span class="vcIc">🎤</span><i class="vcLive"></i>'; vcBtn.style.display = 'none';
  btn.after(vcBtn); vcBtn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); Sound.unlocked = true; toggleMute(); });
  async function talkOn() {
    if (!room) return;
    if (!voiceAllowed()) { say('🔒 Talking is off. A grown-up can turn it on: hold ⚙️, then 🎤.', true); Sound.tone(300, .15, 'sine', .04, 1); return; }
    if (!voiceSupported()) { say('🎤 This browser can not do talking. Try Safari or Chrome.', true); return; }
    const ok = await vc.start(); if (!ok || !room) { if (ok) vc.stop(); return; }
    try { await T.setVoice(true); } catch (e) { vc.stop(); say(/PERMISSION|permission/.test(String(e && (e.code || e.message))) ? '🔒 The room service said no to talking. A grown-up needs to paste the new database rules (MULTIPLAYER.md).' : '📶 Could not start talking. Try again!', true); return; }
    for (const id of voiceIds) vc.want(id, true);
    Sound.chime(); say('🎤 Talking is on! Say hello to your friends!', true); api.discover && api.discover('mptalk');
  }
  function talkOff(quiet) { if (!vc.on) return; vc.stop(); if (T && T.setVoice) T.setVoice(false).catch(() => { }); if (!quiet) say('🎤 Talking is off.', true); }
  function toggleMute() { if (!vc.on) return; vc.setMuted(!vc.muted); Sound.tone(vc.muted ? 330 : 660, .12, 'sine', .05, 1); say(vc.muted ? '🎤 Microphone off: your friends can not hear you. Tap 🎤 again to talk!' : '🎤 Your friends can hear you again!', true); }
  let vcKey = '';
  let mutedHint = -1e9;
  function voiceChanged() {
    vcBtn.style.display = vc.on ? '' : 'none';
    if (vc.on && vc.muted && [...voiceIds].some(id => vc.speaking(id)) && performance.now() - mutedHint > 60000) { mutedHint = performance.now(); say('🎤 Your friend is talking to you! Your microphone is off: tap 🎤 to talk back.', true); } /* (build 111) */
    vcBtn.classList.toggle('muted', vc.muted); vcBtn.classList.toggle('talk', vc.meSpeaking());
    vcBtn.querySelector('.vcIc').textContent = '🎤'; /* (build 111: always a microphone; muted = a red line through it. The 🔇 speaker looked like "sound off") */
    if (!panel.classList.contains('show') || !room) return;
    const key = [vc.on, vc.muted, voiceAllowed(), vc.volume].join();
    if (key !== vcKey) { render('room'); return; }
    body.querySelectorAll('.mpDot[data-p]').forEach(d => { const id = d.dataset.p; d.classList.toggle('talk', vc.speaking(id)); d.classList.toggle('blocked', vc.isBlocked(id)); d.classList.toggle('vc', voiceIds.has(id)); });
    const me = body.querySelector('.mpDot.me'); if (me) me.classList.toggle('talk', vc.meSpeaking());
  }
  // ----- (helper/mp) GO TO A FRIEND: one big picture per friend who is somewhere else (🚂 on Earth, 🚀 on another planet or
  //  island). Tapping it takes you there the way the game travels anyway (the map's train trip, or the rocket). Nothing new
  //  is sent: where a friend is comes from what they already send. Not offered while riding, sailing, in open space or in
  //  a cave room (the game has its own ways out of those).
  const EARTHY = ['', 'in', 'castle'];
  function goPlan(o) {
    const st = o.interp.at(performance.now()); if (!st) return null; const myL = P.layer || '';
    if (P.ride || !(EARTHY.includes(myL) || myL === 'space')) return null;
    if (EARTHY.includes(st.l)) { if (myL === 'space') return api.flyTo ? { icon: '🚀', go: () => api.flyTo('earth') } : null; if (st.l === myL && Math.abs(st.x - P.x) < 25) return null; return api.travelTo && st.l === '' ? { icon: '🚂', go: () => api.travelTo(st.x - 2) } : null; }
    if (st.l === 'space') { const i = placeOf(st.x), pl = G.space && G.space.places && G.space.places[i]; if (!pl || (myL === 'space' && placeOf(P.x) === i)) return null; return api.flyTo ? { icon: '🚀', go: () => api.flyTo(pl[0]) } : null; }
    return null;
  }
  function goRow() {
    const list = [...others.values()].map(o => ({ o, plan: goPlan(o) })).filter(q => q.plan);
    if (!list.length) return '';
    return list.map(({ o, plan }) => `<button class="mpWave mpGoB" data-a="go:${o.id}" aria-label="go to your friend" style="background:${COLOURS[o.colour % 4]}">${plan.icon}</button>`).join(''); /* (in the row of 👋 🫧 🚪, not a row of its own: a taller panel pushed 🚪 off a landscape phone's screen) */
  }
  function goToFriend(id) {
    const o = others.get(id), plan = o && goPlan(o); if (!plan) { Sound.click(); return; }
    panel.classList.remove('show'); Sound.chime(); say(plan.icon + ' Off to your friend!', true);
    try { plan.go(); } catch (e) { console.warn('Play Together: go to friend', e); }
  }
  function talkRow() {
    vcKey = [vc.on, vc.muted, voiceAllowed(), vc.volume].join();
    if (!vc.on) return `<div class="vcRow"><button class="vcBig${voiceAllowed() ? '' : ' locked'}" data-a="talk" aria-label="Turn on talking">🎤${voiceAllowed() ? '<b>▶</b>' : '<b>🔒</b>'}</button></div>`;
    return `<div class="vcRow"><button class="vcBig on${vc.muted ? ' muted' : ''}" data-a="mute" aria-label="${vc.muted ? 'unmute' : 'mute'}">🎤</button>` +
      `<span class="vcVol">${VOLUMES.map((v, i) => `<button class="vcV${vc.volume === i ? ' on' : ''}" data-a="vol${i}" aria-label="volume ${i + 1}">${['🔈', '🔉', '🔊'][i]}</button>`).join('')}</span>` +
      `<button class="vcStop" data-a="talkoff" aria-label="Turn talking off">🎤<b>✖</b></button></div>`;
  }
  const tap = (el, fn) => el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); Sound.unlocked = true; fn(e); });
  tap(panel.querySelector('.mpX'), () => { panel.classList.remove('show'); Sound.click(); });
  const pics = code => picsFromCode(code).map(i => `<span class="mpPic">${(ANIMALS[i] || ANIMALS[0])[0]}</span>`).join('');
  const sayCode = code => picsFromCode(code).map(i => (ANIMALS[i] || ANIMALS[0])[1]).join(', ');
  function render(view = room ? 'room' : 'home') {
    if (view === 'home') { const lastRoom = localStorage.getItem(ROOM_KEY);
      body.innerHTML = `<div class="mpRow"><button class="mpBig" data-a="create" aria-label="Create a room"><span>🏠</span><b>✨</b></button><button class="mpBig" data-a="join" aria-label="Join a room"><span>🔑</span><b>👫</b></button></div>` +
        (validCode(lastRoom) ? `<button class="mpAgain" data-a="again" aria-label="Join the last room again">↩️ ${pics(lastRoom)}</button>` : '') + `<div class="mpNote">${online || !T ? '' : '📶'}</div>`; }
    if (view === 'join') { body.innerHTML = `<div class="mpSlots">${[0, 1, 2, 3].map(k => `<span class="mpSlot">${pressed[k] != null ? ANIMALS[pressed[k]][0] : ''}</span>`).join('')}<button class="mpBack" data-a="back" aria-label="undo">⌫</button></div><div class="mpKeys">${ANIMALS.map((a, i) => `<button class="mpKey" data-k="${i}" aria-label="${a[1]}">${a[0]}</button>`).join('')}</div>`; }
    if (view === 'room') { const list = [{ c: myColour, me: true }, ...[...others.values()].map(o => ({ c: o.colour, id: o.id }))];
      body.innerHTML = `<div class="mpCode" aria-label="room code">${pics(room)}</div><div class="mpLetters">${room}</div><div class="mpPlayers">${list.map(p => `<span class="mpDot${p.me ? ' me' : ''}${p.id && vc.isBlocked(p.id) ? ' blocked' : ''}${p.id && voiceIds.has(p.id) ? ' vc' : ''}"${p.id ? ` data-p="${p.id}" role="button" aria-label="friend: tap to stop or start hearing them"` : ''} style="background:${COLOURS[p.c % 4]}"></span>`).join('')}${online ? '' : '<span class="mpOff">📶</span>'}</div>` +
        `<div class="mpShare" aria-hidden="true">🧱🎨🐾👋</div>` + talkRow() +
        `<div class="mpDoors"><button class="mpWave" data-a="wave" aria-label="Wave to your friends">👋</button><button class="mpWave${G.bubbles && G.bubbles.off() ? ' mpBubOff' : ''}" data-a="bubbles" aria-label="Magic bubbles on or off">🫧</button>${goRow()}<button class="mpLeave" data-a="leave" aria-label="Leave the room">🚪</button></div>`; }
    body.querySelectorAll('[data-a]').forEach(b => tap(b, () => action(b.dataset.a)));
    body.querySelectorAll('.mpDot[data-p]').forEach(d => tap(d, () => { if (!vc.on) return; const id = d.dataset.p, was = vc.isBlocked(id); vc.block(id, !was); Sound.click(); say(was ? '🔊 You can hear this friend again.' : '🚫 You will not hear this friend, and they will not hear you.', true); render('room'); }));
    if (view === 'room') voiceChanged();
    body.querySelectorAll('[data-k]').forEach(b => tap(b, () => { if (pressed.length >= 4) return; pressed.push(+b.dataset.k); Sound.tone(500 + pressed.length * 90, .1, 'sine', .05, 1.2); api.voice && api.voice.speak(ANIMALS[+b.dataset.k][1]); if (pressed.length === 4) { const code = codeFromPics(pressed); pressed = []; joinRoom(code); } else render('join'); }));
  }
  async function action(a) {
    if (a === 'create') { if (!navigator.onLine) { say('📶 No internet right now. Play here, and try again later!', true); return; } let code; for (let k = 0; k < 6; k++) { code = codeFromPics([0, 1, 2, 3].map(() => Math.floor(Math.random() * 12))); if (!(await roomBusy(code))) break; } joinRoom(code, true); }
    if (a === 'join') { pressed = []; render('join'); api.voice && api.voice.speak('Press the four animal pictures from the other phone!'); }
    if (a === 'back') { pressed.pop(); render('join'); }
    if (a === 'again') { const c = localStorage.getItem(ROOM_KEY); if (validCode(c)) joinRoom(c); }
    if (a === 'wave') wave();
    if (a === 'bubbles' && G.bubbles) { const nowOff = !G.bubbles.off(); G.bubbles.setOff(nowOff); Sound.click(); say(nowOff ? '🫧 Magic bubbles are off.' : '🫧 Magic bubbles are on!', true); render('room'); }
    if (a === 'leave') { leaveRoom(); render('home'); }
    if (a === 'talk') talkOn();
    if (a === 'talkoff') { talkOff(); render('room'); }
    if (a === 'mute') toggleMute();
    if (/^vol\d$/.test(a)) { vc.setVolume(+a[3]); Sound.click(); }
    if (/^go:/.test(a)) goToFriend(a.slice(3));
  }
  async function ensure() { if (T) return true; if (!make) return false; T = make(); T.onStatus = on => { const was = online; online = on; if (room && was !== on) { say(on ? '✅ Connected again!' : '📶 Lost the connection… trying again', true); render(panel.classList.contains('show') ? 'room' : undefined); } };
    T.onPlayer = (id, s) => onPlayer(id, s); T.onShared = (key, obj) => onShared(key, obj); T.onEvent = evt => onEvent(evt); T.onLive = (key, obj) => onLive(key, obj);
    T.onVoice = (id, on) => { if (!room || !okId(id)) return; if (on) voiceIds.add(id); else voiceIds.delete(id); vc.want(id, on); voiceChanged(); }; T.onSignal = (from, msg) => { if (room) vc.onSignal(from, msg); };
    try { await T.connect(); return true; } catch (e) { T = null; say(roomProblem(e), true); return false; } }
  async function roomBusy() { return false; } // (with 20,736 codes and family-only use, a fresh random code is all but always free; joining checks for full rooms)
  async function joinRoom(code, created, quiet) { /* (quiet: an automatic try after a reload; only the last one speaks) */
    if (joining) return; joining = true;
    try {
      if (!(await ensure())) return; if (room) leaveRoom(true);
      room = code; // (the room's shared world can arrive while joining)
      myColour = Math.floor(Math.random() * 4);
      let r;
      try { r = await T.join(code, myState()); }
      catch (e) { room = null; if (!quiet) { say(roomProblem(e), true); render('home'); } return; }
      if (!r.ok) { room = null; if (quiet) return; say(r.full ? '🙈 That room is full: four friends are already playing!' : '📶 Could not join. Check the pictures and try again!', true); render('home'); return; }
      localStorage.setItem(ROOM_KEY, code); try { sessionStorage.setItem(ROOM_KEY, code); } catch (e) { } render('room'); Sound.chime();
      if (created) { say(`🏠 Your room! Show the four pictures to the others: ${sayCode(code)}.`, true); api.discover && api.discover('mpcreate'); }
      else { say('👫 You joined! Look for your friends.', true); api.discover && api.discover('mpjoin'); }
      fixColour(); publishMine(); lastSent = '';
    } catch (e) { room = null; say(roomProblem(e), true); render('home'); } // (build 58: never let a room problem crash the game)
    finally { joining = false; } }
  function leaveRoom(quiet) {
    if (T && T.setLive && T.id) T.setLive('s_' + T.id, null); for (const k of [...live.keys()]) onLive(k, null); /* (build 100: no seat kept, nothing left over) */
    flushPaint(); talkOff(true); voiceIds.clear(); vc.clearWanted(); if (T) T.leave(); room = null; vcBtn.style.display = 'none'; try { sessionStorage.removeItem(ROOM_KEY); } catch (e) { } /* (the connection object is kept, so joining again reuses it) */
    strokeKeys.length = 0; clearedKeys.clear(); lastClearAt = 0;
    for (const id of [...others.keys()]) removeOther(id, true);
    if (!quiet) { say('🚪 You left the room. Playing on your own now.', true); } }
  // each player keeps one colour; if two picked the same, the one who joined later moves to a free colour
  function fixColour() { const taken = new Set([...others.values()].map(o => o.colour)); if (taken.has(myColour)) { for (let c = 0; c < 4; c++) if (!taken.has(c)) { myColour = c; break; } lastSent = ''; } }
  tap(btn, () => { if (G.activityOpen) return; render(); panel.classList.add('show'); Sound.click(); api.voice && api.voice.speak(room ? 'Your room. Tap the hand to wave, or the door to leave.' : 'Play together! Make a room, or join one.'); });

  // ----- the other players -----
  const okId = id => typeof id === 'string' && /^[\w-]{1,60}$/.test(id); /* (helper/mp: a player id goes into the room panel's HTML: only plain ids, whatever the database rules allow) */
  function onPlayer(id, s) {
    if (!okId(id)) return;
    if (!s || typeof s !== 'object') { removeOther(id); return; }
    let o = others.get(id); const now = performance.now();
    if (!o) { const used = new Set([...others.values()].map(q => q.slot)); let slot = 0; while (used.has(slot)) slot++; /* (Play Together look: a painted body of their own, see dress-patterns.js owner) */
      o = { id, slot, look: '', lookAt: 0, lookHave: null, interp: makeInterp(), colour: s.k ?? 0, kind: null, model: null, ring: null, mark: null, waveM: null, waveAt: 0, petSig: '', petCodes: '', petModels: [], seen: now }; others.set(id, o); say('👋 A friend joined the room!', true); Sound.chime(); if (panel.classList.contains('show')) render('room'); if (voiceIds.has(id)) vc.want(id, true); }
    o.seen = now; o.colour = s.k ?? o.colour;
    const rk = typeof s.ps === 'string' && s.ps[0] === '~' ? s.ps.slice(1) : null; /* (build 134) a friend's rocket in open space */
    o.petSig = rk != null ? '' : typeof s.ps === 'string' ? s.ps : (Array.isArray(s.p) ? s.p.join(',') : '');
    const kind = api.CREATURES && api.CREATURES[s.c] ? s.c : 'pip'; /* (build 59: an unknown creature, e.g. from a newer game, shows as Pip) */
    o.outfit = typeof s.a === 'string' && s.a.length < 60 ? s.a : '';
    { const lk = typeof s.d === 'string' && s.d.length < 60 ? s.d : ''; if (lk !== o.look) { o.look = lk; o.lookAt = now; } } /* (Play Together look: colour, pattern, eyes, clothes; an older game sends none) */
    const u = unpackPos(s); /* (helper/mp: a friend in a dimension or on an island is sent 8000 m nearer, marked '^') */
    const dkText = rk != null ? rk : typeof s.dk === 'string' ? s.dk : null, dk = dkText != null && dkText.length < 60 ? dkText.split(',').map(Number) : null, dkOk = dk && dk.length === 4 && dk.every(Number.isFinite) && u.l === 'deep'; /* (build 127) a friend's rocket in open space: exactly 4 numbers, or nothing */
    o.interp.push(now, { x: dkOk ? dk[0] + u.x * 2 : u.x, y: dkOk ? dk[1] + u.y * 2 : u.y, z: dkOk ? dk[2] + u.z * 2 : u.z, dk: dkOk ? dk : 0, f: s.f === -1 ? -1 : 1, g: !!s.g, r: !!s.r, l: u.l, h: !!s.h, c: kind, b: s.b === 1 ? 1 : 0 });
    o.rideTok = rk == null && typeof s.ps === 'string' ? (s.ps.split(',').find(q => /^!(k[0-6][0-2][0-2]|w|c[0-5]|f[0-9])$/.test(q)) || '') : ''; /* (helper/mp) which ride they are on: their kart, the sky whale, a carousel horse */
    const body = rk == null && typeof s.ps === 'string' ? (s.ps.split(',').find(q => /^#[0-9a-f]{6}$/.test(q)) || '') : o.body || ''; /* (helper/mp: the colour the friend chose; kept while they fly in open space) */
    if (o.kind !== kind || (o.body || '') !== body) { o.body = body; buildModel(o, kind); }
    if (o.model && o.model.parts && o.wornCode !== o.outfit + '|' + kind) { o.wornCode = o.outfit + '|' + kind; wear(o.model.parts, kind, outfitFrom(o.outfit)); wearClothes(o.model.parts, kind, o.lookClothes); } /* (build 101: dressed as they dressed themselves) */
    if (o.ring && o.ring.userData.c !== o.colour) { o.ring.material.color.set(COLOURS[o.colour % 4]); o.mark.material.color.set(COLOURS[o.colour % 4]); o.mark.material.emissive.set(COLOURS[o.colour % 4]); o.ring.userData.c = o.colour; }
    if (s.k === myColour && id < (T && T.id || '')) fixColour();
  }
  function buildModel(o, kind) {
    if (o.model) { scene.remove(o.model.root); freeLater(o.model.root); } /* (build 107: free a friend's old model) */
    untap(o);
    const look = lookFrom(o.look); o.lookHave = o.look; o.lookClothes = look && look.clothes; /* (Play Together look) */
    o.kind = kind; o.model = makeCreature(kind, look ? lookStyle(kind, look.body || !o.body ? look : { ...look, body: o.body }, 'f' + o.slot) : o.body ? { body: o.body } : {}); /* (helper/mp: an older game sends only the colour, in the pets text) */ o.wornCode = ''; o.model.root.userData.dynamic = true; o.model.root.traverse(q => { q.userData.dynamic = true; q.userData.creature = false; /* (helper/mp: a friend is not MY creature: a tap tickles them, not me) */ }); scene.add(o.model.root);
    o.model.root.userData.tap = () => tapFriend(o); o.model.root.userData.five = () => { if (!closeTo(o)) return false; highFive(o); return true; }; if (G.taps) G.taps.push(o.model.root); /* (helper/mp: tap a friend to tickle them) */
    if (!o.ring) { const col = COLOURS[o.colour % 4];
      o.ring = new THREE.Mesh(new THREE.TorusGeometry(.62, .08, 8, 32), toy(col, { em: col, ei: .5 })); o.ring.rotation.x = Math.PI / 2; o.ring.userData = { dynamic: true, c: o.colour }; scene.add(o.ring);
      o.mark = new THREE.Mesh(new THREE.OctahedronGeometry(.22), toy(col, { em: col, ei: .7 })); o.mark.userData.dynamic = true; scene.add(o.mark);
      o.waveM = waveSprite(); o.talkM = waveSprite('🗣️'); }
    api.compile && api.compile(o.model.root);
  }
  function untap(o) { if (o.model && G.taps) { const k = G.taps.indexOf(o.model.root); if (k >= 0) G.taps.splice(k, 1); } }
  function removeOther(id, quiet) { const o = others.get(id); if (!o) return; untap(o); if (G.bubbles) G.bubbles.drop(o); others.delete(id); vc.drop(id); voiceIds.delete(id); for (const m of [o.model && o.model.root, o.ring, o.mark, o.waveM, o.talkM]) if (m) scene.remove(m); if (o.model) freeLater(o.model.root); /* (build 107: free a friend who left) */
    for (const pet of o.petModels || []) { scene.remove(pet.root); freePet(pet.root); } /* (helper/mp: free a friend's pets too) */
    for (const m of [o.waveM, o.talkM]) if (m) m.material.dispose(); /* (their picture is shared: only the small material goes) */
    if (o.boat) scene.remove(o.boat); // (helper/mp: their boat on the ocean; its shapes are shared)
    friendRide(o, null);
    if (o.deepRk) scene.remove(o.deepRk); // (build 127: their rocket in open space; its shape is shared, nothing to free)
    if (o.ring) { o.ring.geometry.dispose(); o.ring.material.dispose(); o.mark.geometry.dispose(); o.mark.material.dispose(); }
    if (!quiet) { say('👋 A friend left the room.', true); if (o.model && o.model.root.visible) api.burst && api.burst(o.model.root.position.x, o.model.root.position.y + 1, o.model.root.position.z, [COLOURS[o.colour % 4], '#ffffff'], 14, 2.5); }
    if (panel.classList.contains('show') && room) render('room'); }

  // ----- (helper/mp) where a friend is: which planet (each place has its own stretch of x), and their boat on the ocean -----
  const placeOf = x => { const i = Math.floor((x - SPACE.ox) / SPACE.gap); return x - SPACE.ox - i * SPACE.gap < SPACE.gap - 20 ? i : -1; };
  let boatParts = null; const boatV = new THREE.Vector3();
  // (helper/mp) A FRIEND ON A RIDE: their own kart under them (built from their kart's design, freed when they park), a sky
  //  whale under them (a copy of the world's whale sharing its shapes: nothing new to free), or, on the carousel, sat on the
  //  same horse of MY carousel (it turns at its own pace on each phone). Only while they ride, in a room, near.
  const V3 = new THREE.Vector3();
  function friendRide(o, st) {
    const tok = st ? o.rideTok || '' : '', kind = tok[1] || '';
    if (o.rideM && o.rideKey !== tok) { scene.remove(o.rideM); if (o.rideKey && o.rideKey[1] === 'k') freePet(o.rideM); /* (its shapes only: its paint may use the shared plush pictures) */ o.rideM = null; o.rideKey = ''; }
    if (!st || !kind) return;
    if (kind === 'f') { if (G.wheelSeat) { const w = G.wheelSeat(+tok[2], V3); if (w && Math.hypot(V3.x - st.x, V3.y - st.y) < 30) { st.x = V3.x; st.y = V3.y; st.z = V3.z; } } return; } /* (the Ferris wheel: in that car of MY wheel) */
    if (kind === 'c') { const C = G.carousel, m = C && C.mounts && C.mounts[+tok[2]]; if (m && m.seat) { m.seat.getWorldPosition(V3); if (Math.hypot(V3.x - st.x, V3.z - st.z) < 8) { st.x = V3.x; st.y = V3.y; st.z = V3.z; } } return; }
    if (!o.rideM) {
      if (kind === 'k') { o.rideM = buildKart({ col: +tok[2], shape: +tok[3], wheels: +tok[4] }); }
      else if (kind === 'w' && G.whale && G.whale.g) { o.rideM = G.whale.g.clone(true); }
      if (!o.rideM) return; o.rideKey = tok; o.rideM.traverse(q => { q.userData.dynamic = true; }); scene.add(o.rideM); o.rideX = st.x; o.rideZ = st.z;
    }
    const M = o.rideM, dx = st.x - o.rideX, dz = st.z - o.rideZ;
    if (kind === 'k') { if (dx * dx + dz * dz > .0004) M.rotation.y = Math.atan2(-dz, dx); M.position.set(st.x + .1 * Math.cos(M.rotation.y), Math.max(0, st.y - .5), st.z - .1 * Math.sin(M.rotation.y)); }
    else { M.position.set(st.x, st.y - 1.55, st.z); M.rotation.y = st.f >= 0 ? 0 : Math.PI; }
    o.rideX = st.x; o.rideZ = st.z; M.visible = true;
  }
  function friendBoat(o, on, st, dt) {
    if (!on) { if (o.boat) o.boat.visible = false; return; }
    if (!o.boat) {
      if (!boatParts) boatParts = { hull: new THREE.BoxGeometry(1.5, .55, 3.2), mast: new THREE.CylinderGeometry(.06, .06, 3, 6), sail: new THREE.ConeGeometry(1, 2.4, 3), wood: toy('#c98a4a'), cloth: toy('#fffaf0') };
      const g = new THREE.Group(), B = boatParts; g.userData.dynamic = true;
      const h = new THREE.Mesh(B.hull, B.wood); h.position.y = .1; const m = new THREE.Mesh(B.mast, B.wood); m.position.set(0, 1.7, -.4); const sl = new THREE.Mesh(B.sail, B.cloth); sl.scale.set(.9, 1, .08); sl.position.set(0, 1.9, -.4);
      g.add(h, m, sl); g.traverse(q => { q.userData.dynamic = true; }); scene.add(g); o.boat = g; o.boatYaw = 0; o.boatAt = null; api.compile && api.compile(g);
    }
    o.boat.visible = true;
    if (o.boatAt) { const dx = st.x - o.boatAt.x, dz = st.z - o.boatAt.z; if (dx * dx + dz * dz > .0025) { const want = Math.atan2(-dx, -dz); let d = want - o.boatYaw; d = Math.atan2(Math.sin(d), Math.cos(d)); o.boatYaw += d * Math.min(1, dt * 3); } }
    else o.boatAt = boatV.clone();
    o.boatAt.set(st.x, 0, st.z);
    o.boat.position.set(st.x, Math.sin(performance.now() / 600) * .1, st.z); o.boat.rotation.y = o.boatYaw;
  }
  // ----- a friend's pets walk just behind them -----
  // (helper/mp) a friend's pet that goes away frees its own shapes (each pet is built with its own); its pictures are the
  //  cached plush ones every pet and buddy shares, so they stay (freeLater would free those too)
  const freePet = root => requestAnimationFrame(() => requestAnimationFrame(() => { const seen = new Set(); root.traverse(q => { const g = q.geometry; if (g && !seen.has(g) && !(g.userData && g.userData.shared)) { seen.add(g); g.dispose(); } if (q.isSkinnedMesh && q.skeleton && !seen.has(q.skeleton)) { seen.add(q.skeleton); q.skeleton.dispose(); } }); }));
  function syncPeerPets(o) {
    const codes = String(o.petSig || '').split(',').filter(c => /^[0-6][0-3][0-2][0-2]$/.test(c)).slice(0, LIMITS.remotePets);
    const sig = codes.join(',');
    if (sig === o.petCodes) return;
    o.petCodes = sig;
    for (const pet of o.petModels) { scene.remove(pet.root); freePet(pet.root); }
    o.petModels = [];
    for (const code of codes) {
      const rec = recipeFromKey(code); if (!rec) continue;
      try {
        const pet = buildPet(rec, .85); pet.root.traverse(q => { q.userData.dynamic = true; }); scene.add(pet.root); o.petModels.push(pet);
        api.compile && api.compile(pet.root);
      } catch (e) { }
    }
  }

  // ----- a 👋 wave (the one moment a room shares) -----
  const spriteTex = {};
  function waveSprite(icon = '👋') {
    if (!spriteTex[icon]) {
      const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
      g.font = '96px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(icon, 64, 70);
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; spriteTex[icon] = tx;
    }
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: spriteTex[icon], depthTest: false, transparent: true }));
    s.scale.set(1.5, 1.5, 1); s.renderOrder = 11; s.visible = false; s.userData.dynamic = true; scene.add(s); return s;
  }
  function wave() {
    if (!room || !T) return;
    if (T.sendEvent) T.sendEvent({ t: 'wave' });
    say('👋 You wave to your friends!', true); Sound.chime();
    api.burst && api.burst(P.x, P.y + 2.2, P.z, ['#ffffff', '#ffe36e', '#ff9fd8'], 18, 2.4);
  }
  // ----- (helper/mp) TICKLE A FRIEND: tap their creature: they giggle and wiggle, with hearts, on every screen -----
  let tickledAt = -1e9; const tickleSeen = new Map();
  const hearts = (x, y, z) => api.burst && api.burst(x, y + (G.headTop || 1.8) + .3, z, ['#ff6fae', '#ff8fc8', '#ffd84a', '#ffffff'], 14, 2.2);
  function tickleFriend(o) {
    const now = performance.now(); if (!room || !T || !o.model || now - tickledAt < 1200) return; tickledAt = now;
    if (o.model.tickle) o.model.tickle(); Sound.giggle && Sound.giggle(); const R = o.model.root.position; hearts(R.x, R.y, R.z);
    if (T.sendEvent) T.sendEvent({ t: 'wave', to: 'hi:' + o.id });
  }
  // (helper/mp) HIGH FIVE: standing right next to a friend (same place, both on their feet), a tap on them is a high five,
  //  not a tickle: both raise a paw, a clap, and sparkles between them, on both phones (and a third friend's, if near).
  const H5 = { dx: 1.6, dz: 1.6, dy: .8 };
  function closeTo(o) { const st = o.interp.at(performance.now()); return !!(st && o.model && o.model.root.visible && !P.ride && !st.r && !st.h && st.l === (P.layer || '') && Math.abs(st.x - P.x) < H5.dx && Math.abs(st.z - (P.z || 0)) < H5.dz && Math.abs(st.y - P.y) < H5.dy); }
  function tapFriend(o) { if (closeTo(o)) highFive(o); else tickleFriend(o); }
  let fivedAt = -1e9; const fiveSeen = new Map();
  const pawUp = m => { if (!m) return; if (m.cheer) m.cheer(); if (m.anim) { m.anim.act = 'wave'; m.anim.actT = 0; m.anim.idle = 0; } };
  function fiveFx(ax, ay, az, bx, by, bz) {
    const x = (ax + bx) / 2, y = Math.max(ay, by) + (G.headTop || 1.8) * .8, z = (az + bz) / 2;
    Sound.noise(.07, 1800, 6000, .1, .12); Sound.tone(880, .12, 'triangle', .05, 1.3, .14); Sound.tone(1320, .18, 'sine', .035, 1.2, .2);
    api.burst && api.burst(x, y, z, ['#ffd84a', '#ffffff', '#ff9fd8', '#7fe0ff'], 22, 2.8);
  }
  function highFive(o) {
    const now = performance.now(); if (!room || !T || now - fivedAt < 1200) return; fivedAt = now;
    const R = o.model.root.position; pawUp(o.model); if (api.highFiveMe) try { api.highFiveMe(); } catch (err) { }
    fiveFx(P.x, P.y, P.z || 0, R.x, R.y, R.z); o.fives = (o.fives || 0) + 1; say('✋ High five!', true);
    if (T.sendEvent) T.sendEvent({ t: 'wave', to: 'h5:' + o.id });
  }
  function seenFive(e) {
    const now = performance.now(); if (now - (fiveSeen.get(e.by) || -1e9) < 800) return; fiveSeen.set(e.by, now);
    const to = e.to.slice(3), from = others.get(e.by); if (!from || !from.model || !from.model.root.visible) return; /* (only a friend you can see) */
    const A = from.model.root.position; pawUp(from.model); from.fives = (from.fives || 0) + 1;
    if (T && to === T.id) { if (api.highFiveMe) try { api.highFiveMe(); } catch (err) { } fiveFx(A.x, A.y, A.z, P.x, P.y, P.z || 0); say('✋ High five!', true); return; }
    const t = others.get(to); if (t && t.model && t.model.root.visible) { pawUp(t.model); const B = t.model.root.position; fiveFx(A.x, A.y, A.z, B.x, B.y, B.z); }
  }
  function seenTickle(e) {
    const now = performance.now(); if (now - (tickleSeen.get(e.by) || -1e9) < 800) return; tickleSeen.set(e.by, now);
    const to = e.to.slice(3), from = others.get(e.by);
    if (from && from.model && from.model.root.visible && from.model.tickle) from.model.tickle();
    if (T && to === T.id) { hearts(P.x, P.y, P.z || 0); Sound.giggle && Sound.giggle(); say('💖 Hee hee! A friend tickles you!', true); if (api.tickleMe) try { api.tickleMe(); } catch (err) { } return; }
    const t = others.get(to); if (t && t.model && t.model.root.visible) { if (t.model.tickle) t.model.tickle(); const R = t.model.root.position; hearts(R.x, R.y, R.z); }
  }
  // ----- (helper/mp) SHARED MOMENTS at attractions: what a friend sets off nearby happens on your screen too -----
  // An attraction calls G.sharedFx.send(id, x) when its fun moment happens (one line each, in planets.js). Friends in the
  // same place within 40 m see and hear it again, drawn here from what the attraction already shows (its list of volcanoes,
  // moons, hexagons, the cloud): only pictures and sounds, never a reward, a discovery or a change to the attraction.
  const fxSentAt = new Map(), fxSeenAt = new Map(); let fxAny = -1e9;
  G.sharedFx = {
    send(id, x) {
      const now = performance.now(); if (!room || !T || !T.sendEvent || now - fxAny < 600 || now - (fxSentAt.get(id) || -1e9) < 2000) return false;
      const to = fxText(id, x); if (!to) return false; fxAny = now; fxSentAt.set(id, now); T.sendEvent({ t: 'wave', to }); return true;
    },
    play: (id, x) => playFx(id, x), // (tests)
  };
  const near = (list, x) => { let b = null, bd = 2; for (const q of list || []) { const d = Math.abs(q.x - x); if (d < bd) { bd = d; b = q; } } return b; };
  function playFx(id, x) {
    const B = api.burst || (() => { }), S = Sound;
    if (id === 'volcano') { const v = near(G.volcanoGarden && G.volcanoGarden.list, x); if (!v) return false;
      S.tone(v.f, .6, 'sine', .07, .5); S.noise(.7, 80, 500, .04); for (let j = 0; j < 3; j++) setTimeout(() => B(v.x, v.h + .2, -2.7, v.sp, 12, 3.2 + j * .6), j * 160); return true; }
    if (id === 'diamonds') { const D = G.diamondRain; if (!D || Math.abs(D.cx - x) > 2) return false;
      S.noise(1, 60, 260, .05); [-7, -4.5, -2.2, 2.2, 4.5, 7].forEach((o, i) => setTimeout(() => { B(D.cx + o, 5.4, -1.2, ['#ffffff', '#bff4ff', '#8fe9ff'], 8, 1.6); S.bell(1400 + o * 40, .015); }, 500 + i * 220)); return true; }
    if (id === 'hexstorm') { const H = G.hexHop; if (!H || !H.xs || Math.abs(H.xs[0] - x) > 2) return false;
      setTimeout(() => S.chime(), 350); H.xs.forEach((hx, j) => setTimeout(() => B(hx, 1.2, -.15, ['#ffffff', '#ffd23f', '#9fe6ff', '#ff6fd8'], 12, 3), 120 * j)); return true; }
    if (id === 'rain') { const J = G.junglePuddles; if (!J || Math.abs(J.sx - x) > 2) return false;
      S.noise(2.6, 500, 2400, .025, .4); for (let j = 0; j < 6; j++) setTimeout(() => { for (const px of J.xs) B(px, 3.2, -1, ['#bfeaff', '#ffffff', '#7fd0f0'], 3, 1); }, 300 + j * 420); return true; }
    if (id === 'conch') { const C = G.conchWave; if (!C || Math.abs(C.cx - x) > 2) return false;
      S.tone(196, 1.1, 'triangle', .05, 1.02); S.tone(294, 1, 'sine', .02, 1.01, .05); S.noise(1.6, 200, 900, .04, .4); C.xs.forEach((tx, j) => setTimeout(() => B(tx, .4, -2.6, ['#ffffff', '#dff6ff', '#7fd0f0'], 8, 1.8), 900 + j * 160)); return true; }
    if (id === 'dominoes') { const D = G.dominoes; if (!D || Math.abs(D.x0 - x) > 2 || !D.ds) return false;
      D.ds.forEach((d, j) => setTimeout(() => { S.tone(300 + j * 25, .06, 'triangle', .04, 1.2); if (j % 3 === 2) B(x + j * 1.3, .9, -1.2, ['#ffffff', '#ffd23f'], 5, 1.2); }, 300 + j * 180)); setTimeout(() => S.bell(1318, .04), 300 + D.ds.length * 180); return true; }
    if (id === 'moonhi') { const m = near(G.moonGarden && G.moonGarden.list, x); if (!m) return false;
      S.bell(m.note, .04); S.bell(m.note * 1.5, .02, .12); B(m.x, m.y, -3, ['#ffffff', '#ffd23f', '#c9a6ff'], 10, 1.4); return true; }
    return false;
  }
  function seenFx(e) {
    const o = others.get(e.by), now = performance.now(); if (!o || now - (fxSeenAt.get(e.by) || -1e9) < 400) return; const st = o.interp.at(now);
    if (!st || st.l !== (P.layer || '') || (st.l === 'space' && placeOf(st.x) !== placeOf(P.x)) || placeOf(e.x) !== placeOf(P.x) || Math.abs(e.x - P.x) > 40) return; /* (same place, within about 40 m) */
    fxSeenAt.set(e.by, now); if (playFx(e.fx, e.x)) { o.waveAt = now; if (o.waveM && o.model && o.model.root.visible) o.waveM.visible = true; } /* (and a little 👋 over the friend who did it) */
  }
  function showWave(id) {
    const o = others.get(id), now = performance.now();
    const x = o && o.model ? o.model.root.position.x : P.x, y = (o && o.model ? o.model.root.position.y : P.y) + (G.headTop || 2) + .8, z = o && o.model ? o.model.root.position.z : P.z;
    api.burst && api.burst(x, y + .6, z, ['#ffffff', '#ffe36e', '#ff9fd8'], 20, 2.6);
    Sound.chime(); say('👋 A friend waves at you!', true);
    if (o) { o.waveAt = now; if (o.waveM) o.waveM.visible = true; }
  }
  // ----- (build 106) MAGIC BUBBLES: blown at the nearest friend; the friend's own phone floats them up (see bubbles.js) -----
  const bubFrom = new THREE.Vector3();
  const modelAt = o => () => o && o.model && o.model.root.visible ? new THREE.Vector3(o.model.root.position.x, o.model.root.position.y + (G.headTop || 1.8) * .5, o.model.root.position.z) : null;
  function blowBubble() {
    const B = G.bubbles; if (!B || !room || !T) return; const now = performance.now(), targets = [];
    for (const o of others.values()) { const st = o.interp.at(now); if (!st || !o.model) continue; targets.push({ id: o.id, pos: new THREE.Vector3(st.x, st.y, st.z), ok: st.l === (P.layer || '') && !st.r && !st.h && !st.b && o.model.root.visible, live: modelAt(o) }); }
    const to = B.blow(targets); if (to === null) return; if (T.sendEvent) T.sendEvent({ t: 'bubble', by: T.id, to });
  }
  function seenBubble(e) {
    const B = G.bubbles, o = others.get(e.by); if (!B || !o || !o.model || !o.model.root.visible) return;
    bubFrom.set(o.model.root.position.x + (o.model.root.position.x < P.x ? .5 : -.5), o.model.root.position.y + (G.headTop || 1.8) * .8, o.model.root.position.z);
    if (e.to && T && e.to === T.id) B.seen(bubFrom, () => new THREE.Vector3(P.x, P.y + (G.headTop || 1.8) * .5, P.z || 0), true, e.by);
    else if (e.to && others.get(e.to)) B.seen(bubFrom, modelAt(others.get(e.to)), false, e.by);
    else { const end = bubFrom.clone().add(new THREE.Vector3(o.model.root.position.x < P.x ? 6 : -6, 1.2, 0)); B.seen(bubFrom, () => end, false, e.by); }
  }
  if (G.bubbles) G.bubbles.bindBlow(blowBubble);
  function onEvent(evt) {
    if (!room) return;
    const e = sanitizeEvent(evt || {});
    if (!e) return;
    if (e.by && T && e.by === T.id) return;
    if (e.at && (T && T.serverNow ? T.serverNow() : Date.now()) - e.at > 20000) return; /* (helper/mp: on the room's clock, so a phone with a wrong clock still sees waves) */ // (an old one from before you joined)
    if (e.t === 'bubble') { seenBubble(e); return; }
    if (e.fx) { seenFx(e); return; } /* (helper/mp: a shared moment at an attraction) */
    if (e.h5) { seenFive(e); return; } /* (helper/mp: a high five) */
    if (e.t === 'wave' && e.to) { seenTickle(e); return; } /* (helper/mp) */
    showWave(e.by);
  }

  // ----- the room's shared world: what someone built or painted is applied on every device -----
  function onShared(key, obj) {
    if (!room || obj == null) return;
    const o = sanitizeObject(obj);
    if (!o) return;
    const mine = !!(obj.by && T && T.id && obj.by === T.id); // (our own: already here, but still tracked, so a clear can remove it)
    if (o.t === 'b') { if (!mine) applyBlock(o.i, o.v); return; }
    if (o.t === 's') {
      if (obj.at && obj.at < lastClearAt) return;
      if (strokeKeys.indexOf(key) < 0) strokeKeys.push(key);
      if (!mine) applyPaint(o.segs);
      trimStrokes(); return;
    }
    if (o.t === 'x') {
      if (obj.at) lastClearAt = Math.max(lastClearAt, obj.at);
      if (clearedKeys.has(key)) return; clearedKeys.add(key); strokeKeys.length = 0;
      if (!mine) applyClear();
    }
  }
  // (an old room can carry a lot of paint: keep the newest batches, and drop the oldest for everyone)
  function trimStrokes() {
    if (!T || !T.setShared) return;
    while (strokeKeys.length > LIMITS.strokes) { const old = strokeKeys.shift(); if (old) T.setShared(old, null); }
  }
  function sendStrokes(segs) {
    if (!segs || !segs.length || !room || !T || !T.setShared) return;
    const key = 's' + newId(); strokeKeys.push(key); T.setShared(key, { t: 's', segs }); trimStrokes();
  }
  const paintBatch = makePaintBatch(segs => sendStrokes(segs), { every: 320 });
  // (the game tells the room what someone did here; nothing happens when playing alone)
  function block(i, v) { if (!room || !T || !T.setShared) return; T.setShared('b' + i, { t: 'b', i, v }); }
  function paint(seg) { if (!room) return; lastPaintAt = performance.now(); paintBatch.add(seg, lastPaintAt); }
  function flushPaint() { if (room || paintBatch.pending()) paintBatch.flush(performance.now()); }
  function clearPaint() {
    if (!room || !T) return;
    paintBatch.flush(performance.now());
    const key = 'x' + newId(); clearedKeys.add(key); T.setShared(key, { t: 'x' });
    for (const k of strokeKeys.splice(0)) T.setShared(k, null);
  }
  // (when you join, what you already built in your own world joins the room with you)
  function publishMine() {
    if (!room || !T || !T.setShared) return;
    const build = Array.isArray(world.build) ? world.build : [];
    build.slice(0, LIMITS.blockCells).forEach((t, i) => { if (Number.isInteger(t) && t >= 0 && t < LIMITS.blockTypes) T.setShared('b' + i, { t: 'b', i, v: t }); });
  }

  // ----- what I send: where I am, what I'm doing and my pets (8 times a second while moving, every 2 s when still) -----
  // ----- (build 100) SHARED RIDES: the room's live records -----
  // f_<vehicle>: one shared vehicle (who started it, what it is doing, when, where to); s_<player>: that player's seat.
  // Every device keeps the same small table and runs the vehicle from the same start time on the room's one clock.
  const live = new Map(), liveFns = [];
  function onLive(key, obj) { if (typeof key !== 'string' || !/^[fs]_[\w-]{1,60}$/.test(key)) return; if (obj == null) live.delete(key); else if (typeof obj === 'object') live.set(key, obj); else return; for (const fn of liveFns) { try { fn(key, obj); } catch (e) { console.error(e); } } }
  G.mpLive = {
    get on() { return !!(room && T && online); }, me: () => (T && T.id) || null, now: () => (T && T.serverNow ? T.serverNow() : Date.now()),
    set: (key, obj) => { if (!room || !T || !T.setLive) return; T.setLive(key, obj); onLive(key, obj == null ? null : { ...obj, at: T.serverNow ? T.serverNow() : Date.now() }); },
    get: key => live.get(key), all: () => live, listen: fn => liveFns.push(fn),
    peer: id => { const o = others.get(id); return o ? { kind: o.kind, colour: o.colour, st: o.interp.at(performance.now()) } : null; }, peers: () => [...others.keys()],
  };
  // ----- (build 102) RIDING THE TRAIN TOGETHER -----
  // Nothing new is sent. A friend riding the train is on it (riding flag, train height, the train's track). The DRIVER's
  // train is the shared one: every other screen moves its train to the driver's seat, so it is the same train everywhere;
  // passengers sit in their own seats behind the driver and get off together when the driver gets off.
  let trainWith = null; const trainSnap = new THREE.Vector3();
  function trainRiders(now) { const out = []; for (const o of others.values()) { o.tsnap = null; if (P.layer !== '') continue; const st = o.interp.at(now); if (!st || !st.r || st.b || st.l !== '' || Math.abs(st.z - 3.2) > .8 || st.y > 1.4) continue; out.push({ o, st }); } return out; }
  // (helper/mp) the friend who drives sits in the driver's seat of the train on this screen. The train moves to them in the
  //  NEXT frame (the game moves the train before the room), so drawn where their message says they were, they sat a frame
  //  ahead of their own train: up to 6.5 m at the express's speed on a slow screen (tests/train-together.cjs).
  function driverSeat(TR, d) { const w = TR.seatWorld(0, trainSnap); d.o.snap = [w.x, w.y - .05, w.z]; }
  function trainTogether(now) {
    const TR = G.train; if (!TR || !TR.followFriend) return; const rs = trainRiders(now), mine = P.ride && P.ride.type === 'train';
    if (mine && !P.ride.passenger) { // I drive: friends riding with me sit in the seats behind me, in order
      const sx = TR.seatX(), near = rs.filter(r => Math.abs(r.st.x - sx) < 40) /* (a friend on the train while I drive is in MY train: on their screen it follows me; their position can trail by the network delay) */.sort((a, b) => Math.abs(a.st.x - sx) - Math.abs(b.st.x - sx));
      near.forEach((r, i) => { const w = TR.seatWorld(Math.min(3, i + 1), trainSnap); r.o.snap = [w.x, w.y - .05, w.z]; }); TR.followFriend(null); return; }
    if (mine && P.ride.passenger) { const d = rs.find(r => r.o.id === trainWith); if (!d) { trainWith = null; TR.followFriend(null); return; } TR.followFriend(d.st.x, d.st.vx); driverSeat(TR, d);
      rs.filter(r => r !== d).sort((a, b) => Math.abs(a.st.x - d.st.x) - Math.abs(b.st.x - d.st.x)).forEach((r, i) => { const k = i + 1 >= P.ride.seat ? i + 2 : i + 1; const w = TR.seatWorld(Math.min(3, k), trainSnap); r.o.snap = [w.x, w.y - .05, w.z]; }); return; }
    // watching: the driver is the rider at the front (the way they are going); my train follows them
    if (!rs.length) { if (TR.following) TR.followFriend(null); trainWith = null; return; }
    const vx = rs.reduce((a, r) => a + (r.st.vx || 0), 0), d = rs.reduce((a, b) => (vx >= 0 ? (b.st.x > a.st.x ? b : a) : (b.st.x < a.st.x ? b : a)));
    TR.followFriend(d.st.x, d.st.vx); trainWith = d.o.id; driverSeat(TR, d);
    rs.filter(r => r !== d).sort((a, b) => Math.abs(a.st.x - d.st.x) - Math.abs(b.st.x - d.st.x)).forEach((r, i) => { const w = TR.seatWorld(Math.min(3, i + 1), trainSnap); r.o.snap = [w.x, w.y - .05, w.z]; });
  }
  // ----- (build 104) THE LOG RIDE TOGETHER (the Venus flume) -----
  // Nothing new is sent: a friend riding along the water channel is on the log. The log holds two: while you ride, a friend
  // on the log with you sits behind you; while you watch, your log carries the friend; standing at the station as a friend
  // sets off, you hop in behind them (or tap the log), and you get out together at the end.
  let bubShown = false;
  let logOut = false, logJoinedAt = -1e9, logWas = false, logCand = null;
  function logTogether(now) {
    const L = G.venusLog; logCand = null; if (!L || P.layer !== 'space' || !L.alive()) { logOut = false; return; }
    const rs = []; for (const o of others.values()) { const st = o.interp.at(now); if (!st || !st.r || st.b || st.l !== 'space' || Math.abs(st.x - P.x) > 120 || !L.onFlume(st.x, st.y, st.z)) continue; rs.push({ o, st }); }
    const mine = P.ride && P.ride.type === 'logride'; if (logWas && !mine) logJoinedAt = now; logWas = mine;
    if (mine) { if (P.ride.passenger) return; let n = null, nd = 5; for (const r of rs) { const d = Math.hypot(r.st.x - P.x, r.st.y - P.y, r.st.z - P.z); if (d < nd) { nd = d; n = r; } }
      if (n) n.o.snap = L.seatBehind(n.o.snapL || (n.o.snapL = [0, 0, 0])); logOut = false; return; }
    if (!rs.length) { if (logOut) { L.reset(); logOut = false; } return; }
    rs.sort((a, b) => b.st.x - a.st.x); const d = rs[0]; L.showAt(d.st); logOut = true; if (rs[1]) rs[1].o.snap = L.seatBehind(rs[1].o.snapL || (rs[1].o.snapL = [0, 0, 0]));
    if (rs.length < 2 && L.nearStart(d.st.x) && !P.ride && now - logJoinedAt > 20000) { logCand = d.o.id; if (L.atStation(P.x) && P.y < 1.6) logHop(now); }
  }
  function logHop(now) { const L = G.venusLog, id = logCand; if (!L || id == null) return false; logJoinedAt = now; logOut = false;
    return L.join(() => { const o = others.get(id); if (!o) return null; const s = o.interp.at(performance.now()); return s && s.r && s.l === 'space' && L.onFlume(s.x, s.y, s.z) ? s : null; }); }
  if (!G.venusLogTap) G.venusLogTap = () => logCand != null && logHop(performance.now());
  G.trainJoin = () => { const TR = G.train; if (!TR || !trainWith || P.ride) return; const sx = TR.seatX(); if (Math.abs(P.x - sx) > 7 || Math.abs(TR.state.vs) > 1) { say('🚂 Wait for the train to stop at your station!', true); return; }
    const taken = trainRiders(performance.now()).length; TR.boardPassenger(Math.min(3, taken)); };
  // ----- (build 100) RIDING THE MOON COASTER TOGETHER -----
  // Nothing new is sent: a friend is on the coaster when their "riding" flag is on and they are right on the track. Their
  // place along the track tells which car they are in (the front of the train is the rider furthest along).
  //   • while you ride, friends on the same train are drawn exactly in their seats on your train (no lag behind);
  //   • while you watch, your train follows them along the track, so you see them riding in it;
  //   • standing on the station platform when a friend's train sets off: you hop on, in the next free seat.
  let trainOut = false, joinedAt = -1e9, wasMine = false;
  const nearI = (C, x, y, z, i0) => { const p = C.pos, N = C.N; let best = -1, bd = 1e9; const a = i0 == null ? 0 : Math.max(0, i0 - 40), b = i0 == null ? N : Math.min(N, i0 + 90), st = i0 == null ? 4 : 1;
    for (let i = a; i < b; i += st) { const dx = p[i * 3] - x, dy = p[i * 3 + 1] + .3 - y, dz = p[i * 3 + 2] - z, d = dx * dx + dy * dy + dz * dz; if (d < bd) { bd = d; best = i; } }
    if (i0 == null && best >= 0) return nearI(C, x, y, z, Math.max(0, best - 30)); return [best, Math.sqrt(bd)]; };
  const seatAt = (C, iFront, k, out) => { const i = Math.max(0, iFront - Math.min(2, k) * C.CAR_GAP), j = Math.min(C.N - 1, Math.floor(i)), p = C.pos, u = C.up;
    out[0] = p[j * 3] + u[j * 3] * .55; out[1] = p[j * 3 + 1] + u[j * 3 + 1] * .55 - .25; out[2] = p[j * 3 + 2] + u[j * 3 + 2] * .55; if (k > 2) out[2] += .6; return out; };
  function coasterTogether(now) {
    const here = G.space && G.space.here ? G.space.here() : null, C = (here && G.coasters && G.coasters[here]) || G.moonCoaster; const riders = []; /* (build 164) riding together on whichever coaster is here: the Moon's or Volcano Island's */
    for (const o of others.values()) { o.snap = null; if (!C || !C.ready || !C.CAR_GAP || P.layer !== 'space') { o.ci = null; continue; }
      const st = o.interp.at(now); if (!st || !st.r || st.b || st.l !== 'space') { o.ci = null; continue; }
      const [i, d] = nearI(C, st.x, st.y, st.z, o.ci); if (i < 0 || d > 3) { o.ci = null; continue; } o.ci = i; riders.push(o); }
    const mine = P.ride && P.ride.type === 'coaster';
    if (wasMine && !mine) joinedAt = now; wasMine = mine; /* (after your own ride: no hopping straight back on) */
    if (!riders.length) { if (trainOut && !mine) { C.placeTrain(C.homeI); trainOut = false; } return; }
    const front = mine ? P.ride.i : Math.max(...riders.map(o => o.ci)), occupied = new Set(mine ? [P.ride.seat || 0] : []);
    // seats in order along the train (front-most rider first), skipping your own: every device agrees, however laggy the network
    const near = riders.filter(o => Math.abs(front - o.ci) < 4 * C.CAR_GAP + 40).sort((a, b) => b.ci - a.ci);
    for (const o of near) { const k = [0, 1, 2, 3].find(q => !occupied.has(q)); if (k == null) break; occupied.add(k); o.snap = seatAt(C, front, k, o.snapA || (o.snapA = [0, 0, 0])); }
    if (!mine) { C.placeTrain(front); trainOut = true;
      // hop on: standing on the platform while a friend's train is just setting off from the station
      if (!P.ride && front < C.homeI + 70 && now - joinedAt > 20000 && Math.abs(P.x - (C.stationX - 4)) < 9 && P.y < 1.6 && Math.abs((P.z || 0) + 1) < 3 && G.startCoaster) {
        const seat = [1, 2, 3].find(k => !occupied.has(k)); if (seat != null) { joinedAt = now; trainOut = false; G.startCoaster(C, { i: front + 1, seat }); say('🎢 You hop on the coaster with your friend!', true); Sound.chime && Sound.chime(); } } }
  }
  function myState() { const r = n => Math.round(n * 100) / 100; const dk = P.layer === 'deep' && G.deepRocket; /* (build 127) in open space: my place is sent as a half-size offset from my rocket (it stays within the database's limits; the tether keeps her < 110 m away), and the rocket as one short text */ const pos = packPos(dk ? (P.x - dk[0]) / 2 : r(P.x), dk ? (P.y - dk[1]) / 2 : r(P.y), dk ? (P.z - dk[2]) / 2 : r(P.z), P.layer || ''); /* (helper/mp: inside the database's limits everywhere, the dimensions and islands too) */ return { x: pos.x, y: pos.y, z: pos.z, f: P.facing >= 0 ? 1 : -1, g: !!(P.grounded || P.ride), r: !!(P.ride && P.ride.type !== 'slide'), l: pos.l, dk: null, /* (build 134: no longer a field of its own: older database rules refused it, so friends never saw the rocket) */ h: !!G.playerHidden && !(P.ride && P.ride.type === 'coaster') /* (build 164: on a first-person coaster she is hidden only from her own camera; friends still see her in her seat) */, c: P.creature || 'pip', k: myColour, ps: dk ? '~' + dk.join(',') : [...myPets(), ...myColour2(), ...myRide()].join(','), /* (helper/mp: and the colour from the colours shelf, as '#rrggbb': an older game's pets filter skips it) */ /* (build 134) in open space the rocket rides in the pets text (`~x,y,z,turn`, under 60 letters), which every version of the rules accepts */ a: outfitCode((world.wear || {})[P.creature || 'pip']), d: myLook(P.creature || 'pip'), b: G.bubbles && G.bubbles.stateFlag() ? 1 : null }; } /* (null: Firebase's update removes the flag again when the bubble pops) */ /* (build 106: b while inside a magic bubble) */
  // (helper/mp) RIDING: which ride she is on, as one more short token in the pets text (older games skip it): her own kart
  //  (colour, shape, wheels), the sky whale, or carousel horse i. Friends draw the kart or the whale under her, or sit her on
  //  that horse of THEIR carousel.
  function myRide() { const R = P.ride; if (!R) return []; if (R.type === 'whale') return ['!w']; if (R.type === 'wheel') return R.phase === 'ride' ? ['!f' + ((R.i | 0) % 10)] : []; if (R.type === 'carousel') return ['!c' + ((R.i | 0) % 6)];
    if (R.type === 'kart') { const k = world.kart || {}; return ['!k' + ((k.col | 0) % 7) + ((k.shape | 0) % 3) + ((k.wheels | 0) % 3)]; } return []; }
  function myColour2() { const c = (world.styles || {})[P.creature || 'pip']; return typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? [c.toLowerCase()] : []; }
  // (Play Together look) her colour, pattern, eyes and clothes as one short text (accessories.js lookCode), or nothing.
  //  Worked out again only when one of them changes (they are replaced, never changed in place, when she picks another).
  const lookMemo = { k: null, s: null, p: null, e: null, c: null, code: null };
  function myLook(kind) { const m = lookMemo, b = world.styles && world.styles[kind], p = world.patterns && world.patterns[kind], e = world.eyes && world.eyes[kind], c = world.clothes && world.clothes[kind];
    if (m.k !== kind || m.s !== b || m.p !== p || m.e !== e || m.c !== c) { m.k = kind; m.s = b; m.p = p; m.e = e; m.c = c; m.code = lookCode(savedLook(world, kind)) || null; }
    return m.code; }
  function myPets() { const list = Array.isArray(world.pets) ? world.pets : []; return list.slice(0, LIMITS.pets).map(petKey); }
  function update(dt) {
    if (G.bubbles && bubShown !== !!room) { bubShown = !!room; G.bubbles.showButton(bubShown); } /* (build 106: 🫧 only in a room) */
    if (!room) { if (logOut && G.venusLog) { G.venusLog.reset(); logOut = false; } return; } const now = performance.now();
    sendT -= dt; const s = myState(), key = JSON.stringify(s);
    if (T && online && ((key !== lastSent && sendT <= 0) || sendT < -2)) { T.send(s); lastSent = key; sendT = .125; }
    if (paintBatch.pending() && now - lastPaintAt > 400) paintBatch.flush(now);
    coasterTogether(now); trainTogether(now); logTogether(now);
    for (const o of others.values()) {
      if (now - o.seen > 20000) { removeOther(o.id); continue; } // (a phone that vanished without saying goodbye)
      syncPeerPets(o);
      if (o.model && o.lookHave !== o.look && now - o.lookAt > 600) { buildModel(o, o.kind); o.wornCode = o.outfit + '|' + o.kind; wear(o.model.parts, o.kind, outfitFrom(o.outfit)); wearClothes(o.model.parts, o.kind, o.lookClothes); } /* (Play Together look) a friend's new look, once they stop tapping through the colours */
      const st = o.interp.at(now); if (!st || !o.model) continue; const R = o.model.root;
      // (build 127) OPEN SPACE TOGETHER: out there things are far apart in every direction, so it is the distance in 3D that
      // counts; a friend flying is seen as their rocket, a friend on a spacewalk as themselves
      const deepHere = st.l === 'deep' && P.layer === 'deep';
      if (deepHere && st.dk) { if (!o.deepRk && api.rocketMesh) { o.deepRk = api.rocketMesh(); scene.add(o.deepRk); } if (o.deepRk) { o.deepRk.visible = true; o.deepRk.position.set(st.dk[0], st.dk[1], st.dk[2]); o.deepRk.rotation.set(0, st.dk[3], 0); } }
      else if (o.deepRk) o.deepRk.visible = false;
      const oceanHere = st.l === 'ocean' && P.layer === 'ocean'; /* (helper/mp) both sailing the open ocean: far apart in x and z too */
      const show = st.l === (P.layer || '') && !st.h && (st.l !== 'space' || placeOf(st.x) === placeOf(P.x)) /* (helper/mp: on the SAME planet, not the next one along) */ && (deepHere || oceanHere ? Math.hypot(st.x - P.x, st.y - P.y, st.z - P.z) < 300 : Math.abs(st.x - P.x) < 80);
      friendBoat(o, oceanHere && show, st, dt);
      R.visible = o.ring.visible = o.mark.visible = show;
      for (const pet of o.petModels) pet.root.visible = show && !oceanHere; /* (helper/mp: pets stay ashore while their friend sails) */
      if (o.waveM) o.waveM.visible = show && now - (o.waveAt || 0) < 2200;
      const talking = vc.on && vc.speaking(o.id); if (o.talkM) o.talkM.visible = show && talking && !(o.waveM && o.waveM.visible);
      if (!show) { if (o.rideM) o.rideM.visible = false; if (o.bubM && G.bubbles) G.bubbles.drop(o); continue; }
      if (o.snap) { st.x = o.snap[0]; st.y = o.snap[1]; st.z = o.snap[2]; }
      if (o.rideTok || o.rideM) friendRide(o, st.r ? st : null); /* (helper/mp: their kart, whale or carousel horse) */ /* (build 100: a friend riding the coaster sits in their seat on YOUR train) */
      R.position.set(st.x, st.y, st.z); if (G.bubbles && (o.bubM || st.b)) G.bubbles.friend(o, !!st.b, R.position, G.headTop || 1.8, now / 1000); /* (build 106: a friend inside a magic bubble; it pops when they pop it) */ o.ring.position.set(st.x, (st.g ? st.y : st.y < -.5 ? st.y - .3 /* (helper/mp: swimming in the reef, deep in the caves: under them, not up on the grass) */ : Math.max(0, st.y - 2)) + .03, st.z); o.mark.position.set(st.x, st.y + (G.headTop || 2) + .6 + Math.sin(now / 300) * .08, st.z); o.mark.rotation.y = now / 600;
      o.model.update(dt, { vx: st.vx || 0, vy: st.vy || 0, grounded: st.g, seated: st.r, facing: st.f, happy: 0 });
      if (st.l === 'sea' && api.burst) { o.bubT = (o.bubT || 0) - dt; if (o.bubT < 0) { o.bubT = 1.2; o.bubN = (o.bubN || 0) + 1; api.burst(st.x + .2 * st.f, st.y + 1.3, st.z + .2, ['#ffffff', '#cfefff'], 3, .5); } } /* (helper/mp) a friend scuba diving in the reef breathes bubbles too, like she does (reef.js) */
      for (let i = 0; i < o.petModels.length; i++) {
        const pet = o.petModels[i], back = 1 + i * .6, side = i ? .45 : -.45;
        pet.root.position.set(st.x - (st.f >= 0 ? back : -back), st.y, st.z + side);
        pet.root.rotation.y = st.f >= 0 ? 0 : Math.PI;
        if (pet.tick) pet.tick(dt, now / 1000, Math.abs(st.vx || 0) > .4);
      }
      if (o.waveM) o.waveM.position.set(st.x, st.y + (G.headTop || 2) + 1.1 + Math.sin(now / 220) * .12, st.z);
      if (talking) { o.talkM.position.set(st.x + .5, st.y + (G.headTop || 2) + 1.1, st.z); const k = 1.1 + Math.sin(now / 90) * .15; o.talkM.scale.set(k, k, 1); o.mark.scale.setScalar(1.35); } else if (o.mark.scale.x !== 1) o.mark.scale.setScalar(1);
    }
  }
  addEventListener('pagehide', () => flushPaint());
  // (the game reloads itself when a new build is published, or a page reload: if it was in a room, it goes straight back in)
  // (helper/mp) not just ONE try 2.5 s after loading: on a slow phone that try can be lost (still loading, the connection
  //  not up yet), and she was simply out of the room after every update. It tries again a few times, and stops as soon as
  //  she is in a room, is joining one herself, or left (the 🚪 forgets the room for this tab) or picked another room. A room
  //  that says "full" is tried again too: just after a reload it can be her own old connection still being counted. The
  //  tries are quiet; only the last one says what went wrong.
  let rejoinTries = 0; /* (for the tests: how many automatic tries it took) */
  { let c = null; try { c = sessionStorage.getItem(ROOM_KEY); } catch (e) { }
    if (make && validCode(c)) { const WAIT = [2500, 4000, 6000, 9000, 14000, 20000, 30000]; let n = 0;
      const still = () => { let k = null; try { k = sessionStorage.getItem(ROOM_KEY); } catch (e) { } return k === c; };
      const tryJoin = () => { if ((room && !joining) || !still()) return; /* (room is set while a join is still under way: that one may yet fail, so keep the next try) */ if (!joining) { rejoinTries++; joinRoom(c, false, n < WAIT.length - 1); } if (++n < WAIT.length) setTimeout(tryJoin, WAIT[n]); };
      setTimeout(tryJoin, WAIT[0]); } }
  return {
    update, _outfitChanged: () => { lastSent = ''; }, get room() { return room; }, get count() { return others.size + (room ? 1 : 0); }, others,
    _join: joinRoom, _leave: leaveRoom, _action: action, _drop: () => T && T.drop && T.drop(), _state: myState, _id: () => (T && T.id) || null, get _rejoinTries() { return rejoinTries; },
    // (the game's hooks into the shared world; see main.js and meadow.js)
    block, paint, clearPaint, wave,
    // (build 62) talking
    vc, talkOn, talkOff, toggleMute, voiceIds, get voiceAllowed() { return voiceAllowed(); },
    setVoiceAllowed(on) { try { localStorage.setItem(VOICE_ALLOWED_KEY, on ? '1' : '0'); } catch (e) { } if (!on) talkOff(); if (panel.classList.contains('show') && room) render('room'); },
  };
}


// (build 58) A grown-up can open the game with ?mpcheck to see exactly why rooms are refused: which database it uses,
// whether anonymous sign-in works, and a read and a write with Firebase's own error codes. Nothing is kept (the test
// room is removed again). It is for troubleshooting only and does nothing without the flag.
if (/[?&]mpcheck/.test(location.search)) setTimeout(runMpCheck, 1500);
async function runMpCheck() {
  const box = document.createElement('pre'); box.id = 'mpCheck'; document.body.appendChild(box);
  const lines = [], show = t => { lines.push(t); box.textContent = lines.join('\n'); console.log('[mpcheck]', t); };
  const short = s => String(s || '').slice(0, 160);
  show('Room check — build ' + (window.__DDW3 && window.__DDW3.G && window.__DDW3.G.build || '?'));
  show('page: ' + location.origin);
  show('project: ' + (FIREBASE_CONFIG.projectId || '?'));
  show('database: ' + (FIREBASE_CONFIG.databaseURL || '?'));
  try {
    const M = await import(new URL('mp-firebase.js', location.href).href);
    const [{ initializeApp }, A, D] = [M.appMod, M.authMod, M.dbMod];
    const app = initializeApp(FIREBASE_CONFIG, 'ddw3-check'), auth = A.getAuth(app), db = D.getDatabase(app);
    let uid = '';
    try { const cred = await A.signInAnonymously(auth); uid = cred.user.uid; show('sign-in: OK (' + uid.slice(0, 6) + '…)'); }
    catch (e) { show('sign-in: FAILED — ' + (e.code || short(e.message))); }
    const attempt = async (label, fn) => { try { await fn(); show(label + ': allowed'); return true; } catch (e) { show(label + ': ' + (e.code || 'error') + ' — ' + short(e.message)); return false; } };
    // (helper/mp) the whole list of rooms must stay private: the full rules refuse this read, which is RIGHT (it used to be
    //  shown as an error and looked like a fault). Only if it is allowed is there something to fix.
    try { await D.get(D.ref(db, 'dw3')); show('read dw3 (the whole list of rooms): ALLOWED — warning: anyone signed in could list every room; publish firebase-rules.json'); }
    catch (e) { show(/permission/i.test((e.code || '') + ' ' + (e.message || '')) ? 'read dw3 (the whole list of rooms): private — good' : 'read dw3: ' + (e.code || 'error') + ' — ' + short(e.message)); }
    await attempt('read room players', () => D.get(D.ref(db, 'dw3/rooms/AAAA/players')));
    if (uid) {
      const base = 'dw3/rooms/AAAA', me = `${base}/players/${uid}`, player = { x: 5, y: 0, z: 0, t: D.serverTimestamp(), f: 1, g: true, r: false, l: '', h: false, c: 'pip', k: 0, ps: '' };
      await attempt('write player', () => D.set(D.ref(db, me), player));
      await attempt('write outfit (build 302 rules)', () => D.set(D.ref(db, me), { ...player, d: 'ff6f91.stars' })); /* (the Play Together look, field d) */
      await attempt('write block', () => D.set(D.ref(db, `${base}/objects/b0`), { t: 'b', i: 0, v: 2, by: uid, at: D.serverTimestamp() }));
      // (build 62) talking needs the new rules: the voice switch and a call message to myself
      await attempt('write talking (build 62 rules)', () => D.set(D.ref(db, `${base}/voice/${uid}`), true));
      await attempt('write call message (build 62 rules)', () => D.push(D.ref(db, `${base}/sig/${uid}`), { f: uid, d: '{"t":"h"}', at: D.serverTimestamp() }));
      // (helper/mp) clean up exactly what this check wrote, one by one, each by its owner (the full rules rightly refuse
      //  removing the whole room). The whole inbox goes, so call messages left by earlier checks of this device go too;
      //  the player, the voice switch and the block are one each, so an earlier check's are the same ones.
      const gone = []; for (const [what, path] of [['talking', `${base}/voice/${uid}`], ['call messages', `${base}/sig/${uid}`], ['block', `${base}/objects/b0`], ['player', me]]) { try { await D.remove(D.ref(db, path)); } catch (e) { gone.push(what + ' (' + (e.code || 'error') + ')'); } }
      show(gone.length ? 'clean up: could not remove ' + gone.join(', ') : 'clean up: allowed (everything this check wrote is removed again)');
    }
  } catch (e) { show('check failed: ' + (e.code || short(e.message))); }
  show('done — a grown-up can read these lines to the developer');
}
