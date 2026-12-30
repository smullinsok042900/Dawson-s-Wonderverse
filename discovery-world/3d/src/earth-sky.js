// ===================================================================
// earth-sky.js: Earth's sky as ONE painted picture on the sky dome.
//   The old dome worked out a three-colour gradient for every sky pixel
//   and had no clouds outside the home park. Now the same gradient, a
//   warm glow along the horizon and soft cumulus clouds are painted once
//   at loading into a 1024 x 512 picture (plain arithmetic, no canvas,
//   so it is the same on every device), and each sky pixel is a single
//   picture lookup: no more work per pixel than before. The clouds drift
//   slowly; the picture repeats twice round the dome, so the seam is
//   never in view.
//   paintSky() has no three.js in it, so it can be run and looked at
//   outside the game.
// ===================================================================
import * as THREE from 'three';

export const SKY_W = 1024, SKY_H = 512, SKY_REPEAT = 2;
// the picture's rows are spread by elevation so that the band she actually sees (the horizon up to about 30 degrees)
// gets most of them: row v (0 at the bottom) holds the elevation E0 + v*v * ESPAN degrees
const E0 = -12, ESPAN = 102;
export const skyV = deg => Math.sqrt(Math.max(0, Math.min(1, (deg - E0) / ESPAN)));

const lin = c => c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4), srgb = c => c <= .0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - .055;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** the sky picture: RGBA bytes (sRGB), SKY_W x SKY_H, row 0 at the bottom (below the horizon) */
export function paintSky() {
  const W = SKY_W, H = SKY_H, out = new Uint8Array(W * H * 4);
  // 1. the gradient the old dome computed per pixel (blue above, lavender, pink at the horizon), mixed in linear light as
  //    before, plus a soft warm glow just over the horizon
  const top = hex('#7fb2ff').map(lin), mid = hex('#c9b8ff').map(lin), bot = hex('#ffd6ec').map(lin), glow = hex('#fff0de');
  const rowDeg = y => E0 + Math.pow((y + .5) / H, 2) * ESPAN, rowOf = deg => skyV(deg) * H - .5;
  const base = [];
  for (let y = 0; y < H; y++) {
    const e = rowDeg(y), h = Math.sin(e * Math.PI / 180);
    let c = (h > .15 ? mix3(mid, top, sstep(.15, .7, h)) : mix3(bot, mid, sstep(-.1, .15, h))).map(srgb);
    c = mix3(c, glow, .5 * Math.exp(-Math.pow((e - .5) / 3.2, 2)));
    base.push(c); const r = Math.round(c[0] * 255), g = Math.round(c[1] * 255), b = Math.round(c[2] * 255); for (let x = 0, k = y * W * 4; x < W; x++, k += 4) { out[k] = r; out[k + 1] = g; out[k + 2] = b; out[k + 3] = 255; }
  }
  // 1b. a soft rainbow standing on the horizon (one per turn of the picture, so it comes by now and then as the sky drifts)
  { const pd = W * SKY_REPEAT / 360, cx = 137 * pd, /* (just outside the right of her view at the start: it drifts in during the first minutes) */ RAD = 10.5, BAND = 2.2, cols = ['#ff6f8f', '#ffa45c', '#ffe066', '#7fe08a', '#6cc4ff', '#b48cff'].map(hex);
    for (let y = Math.max(0, Math.floor(rowOf(-1))); y <= Math.min(H - 1, Math.ceil(rowOf(RAD + 1))); y++) { const e = rowDeg(y);
      for (let x = Math.floor(cx - (RAD + 1) * pd); x <= cx + (RAD + 1) * pd; x++) { const az = (x - cx) / pd, r = Math.hypot(az, e), t = (RAD - r) / BAND; if (t <= 0 || t >= 1) continue;
        const f = t * (cols.length - 1), i = Math.min(cols.length - 2, Math.floor(f)), c = mix3(cols[i], cols[i + 1], f - i), a = .62 * sstep(0, .14, t) * sstep(1, .86, t) * sstep(-.5, 3, e);
        const k = (y * W + ((x % W) + W) % W) * 4; for (let ch = 0; ch < 3; ch++) out[k + ch] += (c[ch] * 255 - out[k + ch]) * a + .5; } } }
  // 2. clouds. Each is a row of round puffs: their thickness is added up in a small buffer, the bottom is cut soft and flat,
  //    and the colour runs from a lavender-pink underside to a sunlit white top with a little shape shading.
  const R = rng(20261229), UNDER = ['#cdb6ee', '#f3b7d6', '#ffcfae', '#b9c8f6'].map(hex), body = hex('#f6edff'), lit = hex('#ffffff'), warm = hex('#fff3e4');
  const pxPerDeg = W * SKY_REPEAT / 360; // across; up and down it is about the same near 8 degrees
  function cloud(cxDeg, baseDeg, wDeg, tall, alpha, haze, under = UNDER[0]) {
    const w = wDeg * pxPerDeg, n = Math.max(3, Math.round(wDeg / 2.2 + R() * 2)), puffs = [];
    let rMax = 0;
    for (let i = 0; i < n; i++) { const u = n === 1 ? .5 : i / (n - 1), arch = Math.sin(Math.PI * (.12 + .76 * u)), r = w * (.1 + .13 * arch * (.75 + R() * .5)) * tall; rMax = Math.max(rMax, r);
      puffs.push([(u - .5) * w * .86 + (R() - .5) * w * .05, r * (.5 + R() * .25), r]);
      if (R() < .6) puffs.push([(u - .5) * w * .8 + (R() - .5) * r, r * (1.1 + R() * .5), r * (.5 + R() * .25)]); } // a smaller puff on top
    const bw = Math.ceil(w + rMax * 2 + 8), bh = Math.ceil(rMax * 3.2 + 8), d = new Float32Array(bw * bh), yb = 3; // (buffer row 0 at the cloud's bottom)
    for (const [pxc, pyc, r] of puffs) { const x0 = Math.max(0, Math.floor(bw / 2 + pxc - r)), x1 = Math.min(bw - 1, Math.ceil(bw / 2 + pxc + r)), y0 = Math.max(0, Math.floor(yb + pyc - r)), y1 = Math.min(bh - 1, Math.ceil(yb + pyc + r));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const dx = (x - bw / 2 - pxc) / r, dy = (y - yb - pyc) / r, q = 1 - dx * dx - dy * dy; if (q > 0) { const k = y * bw + x; d[k] = Math.max(d[k], Math.sqrt(q)); } } }
    const ox = Math.round(cxDeg * pxPerDeg - bw / 2), oy = Math.round(rowOf(baseDeg)) - yb, topY = yb + rMax * 1.9;
    for (let y = 0; y < bh; y++) { const Y = oy + y; if (Y < 0 || Y >= H) continue;
      for (let x = 0; x < bw; x++) { const v = d[y * bw + x]; if (v <= 0) continue;
        const cut = sstep(yb - 2, yb + rMax * .42, y), a = sstep(.02, .42, v) * cut * alpha; if (a <= .003) continue;
        // shape: how much thicker the cloud is here than a little up and to the left (where the light comes from)
        const vl = d[Math.min(bh - 1, y + 2) * bw + Math.max(0, x - 2)], shape = Math.max(-1, Math.min(1, (v - vl) * 2.2));
        const hgt = sstep(yb, topY, y), k1 = sstep(0, .55, hgt + shape * .12), k2 = Math.min(1, sstep(.35, 1, hgt) * .9 + Math.max(0, -shape) * .25), k3 = sstep(.75, .2, v) * hgt * .35;
        const X = ((ox + x) % W + W) % W, k = (Y * W + X) * 4, b = base[Y];
        for (let ch = 0; ch < 3; ch++) { let c = under[ch] + (body[ch] - under[ch]) * k1; c += (lit[ch] - c) * k2; c += (warm[ch] - c) * k3; c += (b[ch] - c) * haze; out[k + ch] += (c * 255 - out[k + ch]) * a + .5; } } }
  }
  const span = 360 / SKY_REPEAT;
  // (she sees the sky from just under the horizon to about 8 degrees above it before the buttons begin, so that is where
  //  the clouds live) far, hazy little clouds low on the horizon; then the big cumulus; then a few thin high ones
  for (let i = 0; i < 16; i++) cloud((i + R()) * span / 16, .3 + R() * 1.5, 4 + R() * 6, .62, .8, .42);
  for (let i = 0; i < 9; i++) cloud((i + .15 + R() * .7) * span / 9, 1.3 + R() * 2.4 + (i % 2) * 1.7, 8 + R() * 9, .9 + R() * .25, .96, .06, UNDER[i % 4]);
  for (let i = 0; i < 6; i++) cloud((i + R()) * span / 6, 9.5 + R() * 14, 9 + R() * 11, .34, .55, .2);
  return out;
}

