// ===================================================================
// accessories.js (build 101): DRESS-UP. Cute things to wear, on every playable friend.
//
// Each accessory is made ONCE, as one small mesh with the shared painted material (one draw call, no new shader), at a
// standard size around its own fitting point (+y up, +z toward the camera). Each character has a FIT table: for each
// slot (head, face, neck, back) the bone it hangs from, where the point is on the character (at rest), how big, and a
// little tilt. Wearing = putting the shared mesh's clone on that bone, so it moves with every animation (walking,
// hopping, squashing, turning) and never floats away. One item per slot; all four slots can be worn together.
// A character without a sensible place for a slot (Zuzu the star has no neck) simply does not offer it.
// ===================================================================
import * as THREE from 'three';
import { makeBatch, shinyMat } from './spacekit.js';
import { attach } from './sculpt.js';
import { glass as glassMat } from './jupiter-world.js';
import { PICS } from './accessory-pictures.js'; // (build 105) a real picture of every accessory, made from its own 3D model (tools/make-accessory-pictures.cjs)
import { PATTERN_IDS, cleanPattern } from './dress-patterns.js'; // (dress-up expansion: patterns on her colour)
import { GIFTS, GIFT_ON } from './dress-gifts.js'; // (dress-up surprises on the planets: gift boxes)
import { CLOTHES, CLOTHES_SLOTS, clothesItem, measureBody, limOf, cleanClothes, clothesLook } from './dress-clothes.js'; // (second slice: clothes)

// where things sit on each friend (positions on the character at rest, as in characters.js)
export const FIT = {
  pip: { head: { b: 'head', p: [0, 1.57, -.02], s: .95 }, face: { b: 'head', p: [0, 1.345, .405], s: 1 }, neck: { b: 'spine', p: [0, .98, .02], s: 1 }, back: { b: 'spine', p: [0, .78, -.3], s: 1 } },
  sprout: { head: { b: 'head', p: [0, 1.53, -.02], s: 1 }, face: { b: 'head', p: [0, 1.23, .42], s: 1.05 }, neck: { b: 'spine', p: [0, .9, .02], s: 1.05 }, back: { b: 'spine', p: [0, .76, -.32], s: 1 } },
  zuzu: { head: { b: 'core', p: [.22, 1.5, .02], s: .78, rz: -.45 }, face: { b: 'core', p: [0, 1.0, .35], s: .82 }, back: { b: 'core', p: [0, .92, -.17], s: .85 } },
  jelly: { head: { b: 'body', p: [0, 1.17, .02], s: 1.05 }, face: { b: 'body', p: [0, .72, .6], s: 1.05 }, neck: { b: 'body', p: [0, .34, .05], s: 1.45 }, back: { b: 'body', p: [0, .62, -.58], s: 1.05 } },
};

// the collection: [id, slot, picture emoji (for the icon), builder]
const G = () => ({ box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(1, 1, 1, 18), ball: new THREE.SphereGeometry(1, 16, 12), cone: new THREE.ConeGeometry(1, 1, 18), oct: new THREE.OctahedronGeometry(1), tor: new THREE.TorusGeometry(1, .14, 10, 28) });
const star = (r = 1, inner = .45, depth = .3) => { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * inner : r; i ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: depth * .3, bevelSize: depth * .25, bevelSegments: 2 }); g.center(); return g; };
const heart = (s = 1, depth = .25) => { const sh = new THREE.Shape(); sh.moveTo(0, -.6 * s); sh.bezierCurveTo(-1.1 * s, .1 * s, -.6 * s, .9 * s, 0, .45 * s); sh.bezierCurveTo(.6 * s, .9 * s, 1.1 * s, .1 * s, 0, -.6 * s); const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: depth * .3, bevelSize: depth * .3, bevelSegments: 2 }); g.center(); return g; };
const glassesFrame = (b, g, col, lens, shape = 'round') => { for (const s of [-1, 1]) { if (shape === 'heart') { b.put(heart(.14, .04), s * .17, 0, 0, col); b.put(heart(.1, .02), s * .17, .005, .02, lens); } else if (shape === 'star') { b.put(star(.15, .5, .04), s * .17, 0, 0, col); b.put(star(.1, .5, .02), s * .17, 0, .02, lens); } else { b.put(g.tor, s * .17, 0, 0, col, [.13, .13, .5]); b.put(g.cyl, s * .17, 0, 0, lens, [.12, .015, .12], [Math.PI / 2, 0, 0]); } }
  b.put(g.box, 0, .02, 0, col, [.1, .025, .025]); for (const s of [-1, 1]) b.put(g.box, s * .31, .02, -.12, col, [.025, .025, .25]); };
