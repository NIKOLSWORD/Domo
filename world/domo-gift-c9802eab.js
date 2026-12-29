// Five presents under the Christmas tree. Until New Year they only rattle; from the first of January on he opens them.
// When that is allowed, what has been opened and what is said about it: gifts.js. This file only shows it.
import * as T from './three-1cf3b209.js'; import { Domo } from './domo-c9802eab.js'; import { star } from './domo-yule-c9802eab.js';
import { clamp, mix, ss } from './domo-make-5bdda191.js';
import { AT, LOW, add as join, ball, done, pot, stickG, tube, snowAt } from './domo-place-c9802eab.js';
const { face, hands, once, MOVES, UP, V } = Domo.kit, { sin, cos, abs, max, min, PI, hypot, random, exp } = Math;
const add = (B, g, c, ...o) => join(B, g, Array.isArray(c) ? () => c : c, ...o);
const CREAM = '#F3E9D8', RED = '#B3262C', GOLD = '#D9A441', PAPER = '#F7F1E6';

/** Two loops, a knot and two tails. */
const bow = (B, y, c, k = 1) => { for (const s of [-1, 1]) { add(B, new T.TorusGeometry(.042, .0155, 8, 20), c, [s * .046 * k, y + .026 * k, .002], [.35, s * .5, s * .35], [k * 1.15, k * .74, k]); add(B, tube([[0, y + .012, .01], [s * .035 * k, y + .012, .035 * k], [s * .058 * k, y + .004, .075 * k]], .0115 * k, 8, 6), c); } add(B, ball(1, 14, 10), c, [0, y + .024 * k, .006], [0, 0, 0], [.024 * k, .021 * k, .022 * k]); };
/** Crumpled tissue paper: it lies under the lid and shows once the lid is gone. */
const tissue = (B, w, d, y, c = PAPER) => { const g = ball(1, 26, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), u = max(0, p.getY(i)), sq = max(abs(x), abs(z)) || 1, r = hypot(x, z) || 1, k = r / sq * .97 / max(1, (r / sq) ** .35), f = 1 + .3 * sin(9 * x + 4 * z) * cos(7 * z - 3 * x) + .16 * sin(17 * x - 11 * z); p.setXYZ(i, x * k * w, u * .045 * f, z * k * d); } g.computeVertexNormals(); add(B, g, c, [0, y, 0]); };
/** A box with its ribbon: w, h, d are half sizes. */
export const box = (kit, { w, h, d, paper, band, deco, round }) => { const b = pot(), l = pot(), top = 2 * h, L = .03, body = (B, y, H, e) => { if (round) { const g = new T.CylinderGeometry(w + e, w * (e ? 1 : .95) + e, 2 * H, 40, 1); add(B, g, paper, [0, y, 0]); } else add(B, kit.rbox(w + e, H, d + e, .018), paper, [0, y, 0]); }, cross = (B, y, H, e) => { if (round) return; const t = .026; add(B, kit.rbox(t, H + .003, d + e + .006, .006), band, [0, y, 0]); add(B, kit.rbox(w + e + .006, H + .003, t, .006), band, [0, y, 0]); };
  body(b, h - .004, h - .004, 0); cross(b, h - .004, h - .006, 0); tissue(b, w * .93, d * .93, top - .012); body(l, 0, L, .011); cross(l, 0, L, .011); deco?.(b, l, { top, L }); return [b, l]; };
const dot = (B, c, x, y, z, side, r = .017) => add(B, ball(1, 10, 8), c, [x, y, z], [0, 0, 0], side ? [.006, r, r] : [r, r, .006]);

