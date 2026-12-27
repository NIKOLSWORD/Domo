// Hide and seek. While your eyes are shut he runs to a place of his own: down behind the edge of the page, beside the picture, above it, behind the post, into a heap,
// or far away into the village, where he stands between the houses, keeps quite still and pretends to be one of them.
// This file knows the places, how he peeks out and how he comes back. The rounds, the closed eyes and every word are in hide.js.
import * as T from './three-1cf3b209.js'; import { Domo, AIR } from './domo-c195a534.js'; import { clamp, mix, ss, hex, blend } from './domo-make-5bdda191.js'; import { ball, pot, add as join, done, AT } from './domo-place-c195a534.js';
const { face, hands, once, FACES, MOVES, UP, V } = Domo.kit, { sin, cos, abs, max, min, PI, exp, hypot, random, tan } = Math;
const add = (B, g, c, ...o) => join(B, g, Array.isArray(c) ? () => c : c, ...o);

/** How high his roof is, how far out his ears reach, and where his eyes are. */
const ROOF = 2.66 + UP, EAR = 1.1;
/** Values that have to be exact: no spring in between. */
const fix = (d, p, o) => { for (const k in o) { p[k] = d.s[k] = o[k]; d.v[k] = 0; } };
/** His feet at a place; below the ground as well. */
const stand = (d, p, x, y, z) => { fix(d, p, { px: x, uy: max(0, y), pz: z }); d.sunk = max(0, -y); };
/** A dot of the picture as a place in his world, so deep. */
const point = (d, px, py, z) => { const c = d.cam.position, q = V(px / d.w * 2 - 1, 1 - py / d.h * 2, .5).unproject(d.cam).sub(c); return q.multiplyScalar((z - c.z) / q.z).add(c); };
const dots = (d, z) => d.h / (2 * tan(d.cam.fov * PI / 360) * (d.cam.position.z - z));
const run = (p, k, w, lean = .12) => { const s = sin(k * 21); p.fl = max(0, s) * .2 * w; p.fr = max(0, -s) * .2 * w; p.by = abs(s) * .09 * w; p.bz = s * .06 * w; p.bx = lean * w; hands(p, [.78, .6 + .1 * s, .16 + .3 * s], [.78, .6 - .1 * s, .16 - .3 * s], w); };