/** the dome: { mesh, update(t) } */
export function makeEarthSky() {
  const tex = new THREE.DataTexture(paintSky(), SKY_W, SKY_H, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping; tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
  // more rows near the horizon, where the picture's rows are packed (the row for an elevation is worked out per corner)
  const geo = new THREE.SphereGeometry(400, 48, 40), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setY(i, skyV(Math.asin(Math.max(-1, Math.min(1, p.getY(i) / 400))) * 180 / Math.PI));
  const uniforms = { map: { value: tex }, drift: { value: 0 } };
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms,
    vertexShader: `uniform float drift; varying vec2 vUv; void main(){ vUv = vec2(uv.x * ${SKY_REPEAT}. + drift, uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(map, vUv).rgb, 1.); }' }));
  // (cheaper sky) drawn AFTER the solid things, with the depth test: the pixels the ground, the sea and the buildings cover
  //  are never painted (a dome round the camera is sorted first otherwise, and every pixel of the screen pays the picture
  //  lookup before being painted over). Glass and other see-through things still come later, as before.
  mesh.renderOrder = 50;
  const sky = { mesh, tex, offset: 0 /* (a test can turn the sky) */, update(t) { uniforms.drift.value = (t * .0011 + sky.offset) % 1; } }; return sky; // (about a fifth of a degree a second)
}