/** Where each stands (measured from the foot of the tree), how it is turned, and what it looks like. */
export const SET = [
  { at: [.03, .47], turn: .16, w: .165, h: .13, d: .14, paper: RED, band: CREAM, deco: (b, l, { L }) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = (i - 1.5) * .083 + (j % 2 ? .02 : -.02), y = .045 + j * .075; if (abs(x) > .042) dot(b, CREAM, x, y, .141); if (i < 3 && abs((i - 1) * .08) > .03) dot(b, CREAM, .166, y, (i - 1) * .08, 1); } bow(l, L, CREAM, 1.35); } },
  { at: [-.2, .27], turn: -.2, w: .095, h: .19, d: .095, paper: CREAM, band: RED, deco: (b, l, { L }) => { for (const x of [-.068, -.045, .045, .068]) { add(b, ball(1, 8, 12), '#5E8252', [x, .19, .095], [0, 0, 0], [.006, .165, .004]); add(b, ball(1, 8, 12), '#5E8252', [.095, .19, x], [0, 0, 0], [.004, .165, .006]); } bow(l, L, RED, 1.05); } },
  { at: [.37, .43], turn: -.26, w: .165, h: .07, d: .12, paper: '#E27C2B', band: PAPER, deco: (b, l, { L }) => { for (const x of [-.105, .1]) { add(b, tube([[x - .032, .068, .121], [x - .008, .044, .122], [x + .036, .098, .121]], .0085, 10, 6), PAPER); } bow(l, L, PAPER, 1.2); } },
  { at: [-.13, .71], turn: .36, w: .085, h: .075, d: .085, paper: '#41668F', band: '#E9EEF3', deco: (b, l, { L }) => { for (const [x, y] of [[-.055, .04], [-.05, .105], [.052, .055], [.058, .115]]) { dot(b, '#F4F7FA', x, y, .086, 0, .012); dot(b, '#F4F7FA', .086, y, x, 1, .012); } bow(l, L, '#E9EEF3', .95); } },
  // the cat's own: a round box with ears and stripes
  { at: [.2, .73], turn: -.12, w: .1, h: .075, d: .1, round: 1, paper: '#E0954A', band: RED, deco: (b, l, { L }) => { for (const [a, y, c] of [[-.75, .1, '#B9672A'], [-.6, .055, '#B9672A'], [.75, .1, '#B9672A'], [.6, .055, '#B9672A'], [0, .115, '#B9672A']]) add(b, ball(1, 10, 6), c, [sin(a) * .0985, y, cos(a) * .0985], [0, a, 0], [.03, .008, .006]); for (const s of [-1, 1]) { add(l, new T.ConeGeometry(.036, .062, 18), '#E0954A', [s * .058, L + .022, 0], [0, 0, -s * .22], [1, 1, .62]); add(l, new T.ConeGeometry(.021, .04, 14), '#F2B9A6', [s * .057, L + .017, .014], [.12, 0, -s * .22], [1, 1, .5]); } for (const s of [-1, 1]) add(b, tube([[s * .012, .072, .0985], [s * .026, .063, .099], [s * .04, .072, .096]], .0035, 8, 5), '#4A2A1C'); add(b, ball(.0085, 8, 6), '#D9788A', [0, .08, .1]); } },
];