// ---------- the heap ----------
const R = 1.36, H = 1.34;
/** Its height at every distance from the middle, and its uneven top. */
const slope = { snow: u => (1 - u ** 2.5) ** .8, hay: u => (1 - u ** 1.9) ** .92, leaf: u => cos(min(1, u) * PI / 2) ** 1.1 };
const rough = (x, z) => .045 * sin(x * 3.1 + 1) * cos(z * 2.7) + .022 * sin(x * 7.3 + z * 4) + .014 * sin(z * 9.1 - x * 3);
const high = (f, x, z) => { const u = hypot(x, z) / R; return H * f(min(1, u)) + rough(x, z) * (1 - u * u); };
function dome(f, k = 1, n = 28, m = 76) {
  const P = [], I = []; for (let i = 0; i <= n; i++) for (let j = 0; j < m; j++) { const a = j / m * 2 * PI, r = R * k * i / n * (1 + .04 * sin(a * 3 + 1) + .025 * sin(a * 7)), x = sin(a) * r, z = cos(a) * r; P.push(x, high(f, x / k, z / k) * k - (i === n ? .08 : 0), z); if (i < n) { const o = i * m + j, q = i * m + (j + 1) % m; I.push(o, o + m, q, q, o + m, q + m); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const HAY = ['#E9C46A', '#D9AC4B', '#F2D588', '#C5933A', '#E0B658'], LEAF = { autumn: ['#D9702B', '#B8461F', '#E5A435', '#8F4A22', '#C95B24'], winter: ['#A98A5C', '#8C6E48', '#C2A878', '#9A6434', '#7E5B3A'] };
/** A leaf: pointed, folded along its middle, the tip curling up. */
function leaf(n = 7) {
  const P = [], I = []; for (let i = 0; i <= n; i++) { const t = i / n, w = .5 * sin(PI * t ** .8) ** .85 * (1 - .25 * t), y = .22 * (t - .45) ** 2, x = 2 * t - 1; P.push(x, y + .13 * w, -w, x, y - .02, 0, x, y + .13 * w, w); if (i < n) { const o = 3 * i; I.push(o, o + 1, o + 3, o + 3, o + 1, o + 4, o + 1, o + 2, o + 4, o + 4, o + 2, o + 5); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/** In the snow a heap of snow, in spring and summer hay, otherwise leaves. */
/** The light on the snow heap: between that on the ground and that on his roof, so that at dusk it is snow and not sand. */
const WHITE = { value: new T.Vector3(1, 1, 1) };
function* pile(d, g, kind) {
  if (kind === 'snow') { // thrown together by the armful: one big heap and the lumps on it
    const B = pot(), W = '#E3E3E3', dim = (x, y, z, r) => p => mix(.74, 1, ss(-.05, .3, y + p[1] * r)) * mix(1, .8, ss(.1, .9, -p[1])), lump = (r, x, y, z, s) => { const b = ball(1, 40, 28), P = b.attributes.position; for (let i = 0; i < P.count; i++) { const q = V(P.getX(i), P.getY(i), P.getZ(i)); q.multiplyScalar(1 + .05 * sin(q.x * 4 + s) * cos(q.y * 3.4 + s * 2) + .03 * sin(q.z * 7 + s * 3)); P.setXYZ(i, q.x, q.y, q.z); } b.computeVertexNormals(); add(B, b, W, [x, y, z], [0, s, 0], [r * 1.12, r * .86, r], dim(x, y, z, r)); };
    add(B, dome(slope.snow, 1), W, [0, 0, 0], [0, 0, 0], 1, p => mix(.74, 1, ss(-.05, .3, p[1]))); for (const [r, x, y, z, s] of [[.52, -.78, .3, .42, 1], [.5, .66, .26, .56, 2], [.4, 1.0, .26, -.1, 4], [.42, -1.04, .18, -.14, 5], [.44, .3, .74, .24, 6], [.4, -.4, .8, .1, 7], [.13, -1.3, .05, .74, 8], [.1, .1, .05, 1.32, 9], [.15, 1.16, .05, .8, 10]]) { lump(r, x, y, z, s); yield; }
    const m = done(B, d, g, { felt: .4, bump: .35 }); m.material.uniforms.uTint = WHITE; return m;
  }
  const hay = /spring|summer/.test(kind), f = hay ? slope.hay : slope.leaf, C = (hay ? HAY : LEAF[kind]).map(hex), B = pot(), low = hay ? hex('#A87A2E') : hex('#5F3A20'), N = hay ? 520 : 620, up = V(0, 1, 0), q = new T.Quaternion(), s = new T.Quaternion(); add(B, dome(f, .965), p => blend(low, C[0], .35 * ss(.1, 1.2, p[1])));
  const any = (i, k) => { const q = sin(i * 12.9898 + k * 78.233) * 43758.5453; return q - Math.floor(q); };
  for (let i = 0; i < N; i++) { // each lies on the slope as it fell
    const a = i * 2.39996 + .5 * any(i, 5), r = R * Math.sqrt((i + any(i, 6)) / N) * .99, x = sin(a) * r, z = cos(a) * r, e = .02, n = V((high(f, x - e, z) - high(f, x + e, z)) / (2 * e), 1, (high(f, x, z - e) - high(f, x, z + e)) / (2 * e)).normalize(), w = any(i, 1), v = any(i, 2); q.setFromUnitVectors(up, n); s.setFromEuler(new T.Euler((v - .5) * (hay ? .5 : .7), any(i, 3) * 2 * PI, (w - .5) * (hay ? .55 : .6))); q.multiply(s);
    const L = hay ? ball(1, 6, 3) : leaf(), e2 = .105 + .055 * w; if (hay) L.scale(.19 + .15 * w, .0115 + .006 * v, .0115 + .006 * v); else L.scale(e2, e2, e2 * (1 + .35 * v));
    L.applyQuaternion(q); add(B, L, blend(C[any(i, 4) * 5 | 0], C[any(i, 7) * 5 | 0], .4 * v), [x, high(f, x, z) + (hay ? .012 : .02), z]); if (i % 90 === 89) yield;
  }
  return done(B, d, g, { felt: 1, bump: .3 });
}

export class Den {
  constructor(d) {
    this.d = d; this.on = 0; this.mode = ''; this.at = ''; this.u = this.v = this.want = 0; this.far = null; this.heap = {}; this.k = 0; this.shake = 0; this.from = { x: 0, y: 0, z: 0, k: 1 }; this.bits = [];
    /* what he keeps below the ground must not show through the meadow, which is only a picture: this sheet draws nothing and hides him */
    const m = this.mask = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ colorWrite: false })); m.rotation.x = -PI / 2; m.renderOrder = -9; m.visible = false; d.scene.add(m);
  }
  /** The heap of this season, made before it is needed. */
  async ready() {
    const d = this.d, k = d.kind; if (!this.heap[k]) { const g = new T.Group(); g.visible = false; d.scene.add(g); const it = pile(d, g, k); let q; while (!(q = it.next()).done) await new Promise(f => setTimeout(f)); this.heap[k] = { g, m: q.value }; d.rays?.heed?.([g], 'heap', .5); }
    const L = this.heap[k]; if (this.bitsOf !== k) { this.bitsOf = k; for (const b of this.bits) d.scene.remove(b); const S = k === 'snow' ? ball(.075, 9, 7) : /spring|summer/.test(k) ? ball(1, 6, 3) : leaf(); if (k !== 'snow') { if (/spring|summer/.test(k)) S.scale(.24, .014, .014); else S.scale(.14, .14, .16); } const M = k === 'snow' ? [d.clay('#E7E8E9', { felt: .4 })] : (/spring|summer/.test(k) ? HAY : LEAF[k]).slice(0, 3).map(c => { const m = d.clay(c, { felt: 1 }); m.side = T.DoubleSide; return m; }); this.bits = [...Array(18)].map((_, i) => { const b = d.mesh(S, M[i % M.length], d.scene); b.visible = false; b.v = V(); b.life = 9; return b; }); }
    await d.ready?.(); return this;
  }
  /** Is the village behind free there, or does the family's tree stand in front of it? */
  clear(px) { const g = this.d.tree?.g; if (!g?.visible) return true; const at = x => (V(g.position.x + x, 1, g.position.z).project(this.d.cam).x + 1) / 2 * this.d.w; return px < at(-.62) - 12 || px > at(.62) + 12; }
  /** Where he can go at the moment. The tree of the holidays fills the left side, and an open fridge the right one. */
  get places() { const d = this.d; const here = d.house?.here; return ['low', 'top', 'post', ...here ? [] : ['heap'], ...d.yule ? [] : ['left'], ...d.fridge?.on ? [] : ['right'], ...this.far ? ['far'] : []]; }

  // ---------- one round ----------
  /** He shows how it is done: both hands before his eyes. */
  cover() { this.on = 1; this.mode = 'cover'; this.since = this.d.t; this.want = 0; this.go1(); }
  /** Your eyes are shut: he is at his place at once. */
  go(at, x = random()) { const d = this.d; this.on = 1; this.mode = 'hid'; this.at = at; this.since = d.t; this.u = this.v = this.want = 0; this.level = 0; this.next = 1.5; this.x = x; this.told = 0; this.k = at === 'heap' ? 1 : 0; d.look = null; d.petting = 0; this.go1(); }
  /** You have found him, or he gives up: out he comes, and home. */
  out(lost) { this.mode = 'out'; this.lost = lost; this.since = this.d.t; this.go1(); }
  /** The game is over. */
  over() { const d = this.d; this.on = 0; if (d.act?.name === 'hide') d.stop(); }
  go1() { const d = this.d; if (d.act?.name !== 'hide') d.do('hide'); else { d.act.t0 = d.t; d.act.mem = {}; } }
  /** Everything as before, wherever he was. */
  reset() { const d = this.d, gone = this.mode === 'hid'; d.sunk = d.tiny = 0; d.root.scale.setScalar(1); d.shade.visible = true; for (const k of ['px', 'uy', 'pz', 'rz', 'ry']) { d.s[k] = 0; d.v[k] = 0; } this.k = 0; this.mask.visible = false; d.place.U.uGap.value.w = 0; this.gap = 0; if (gone && !d.calm) { d.s.uy = 3.4; d.v.uy = -5; } /* called away from his hiding place, he drops in from above */ }

  /** Where something of him can be seen, in dots of the picture, and how near a finger has to come. */
  cue() {
    const d = this.d, z = this.from.z, k = dots(d, z), to = (x, y, w, r) => { const q = V(x, y, w).project(d.cam); return { x: (q.x + 1) / 2 * d.w, y: (1 - q.y) / 2 * d.h, r: max(46, r) }; };
    if (this.at === 'far') return { x: this.far.x, y: this.far.y - this.far.h * .5, r: 48 };
    if (this.at === 'low') { const q = to(this.from.x, this.from.y + ROOF - .45, z, .95 * k); q.y = min(q.y, d.h - 24); return q; }
    if (this.at === 'top') { const q = to(this.from.x, this.from.y + .4, z, .95 * k); q.y = max(q.y, 24); return q; }
    if (/left|right/.test(this.at)) { const q = to(this.from.x, 1.45, z, 1.45 * k); q.x = clamp(q.x, 0, d.w); return q; }
    if (this.at === 'heap') return to(this.from.x, .72, 0, 1.3 * k);
    return to(this.from.x, 1.45, z, 1.3 * k);
  }
  /** Where the cat would go to show it, and where it looks. */
  clue() { const d = this.d, S = d.sky, q = this.from; return { low: [q.x < -.35 ? q.x - .85 : max(q.x + .5, .8), 1.0, V(q.x, -1, 3), -.4], top: [q.x + .2, .95, V(q.x, 0, .9), .6], post: [d.yule ? -1.0 : -1.35, .8, V(AT[0], 0, d.yule ? -.8 : -.5), .15], heap: [q.x + R + .42, .62, V(q.x, 0, .2), .1], left: [S.left(.7) + .55, .9, V(-6, 0, -.4), .1], right: [S.right(.6) - .5, .6, V(6, 0, -.4), .1], far: [.95, .55, V(q.x, 0, -8), .1] }[this.at]; }

  /** How far he comes out: he peeks more often, and longer, the longer you look for him. */
  step(dt) {
    { const E = this.d.earth.value, q = AIR.uTint.value, g = (q.x + q.y + q.z) / 3; for (const c of 'xyz') WHITE.value[c] = mix(E[c], (q[c] + g) / 2, .6); }
    const d = this.d; if (!this.on && !this.live) return; const t = d.t - this.since, L = this.heap[d.kind]; this.live = this.on || this.bits.some(b => b.visible);
    if (this.mode === 'hid') { if (t > this.next) { this.want = 1; this.till = t + .8 + .35 * this.level; this.next = this.till + 2.7 - .5 * this.level + random() * 1.1; d.onHide?.('peek', this.from.x); } if (this.want && t > this.till) { this.want = 0; d.onHide?.('duck', this.from.x); } }
    { const n = max(1, Math.ceil(dt / .009)), h = dt / n; for (let i = 0; i < n; i++) { this.v += ((this.want - this.u) * 130 - this.v * 17) * h; this.u += this.v * h; } }
    this.shake = max(0, this.shake - dt * 2.4); if (L) { const on = this.k > .01; L.g.visible = on; if (on) { const j = this.shake, n = d.t; L.g.position.set(-.2, d.kind === 'snow' ? .06 : 0, -.05); L.g.rotation.set(.014 * sin(n * 31) * j, 0, .02 * sin(n * 37) * j); L.g.scale.set(1 + .04 * (1 - this.k), max(.01, this.k) * (1 + .02 * sin(n * 29) * j), 1 + .04 * (1 - this.k)); } }
    { const G = d.place.U.uGap.value, heap = this.on && this.at === 'heap' && this.mode !== 'cover'; if (heap) { G.x = -1.62; G.y = 1.2; G.z = -1.3; } if (heap || this.gap) G.w = this.gap = heap ? 1 : 0; } // under the heap nothing grows
    d.shade.visible = !(d.tiny || d.sunk > .05);
    for (const b of this.bits) if (b.visible) { b.life += dt; b.v.y -= (d.kind === 'snow' ? 7.5 : 4.2) * dt; if (d.kind !== 'snow') b.v.multiplyScalar(exp(-dt * 1.3)); b.position.addScaledVector(b.v, dt); b.rotation.x += dt * 5; b.rotation.z += dt * 3.4; const g = d.kind === 'snow' ? .12 : .02; if (b.position.y < g) { b.position.y = g; b.v.set(0, 0, 0); } b.scale.setScalar(max(.001, 1 - ss(1.1, 1.5, b.life))); if (b.life > 1.5) b.visible = false; }
  }
  /** What he lay in flies apart. */
  burst() { for (const [i, b] of this.bits.entries()) { const a = i / this.bits.length * 2 * PI; b.visible = true; b.life = 0; b.position.set(-.2 + sin(a) * .7, .8 + random() * .5, -.05 + cos(a) * .6); b.rotation.set(random() * 6, random() * 6, 0); b.v.set(sin(a) * (1.2 + random()), 2 + random() * 1.8, cos(a) * .9 + .5); } }

  // ---------- his poses ----------
  pose(p, d, a) {
    const t = d.t - this.since, q = this.from, u = this.u; p.alone = 1;
    if (this.mode === 'cover') { const e = ss(0, .3, t), w = .02 * sin(t * 5); d.sunk = d.tiny = 0; d.root.scale.setScalar(1); face(p, 'happy'); if (e > .55) { face(p, 'sleep'); const F = FACES.happy; p.mw = F.mw; p.mt = F.mt; p.mb = F.mb; } p.hx += .05 * e; p.ly = -1.6 * e; a.far = 0; p.elbow = .2 * e; /* soft arms, around his chin and before the glass; his eyes come down to them */ hands(p, [.24, 1.6 + w, 1.1 + d.front], [.24, 1.6 - w, 1.1 + d.front], e); p.bz = .03 * sin(t * 4) * e; return; }
    if (this.mode === 'stay') { d.sunk = d.tiny = 0; d.root.scale.setScalar(1); face(p, this.lost ? 'proud' : 'grin'); p.by += .03 * abs(sin(t * 5)) * (1 - ss(1, 1.6, t)); return; }
    if (this.mode === 'hid') { if (this.at !== 'low') a.far = 0; return this[{ heap: 'buried', far: 'distant' }[this.at] || this.at](p, d, t, u); }
    a.far = 0; if (this.mode === 'out') this.leave(p, d, t, a);
  }
  /** Behind the edge of the page: roof and chimney stand out; then two hands take hold of the edge, and he looks over it. */
  low(p, d, t, u) {
    const z = 2.15, X = mix(d.house?.here ? -.2 : -.85, .35, this.x), y = point(d, d.w / 2, d.h - (d.lip || 0), z).y, e = mix(.3, 1.43, u), top = ROOF - e; this.from = { x: X, y: y - top, z, k: 1 }; stand(d, p, X, y - top, z); fix(d, p, { rz: 0 }); p.ry = .1 * sin(t * .7); p.hz = .05 * sin(t * .9) * u;
    face(p, u > .15 ? 'open' : 'happy'); p.lx = .8 * sin(t * 2.6); p.ly = .2; p.hy += .12 * sin(t * 2.6); const f = .74 + d.front, h = point(d, d.w / 2, d.h - (d.lip || 0), z + f).y - (y - top) - UP + .035; if (d.act) d.act.far = u > .04 ? 4 : 0; hands(p, [.66, h, f], [.66, h, f], ss(.05, .35, u)); /* on the edge itself; his elbows open for it, but nobody sees that */
  }
  /** Beside the picture: an ear, then half a face. */
  left(p, d, t, u) { this.aside(p, d, t, u, -1); } right(p, d, t, u) { this.aside(p, d, t, u, 1); }
  aside(p, d, t, u, s) {
    const z = -.5, w = d.cut.wide || 0, xe = point(d, s < 0 ? 0 : d.w, d.h * .6, z).x, X = xe + s * (EAR + w - .17 - .5 * u - .05 * sin(t * 1.1)); this.from = { x: X, y: 0, z, k: 1 }; stand(d, p, X, .44 * sin(.27 * max(0, u)), z); fix(d, p, { rz: s * .27 * u }); p.ry = -s * .3; p.hy += -s * .12 * u;
    face(p, u > .15 ? 'open' : 'happy'); p.lx = -s * .7; const G = s > 0 ? 0 : 1, x = abs(X - xe) + .02, H1 = [x, 1.04, .5]; hands(p, G ? null : H1, G ? H1 : null, ss(.1, .5, u));
  }
  /** Above the picture: only two boots, and they cannot keep still. */
  top(p, d, t, u) {
    const z = .15, X = mix(-1.05, -.3, this.x), y = point(d, d.w / 2, (this.sat || 0) + 2, z).y - mix(.4, 1.02, u); this.from = { x: X, y, z, k: 1 }; stand(d, p, X, y, z); fix(d, p, { rz: .035 * sin(t * 1.9) }); p.kick = .5 + .5 * u; p.ry = .16 * sin(t * .8); p.alone = 1; face(p, 'grin'); hands(p, [.62, 1.2, .3], [.62, 1.2, .3], 1);
  }
  /** Behind the post, as thin as he can: if he cannot see you, you cannot see him. In the holidays the tree stands there, and he is one too. */
  post(p, d, t, u) {
    const yule = d.yule, X = AT[0] + (yule ? .3 : .06), z = yule ? -1.95 : -1.08 /* behind the grass there, not in it */; this.from = { x: X, y: 0, z, k: 1 }; stand(d, p, X, 0, z); fix(d, p, { rz: yule ? .02 * sin(t * 1.6) : 0 }); p.ry = .05; face(p, 'sleep'); p.mw = .5; p.bz = .006 * sin(t * 26) * (1 - u); p.sq = -.035; p.hx = -.05;
    if (yule) hands(p, [1.06, .74, .34], [1.06, .74, .34], 1); /* his arms are branches */ else hands(p, [.2, .92, .56 + d.front], [.2, .92, .56 + d.front], 1); if (u > .4) { face(p, 'open', ss(.4, .7, u)); p.lx = .6; }
  }
  /** In the heap: the chimney gives him away. */
  buried(p, d, t, u) {
    const X = -.2, sunk = mix(1.4, .28, u); this.from = { x: X, y: -sunk, z: -.05, k: 1 }; stand(d, p, X, -sunk, -.05); fix(d, p, { rz: 0 }); if (abs(this.v) > .6) this.shake = min(1, this.shake + .3); face(p, u > .25 ? 'open' : 'happy'); p.lx = .7 * sin(t * 2.4); p.hy += .1 * sin(t * 2.4); hands(p, [.5, .7, .3], [.5, .7, .3], 1); if (d.kind === 'snow') d.snowR = max(d.snowR, .55);
    const g = d.goal.z + .1, m = this.mask; m.visible = d.kind !== 'snow'; /* the snow hides him by itself */ m.scale.set(2.9, g + 1.35, 1); m.position.set(X, 0, (g - 1.35) / 2);
  }
  /** In the village: the smallest house of all, and the only one that waves. */
  distant(p, d, t, u) {
    const F = this.far, z = -2.7, P = point(d, F.x, F.y, z), k = F.h / (ROOF * dots(d, z)); this.from = { x: P.x, y: P.y, z, k }; stand(d, p, P.x, P.y, z); fix(d, p, { rz: 0 }); d.tiny = k; d.root.scale.setScalar(k); p.ry = -.12 + .2 * (1 - u); const b = sin(t * 12); face(p, u > .1 ? 'grin' : 'sleep'); p.by = .5 * abs(sin(t * 8)) * u; hands(p, null, [1.42 + .16 * b, 1.3 - .24 * b, .08], ss(.1, .4, u));
  }

  /** Back to his place. Every way leads around the post, the cat and what grows there. */
  leave(p, d, t, a) {
    const q = this.from, at = this.at, m = a.mem, say = (id, f) => once(d, id, f), land = () => { d.v.sq += 2.3; d.v.by = 0; d.onHide?.('land', d.s.px); if (d.kind === 'snow') d.puff && this.dust(d); }; face(p, t < .3 ? 'open' : 'grin'); if (t > .02) say('pop', () => d.onHide?.('pop', q.x)); let T1 = 1;
    const cheer = e => { const w = .06 * sin(t * 13); hands(p, [1.2, 1.28 + w, .4], [1.2, 1.28 - w, .4], e); p.blush = .6 * e; };
    if (at === 'low') { // up over the edge, high enough to clear it
      T1 = 1.05; const u = ss(0, .22, t), e = clamp((t - .3) / (T1 - .3)), y0 = q.y + .5 * u; stand(d, p, mix(q.x, 0, ss(0, 1, e)), mix(y0, 0, e) + 2.5 * 4 * e * (1 - e) * .55, mix(q.z, 0, ss(0, 1, e))); fix(d, p, { rz: 0 }); p.ry = .5 * sin(PI * e); hands(p, [1.2, 1.25, .35], [1.2, 1.25, .35], ss(.25, .45, t)); p.fl = p.fr = .14 * sin(PI * e);
    } else if (/left|right/.test(at)) { // from the left behind the lamp, from the right between the cat and the grass, his arms up in the air; the last bit is a hop over what grows there
      const s = at === 'left' ? -1 : 1, Z = s < 0 ? -1.22 : -.25, J = s < 0 ? -1.15 : .72, way = abs(q.x - J), R1 = .26 + min(1.35, way / 3.5), e = clamp((t - .26) / (R1 - .26)), j = clamp((t - R1) / .42), w = ss(0, .15, e) * (1 - ss(0, .25, j)), b = sin(t * 21); T1 = R1 + .42;
      const lean = .27 * max(0, this.u) * (1 - ss(0, .2, t)); stand(d, p, mix(mix(q.x, J, e), 0, j), .6 * 4 * j * (1 - j) + .44 * sin(lean), mix(mix(q.z, Z, ss(0, .4, e)), 0, ss(.12, .9, j))); fix(d, p, { rz: s * lean }); run(p, t, w); p.ry = mix(-s * .3, -s * .95, w) * (1 - ss(.2, .9, j)); hands(p, [1.12, 1.5 + .1 * b, .25], [1.12, 1.5 - .1 * b, .25], ss(.1, .3, t)); }
    else if (at === 'top') { T1 = .85; const e = clamp((t - .22) / (T1 - .22)); stand(d, p, mix(q.x, 0, e), q.y * (1 - e * e), mix(q.z, 0, e)); fix(d, p, { rz: 0 }); p.kick = 1 - e; hands(p, [1.1, 1.3, .2], [1.1, 1.3, .2], 1); face(p, e < .9 ? 'wide' : 'grin'); if (t > .22) say('fall', () => d.onHide?.('fall', q.x)); }
    else if (at === 'post') { T1 = 1.06; /* down on his knees, and one great leap over everything that stands there */ const e = clamp((t - .32) / (T1 - .32)), c = ss(0, .2, t) * (1 - ss(.28, .36, t)); stand(d, p, mix(q.x, 0, e), 1.05 * 4 * e * (1 - e), q.z * (1 - ss(.3, 1, e))); fix(d, p, { rz: -.16 * sin(PI * e) }); p.sq = .24 * c; p.ry = .5 * sin(PI * e); p.fl = .22 * sin(PI * e); p.fr = .1 * sin(PI * e); hands(p, [mix(1.1, 1.0, c), mix(1.5, .7, c), .2], [mix(1.1, 1.0, c), mix(1.5, .7, c), .2], ss(.05, .2, t)); }
    else if (at === 'heap') { T1 = .8; const e = clamp(t / T1); if (t > .06) say('burst', () => { this.burst(); d.onHide?.('burst', q.x); }); this.k = 1 - ss(.02, .42, t); const y = mix(q.y, 0, ss(0, .45, e)) + 1.0 * 4 * e * (1 - e) * ss(.1, .4, e); stand(d, p, mix(q.x, 0, e), y, mix(q.z, 0, e)); fix(d, p, { rz: 0 }); cheer(ss(.1, .3, t)); if (t > .4) this.mask.visible = false; }
    else { // all the way from the village, growing with every step
      T1 = 2.1; const e = clamp((t - .35) / (T1 - .35)), k = q.k * (1 / q.k) ** (e ** 1.15), w = ss(0, .08, e) * (1 - ss(.93, 1, e)), E1 = (k - q.k) / (1 - q.k); d.tiny = e < 1 ? k : 0; d.root.scale.setScalar(k); stand(d, p, mix(q.x, 0, mix(e, E1, .6)), q.y * (1 - mix(e, E1, .5)), mix(q.z, 0, mix(e, E1, .5))); fix(d, p, { rz: 0 }); run(p, t, w); p.ry = -.2 * w; hands(p, [1.25, 1.15 + .2 * sin(t * 21), .35], [1.25, 1.15 - .2 * sin(t * 21), .35], w); if (t > .35) say('run', () => d.onHide?.('run', q.x)); }
    if (t > T1) { say('home', () => { fix(d, p, { px: 0, uy: 0, pz: 0, rz: 0 }); d.sunk = d.tiny = 0; d.root.scale.setScalar(1); land(); d.onHide?.('home'); }); cheer(1 - ss(T1 + .7, T1 + 1, t)); if (t > T1 + 1.05) { this.mode = 'stay'; this.since = d.t; } }
  }
  dust(d) { d.sky?.dust?.(d.s.px, 6, .5); }
}

/** One endless move for the whole game; what he does in it is decided above. */
MOVES.hide = { start: () => 0, end: d => { const D = d.den; if (!D) return; D.reset(); D.mode = ''; if (D.on) { D.on = 0; d.onHide?.('off'); } }, f: (p, k, d, a) => d.den.pose(p, d, a) };