export const ITEMS = [
  // ---- head ----
  ['crown', 'head', '👑', (b, g) => { b.put(g.cyl, 0, .05, 0, '#ffd23f', [.2, .1, .2]); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; b.put(g.cone, Math.sin(a) * .18, .16, Math.cos(a) * .18, '#ffd23f', [.05, .14, .05]); b.put(g.ball, Math.sin(a) * .19, .06, Math.cos(a) * .19, ['#ff4f6a', '#5aa8ff', '#7fe0a0', '#ff6fd8', '#ffffff'][i], .03); } }],
  ['tiara', 'head', '💎', (b, g) => { b.put(g.tor, 0, .02, 0, '#e8e8f4', [.2, .2, .7], [Math.PI / 2, 0, 0]); /* (build 105: a sparkling crest of gems across the front, so it reads as a tiara) */
    for (let k = -3; k <= 3; k++) { const a = k * .3, h = (3 - Math.abs(k)) * .028; b.put(g.cone, Math.sin(a) * .19, .07 + h / 2, Math.cos(a) * .19, '#e8e8f4', [.022, .07 + h, .022]); b.put(g.oct, Math.sin(a) * .195, .11 + h, Math.cos(a) * .195, k === 0 ? '#ff6fd8' : k % 2 ? '#9fd8ff' : '#c9a6ff', k === 0 ? [.05, .075, .03] : [.028, .042, .02]); } }],
  ['bow', 'head', '🎀', (b, g) => { for (const s of [-1, 1]) b.put(g.ball, s * .1, .06, .05, '#ff6fae', [.11, .07, .04], [0, 0, s * .4]); b.put(g.ball, 0, .06, .07, '#ff4f9a', .045); }],
  ['partyhat', 'head', '🥳', (b, g) => { b.put(g.cone, 0, .16, 0, '#5aa8ff', [.13, .32, .13]); for (let i = 0; i < 3; i++) { const y = .04 + i * .085, r = .13 * (1 - y / .32) + .006; b.put(g.tor, 0, y, 0, ['#ffd23f', '#ff6fae', '#7fe0a0'][i], [r, r, .16], [Math.PI / 2, 0, 0]); } /* (build 105: stripes hugging the cone, not sticking out like a cake) */ b.put(g.ball, 0, .34, 0, '#ffd23f', .045); }],
  ['flowers', 'head', '🌸', (b, g) => { b.put(g.tor, 0, .03, 0, '#7fe0a0', [.2, .2, .45], [Math.PI / 2, 0, 0]); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, x = Math.sin(a) * .2, z = Math.cos(a) * .2; for (let q = 0; q < 5; q++) { const qa = q / 5 * Math.PI * 2; b.put(g.ball, x + Math.cos(qa) * .042, .065, z + Math.sin(qa) * .042, ['#ff9fd2', '#ffd23f', '#c9a6ff', '#ffffff', '#ff6fae', '#9fd8ff', '#ffb35c'][i], [.036, .022, .036]); } b.put(g.ball, x, .078, z, '#ffe36e', .026); } }], // (build 105: bigger flowers, so they read as flowers)
  ['tophat', 'head', '🎩', (b, g) => { b.put(g.cyl, 0, .02, 0, '#3a2a5a', [.22, .03, .22]); b.put(g.cyl, 0, .14, 0, '#3a2a5a', [.13, .22, .13]); b.put(g.cyl, 0, .07, 0, '#ff6fae', [.135, .04, .135]); b.put(star(.04, .5, .02), .08, .1, .11, '#ffd23f'); }],
  ['starband', 'head', '⭐', (b, g) => { b.put(g.tor, 0, .02, 0, '#9b6cff', [.2, .2, .5], [Math.PI / 2, 0, 0]); for (const s of [-1, 1]) { b.put(g.cyl, s * .1, .14, .05, '#9b6cff', [.012, .2, .012], [0, 0, s * .25]); b.put(star(.06, .5, .03), s * .13, .25, .05, '#ffd23f'); } }],
  ['unicorn', 'head', '🦄', (b, g) => { b.put(g.cone, 0, .16, .12, '#fff3a6', [.05, .28, .05], [-.25, 0, 0]); for (let i = 0; i < 3; i++) b.put(g.tor, 0, .07 + i * .07, .135 - i * .02, '#ff9fd2', [.048 - i * .012, .048 - i * .012, .3], [Math.PI / 2 - .25, 0, 0]); }],
  ['helmet', 'head', '👩‍🚀', (b, g) => { b.put(g.tor, 0, -.32, 0, '#e8e8f4', [.36, .36, .6], [Math.PI / 2, 0, 0]); b.put(g.ball, 0, .05, -.05, '#dfe8ff', [.12, .07, .12]); b.put(g.cyl, .2, -.05, -.18, '#ff6a3c', [.03, .12, .03]); b.put(g.ball, .2, .03, -.18, '#ff6a3c', .035); }, { bubble: true }],
  // ---- face ----
  ['sunglasses', 'face', '😎', (b, g) => { for (const s of [-1, 1]) b.put(g.box, s * .17, 0, 0, '#1c1c2a', [.24, .14, .03]); b.put(g.box, 0, .03, 0, '#1c1c2a', [.12, .03, .03]); for (const s of [-1, 1]) b.put(g.box, s * .31, .02, -.12, '#1c1c2a', [.025, .025, .25]); }],
  ['heartglasses', 'face', '💗', (b, g) => glassesFrame(b, g, '#ff4f9a', '#ffc4e4', 'heart')],
  ['starglasses', 'face', '🌟', (b, g) => glassesFrame(b, g, '#ffd23f', '#fff6c8', 'star')],
  ['roundglasses', 'face', '👓', (b, g) => glassesFrame(b, g, '#5aa8ff', '#e8f6ff')],
  ['goggles', 'face', '🥽', (b, g) => { for (const s of [-1, 1]) { b.put(g.tor, s * .16, 0, 0, '#ff9a2e', [.12, .12, .8]); b.put(g.cyl, s * .16, 0, .01, '#9fe8ff', [.11, .02, .11], [Math.PI / 2, 0, 0]); } b.put(g.box, 0, 0, -.02, '#3a3a4a', [.62, .05, .04]); }],
  ['mask', 'face', '🎭', (b, g) => { for (const s of [-1, 1]) b.put(g.ball, s * .15, 0, 0, '#9b6cff', [.15, .1, .04]); b.put(g.box, 0, 0, 0, '#9b6cff', [.12, .07, .04]); for (const s of [-1, 1]) b.put(g.ball, s * .15, 0, .025, '#1c1c2a', [.07, .045, .02]); }],
  // ---- neck ----
  ['scarf', 'neck', '🧣', (b, g) => { b.put(g.tor, 0, 0, 0, '#ff6a3c', [.27, .27, .9], [Math.PI / 2, 0, 0]); b.put(g.box, .12, -.12, .22, '#ff6a3c', [.09, .22, .04], [0, 0, .15]); for (let i = 0; i < 3; i++) b.put(g.box, .13 + .005 * i, -.06 - i * .07, .245, '#ffd23f', [.09, .02, .005]); }],
  ['necklace', 'neck', '📿', (b, g) => { for (let i = 0; i < 16; i++) { const a = -Math.PI * .1 + i / 15 * Math.PI * 1.2, x = Math.sin(a - Math.PI * .5) * .24, z = Math.cos(a - Math.PI * .5) * .24; b.put(g.ball, x, -.03 - Math.sin(i / 15 * Math.PI) * .06, -z, '#fff6f0', .028); } b.put(heart(.06, .03), 0, -.12, .25, '#ff4f6a'); }],
  ['bowtie', 'neck', '🎀', (b, g) => { for (const s of [-1, 1]) b.put(g.cone, s * .07, -.02, .26, '#5aa8ff', [.06, .12, .04], [0, 0, s * Math.PI / 2]); b.put(g.ball, 0, -.02, .27, '#2f6fd0', .03); }],
  ['medal', 'neck', '🏅', (b, g) => { for (const s of [-1, 1]) b.put(g.box, s * .06, -.06, .24, '#5aa8ff', [.04, .14, .02], [0, 0, s * .3]); b.put(g.cyl, 0, -.16, .26, '#ffd23f', [.07, .02, .07], [Math.PI / 2, 0, 0]); b.put(star(.04, .5, .02), 0, -.16, .275, '#ff9a2e'); }],
  // ---- back ----
  ['wings', 'back', '🦋', (b, g) => { for (const s of [-1, 1]) { b.put(g.ball, s * .22, .1, -.02, '#c9a6ff', [.22, .16, .02], [0, s * .35, s * .5]); b.put(g.ball, s * .17, -.12, -.02, '#ff9fd2', [.14, .1, .02], [0, s * .35, -s * .4]); b.put(g.ball, s * .24, .12, 0, '#ffffff', [.06, .045, .02], [0, s * .35, s * .5]); } }, { flap: true }],
  ['cape', 'back', '🦸', (b, g) => { b.put(g.box, 0, -.12, -.04, '#ff4f6a', [.5, .5, .025], [.12, 0, 0]); b.put(g.box, 0, .13, .02, '#ffd23f', [.42, .04, .05]); b.put(star(.07, .5, .02), 0, -.1, -.06, '#ffd23f'); }],
  ['backpack', 'back', '🎒', (b, g) => { b.put(g.ball, 0, 0, -.08, '#7fe0a0', [.2, .22, .12]); b.put(g.ball, 0, -.06, -.18, '#5fd08a', [.12, .1, .05]); for (const s of [-1, 1]) b.put(g.tor, s * .13, .02, .04, '#3a8a5a', [.1, .16, .4], [0, Math.PI / 2, 0]); }],
  ['rocketpack', 'back', '🚀', (b, g) => { for (const s of [-1, 1]) { b.put(g.cyl, s * .09, 0, -.08, '#e8e8f4', [.07, .3, .07]); b.put(g.cone, s * .09, .2, -.08, '#ff4f6a', [.07, .1, .07]); b.put(g.cone, s * .09, -.2, -.08, '#ffd23f', [.05, .1, .05], [Math.PI, 0, 0]); } }],
  // ---- (build 266, the family's request: "more customization options for the characters") ----
  ['cowboy', 'head', '🤠', (b, g) => { b.put(g.cyl, 0, .02, 0, '#c98a4a', [.27, .025, .22]); for (const s of [-1, 1]) b.put(g.cyl, s * .22, .05, 0, '#c98a4a', [.06, .025, .2], [0, 0, s * .5]); b.put(g.cyl, 0, .11, 0, '#c98a4a', [.13, .17, .11]); b.put(g.box, 0, .19, 0, '#a86a32', [.06, .03, .2]); b.put(g.cyl, 0, .055, 0, '#8a4a2a', [.135, .035, .115]); b.put(star(.035, .5, .02), 0, .06, .115, '#ffd23f'); }],
  ['beanie', 'head', '🧢', (b, g) => { b.put(g.ball, 0, .01, 0, '#5aa8ff', [.2, .15, .2]); b.put(g.tor, 0, -.01, 0, '#2f6fd0', [.2, .2, .55], [Math.PI / 2, 0, 0]); b.put(g.ball, 0, .17, 0, '#ffffff', .06); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .4; b.put(g.ball, Math.sin(a) * .15, .08, Math.cos(a) * .15, '#ffd23f', .025); } }],
  ['chefhat', 'head', '🧁', (b, g) => { b.put(g.cyl, 0, .07, 0, '#ffffff', [.13, .14, .13]); b.put(g.cyl, 0, .015, 0, '#e8e8f4', [.135, .03, .135]); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; b.put(g.ball, Math.sin(a) * .09, .19, Math.cos(a) * .09, '#ffffff', .085); } b.put(g.ball, 0, .23, 0, '#ffffff', .1); }],
  ['wizard', 'head', '🧙', (b, g) => { b.put(g.cyl, 0, .015, 0, '#5a3aa8', [.26, .02, .26]); b.put(g.cone, 0, .2, -.02, '#5a3aa8', [.15, .38, .15], [-.12, 0, 0]); b.put(g.tor, 0, .04, 0, '#ffd23f', [.145, .145, .3], [Math.PI / 2, 0, 0]); b.put(star(.04, .5, .02), .05, .16, .1, '#ffd23f'); b.put(star(.03, .5, .02), -.04, .26, .06, '#9fe6ff'); b.put(star(.025, .5, .02), .02, .33, .02, '#ff9fd2'); }],
  ['halo', 'head', '😇', (b, g) => { b.put(g.tor, 0, .2, 0, '#ffe14a', [.16, .16, .7], [Math.PI / 2, 0, 0]); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; b.put(g.oct, Math.sin(a) * .16, .2, Math.cos(a) * .16, '#fff6c8', .025); } }],
  ['catears', 'head', '🐱', (b, g) => { b.put(g.tor, 0, -.02, 0, '#3a2a5a', [.19, .19, .25], [Math.PI / 2, 0, 0]); for (const s of [-1, 1]) { b.put(g.cone, s * .15, .09, 0, '#ffb36b', [.08, .17, .05], [0, 0, -s * .35]); b.put(g.cone, s * .145, .08, .03, '#ff9fd2', [.045, .11, .02], [0, 0, -s * .35]); } }],
  ['bunnyears', 'head', '🐰', (b, g) => { b.put(g.tor, 0, -.02, 0, '#ff9fd2', [.19, .19, .25], [Math.PI / 2, 0, 0]); for (const s of [-1, 1]) { b.put(g.ball, s * .08, .22, 0, '#ffffff', [.055, .22, .035], [0, 0, -s * .18]); b.put(g.ball, s * .08, .22, .025, '#ffc4e4', [.03, .16, .02], [0, 0, -s * .18]); } }],
  ['bearears', 'head', '🐻', (b, g) => { b.put(g.tor, 0, -.02, 0, '#8a5a32', [.19, .19, .25], [Math.PI / 2, 0, 0]); for (const s of [-1, 1]) { b.put(g.ball, s * .17, .07, 0, '#a8754a', [.085, .085, .045]); b.put(g.ball, s * .17, .07, .03, '#ecc08f', [.05, .05, .02]); } }],
  ['antennae', 'head', '👽', (b, g) => { b.put(g.tor, 0, -.02, 0, '#7fe0a0', [.19, .19, .25], [Math.PI / 2, 0, 0]); for (const s of [-1, 1]) { b.put(g.cyl, s * .07, .12, 0, '#3a8a5a', [.014, .26, .014], [0, 0, -s * .3]); b.put(g.ball, s * .115, .25, 0, '#ff6fd8', .05); b.put(g.ball, s * .1, .27, .03, '#ffffff', .015); } }],
  // (face)
  ['rednose', 'face', '🔴', (b, g) => { b.put(g.ball, 0, -.1, .06, '#ff3a4f', .085); b.put(g.ball, -.03, -.07, .13, '#ffffff', .018); }],
  ['mustache', 'face', '👨', (b, g) => { for (const s of [-1, 1]) { b.put(g.ball, s * .08, -.15, .04, '#6a4228', [.09, .04, .035], [0, 0, s * .25]); b.put(g.ball, s * .16, -.13, .03, '#6a4228', [.04, .035, .03], [0, 0, -s * .6]); } b.put(g.ball, 0, -.14, .05, '#5a3420', .03); }],
  // (neck)
  ['lei', 'neck', '🌺', (b, g) => { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, x = Math.sin(a) * .26, z = Math.cos(a) * .26, y = -.02 - Math.max(0, Math.cos(a)) * .05, c = ['#ff6fae', '#ffd23f', '#ffffff', '#ff9a2e'][i % 4]; for (let q = 0; q < 4; q++) { const qa = q / 4 * Math.PI * 2; b.put(g.ball, x + Math.cos(qa) * .03, y + Math.sin(qa) * .03, z, c, .028); } b.put(g.ball, x, y, z + (z > 0 ? .02 : -.02), '#ffe14a', .015); } }],
  ['bell', 'neck', '🔔', (b, g) => { b.put(g.tor, 0, 0, 0, '#ff4f6a', [.25, .25, .5], [Math.PI / 2, 0, 0]); b.put(g.ball, 0, -.08, .27, '#ffd23f', .065); b.put(g.box, 0, -.1, .33, '#8a6a00', [.06, .012, .012]); b.put(g.tor, 0, -.01, .26, '#ffd23f', [.025, .025, .5]); }],
  ['bandana', 'neck', '🟦', (b, g) => { b.put(g.tor, 0, 0, 0, '#5aa8ff', [.25, .25, .55], [Math.PI / 2, 0, 0]); b.put(g.cone, 0, -.11, .22, '#5aa8ff', [.18, .2, .04], [Math.PI, 0, 0]); for (const [x, y] of [[-.07, -.05], [.07, -.05], [0, -.1], [-.03, -.16], [.03, -.16]]) b.put(g.ball, x, y, .245, '#ffffff', .016); }],
  // (back)
  ['angelwings', 'back', '🕊️', (b, g) => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.put(g.ball, s * (.14 + i * .055), .1 - i * .06, -.02, i % 2 ? '#f4f0ff' : '#ffffff', [.05, .19 - i * .02, .02], [0, s * .3, s * (.9 + i * .22)]); }, { flap: true }],
  ['dragonwings', 'back', '🐉', (b, g) => { for (const s of [-1, 1]) { b.put(g.cyl, s * .2, .12, -.02, '#3a8a5a', [.018, .34, .018], [0, 0, s * 1.1]); for (let i = 0; i < 3; i++) b.put(g.cone, s * (.15 + i * .08), .02 - i * .025, -.025, i % 2 ? '#7fe0a0' : '#5fd08a', [.065, .24 - i * .03, .012], [0, s * .25, s * (.25 + i * .25) + Math.PI]); b.put(g.cone, s * .35, .27, -.02, '#ffd23f', [.025, .06, .02], [0, 0, -s * 1.1]); } }, { flap: true }],
  ['shell', 'back', '🐢', (b, g) => { b.put(g.ball, 0, 0, -.08, '#3a8a5a', [.24, .26, .13]); b.put(g.tor, 0, 0, -.04, '#ecc08f', [.24, .26, .3]); for (const [x, y] of [[0, 0], [-.11, .1], [.11, .1], [-.11, -.1], [.11, -.1], [0, .17], [0, -.17]]) b.put(g.cyl, x, y, -.19 + Math.hypot(x, y) * .3, '#7fe0a0', [.055, .02, .055], [Math.PI / 2 - y * 1.2, 0, x * 1.4]); }],
  // ---- (dress-up expansion, the family's request 2026-12-17: more of everything, better-looking, some earned by playing) ----
  ['sunhat', 'head', '👒', (b, g) => { b.put(g.cyl, 0, .02, 0, '#f2d38a', [.31, .02, .31]); b.put(g.tor, 0, .025, 0, '#e8c070', [.31, .31, .12], [Math.PI / 2, 0, 0]); b.put(g.ball, 0, .06, 0, '#f2d38a', [.155, .12, .155]); b.put(g.cyl, 0, .065, 0, '#ff6fae', [.158, .04, .158]);
    for (let q = 0; q < 5; q++) { const a = q / 5 * Math.PI * 2; b.put(g.ball, .12 + Math.cos(a) * .035, .075 + Math.sin(a) * .035, .11, '#ffffff', .028); } b.put(g.ball, .12, .075, .125, '#ffd23f', .02); }],
  ['mushroom', 'head', '🍄', (b, g) => { b.put(g.ball, 0, .05, 0, '#ff4f6a', [.27, .16, .27]); b.put(g.cyl, 0, -.005, 0, '#fff3e0', [.22, .03, .22]);
    for (const [a, e, r] of [[0, .45, .04], [1.3, .7, .035], [2.6, .4, .045], [3.9, .65, .035], [5.1, .42, .04], [0, 1.3, .045], [.7, .2, .03], [3.3, .22, .03]]) b.put(g.ball, Math.sin(a) * Math.cos(e) * .26, .05 + Math.sin(e) * .155, Math.cos(a) * Math.cos(e) * .26, '#ffffff', [r, r * .5, r], [Math.cos(a) * (Math.PI / 2 - e), 0, -Math.sin(a) * (Math.PI / 2 - e)]); }],
  ['princesshat', 'head', '👸', (b, g) => { b.put(g.cone, 0, .21, -.05, '#ff9fd2', [.12, .42, .12], [-.35, 0, 0]); b.put(g.tor, 0, .025, 0, '#ffd23f', [.125, .125, .4], [Math.PI / 2 - .35, 0, 0]);
    for (let i = 0; i < 4; i++) b.put(g.ball, 0, .27 + i * .02, -.14 - i * .06, i % 2 ? '#ffffff' : '#c9a6ff', [.05, .02, .07], [-.6, 0, 0]); b.put(star(.035, .5, .02), 0, .1, .1, '#ffffff'); b.put(g.ball, 0, .4, -.19, '#ffd23f', .025); }],
  ['starcheeks', 'face', '✨', (b, g) => { for (const s of [-1, 1]) { b.put(star(.045, .45, .02), s * .2, -.11, .02, '#ffd23f'); b.put(star(.025, .45, .015), s * .27, -.05, -.01, '#ff9fd2'); b.put(g.ball, s * .15, -.17, .04, '#9fe6ff', .012); } }],
  ['blush', 'face', '😊', (b, g) => { for (const s of [-1, 1]) { b.put(g.ball, s * .2, -.11, .01, '#ff8fb8', [.07, .045, .02], [0, s * .45, 0]); b.put(g.ball, s * .18, -.1, .03, '#ffc4dc', [.025, .018, .01], [0, s * .45, 0]); } }],
  ['locket', 'neck', '💝', (b, g) => { for (let i = 0; i < 18; i++) { const a = -Math.PI * .1 + i / 17 * Math.PI * 1.2, x = Math.sin(a - Math.PI * .5) * .245, z = Math.cos(a - Math.PI * .5) * .245; b.put(g.ball, x, -.03 - Math.sin(i / 17 * Math.PI) * .06, -z, '#ffd23f', .016); }
    b.put(heart(.1, .04), 0, -.14, .25, '#ffd23f'); b.put(heart(.075, .04), 0, -.138, .265, '#ff4f9a'); b.put(g.ball, -.02, -.12, .29, '#ffffff', .012); }],
  ['tie', 'neck', '👔', (b, g) => { b.put(g.tor, 0, 0, 0, '#ffffff', [.25, .25, .4], [Math.PI / 2, 0, 0]); b.put(g.box, 0, -.03, .255, '#ff4f6a', [.06, .05, .03]); b.put(g.cone, 0, -.17, .255, '#ff4f6a', [.06, .22, .025], [Math.PI, 0, 0]); b.put(g.cone, 0, -.31, .255, '#ff4f6a', [.06, .06, .025]);
    for (let i = 0; i < 3; i++) b.put(g.box, 0, -.1 - i * .06, .27, '#ffd23f', [.07 - i * .012, .012, .005], [0, 0, .5]); }],
  ['fairywings', 'back', '🧚', (b, g) => { for (const s of [-1, 1]) { b.put(g.ball, s * .2, .13, -.02, '#9fe6ff', [.2, .13, .015], [0, s * .3, s * .75]); b.put(g.ball, s * .15, -.1, -.02, '#ffc4e4', [.12, .08, .015], [0, s * .3, -s * .55]);
    b.put(g.ball, s * .2, .13, -.005, '#ffffff', [.12, .07, .012], [0, s * .3, s * .75]); for (const [x, y] of [[.3, .22], [.14, .08], [.2, -.13]]) b.put(g.oct, s * x, y, .005, '#fff6b0', .018); } }, { flap: true }],
  ['teddy', 'back', '🧸', (b, g) => { b.put(g.ball, 0, 0, -.1, '#b07a4a', [.2, .2, .12]); for (const s of [-1, 1]) { b.put(g.ball, s * .15, .16, -.1, '#b07a4a', [.07, .07, .05]); b.put(g.ball, s * .15, .16, -.135, '#ecc08f', [.04, .04, .02]); b.put(g.ball, s * .07, .05, -.215, '#2a1a12', .022); b.put(g.tor, s * .13, .02, .04, '#7a4a2a', [.1, .16, .4], [0, Math.PI / 2, 0]); }
    b.put(g.ball, 0, -.04, -.205, '#ecc08f', [.08, .06, .03]); b.put(g.ball, 0, -.02, -.235, '#2a1a12', .02); b.put(heart(.05, .02), .1, -.12, -.205, '#ff4f9a'); }],
  ['umbrella', 'back', '☂️', (b, g) => { b.put(g.cyl, .14, .34, -.12, '#8a5a32', [.012, .7, .012], [0, 0, -.15]); b.put(g.cone, .195, .74, -.12, '#ff6fae', [.36, .14, .36]);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.put(g.ball, .195 + Math.sin(a) * .35, .665, -.12 + Math.cos(a) * .35, i % 2 ? '#ffd23f' : '#9fe6ff', .04); } b.put(g.ball, .195, .82, -.12, '#ffd23f', .03); }, { bob: true }],
  ['balloon', 'back', '🎈', (b, g) => { b.put(g.cyl, .12, .32, -.12, '#ffffff', [.006, .66, .006], [0, 0, -.18]); b.put(g.ball, .18, .78, -.12, '#ff4f6a', [.16, .19, .16]); b.put(g.cone, .17, .57, -.12, '#ff4f6a', [.03, .04, .03], [Math.PI, 0, 0]); b.put(g.ball, .13, .84, -.02, '#ffffff', [.03, .045, .02]); }, { bob: true }],
  // ---- (Play Together slice: two more) ----
  ['headphones', 'head', '🎧', (b, g) => { for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI; b.put(g.ball, Math.cos(a) * .27, -.13 + Math.sin(a) * .2, 0, '#5aa8ff', [.034, .034, .05]); } /* (a band over the top of her head: half a ring, so nothing shows under her chin) */
    for (const s of [-1, 1]) { b.put(g.cyl, s * .29, -.14, 0, '#ff6fae', [.1, .07, .1], [0, 0, Math.PI / 2]); b.put(g.cyl, s * .33, -.14, 0, '#ffffff', [.07, .02, .07], [0, 0, Math.PI / 2]); } }, { hug: true }],
  ['ladybug', 'back', '🐞', (b, g) => { b.put(g.ball, 0, 0, -.1, '#e8303f', [.2, .2, .12]); b.put(g.box, 0, 0, -.2, '#2a1a22', [.012, .36, .03]); b.put(g.ball, 0, .19, -.08, '#2a1a22', [.09, .07, .07]);
    for (const [x, y] of [[-.1, .08], [.1, .08], [-.12, -.07], [.12, -.07], [-.05, -.15], [.05, -.15]]) b.put(g.ball, x, y, -.19, '#2a1a22', [.035, .035, .02]);
    for (const s of [-1, 1]) b.put(g.tor, s * .13, .02, .04, '#2a1a22', [.1, .16, .4], [0, Math.PI / 2, 0]); }],
  // ---- (fourth slice: three more hats) ----
  ['strawberry', 'head', '🍓', (b, g) => { b.put(g.ball, 0, .07, 0, '#ff3f5a', [.23, .2, .23]); for (let i = 0; i < 14; i++) { const a = i * 2.4, yy = .02 + (i % 4) * .045, r = Math.sqrt(Math.max(0, 1 - ((yy - .07) / .2) ** 2)) * .232; b.put(g.ball, Math.sin(a) * r, yy, Math.cos(a) * r, '#ffe14a', [.016, .022, .016]); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; b.put(g.cone, Math.sin(a) * .07, .25, Math.cos(a) * .07, '#3fb84a', [.05, .1, .025], [Math.cos(a) * 1.1, 0, -Math.sin(a) * 1.1]); } b.put(g.cyl, 0, .29, 0, '#2f8f3a', [.018, .07, .018]); }],
  ['froghat', 'head', '🐸', (b, g) => { b.put(g.ball, 0, .02, 0, '#5fd06a', [.23, .15, .23]); b.put(g.tor, 0, -.01, 0, '#3fa84a', [.225, .225, .4], [Math.PI / 2, 0, 0]);
    for (const s of [-1, 1]) { b.put(g.ball, s * .1, .16, .07, '#5fd06a', .075); b.put(g.ball, s * .1, .17, .135, '#ffffff', .045); b.put(g.ball, s * .1, .175, .17, '#1a1a2a', .022); } for (let i = 0; i <= 6; i++) { const a = Math.PI * (1.15 + i / 6 * .7); b.put(g.ball, Math.cos(a) * .09, .1 + Math.sin(a) * .04, .205, '#ff6f91', .014); } }], // (a little smile)
  ['pirate', 'head', '🏴‍☠️', (b, g) => { b.put(g.ball, 0, .03, 0, '#2a2a3a', [.21, .14, .21]); for (const s of [-1, 1]) b.put(g.cone, s * .2, .07, 0, '#2a2a3a', [.09, .22, .07], [0, 0, s * 1.2]); b.put(g.cyl, 0, .0, 0, '#2a2a3a', [.25, .03, .2]);
    b.put(g.tor, 0, .005, 0, '#ffd23f', [.25, .2, .2], [Math.PI / 2, 0, 0]); b.put(star(.06, .5, .02), 0, .1, .19, '#ffffff'); b.put(g.ball, .18, .14, -.05, '#ff4f6a', [.03, .07, .03]); }],
  // ---- (dress-up surprises on the planets: each found in its own place's gift box, dress-gifts.js) ----
  ['ringhat', 'head', '🪐', (b, g) => { b.put(g.ball, 0, .14, 0, '#f2cf7a', [.15, .14, .15]); b.put(g.tor, 0, .12, 0, '#d9a24a', [.152, .152, .25], [Math.PI / 2, 0, 0]); b.put(g.tor, 0, .18, 0, '#fff1c4', [.13, .13, .25], [Math.PI / 2, 0, 0]);
    b.put(g.tor, 0, .14, 0, '#fff1c4', [.28, .28, .14], [Math.PI / 2 - .35, 0, .2]); b.put(g.tor, 0, .14, 0, '#c9a6ff', [.33, .33, .1], [Math.PI / 2 - .35, 0, .2]); b.put(g.tor, 0, .005, 0, '#b58cff', [.2, .2, .3], [Math.PI / 2, 0, 0]); }],
  ['bubbles', 'neck', '🫧', (b, g) => { for (let i = 0; i < 11; i++) { const a = -Math.PI * .1 + i / 10 * Math.PI * 1.2, x = Math.sin(a - Math.PI * .5) * .25, z = Math.cos(a - Math.PI * .5) * .25, r = [.05, .035, .042][i % 3], y = -.03 - Math.sin(i / 10 * Math.PI) * .06;
      b.put(g.ball, x, y, -z, ['#bfe8ff', '#ffd6f2', '#e6fbff'][i % 3], r); b.put(g.ball, x - r * .35, y + r * .4, -z + (z < 0 ? r * .7 : -r * .7), '#ffffff', r * .3); } }],
  ['jellypack', 'back', '🍮', (b, g) => { b.put(g.cyl, 0, -.04, -.12, '#ff7ab8', [.2, .26, .13]); b.put(g.ball, 0, .09, -.12, '#ff9ccb', [.2, .07, .13]); b.put(g.ball, 0, .13, -.12, '#8a4a20', [.16, .045, .1]);
    b.put(g.ball, 0, .2, -.12, '#e8303f', .05); b.put(g.cyl, .015, .26, -.12, '#3fa84a', [.008, .06, .008], [0, 0, -.3]); b.put(g.ball, -.08, -.02, -.25, '#ffd6ea', [.05, .07, .02]); for (const s of [-1, 1]) b.put(g.tor, s * .13, .02, .04, '#d94a8a', [.1, .16, .4], [0, Math.PI / 2, 0]); }],
];
export const SLOTS = [['head', '🎩'], ['face', '👓'], ['neck', '🧣'], ['back', '🦋']];
// special ones are found on the planets (planet id -> item); found items are kept in world.wearFound
export const FOUND = { moon: 'helmet', saturn: 'starband', pluto: 'flowers', neptune: 'wings', mars: 'rocketpack', jupiter: 'fairywings', venus: 'princesshat', uranus: 'starcheeks' }; // (dress-up expansion: three more to earn)
export const FOUND_ON = { ...Object.fromEntries(Object.entries(FOUND).map(([pl, id]) => [id, pl])), ...GIFT_ON }; // (and the gift boxes' things: clothes too)
/** where a surprise not found yet is, as the voice says it ('on the Moon', 'in the Bubble Universe') */
export const whereOf = id => { const pl = FOUND_ON[id]; return !pl ? '' : GIFTS[pl] && GIFTS[pl].item === id ? GIFTS[pl].where : pl === 'moon' ? 'on the Moon' : 'on ' + pl.replace(/^./, m => m.toUpperCase()); };
// (build 105) THE SHELVES she picks from: simple picture groups, each shown by a picture of one of its things. (Where a
//  thing is worn, its slot, is separate: a hat and a bow both sit on top of the head, so wearing one swaps the other.)
export const CATS = [
  ['hats', 'crown', ['crown', 'partyhat', 'tophat', 'unicorn', 'helmet', 'cowboy', 'beanie', 'chefhat', 'wizard', 'sunhat', 'mushroom', 'princesshat', 'strawberry', 'froghat', 'pirate', 'ringhat']],
  ['bows', 'bow', ['bow', 'tiara', 'starband', 'flowers', 'halo']],
  ['ears', 'catears', ['catears', 'bunnyears', 'bearears', 'antennae', 'headphones']], // (build 266)
  ['glasses', 'heartglasses', ['sunglasses', 'heartglasses', 'starglasses', 'roundglasses', 'goggles']],
  ['silly', 'mustache', ['mustache', 'rednose', 'mask', 'starcheeks', 'blush']], // (build 266: silly faces)
  ['necklaces', 'necklace', ['necklace', 'scarf', 'bowtie', 'medal', 'lei', 'bell', 'bandana', 'locket', 'tie', 'bubbles']],
  ['wings', 'wings', ['wings', 'cape', 'angelwings', 'dragonwings', 'fairywings']],
  ['other', 'backpack', ['backpack', 'rocketpack', 'shell', 'balloon', 'teddy', 'umbrella', 'ladybug', 'jellypack']],
];
// (build 266, the family's request: "more customization options for the characters") a COLOURS shelf too: big round paint
//  pots, one tap paints her friend that colour (the same colours as the 🎨 panel, and more); kept for each friend.
// (second slice) eye colours: the friend's own, or one of these
export const EYE_COLOURS = ['#8a4ae0', '#2f6fff', '#30c8e0', '#1f8f6f', '#3fb84a', '#ffd23f', '#ff9a2e', '#c97a2e', '#8a5a32', '#e03a4f', '#ff6fae', '#6a6a7a'];
export function eyePic(col) { const key = 'eye|' + col; if (patPics.has(key)) return patPics.get(key); if (typeof document === 'undefined') return '';
  const cv = document.createElement('canvas'); cv.width = cv.height = 96; const g = cv.getContext('2d'); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(48, 48, 40, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = 3; g.stroke();
  const gr = g.createRadialGradient(48, 52, 4, 48, 52, 26); gr.addColorStop(0, '#1a1020'); gr.addColorStop(.35, '#1a1020'); gr.addColorStop(.4, col); gr.addColorStop(1, col); g.fillStyle = gr; g.beginPath(); g.arc(48, 52, 26, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(38, 42, 8, 10, .4, 0, 7); g.fill(); g.beginPath(); g.arc(58, 62, 4, 0, 7); g.fill();
  const url = cv.toDataURL(); patPics.set(key, url); return url; }
export const COLOURS = ['#ff9fd2', '#ff6f91', '#ff9a6b', '#ffd45e', '#fff3a6', '#7be08a', '#3fcf9e', '#9fe6ff', '#5aa8ff', '#b58cff', '#c9a6ff', '#ffffff', '#c98a5a', '#6a6a7a', '#e03a4f', '#ffb36b', '#1f8f6f', '#2f6fd0', '#8a5a32', '#3a2a5a']; // (fourth slice: six more paint pots: red, peach, deep green, deep blue, brown, night)

const built = new Map(); let G0 = null;
function itemMesh(id) { if (built.has(id)) return built.get(id); const it = ITEMS.find(q => q[0] === id); if (!it) return null; G0 = G0 || G();
  const b = makeBatch(); it[3](b, G0); const m = b.mesh(shinyMat()); m.geometry.userData.shared = true; m.castShadow = true; m.userData.acc = id; m.userData.opts = it[4] || {};
  if (it[4] && it[4].bubble) { const gb = makeBatch(); gb.put(new THREE.SphereGeometry(.46, 24, 16), 0, 0, 0, '#dff4ff'); const glass = gb.mesh(glassMat(.22)); glass.geometry.userData.shared = true; /* (the shared see-through material the game prepares at start: no shader pause) */ glass.position.y = -.32; m.add(glass); }
  built.set(id, m); return m; }
export const accessoryMesh = itemMesh; // (for the picture maker)
export const slotOf = id => (ITEMS.find(q => q[0] === id) || [])[1] || null;
export const fits = (kind, id) => { const sl = slotOf(id); return !!(sl && FIT[kind] && FIT[kind][sl]); };

// put on / take off: returns the worn objects; call again whenever the outfit changes (cheap: shared geometry)
export function wear(P, kind, outfit = {}) {
  if (!P || !P.B) return; const fit = FIT[kind]; if (!fit) return;
  P.worn = P.worn || {}; let changed = !P.wornDraw;
  for (const [slot] of SLOTS) { const want = outfit[slot] && fits(kind, outfit[slot]) ? outfit[slot] : null, have = P.worn[slot];
    if (have && have.userData.acc === want) continue;
    if (have) { have.parent && have.parent.remove(have); P.worn[slot] = null; changed = true; }
    if (!want) continue; const src = itemMesh(want); if (!src) continue; const f = fit[slot], bone = P.B[f.b]; if (!bone) continue;
    const m = src.clone(); m.userData = { ...src.userData }; m.scale.setScalar(f.s || 1); m.rotation.set(f.rx || 0, f.ry || 0, f.rz || 0); attach(bone, m, f.p[0], f.p[1], f.p[2]);
    if (m.userData.opts.hug) { const k = hugOf(P, kind, m); if (k > 1) m.scale.x *= k; } /* (fourth slice: headphones reach past her ears, whatever the size of her head) */
    P.worn[slot] = m; changed = true; }
  if (changed) regroup(P);
}
// (fourth slice) HOW WIDE HER HEAD IS where the headphones' cups sit (item units, 0.14 below the hat spot): measured once for
//  each friend from her own body, so a thing marked `hug` (the headphones) is widened to sit outside it. Heads differ a lot
//  (Zuzu's star tip is narrow, Pip's head with her ears is wide): without it the cups were hidden inside Pip's head.
const hugM = new Map(), hugV = new THREE.Vector3(), hugInv = new THREE.Matrix4();
function hugOf(P, kind, m) {
  if (hugM.has(kind)) return hugM.get(kind); if (!P.mesh || !P.mesh.geometry) return 1;
  P.root.updateMatrixWorld(true); hugInv.copy(m.matrixWorld).invert(); const pos = P.mesh.geometry.attributes.position, n = pos.count; let mx = 0;
  const ty = hugV.set(0, -.14, 0).applyMatrix4(m.matrixWorld).applyMatrix4(new THREE.Matrix4().copy(P.mesh.matrixWorld).invert()).y; /* (only points near that height are posed and checked: about 20 times less work) */
  for (let i = 0; i < n; i += 3) { if (Math.abs(pos.getY(i) - ty) > .3) continue; P.mesh.getVertexPosition(i, hugV); hugV.applyMatrix4(P.mesh.matrixWorld).applyMatrix4(hugInv); if (Math.abs(hugV.y + .14) < .03 && Math.abs(hugV.z) < .12) mx = Math.max(mx, Math.abs(hugV.x)); }
  const k = Math.min(1.9, Math.max(1, (mx + .015) / .255)); hugM.set(kind, k); return k; } /* (at most 1.9: a star's arms or a wide saucer head would pull them far out) */
// (second slice, speed: her character is drawn in every view) WORN THINGS THAT HANG FROM THE SAME BONE ARE DRAWN AS ONE MESH.
// A hat and glasses both sit on the head bone; a necklace and a backpack both on the spine: they never move apart, so
// their shapes are joined into one geometry in that bone's own space (one draw call and one shadow instead of one each).
// Things that move by themselves (flapping wings, the bobbing balloon and umbrella) and the helmet with its glass bubble stay
// as they were. P.worn[slot] is still the thing itself, in its place on the bone (hidden while the joined mesh draws it),
// so everything that asks "what is she wearing, and where is it" works as before.
const still = h => { const o = h.userData.opts || {}; return h.isMesh && !o.flap && !o.bob && !o.bubble; };
const _n3 = new THREE.Matrix3();
export function joinedGeometry(hs) {
  let nv = 0, ni = 0; for (const h of hs) { nv += h.geometry.attributes.position.count; ni += h.geometry.index.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let vo = 0, io = 0;
  for (const h of hs) { h.updateMatrix(); const g = h.geometry, p = g.attributes.position.array, n = g.attributes.normal.array, e = h.matrix.elements, q = _n3.getNormalMatrix(h.matrix).elements, cnt = g.attributes.position.count, ix = g.index.array;
    for (let i = 0; i < cnt; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], o = (vo + i) * 3;
      pos[o] = e[0] * x + e[4] * y + e[8] * z + e[12]; pos[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; pos[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      const a = n[i * 3], b = n[i * 3 + 1], c = n[i * 3 + 2], nx = q[0] * a + q[3] * b + q[6] * c, ny = q[1] * a + q[4] * b + q[7] * c, nz = q[2] * a + q[5] * b + q[8] * c, l = Math.hypot(nx, ny, nz) || 1;
      nor[o] = nx / l; nor[o + 1] = ny / l; nor[o + 2] = nz / l; }
    col.set(g.attributes.color.array, vo * 3); for (let i = 0; i < ix.length; i++) idx[io + i] = ix[i] + vo; vo += cnt; io += ix.length; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere(); return g;
}
function regroup(P) {
  for (const m of P.wornDraw || []) { m.parent && m.parent.remove(m); m.geometry.dispose(); } P.wornDraw = [];
  const groups = new Map();
  for (const slot in P.worn) { const h = P.worn[slot]; if (!h) continue; h.visible = true; if (!still(h) || !h.parent) continue; if (!groups.has(h.parent)) groups.set(h.parent, []); groups.get(h.parent).push(h); }
  for (const [bone, hs] of groups) { if (hs.length < 2) continue; // (one thing alone on its bone is drawn as itself, exactly as before)
    const m = new THREE.Mesh(joinedGeometry(hs), shinyMat()); m.castShadow = true; m.receiveShadow = true; m.userData.joined = hs.map(h => h.userData.acc); bone.add(m); for (const h of hs) h.visible = false; P.wornDraw.push(m); }
}
// a little life: wings flap; the cape and scarf ends sway a bit when running (only what is worn, only while visible)
// ---------- (dress-up expansion, second slice) CLOTHES: tops, dresses and shoes are painted into her body (dress-clothes.js,
// through the body's colours: no draw call). A SKIRT or TUTU is a real shape: a ring made to her own middle (measured from
// her sculpted body), hung from the bone her middle follows, and joined with whatever else hangs there (regroup above).
const bodyM = new Map(); // (kind -> her measured body: the shape of a friend never changes, whatever its colour)
export function measureOf(P, kind) {
  if (bodyM.has(kind)) return bodyM.get(kind); if (!P || !P.mesh || !P.mesh.skeleton) return null;
  const a = P.mesh.geometry.attributes, M = measureBody({ position: a.position.array, skinIndex: a.skinIndex.array, skinWeight: a.skinWeight.array }, P.mesh.skeleton.bones.map(b => b.name), limOf(FIT[kind]));
  delete M.types; bodyM.set(kind, M); return M; }
export const knownMeasure = kind => bodyM.get(kind) || null;
// can this friend wear it? (a middle tall enough for a top or a skirt: Zuzu the star is nearly all face; feet or legs for shoes)
export function clothesFits(M, id) { const it = clothesItem(id); if (!it || !M) return false; if (it[1] === 'feet') return !!(M.has.feet || M.has.legs); return M.Ht >= .2; }
const skirts = new Map();
function skirtMesh(kind, id, M) {
  const key = kind + '|' + id; if (skirts.has(key)) return skirts.get(key);
  const b = makeBatch(), rx = M.rx * 1.05, rz = M.rz * 1.05, len = Math.max(.12, M.yW - M.yH + .03), N = 32;
  const pleat = (c1, c2, n) => (x, y, z, nx, ny, nz, out) => out.set(Math.floor((Math.atan2(x, z) / (Math.PI * 2) + .5) * n) % 2 ? c2 : c1);
  if (id === 'tutu') { [['#ff9fd2', '#ffc4e4', 0, 1.75], ['#ffffff', '#fff0f8', -.025, 1.6], ['#ff6fae', '#ff9fd2', -.05, 1.45]].forEach(([c1, c2, y, w], i) => {
      b.put(new THREE.CylinderGeometry(1, w, .1, N, 1, true), 0, y - .05, 0, pleat(c1, c2, 24), [rx, 1, rz]); b.put(new THREE.CylinderGeometry(w, 1, .02, N, 1, true), 0, y - .11, 0, pleat(c2, c1, 24), [rx, 1, rz]); });
    b.put(new THREE.TorusGeometry(1, .035, 8, N), 0, .005, 0, '#ffd23f', [rx, rz, 1], [Math.PI / 2, 0, 0]); }
  else { b.put(new THREE.CylinderGeometry(1, 1.42, len, N, 1, true), 0, -len / 2 + .01, 0, pleat('#c9a6ff', '#b58cff', 16), [rx, 1, rz]); b.put(new THREE.CylinderGeometry(1.42, 1, .01, N, 1, true), 0, -len + .005, 0, '#b58cff', [rx, 1, rz]);
    b.put(new THREE.TorusGeometry(1.42, .025, 8, N), 0, -len + .01, 0, '#ffffff', [rx, rz, 1], [Math.PI / 2, 0, 0]); b.put(new THREE.TorusGeometry(1, .03, 8, N), 0, .01, 0, '#ffd23f', [rx, rz, 1], [Math.PI / 2, 0, 0]);
    b.put(heart(.05, .02), 0, -len * .45, Math.max(rz * 1.2, .05) + .01, '#ff6fae'); }
  const m = b.mesh(shinyMat()); m.geometry.userData.shared = true; m.castShadow = true; m.userData.acc = id; m.userData.opts = {}; skirts.set(key, m); return m; }
export function wearClothes(P, kind, clothes) {
  if (!P || !P.B) return; P.worn = P.worn || {}; const M = measureOf(P, kind);
  const want = clothes && clothes.skirt && clothesFits(M, clothes.skirt) ? clothes.skirt : null, have = P.worn.skirt;
  if (have && have.userData.acc === want) return;
  if (have) { have.parent && have.parent.remove(have); P.worn.skirt = null; }
  if (want) { const bone = P.mesh.skeleton.bones[M.ringBone], m = skirtMesh(kind, want, M).clone(); m.userData = { acc: want, opts: {} }; attach(bone, m, M.cx, M.yW, M.cz); P.worn.skirt = m; }
  regroup(P);
}
export function tickWorn(P, t, run = 0) { if (!P || !P.worn) return; const w = P.worn.back; if (w && w.userData.opts && w.userData.opts.flap) w.scale.x = (w.userData.s0 || (w.userData.s0 = w.scale.x)) * (1 + Math.sin(t * (6 + run * 8)) * .12);
  if (w && w.userData.opts && w.userData.opts.bob) { if (w.userData.y0 == null) w.userData.y0 = w.position.y; w.position.y = w.userData.y0 + Math.sin(t * 2.2) * .04; w.rotation.z = Math.sin(t * 1.3) * .08; } }
// a compact code for an outfit (for Play Together): "crown.sunglasses..wings" (head.face.neck.back)
export const outfitCode = o => SLOTS.map(([s]) => (o && o[s]) || '').join('.');
export const outfitFrom = code => { const o = {}; if (typeof code !== 'string' || code.length > 60) return o; code.split('.').forEach((id, i) => { if (id && ITEMS.some(q => q[0] === id && q[1] === SLOTS[i][0])) o[SLOTS[i][0]] = id; }); return o; };
// (Play Together) HER LOOK for a friend: colour, pattern and its second colour, eye colour, and clothes. Sent in a field of
//  its own (`d`) that older games never read, as one short text: "body.pattern.second.eyes.top.skirt.feet" (colours as 6
//  hex digits, everything else a known id, empty parts left empty, empty ones at the end dropped), at most 54 letters
//  (tests/dress-look-code.test.mjs checks the longest). Read back piece by piece: a piece this game does not know (from a
//  newer game) is just left out, and parts added at the end by a newer game are ignored.
const HEX6 = /^[0-9a-f]{6}$/, hx = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.slice(1).toLowerCase() : '';
export const savedLook = (world, kind) => ({ body: ((world && world.styles) || {})[kind], pattern: ((world && world.patterns) || {})[kind] || null, eye: ((world && world.eyes) || {})[kind], clothes: ((world && world.clothes) || {})[kind] || null });
export function lookCode(look) {
  if (!look) return ''; const p = cleanPattern(look.pattern), c = cleanClothes(look.clothes) || {};
  const eye = EYE_COLOURS.includes(look.eye) ? look.eye.slice(1) : '';
  return [hx(look.body), p ? p.p : '', p ? hx(p.c) : '', eye, c.top || '', c.skirt || '', c.feet || ''].join('.').replace(/\.+$/, '');
}
export function lookFrom(code) {
  if (typeof code !== 'string' || !code || code.length >= 60 || !/^[0-9a-z.]+$/.test(code)) return null;
  const [b = '', p = '', c = '', e = '', top = '', skirt = '', feet = ''] = code.split('.');
  const look = { body: HEX6.test(b) ? '#' + b : undefined, pattern: cleanPattern({ p, c: HEX6.test(c) ? '#' + c : undefined }), eye: EYE_COLOURS.includes('#' + e) ? '#' + e : undefined, clothes: cleanClothes({ top, skirt, feet }) };
  return look.body || look.pattern || look.eye || look.clothes ? look : null;
}
// the style a friend is built with (creatures.js makeCreature) for a look; owner: whose look it is ('' hers, see dress-patterns.js)
export function lookStyle(kind, look, owner = '') {
  const st = { body: look && look.body }; if (owner) st.owner = owner; if (!look) return st;
  if (look.pattern) { st.pattern = look.pattern.p; st.pat2 = look.pattern.c; }
  if (look.eye) st.eye = look.eye;
  const cl = look.clothes, M = knownMeasure(kind); /* painted clothes: only what fits this friend, once the body has been measured */
  if (cl) { const ok = {}; for (const s in cl) if (!M || clothesFits(M, cl[s])) ok[s] = cl[s]; const c = clothesLook(FIT[kind], ok); if (c) st.clothes = c; }
  return st;
}

// ---------- (dress-up expansion) little round pictures of the patterns, drawn once on a small canvas (no reading needed) ----------
const patPics = new Map();
export const defaultSecond = body => { const c = new THREE.Color(body); return c.r + c.g + c.b > 2.2 ? '#5aa8ff' : '#ffffff'; };
export function patPic(p, body, c2) {
  const key = p + '|' + body + '|' + c2; if (patPics.has(key)) return patPics.get(key);
  if (typeof document === 'undefined') return '';
  const S = 96, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), R = 34, cx = 48, cy = 52;
  const starPath = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); };
  const heartPath = (x, y, r) => { g.beginPath(); g.moveTo(x, y + r * .7); g.bezierCurveTo(x - r * 1.3, y - r * .1, x - r * .6, y - r * 1.1, x, y - r * .4); g.bezierCurveTo(x + r * .6, y - r * 1.1, x + r * 1.3, y - r * .1, x, y + r * .7); g.fill(); };
  g.fillStyle = c2; if (p === 'tips') for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 20, cy - 32, 9, 16, s * .35, 0, 7); g.fill(); }
  g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip(); g.fillStyle = body; g.fillRect(0, 0, S, S); g.fillStyle = c2;
  if (p === 'spots') for (const [x, y, r] of [[-14, -14, 8], [12, -18, 6], [16, 6, 9], [-10, 12, 7], [2, -2, 5], [-24, 0, 5], [6, 24, 6]]) { g.beginPath(); g.arc(cx + x, cy + y, r, 0, 7); g.fill(); }
  else if (p === 'stripes') for (let y = cy - R; y < cy + R; y += 16) g.fillRect(0, y + 4, S, 8);
  else if (p === 'stars') for (const [x, y, r] of [[-12, -12, 12], [14, 4, 11], [-8, 18, 9]]) starPath(cx + x, cy + y, r);
  else if (p === 'hearts') for (const [x, y, r] of [[-12, -10, 11], [14, 6, 10], [-6, 18, 8]]) heartPath(cx + x, cy + y, r);
  else if (p === 'sparkles') for (let i = 0; i < 16; i++) { const a = i * 2.4, d = (i * 7) % 30; starPath(cx + Math.cos(a) * d, cy + Math.sin(a) * d, i % 3 ? 3 : 6); }
  else if (p === 'rainbow') ['#ff6f91', '#ff9a6b', '#ffd45e', '#7be08a', '#5aa8ff', '#b58cff'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, cy - R + i * (2 * R / 6), S, 2 * R / 6 + 1); });
  else if (p === 'fade') { const gr = g.createLinearGradient(0, cy - R, 0, cy + R); gr.addColorStop(.15, body); gr.addColorStop(.9, c2); g.fillStyle = gr; g.fillRect(0, 0, S, S); }
  else if (p === 'paws') for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 15, cy + R - 4, 11, 9, 0, 0, 7); g.fill(); }
  else if (p === 'zigzag') { g.lineWidth = 7; g.strokeStyle = c2; for (let y = cy - R + 8; y < cy + R; y += 20) { g.beginPath(); for (let x = 0, k = 0; x <= S; x += 12, k++) g.lineTo(x, y + (k % 2 ? 7 : -7)); g.stroke(); } } // (fourth slice)
  else if (p === 'checks') for (let y = 0; y < S; y += 16) for (let x = (y / 16) % 2 ? 16 : 0; x < S; x += 32) g.fillRect(x, y, 16, 16);
  else if (p === 'flowers') for (const [x, y, r] of [[-12, -12, 10], [14, 4, 9], [-6, 18, 8]]) { for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; g.beginPath(); g.arc(cx + x + Math.cos(a) * r * .6, cy + y + Math.sin(a) * r * .6, r * .5, 0, 7); g.fill(); } }
  else if (p === 'moons') for (const [x, y, r] of [[-12, -10, 11], [14, 6, 10], [-6, 18, 8]]) { g.beginPath(); g.arc(cx + x, cy + y, r, 0, 7); g.fill(); g.save(); g.fillStyle = body; g.beginPath(); g.arc(cx + x + r * .45, cy + y - r * .3, r * .8, 0, 7); g.fill(); g.restore(); }
  g.restore();
  if (p === 'paws') { g.fillStyle = c2; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 15, cy + R, 12, 8, 0, 0, 7); g.fill(); } }
  g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(cx - 12, cy - 16, 10, 6, -.6, 0, 7); g.fill(); // (a shine, so it looks round)
  g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
  const url = cv.toDataURL(); patPics.set(key, url); return url;
}
// ---------- (build 105) the DRESS-UP panel, like a children's dress-up game: pictures only, no reading ----------
// The friends along the top; the shelves (picture tabs) below; the things on the chosen shelf in big picture cards.
// One tap wears a thing at once (on the 3D friend beside the panel, close up); a second tap takes it off; the card worn
// glows gold with a tick. The red button takes everything off. Things that do not fit this friend are not shown at all;
// surprises not yet found show their picture greyed with a 🎁. Everything is saved straight away, for each friend.
// api: { world, save(), kinds: () => [[kind, pictureURL]], kind: () => current, setKind(k), rewear(), Sound, speak(text),
//        spin(dx), turn() (once all the way round), opened(open), cheer(slot) }
export function initDressUp(api) {
  const css = `#dressPanel{position:fixed;left:max(8px,env(safe-area-inset-left));top:8px;bottom:8px;transform:translateX(-115%);transition:transform .25s,visibility 0s .25s;visibility:hidden;z-index:31;width:min(55vw,560px);background:linear-gradient(160deg,#fffdf6,#f2e8ff);border:5px solid #fff;border-radius:26px;padding:8px;box-shadow:0 8px 0 #47216c55,0 20px 44px #29104c88;display:flex;flex-direction:column;gap:6px;box-sizing:border-box}
#dressPanel.show{transform:translateX(0);visibility:visible;transition:transform .25s} /* (closed, the 🎲 and 🪞 beside the panel stuck half out at the left edge: now the whole panel is hidden once it has slid away, so nothing of it shows or can be tapped) */
#dressPanel button{border:none;padding:0;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#dressPanel .dKids{display:flex;gap:6px;overflow-x:auto;overflow-y:hidden;flex:none;padding:2px 2px 4px;touch-action:pan-x;scrollbar-width:none}
#dressPanel .dKid{flex:none;width:clamp(54px,15vh,72px);height:clamp(54px,15vh,72px);border-radius:50%;background:#fff;box-shadow:0 3px 0 #c9b6e8}
#dressPanel .dKid img{width:100%;height:100%;border-radius:50%;display:block}
#dressPanel .dKid.on{box-shadow:0 0 0 4px #5aa8ff,0 3px 0 #2f6fd0}
#dressPanel .dShelves{display:flex;gap:6px;flex:none;align-items:center}
#dressPanel .dTabs{display:flex;gap:6px;flex:1;min-width:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;touch-action:pan-x;padding:2px 0 6px}
#dressPanel .dTabs::-webkit-scrollbar{display:none}
#dressPanel .dTab{flex:none;width:clamp(58px,16vh,78px);height:clamp(58px,16vh,78px);border-radius:18px;background:#efe4ff;box-shadow:0 4px 0 #c9b6e8;display:flex;align-items:center;justify-content:center}
#dressPanel .dTab img{height:88%;max-width:92%;object-fit:contain;pointer-events:none}
#dressPanel .dTab.on{background:#c9a6ff;box-shadow:0 4px 0 #8a5ad8,0 0 0 3px #fff inset}
#dressPanel .dOff{flex:none;width:clamp(58px,16vh,78px);height:clamp(58px,16vh,78px);border-radius:50%;background:#ff6f7f;box-shadow:0 4px 0 #c23a4c;position:relative;margin-left:4px}
#dressPanel .dOff img{position:absolute;inset:14%;width:72%;height:72%;object-fit:contain;filter:grayscale(.2);opacity:.9;pointer-events:none}
#dressPanel .dOff::after{content:"";position:absolute;inset:10%;background:linear-gradient(45deg,transparent 44%,#fff 44%,#fff 56%,transparent 56%),linear-gradient(-45deg,transparent 44%,#fff 44%,#fff 56%,transparent 56%);pointer-events:none}
#dressPanel .dItems{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;display:grid;grid-template-columns:repeat(auto-fill,minmax(clamp(90px,26vh,124px),1fr));gap:8px;align-content:start;padding:4px 2px;touch-action:pan-y}
#dressPanel .dItem{aspect-ratio:1;border-radius:22px;background:#fff;box-shadow:0 5px 0 #c9b6e8;position:relative;display:flex;align-items:center;justify-content:center;transition:transform .12s}
#dressPanel .dItem img{width:86%;height:86%;object-fit:contain;pointer-events:none}
#dressPanel .dItem.on{background:radial-gradient(circle,#fff6b8,#ffd23f);box-shadow:0 5px 0 #d99a00,0 0 0 5px #ff6fae}
#dressPanel .dItem.on::after{content:"✔";position:absolute;right:-4px;bottom:-4px;width:30px;height:30px;border-radius:50%;background:#3ac46a;color:#fff;font-size:19px;line-height:30px;text-align:center;box-shadow:0 2px 0 #1f8a45;pointer-events:none}
#dressPanel .dItem.locked{background:linear-gradient(160deg,#fff,#f1e6ff)}
#dressPanel .dItem.locked .dEmo{font-size:clamp(50px,15vh,78px)}
#dressPanel .dPl{position:absolute;right:4%;bottom:4%;width:40%;height:40%;border-radius:50%;box-shadow:0 0 0 3px #fff,0 3px 5px #0004;font-style:normal;font-size:clamp(16px,5vh,26px);line-height:1;display:flex;align-items:center;justify-content:center;pointer-events:none}
#dressPanel .dPal{width:74%;height:74%;border-radius:50%;background:conic-gradient(#ff6f91,#ffd45e,#7be08a,#5aa8ff,#b58cff,#ff6f91);box-shadow:inset 0 0 0 4px #fff;pointer-events:none}
#dressPanel .dItem.dCol span{width:78%;height:78%;border-radius:50%;box-shadow:inset 0 -6px 0 #0002,0 0 0 4px #fff;pointer-events:none}
#dressPanel .dEmo{font-size:clamp(46px,13vh,70px);line-height:1;pointer-events:none}
#dressPanel .dTab .dEmo{font-size:clamp(32px,9vh,48px)}
#dressPanel .dDice,#dressPanel .dMirror{position:absolute;left:calc(100% + 14px);bottom:0;width:clamp(72px,22vh,96px);height:clamp(72px,22vh,96px);border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6b8,#ffb84a);border:4px solid #fff!important;box-sizing:border-box;box-shadow:0 5px 0 #d9822b,0 8px 18px #0004;font-size:clamp(44px,13vh,58px);line-height:1;display:flex;align-items:center;justify-content:center}
#dressPanel .dMirror{bottom:calc(clamp(72px,22vh,96px) + 14px);background:radial-gradient(circle at 35% 30%,#ffffff,#9fd4ff);box-shadow:0 5px 0 #4a8fd0,0 8px 18px #0004}
#dressPanel.show .dDice{animation:dWob 3.4s ease-in-out 1.5s infinite}
@keyframes dWob{0%,78%,100%{transform:none}83%{transform:rotate(-16deg) scale(1.1)}89%{transform:rotate(13deg) scale(1.1)}94%{transform:rotate(-6deg)}}
#dressMirror{position:fixed;left:77.5vw;top:46vh;width:min(60vh,36vw);height:84vh;transform:translate(-50%,-50%);border-radius:50%;border:clamp(7px,2vh,12px) solid #ffd23f;box-shadow:0 0 0 5px #ff9ec7,0 0 0 9px #fff,inset 0 0 0 4px #fff9;box-sizing:border-box;opacity:0;transition:opacity .35s;pointer-events:none;z-index:29}
#dressMirror.show{opacity:1}
#dressPanel .dSep{grid-column:1/-1;height:6px;border-radius:3px;background:linear-gradient(90deg,#ff6f91,#ffd45e,#7be08a,#5aa8ff,#b58cff);opacity:.55;margin:4px 8%}
#dressPanel .dItem.dCol2 span{width:58%;height:58%}
#dressPanel .pop{animation:dPop .28s ease-out}
@keyframes dPop{0%{transform:scale(1)}40%{transform:scale(1.18) rotate(-4deg)}100%{transform:scale(1)}}
#dressDone{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:14px;z-index:32;width:84px;height:84px;border:none;border-radius:50%;background:#3ac46a;box-shadow:0 6px 0 #1f8a45,0 10px 24px #0005;color:#fff;font-size:46px;line-height:84px;display:none;padding:0}
#dressDone.show{display:block}
#dressSpin{position:fixed;right:0;top:0;bottom:0;left:min(58vw,580px);z-index:30;display:none;touch-action:none}
#dressSpin.show{display:block}
body.dressing #bottom,body.dressing #stick,body.dressing #paintTools,body.dressing #buildTools,body.dressing #top,body.dressing #toast{visibility:hidden}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const panel = document.createElement('div'); panel.id = 'dressPanel'; document.body.appendChild(panel);
  const spin = document.createElement('div'); spin.id = 'dressSpin'; document.body.appendChild(spin);
  /* (dress-up for a 5-year-old: while dressing only the menu, the 🎲, the 🪞 and the ✔ show; the top buttons and the words come back with the ✔) */ const mirror = document.createElement('div'); mirror.id = 'dressMirror'; document.body.appendChild(mirror); let mirrorT = 0; // (dress-up for a 5-year-old: a golden mirror frame round her friend while it turns)
  const doneB = document.createElement('button'); doneB.id = 'dressDone'; doneB.textContent = '✔'; doneB.setAttribute('aria-label', 'done'); document.body.appendChild(doneB);
  let cat = 'hats', lastX = null, popId = null;
  const W = () => { const w = api.world; w.wear = w.wear || {}; w.wearFound = w.wearFound || {}; return w; };
  const outfit = () => { const w = W(), k = api.kind(); return (w.wear[k] = w.wear[k] || {}); };
  const found = id => !FOUND_ON[id] || !!W().wearFound[id];
  const pic = id => PICS[id] || '';
  const img = id => pic(id) ? `<img src="${pic(id)}" alt="">` : `<span class="dEmo">${(ITEMS.find(q => q[0] === id) || [])[2] || '❔'}</span>`; // (a new thing without its picture yet shows its own emoji picture)
  // (dress-up surprises) a thing not found yet: a big gift box with its place's picture (the place's own colours, and its sign)
  const giftCard = id => { const pl = FOUND_ON[id], c = (api.placeColours && api.placeColours(pl)) || ['#ffffff', '#c9b6e8'], g = GIFTS[pl];
    return `<span class="dEmo">🎁</span><i class="dPl" style="background:radial-gradient(circle at 35% 30%,${c[0]},${c[1]})">${g && g.icon ? g.icon : ''}</i>`; };
  const notYet = id => { api.speak && api.speak(`A surprise! Find it ${whereOf(id)}!`); S('twinkle'); popId = id; render(); };
  const tap = (el, fn) => el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(); });
  const S = (f, ...a) => api.Sound && api.Sound[f] && api.Sound[f](...a);
  const shelf = (k, c) => c[2].filter(id => fits(k, id)); // (only the things that fit this friend)
  let kidsEl = null, kidsKey = '', tabX = 0;
  function render() {
    const k = api.kind(), o = outfit(), shelves = [...CATS.filter(c => shelf(k, c).length), ...(api.setLook && clothesHere().length ? [['clothes', null, []]] : []), ...(api.setColour ? [['colours', null, []]] : []), ...(api.setLook ? [['patterns', null, []], ['eyes', null, []]] : [])];
    if (!shelves.some(c => c[0] === cat)) cat = shelves[0] ? shelves[0][0] : 'hats';
    const keep = kidsEl ? kidsEl.scrollLeft : 0; panel.innerHTML = '';
    // the friends (the strip keeps where it was scrolled)
    const kids = kidsEl = document.createElement('div'); kids.className = 'dKids';
    for (const [kind, p] of api.kinds()) { const b = document.createElement('button'); b.className = 'dKid' + (kind === k ? ' on' : ''); b.setAttribute('aria-label', kind); b.innerHTML = p ? `<img src="${p}" alt="">` : ''; tap(b, () => { if (kind === api.kind()) return; api.setKind(kind); S('chime'); render(); }); kids.appendChild(b); }
    panel.appendChild(kids); kids.scrollLeft = keep;
    // the shelves, and the red take-everything-off button
    const tabs = document.createElement('div'); tabs.className = 'dShelves'; const row = document.createElement('div'); row.className = 'dTabs'; tabs.appendChild(row);
    for (const c of shelves) { const b = document.createElement('button'); b.className = 'dTab' + (c[0] === cat ? ' on' : ''); b.innerHTML = c[1] ? img(c[1]) : c[0] === 'clothes' ? '<span class="dEmo">👕</span>' : c[0] === 'eyes' ? `<img src="${eyePic(api.eye() || '#8a4ae0')}" alt="">` : c[0] === 'patterns' ? `<img src="${patPic('spots', api.colour(), '#ffffff')}" alt="">` : '<span class="dPal"></span>'; b.setAttribute('aria-label', c[0]); tap(b, () => { if (cat === c[0]) return; cat = c[0]; tabX = row.scrollLeft; S('click'); render(); }); row.appendChild(b); }
    row.scrollLeft = tabX;
    const off = document.createElement('button'); off.className = 'dOff'; off.innerHTML = img('partyhat'); off.setAttribute('aria-label', 'take everything off');
    tap(off, () => { const hadC = api.clothes && Object.keys(api.clothes()).length, had = SLOTS.some(([s]) => o[s]) || hadC; for (const [s] of SLOTS) delete o[s]; if (hadC) api.setLook({ clothes: null }); /* (second slice: and her clothes) */ api.rewear(); api.save(); S(had ? 'whoosh' : 'click'); render(); }); tabs.appendChild(off);
    panel.appendChild(tabs);
    // (dress-up for a 5-year-old) two big round buttons just outside the menu, beside her friend, always in the same place:
    //  🎲 surprise me (it wobbles now and then so she finds it), and above it the 🪞 mirror (her friend turns all the way round)
    if (api.setLook) { const dice = document.createElement('button'); dice.className = 'dDice'; dice.textContent = '🎲'; dice.setAttribute('aria-label', 'surprise me'); tap(dice, surprise); panel.appendChild(dice); }
    if (api.turn) { const m = document.createElement('button'); m.className = 'dMirror'; m.textContent = '🪞'; m.setAttribute('aria-label', 'mirror'); tap(m, turnAround); panel.appendChild(m); }
    // the things on this shelf
    const grid = document.createElement('div'); grid.className = 'dItems';
    if (cat === 'colours') { const cur = api.colour(); // (build 266) paint pots: one tap paints her friend
      for (const col of [api.colour0(), ...COLOURS.filter(q => q !== api.colour0())]) { const b = document.createElement('button'); b.className = 'dItem dCol' + (col === cur ? ' on' : '') + (popId === col ? ' pop' : ''); b.innerHTML = `<span style="background:${col}"></span>`; b.setAttribute('aria-label', 'colour ' + col);
        tap(b, () => { if (api.colour() === col) { S('click'); return; } api.setColour(col); popId = col; S('tone', 700, .12, 'triangle', .06, 1.5); S('chime'); render(); }); grid.appendChild(b); }
      panel.appendChild(grid); popId = null; return; }
    if (cat === 'eyes') { // (second slice) eye colours: the first card is her friend's own eyes (its picture)
      const cur = api.eye(), own = (api.kinds().find(q => q[0] === k) || [])[1];
      for (const col of [null, ...EYE_COLOURS]) { const b = document.createElement('button'); b.className = 'dItem' + ((col || null) === (cur || null) ? ' on' : '') + (popId === 'eye:' + col ? ' pop' : ''); b.innerHTML = col ? `<img src="${eyePic(col)}" alt="">` : own ? `<img src="${own}" alt="">` : '<span class="dEmo">👀</span>'; b.setAttribute('aria-label', 'eyes ' + (col || 'own'));
        tap(b, () => { if ((api.eye() || null) === col) { S('click'); return; } api.setLook({ eye: col }); api.rewear(); popId = 'eye:' + col; S('tone', 720, .12, 'triangle', .06, 1.5); S('chime'); render(); }); grid.appendChild(b); }
      panel.appendChild(grid); popId = null; return; }
    if (cat === 'clothes') { // (dress-up expansion, second slice) tops and dresses, then skirts, then shoes: one tap wears, a second takes off
      const cur = api.clothes(); let last = null;
      for (const id of clothesHere()) { const it = clothesItem(id); if (last && it[1] !== last) { const sep = document.createElement('div'); sep.className = 'dSep'; grid.appendChild(sep); } last = it[1];
        const have = found(id), b = document.createElement('button'); b.className = 'dItem' + (have ? '' : ' locked') + (cur[it[1]] === id ? ' on' : '') + (popId === id ? ' pop' : ''); b.innerHTML = have ? `<span class="dEmo">${it[2]}</span>` : giftCard(id); b.setAttribute('aria-label', id);
        tap(b, () => { if (!have) { notYet(id); return; } const now = { ...api.clothes() }, on = now[it[1]] !== id; if (on) now[it[1]] = id; else delete now[it[1]]; api.setLook({ clothes: now }); api.rewear(); popId = id;
          S('tone', on ? 660 : 420, .12, 'triangle', .06, on ? 1.5 : .8); if (on) S('pop'); render(); }); grid.appendChild(b); }
      panel.appendChild(grid); popId = null; return; }
    if (cat === 'patterns') { // (dress-up expansion) patterns on her colour, then the second colour's paint pots
      const cur = api.pattern(), body = api.colour(), c2 = cur ? cur.c : defaultSecond(body);
      for (const p of [null, ...PATTERN_IDS]) { const on = p ? !!cur && cur.p === p : !cur, b = document.createElement('button'); b.className = 'dItem' + (on ? ' on' : '') + (popId === 'pat:' + p ? ' pop' : ''); b.innerHTML = `<img src="${patPic(p, body, c2)}" alt="">`; b.setAttribute('aria-label', 'pattern ' + (p || 'plain'));
        tap(b, () => { const now = api.pattern(); if (p && now && now.p === p) { api.setLook({ pattern: null }); S('tone', 420, .12, 'triangle', .06, .8); } else if (!p && !now) { S('click'); return; } else { api.setLook({ pattern: p ? { p, c: c2 } : null }); S('tone', 700, .12, 'triangle', .06, 1.5); S('chime'); } popId = 'pat:' + p; render(); }); grid.appendChild(b); }
      const sep = document.createElement('div'); sep.className = 'dSep'; grid.appendChild(sep);
      for (const col of COLOURS) { const b = document.createElement('button'); b.className = 'dItem dCol dCol2' + (cur && cur.c === col ? ' on' : '') + (popId === col ? ' pop' : ''); b.innerHTML = `<span style="background:${col}"></span>`; b.setAttribute('aria-label', 'second colour ' + col);
        tap(b, () => { const now = api.pattern(); if (now && now.c === col) { S('click'); return; } api.setLook({ pattern: { p: now ? now.p : 'spots', c: col } }); popId = col; S('tone', 760, .12, 'triangle', .06, 1.5); S('chime'); render(); }); grid.appendChild(b); }
      panel.appendChild(grid); popId = null; return; }
    const c = CATS.find(q => q[0] === cat);
    for (const id of c ? shelf(k, c) : []) { const s = slotOf(id), have = found(id), b = document.createElement('button');
      b.className = 'dItem' + (have ? '' : ' locked') + (o[s] === id ? ' on' : '') + (popId === id ? ' pop' : ''); b.innerHTML = have ? img(id) : giftCard(id); b.setAttribute('aria-label', id);
      tap(b, () => {
        if (!have) { notYet(id); return; }
        const on = o[s] !== id; if (on) o[s] = id; else delete o[s]; api.rewear(); api.save(); popId = id;
        S('tone', on ? 660 : 420, .12, 'triangle', .06, on ? 1.5 : .8); if (on) { S('pop'); api.cheer && api.cheer(s); } render(); });
      grid.appendChild(b); }
    panel.appendChild(grid); popId = null;
  }
  // (dress-up expansion) 🎲 SURPRISE ME: a whole new look at once: a colour, often a pattern, and something for each place it
  //  can be worn (only things that fit this friend and that she has found). One rebuild of her friend; saved at once.
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function clothesHere() { const M = api.measure && api.measure(); return M ? CLOTHES.filter(q => clothesFits(M, q[0])).map(q => q[0]) : []; } // (only what fits this friend)
  function surprise() { const k = api.kind(), o = outfit();
    for (const [s] of SLOTS) { const can = ITEMS.filter(q => q[1] === s && fits(k, q[0]) && found(q[0]) && q[0] !== o[s]).map(q => q[0]); if (can.length && Math.random() < .75) o[s] = pick(can); else delete o[s]; }
    const colour = pick(COLOURS.filter(q => q !== api.colour())), pattern = Math.random() < .7 ? { p: pick(PATTERN_IDS), c: pick(COLOURS.filter(q => q !== colour)) } : null;
    const clothes = {}; for (const sl of CLOTHES_SLOTS) { const can = clothesHere().filter(id => clothesItem(id)[1] === sl && found(id)); if (can.length && Math.random() < (sl === 'skirt' ? .35 : .6)) clothes[sl] = pick(can); } // (second slice: clothes too)
    api.setLook({ colour, pattern, clothes }); api.rewear(); api.save(); popId = null; S('twinkle'); S('pop'); for (const [s] of SLOTS) if (o[s]) api.cheer && api.cheer(s);
    api.speak && api.speak('Surprise!'); render(); }
  function turnAround() { api.turn(); mirror.classList.add('show'); clearTimeout(mirrorT); mirrorT = setTimeout(() => mirror.classList.remove('show'), 4300); S('twinkle'); api.speak && api.speak('Turn around!'); }
  function open() { render(); panel.classList.add('show'); spin.classList.add('show'); doneB.classList.add('show'); document.body.classList.add('dressing'); api.opened && api.opened(true); S('click'); api.speak && api.speak('Dress up! Tap a picture to put it on.'); }
  function close() { clearTimeout(mirrorT); mirror.classList.remove('show'); panel.classList.remove('show'); spin.classList.remove('show'); doneB.classList.remove('show'); document.body.classList.remove('dressing'); api.opened && api.opened(false); api.spin && api.spin(null); S('click'); }
  tap(doneB, close);
  spin.addEventListener('pointerdown', e => { lastX = e.clientX; spin.setPointerCapture(e.pointerId); });
  spin.addEventListener('pointermove', e => { if (lastX == null) return; const dx = e.clientX - lastX; lastX = e.clientX; api.spin && api.spin(dx); });
  spin.addEventListener('pointerup', () => { lastX = null; });
  return { open, close, render, surprise, turnAround, get isOpen() { return panel.classList.contains('show'); }, get shelf() { return cat; },
    has: id => found(id),
    surprises: () => Object.keys(FOUND_ON), // (the things to be found: on landing somewhere, or in a gift box)
    // (dress-up surprises) a gift box opened: found for good, and put on her friend at once if it fits (true when worn)
    gift(id) { const w = W(); w.wearFound[id] = true; let on = false;
      if (ITEMS.some(q => q[0] === id)) { if (fits(api.kind(), id)) { outfit()[slotOf(id)] = id; api.rewear(); on = true; } }
      else if (clothesItem(id) && clothesHere().includes(id)) { api.setLook({ clothes: { ...api.clothes(), [clothesItem(id)[1]]: id } }); api.rewear(); on = true; }
      api.save(); if (panel.classList.contains('show')) render(); return on; },
    find(planet) { const id = FOUND[planet]; if (!id) return null; const w = W(); if (w.wearFound[id]) return null; w.wearFound[id] = true; api.save(); return id; } };
}