export class Gifts {
  /** In small steps, so that nothing on the page ever waits for it. */
  static *make(d, L) {
    const G = new Gifts(); G.d = d; G.L = L; G.t = 0; const g = G.g = new T.Group(); g.scale.setScalar(1 / LOW); L.g.add(g); G.all = []; /* the tree's foot is deep in the snow: they stand on top of it */
    for (const [i, is] of SET.entries()) { const o = new T.Group(), lid = new T.Group(), [b, l] = box(d.kit, is), x = is.at[0], z = is.at[1]; o.position.set(x, snowAt(AT[0] + x, AT[2] + z) - .006, z); o.rotation.y = is.turn; g.add(o); o.add(lid); lid.position.y = 2 * is.h; done(b, d, o, { gloss: .22, bump: .12 }); done(l, d, lid, { gloss: .22, bump: .12 }); G.all.push({ i, is, o, lid, y: o.position.y, a: 0, v: 0, b: 0, w: 0, u: 0, open: 0, out: 0 }); yield; }
    { const g2 = new T.BufferGeometry(), P = [], U = [], I = []; G.all.forEach(({ is, o }, i) => { const c = cos(is.turn), s = sin(is.turn), w = is.w * 1.75, h = is.d * 1.85; for (const [x, z] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { const X = x * w, Z = z * h, px = o.position.x + X * c + Z * s + .012, pz = o.position.z - X * s + Z * c + .02; P.push(px, snowAt(AT[0] + px, AT[2] + pz) + .012, pz); U.push((x + 1) / 2, (1 - z) / 2); } const q = i * 4; I.push(q, q + 1, q + 2, q, q + 2, q + 3); }); g2.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g2.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g2.setIndex(I); const m = d.mesh(g2, d.shade.material, g); m.renderOrder = 2; G.blots = { P: P.slice(), at: g2.attributes.position }; }
    G.glow = new T.Sprite(new T.SpriteMaterial({ map: d.kit.soft([[0, 'rgba(255,226,160,.95)'], [.3, 'rgba(255,196,104,.5)'], [1, 'rgba(255,170,70,0)']], 128), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); G.glow.renderOrder = 6; G.glow.visible = false; d.scene.add(G.glow); G.pr = []; return G;
  }
  get busy() { return this.all.some(q => abs(q.v) + abs(q.w) > .05 || q.u > 0); }
  /** Which ones are open already: their lids stand ajar. */
  set(open) { this.all.forEach((q, i) => { if (q.out) return; q.open = open.includes(i) ? 1 : 0; this.lie(q); }); this.d.dirty = true; }
  /** The lid of an open present stands on the rear edge of its box, `t` far open (radians), like the lid of a chest. */
  lie(q, t = q.open ? .62 : 0) { const { is, lid } = q; lid.visible = true; lid.position.set(0, 2 * is.h + (t ? .012 : 0) + is.d * sin(t), is.d * (cos(t) - 1)); lid.rotation.set(-t, 0, 0); }
  /** Where present i stands, in the world, and the shadow under it: gone while he holds it. */
  home(i) { const q = this.all[i]; return this.g.localToWorld(V(q.is.at[0], q.y, q.is.at[1])); }
  blot(i, k) { const { P, at } = this.blots; for (let j = i * 4; j < i * 4 + 4; j++) for (let c = 0; c < 3; c += 2) { const m = (P[i * 12 + c] + P[i * 12 + 6 + c]) / 2; at.array[j * 3 + c] = m + (P[j * 3 + c] - m) * k; } at.needsUpdate = true; }
  /** Present i somewhere else than in the pile: the middle of its floor in the world. */
  carry(i, at, x = 0, y = 0, z = 0) { const q = this.all[i]; q.out = 1; this.g.worldToLocal(q.o.position.copy(at)); q.o.rotation.set(x, y, z); }
  /** Back in its place. */
  back(i) { const q = this.all[i]; if (!q) return; q.out = 0; q.o.position.set(q.is.at[0], q.y, q.is.at[1]); q.o.rotation.set(0, q.is.turn, 0); this.blot(i, 1); this.lie(q); this.glow.visible = false; for (const p of this.pr) if (p) p.visible = false; }
  /** What is inside: a rocket, a letter, a gingerbread house, a lucky star, a ball of wool. */
  async prize(i) {
    if (this.pr[i]) return this.pr[i]; const d = this.d, g = this.pr[i] = new T.Group(); g.visible = false; d.scene.add(g); const B = pot();
    if (i === 0) { add(B, stickG(.052, .052, .17, 22), CREAM, [0, -.05, 0]); for (const y of [-.035, .045]) add(B, stickG(.0545, .0545, .03, 22), RED, [0, y, 0]); add(B, new T.ConeGeometry(.072, .1, 24), RED, [0, .165, 0]); add(B, ball(.014, 10, 8), GOLD, [0, .218, 0]); add(B, stickG(.0085, .0085, .3, 8), '#C99A5B', [.045, -.3, -.02]); add(B, star(.04, .02, .012), GOLD, [0, .03, .052]); }
    else if (i === 1) { add(B, d.kit.rbox(.165, .115, .012, .008), PAPER); for (const s of [-1, 1]) { add(B, tube([[s * .158, .108, .012], [s * .08, .045, .0145], [0, -.012, .0155]], .0032, 12, 5), '#D9C9AE'); add(B, tube([[s * .158, -.108, .012], [s * .06, -.02, .013]], .0024, 8, 5), '#E2D5BE'); } for (const s of [-1, 1]) add(B, ball(1, 14, 10), '#E8792B', [s * .0165, -.002, .019], [0, 0, s * -.7], [.0215, .031, .012]); }
    else if (i === 3) add(B, star(.15, .078, .06), '#F0B64E');
    else if (i === 2) { await d.taste('ginger'); const m = d.F.ginger?.stage[0]?.clone(); if (m) { m.visible = true; g.add(m); } }
    else { const S = await d.pal(), w = d.kitty?.wool?.g.clone(); if (w && S) { w.visible = true; w.position.set(0, 0, 0); w.scale.setScalar(1); g.add(w); } }
    if (!/2|4/.test(i)) done(B, d, g, { gloss: i === 3 ? .35 : .15, bump: .06 }); return g;
  }
  /** Which present is under the finger. */
  hit(px, py) { const d = this.d; if (!this.L.g.visible || d.away > .1) return -1; let best = -1, near = 1, top = -9; for (const q of this.all) { const p = q.o.localToWorld(V(0, q.is.h * 1.25, 0)).project(d.cam), k = d.h / 2 / Math.tan(12 * PI / 180) / max(.2, d.cam.position.z - AT[2] - q.is.at[1]), X = (p.x + 1) / 2 * d.w - px, Y = (1 - p.y) / 2 * d.h - py, rx = max(24, k * (q.is.w + .035)), ry = max(24, k * (q.is.h + .06)), e = hypot(X / rx, Y / ry); if (abs(X) < k * q.is.w && abs(Y) < k * q.is.h) { /* right on it: the one in front */ if (q.is.at[1] > top) { top = q.is.at[1]; best = q.i; } } else if (top < -8 && e < near) { near = e; best = q.i; } } return best; }
  /** It rattles: something inside knocks against its walls. */
  rattle(i, k = 1) { const q = this.all[i]; if (!q) return; q.u = .001; q.k = k; q.v += (random() < .5 ? -1 : 1) * 2.6 * k; q.w += 1.6 * k; this.d.onGift?.('rattle', i); }
  /** The middle of a present in the world, `y` above its lid. */
  spot(i, y = 0) { const q = this.all[i]; return q.o.localToWorld(V(0, 2 * q.is.h + y, 0)); }
  step(dt) {
    this.t += dt; for (const q of this.all) { if (q.out) continue; if (q.u > 0) { q.u += dt; const u = q.u, e = 1 - ss(.45, .8, u); if (e > 0) { q.v += sin(u * 47) * 62 * q.k * e * dt; q.w += cos(u * 39) * 40 * q.k * e * dt; } else q.u = 0; } const n = 2; for (let j = 0; j < n; j++) { const h = dt / n; q.v += (-420 * q.a - 13 * q.v) * h; q.a += q.v * h; q.w += (-380 * q.b - 14 * q.w) * h; q.b += q.w * h; } q.o.rotation.z = clamp(q.a, -.22, .22); q.o.position.y = q.y + max(0, q.b) * .5 + abs(q.a) * q.is.w * .6; q.o.rotation.y = q.is.turn + clamp(q.a, -.2, .2) * .5; }
  }
}

// ---------- his moves with them ----------
const HAND = .098, HAD = 1.4; // from the wall of a box to the middle of his hand; when he has it
/** His long arm fetches present i out of the pile by its bow, and both his hands take it; later it goes back the same way (`back`: when that begins). Gives how far it has come and where its floor belongs while he holds it. */
const haul = (p, k, d, a, { x = 0, y = .56, back, tip = 0, sway = 0 }) => {
  const G = d.gifts, i = a.opt.i, q = G.all[i], { w, h } = q.is, F = d.front, A = G.home(i), here = d.body.localToWorld(V(x, y - h, .82 + F)), to = clamp((k - .78) / (HAD - .78 - .04)), fro = clamp((k - back) / .62), t = fro > 0 ? 1 - fro : to, e = t * t * (3 - 2 * t), v = A.clone().lerp(here, e); v.y += .36 * 4 * e * (1 - e); v.z += .16 * 4 * e * (1 - e);
  const reach = ss(.26, .6, k) * (1 - ss(back + .72, back + 1.05, k)), look = v.clone(); d.body.worldToLocal(look); if (k > .78 && k < back + .62) { G.carry(i, v, 0, mix(q.is.turn, -.1, e), tip * e); G.blot(i, max(0, 1 - e * 2.5)); } else if (q.out && k >= back + .62) { G.back(i); q.w -= 1.1; }
  // the left hand: out to the bow, then along with it, on its wall once it is here
  const top = V(-.03, 2 * h + (q.open ? -.03 : .075), .02), side = V(-(w + HAND), h, 0), g = d.grips[0] || (d.grips[0] = { k: 0, at: V() }), hold = k > .26 && k < back + .74; if (!g.at) g.at = V();
  if (k > .26 && k < .78) { if (!a.mem.from) { d.root.updateMatrixWorld(true); a.mem.from = d.body.localToWorld(d.arms[0].hand.clone()); } const u = clamp((k - .28) / .34), b = u < 1 ? 1 + 2.3 * (u - 1) ** 3 + 1.3 * (u - 1) ** 2 : 1; g.at.copy(a.mem.from).lerp(A.clone().add(top), b); g.k = g.on = 1; }
  else if (hold && e < .999) { const c = ss(.25, .95, e); g.at.copy(v).add(top.lerp(side, c)); g.k = g.on = 1; if (k >= back + .62) g.at.copy(A).add(V(-.03, 2 * h + .075 + .1 * ss(back + .62, back + .74, k), .02)); }
  else g.on = 0;
  const both = ss(.45, 1, e), X = w + HAND, hx = [X - x, X + x]; hands(p, [hx[0], y - UP, .8], [hx[1], y - UP, .8], both); if (e > .999) p.palm = 0;
  p.ry = mix(-.16, -.4, reach * (1 - e)); p.bz += (.06 * ss(.28, .5, k) * (1 - ss(.78, 1.1, k)) + .05 * ss(back + .1, back + .5, k) * (1 - ss(back + .7, back + 1, k))); const n = reach * (1 - .85 * ss(.7, 1, e)); p.hy += clamp(look.x * .34, -.4, .4) * n; p.lx = clamp(look.x * .8, -1, 1) * n; p.ly = clamp((look.y - 1.15) * .9, -.8, .8) * n; p.hx += .1 * n;
  if (k > .64) once(d, 'grab', () => { q.w += .5; d.v.sq += .8; d.onGift?.('grab', i); }); if (k > HAD - .03) once(d, 'got', () => { d.v.sq += 2.2; d.v.by -= .5; }); if (k > back + .62) once(d, 'down', () => { d.onGift?.('down', i); d.v.sq += .7; });
  return { e, here, q, i, look };
};
/** Before New Year: he shakes it by his ear, thinks, says what it could be, and puts it back. Not yet! */
MOVES.guess = {
  d: 6.3, long: 1.1, far: 8, only: 0, start: d => { d.idle = null; }, end: (d, a) => d.gifts?.back(a.opt.i),
  f(p, k, d, a) {
    if (!d.gifts) return d.stop(); const ear = ss(1.5, 1.72, k) * (1 - ss(2.66, 2.92, k)), q = [1.74, 2.1, 2.42].reduce((s, t) => s + ss(t, t + .05, k) * (1 - ss(t + .2, t + .27, k)), 0), r = sin(k * 43) * q, BACK = 3.75; haul(p, k, d, a, { x: -.3 * ear + .05 * r, y: mix(.56, .73, ear), back: BACK, tip: .2 * r - .1 * ear });
    if (k < .7) face(p, 'open'); else if (k < 2.74) face(p, ear > .5 ? 'focus' : 'happy'); [1.74, 2.1, 2.42].forEach((t, j) => k > t && once(d, 'r' + j, () => d.onGift?.('rattle', a.opt.i)));
    p.hz += .2 * ear + .03 * r; p.hy -= .1 * ear; p.lx = mix(p.lx || 0, -.5, ear); p.ly = mix(p.ly || 0, -.3, ear); p.bx += .03 * ear;
    const th = ss(2.72, 2.95, k) * (1 - ss(BACK - .1, BACK + .12, k)); if (th > 0) { face(p, 'ponder', th); p.hz -= .09 * th; p.lx = mix(p.lx || 0, .5, th); p.ly = mix(p.ly || 0, .75, th); p.hx -= .06 * th; } if (k > 2.78) once(d, 'guess', () => d.onGift?.('guess', a.opt.i));
    // one finger to and fro, as far as a round hand can do that
    a.far = k > HAD && k < BACK || k > 4.55 ? 0 : 8; /* in front of him the elbow is shut */ const no = ss(4.62, 4.86, k) * (1 - ss(5.85, 6.2, k)), s = sin((k - 4.7) * 9.5); if (k > 4.4) { face(p, 'grin', ss(4.4, 4.6, k)); hands(p, null, [.86 + .13 * s, 1.02, .5], no); p.hz += -.05 * s * no; p.hy += .07 * s * no; } if (k > 4.74) once(d, 'no', () => d.onGift?.('no', a.opt.i));
  } };
/** From the first of January: the lid flies back to the pile, light comes out, and then what was inside. */
const POP = 2.12, BYE = 4.5;
MOVES.gift = {
  d: 6.4, long: 1.1, far: 8, only: 0, start: d => { d.idle = null; }, end: (d, a) => { const G = d.gifts; if (!G) return; if (a.mem.pop) G.all[a.opt.i].open = 1; G.back(a.opt.i); },
  f(p, k, d, a) {
    const G = d.gifts, m = a.mem, i = a.opt.i; if (!G) return d.stop(); const full = ss(1.5, POP, k) * (1 - ss(POP, POP + .1, k)), after = ss(POP, POP + .28, k), low = after * (1 - ss(BYE - .3, BYE, k)), r = sin(k * 46) * full, F = d.front, { e, here, q } = haul(p, k, d, a, { x: .02 * r, y: .56 + .05 * full - .14 * low, back: BYE, tip: .07 * r }), { w, h, d: deep } = q.is;
    const s = 1 + .07 * full + .14 * max(0, 1 - abs(k - POP - .06) / .16); if (q.out) q.o.scale.set(s, 1 + .05 * full - .16 * max(0, 1 - abs(k - POP - .05) / .14), s); else q.o.scale.setScalar(1);
    if (k > POP) once(d, 'pop', () => { m.pop = 1; q.open = 1; m.lid = q.lid.getWorldPosition(V()); const c = m.lid; d.conf.visible = true; d.confT = d.t; d.cf.forEach(b => { const n = random() * 6.3, v = .3 + random() * 1.15; b.p.set(c.x + (random() - .5) * w, c.y + .05, c.z + (random() - .5) * deep); b.v.set((random() < .5 ? -1 : 1) * (1.05 + v), 1.2 + random() * 1.7, .3 + sin(n) * v * .6); }); d.v.sq -= 2.8; d.shine(); d.onGift?.('open', i); });
    if (m.pop) { // the lid turns over in the air, out to the side so that nothing hides his face, and comes to rest on the rear edge of its box
      const u = clamp((k - POP) / .74), L = q.lid, wide = 1.02 - .4 * ss(BYE + .1, BYE + .62, k); G.lie(q, wide); if (u < 1) { const f = 4 * u * (1 - u); L.position.lerp(V(0, 2 * h, 0), 1 - ss(.35, 1, u)); L.position.x -= .5 * f; L.position.y += .42 * f + .1 * u * (1 - u); L.position.z += .1 * f; L.rotation.set(-wide * ss(.3, 1, u) - 2 * PI * u, 0, .5 * f); } else once(d, 'lid', () => { d.v.sq += .5; d.onGift?.('lid', i); }); if (!q.out) G.lie(q); }
    // what was inside
    const P = G.pr[i], u = ss(POP + .05, POP + .6, k), back = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2, gone = ss(BYE - .42, BYE - .02, k); if (P) { P.visible = m.pop && gone < 1; const up = i === 0 || i === 3, y = mix(.5, .84 + [0, .01, .05, .02, .01][i], back) + .014 * sin(k * 3), v = d.body.localToWorld(V(.012 * sin(k * 2), y, .9 + F)); if (up) v.y += 3.4 * gone * gone; else if (i === 1) v.z += 1.1 * gone; P.position.copy(v); const S = [1, 1, 1.12, 1, .95][i]; P.scale.setScalar(max(.001, S * min(1.06, back) * (i === 1 ? 1 + .3 * gone : up ? 1 : 1 - gone))); P.rotation.set(i === 2 ? -.04 : .02, i === 3 ? .8 * sin(k * 2.2) + 9 * gone : .16 * sin(k * 1.7), .05 * sin(k * 2.4)); if (k > BYE - .42) once(d, 'prize', () => d.onGift?.('prize', i, P.position.clone())); }
    const g = G.glow, glow = (.35 + .75 * (1 - ss(POP, POP + .8, k)) + .05 * sin(k * 7)) * (m.pop ? 1 : 0) * (1 - ss(BYE - .4, BYE, k)) + .16 * full; g.visible = glow > .01; g.position.copy(here).add(V(0, 2 * h + .06, .02)); g.scale.set(.95 + .5 * (1 - ss(POP, POP + .8, k)), .8 + .5 * (1 - ss(POP, POP + .8, k)), 1); g.material.opacity = min(1, glow);
    const joy = ss(POP + .35, POP + .55, k); face(p, k < .7 ? 'open' : k < 1.5 ? 'happy' : !joy ? k < POP - .05 ? 'focus' : 'wide' : 'grin'); if (joy) once(d, 'joy', () => { d.v.by = 2; d.v.sq -= .8; d.hearts(4, .8); }); p.blush = max(p.blush || 0, .75 * joy); if (e > .95) { p.ly = mix(-.55, -.25, joy); p.hx += .05 * (1 - joy); p.hz = .05 * sin(k * 3.1) * joy; } p.hx -= .1 * max(0, 1 - abs(k - POP - .1) / .2);
    a.far = k > HAD && k < BYE || k > 5.35 ? 0 : 8; if (k > 5.4) { const c = up2(k, 5.35, 6.3); hands(p, [.66, .92, .42], [.66, .92, .42], c); p.by += .05 * abs(sin((k - 5.4) * 8)) * c; }
  } };
const up2 = (k, a, b) => ss(a, a + .25, k) * (1 - ss(b - .28, b, k));
