// The cat at play. It chases a ball of wool or a little light, drinks milk, takes a fish from Domo's hand, is stroked and cuddled;
// and when nobody wants anything of it, it washes, stretches, chases its tail and naps, as cats do.
import * as T from './three-1cf3b209.js';
import { Domo } from './domo-c9802eab.js';
import { skull } from './domo-cat-c9802eab.js';
import { AT, pot, add, done, ball, snowAt } from './domo-place-c9802eab.js';
import { piece } from './domo-pal-c9802eab.js';
import { clamp, mix, ss, smin, smax, hex, blend, stick, dots } from './domo-make-5bdda191.js';
const { sin, cos, abs, max, min, PI, hypot, atan2, exp, random, sqrt, sign } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const { face, hands, once, long, MOVES, UP } = Domo.kit;
const WHO = /^(wx|change|which|slide|fish|cuddle|oof|pat|kitchen|hug|sendhug|bringbox|sendbox)$/, R = .15, far = (a, b) => hypot(a.x - b.x, a.z - b.z), toward = (a, b) => atan2(b.x - a.x, b.z - a.z), hop = u => 4 * u * (1 - u);
/** How much more room his costume takes. */
export const girth = d => .9 * (d.cut.wide || 0) + .5 * (d.cut.front || 0);
/** How far out the cat's face lies at a point. */
const front = (x, y) => { let a = 0, b = .5; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; skull(x, y, m) < 0 ? a = m : b = m; } return a; };

// ---------- the ball of wool, and the thread that it leaves behind ----------
const N = 40, SIDE = 5;
class Wool {
  constructor(d, S) {
    this.d = d; this.S = S; this.p = V(.75, R, 1.02); this.v = V(); this.q = new T.Quaternion(); this.k = 0; this.on = 0; this.path = []; this.held = null; this.to = null; const g = this.g = new T.Group(), B = pot(); g.visible = false; d.scene.add(g); add(B, ball(R * .93, 20, 14), '#9E2B36');
    /* wound like the real thing: one layer all around, and three bands of thread across it, each lying over the last */
    [[[.25, .35, 0], 9, .026, -.019], [[1.45, .2, .8], 6, .0262, -.0085], [[.7, 1.3, .2], 5, .0262, .0005], [[2.5, .75, .9], 4, .0262, .009]].forEach(([rot, n, gap, up], j) => { for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * gap, t = new T.TorusGeometry(sqrt(R * R - o * o) + up, .0142, 6, 34); t.translate(0, 0, o); add(B, t, blend(hex('#C43B45'), hex('#E0685F'), (i % 2 ? .12 : .42) + j * .1).reduce((s, v) => s + (v | 0).toString(16).padStart(2, '0'), '#'), [0, 0, 0], rot); } }); this.m = done(B, d, g, { felt: 1, bump: .25, haze: 1 });
    const n = N * SIDE, idx = [], t = this.t = new T.BufferGeometry(); for (let j = 0; j < N - 1; j++) for (let i = 0; i < SIDE; i++) { const a = j * SIDE + i, b = j * SIDE + (i + 1) % SIDE; idx.push(a, b, a + SIDE, b, b + SIDE, a + SIDE); } t.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); t.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3)); t.setIndex(idx); this.thread = d.mesh(t, d.clay('#CF4A50', { felt: 1, haze: 1 }), d.scene); this.thread.frustumCulled = false; this.thread.visible = false;
    this.shade = d.mesh(new T.PlaneGeometry(1, 1), d.shade.material, d.scene); this.shade.rotation.x = -PI / 2; this.shade.renderOrder = 2; this.shade.visible = false;
  }
  low(x, z) { return this.d.kind === 'snow' ? snowAt(x, z) - .015 : 0; }
  /** It hops from its tile over the edge of the page into the snow, or is thrown in from the front. */
  lay(tile) {
    this.on = 1; this.held = this.to = this.fly = null; this.path = []; this.still = 0; const d = this.d, O = d.out, e = O && !d.calm && tile?.querySelector('i')?.getBoundingClientRect(); if (!e?.height) { this.p.set(this.S.right(1) - .2, 1.1, 1.02); this.v.set(-2.1, .6, -.1); return; }
    const v = d.canvas.getBoundingClientRect(), z = d.cam.position.z * .36, a = O.at(e.left + e.width / 2 - v.left, e.top + e.height / 2 - v.top, z), b = V(clamp(a.x * 1.2, -.1, .5), 0, 1.04); b.y = this.low(b.x, b.z) + R; this.fly = { t: 0, a, b, c: V(mix(a.x, b.x, .6), b.y + 2.1, 1.9), s: e.height * .74 / O.dots(z) / (2 * R) }; this.k = 1; this.p.copy(a); this.g.position.copy(a); this.g.scale.setScalar(this.fly.s); this.g.visible = true; O.high = 0; O.take(this.g, R * 1.15, tile.closest('.care'));
  }
  away() { this.on = 0; this.held = this.to = this.fly = null; }
  /** The finger pushes it, holds it, lets it fly. */
  push(x, z, v = 2.6) { const a = atan2(x - this.p.x, z - this.p.z), D = hypot(x - this.p.x, z - this.p.z); v = min(v, .7 + D * 1.7); this.v.set(sin(a) * v, .5 + v * .22, cos(a) * v); this.still = 0; }
  step(dt) {
    this.k += ((this.on ? 1 : 0) - this.k) * (1 - exp(-dt * 9)); const see = this.g.visible = this.thread.visible = this.shade.visible = this.k > .02; if (!see) { this.path = []; return; } const { p, v, d, S } = this, n = 1 + (dt / .01 | 0), h = dt / n;
    if (this.fly) { const F = this.fly, u = min(1, (F.t += dt) / .62), w = 1 - u; p.set(w * w * F.a.x + 2 * u * w * F.c.x + u * u * F.b.x, w * w * F.a.y + 2 * u * w * F.c.y + u * u * F.b.y, w * w * F.a.z + 2 * u * w * F.c.z + u * u * F.b.z); this.q.premultiply(Q.setFromAxisAngle(AX.set(-1, 0, .3).normalize(), dt * 9)); if (d.out) d.out.high = max(0, min(1, u * 3.4)); this.g.position.copy(p); this.g.quaternion.copy(this.q); this.g.scale.setScalar(mix(F.s, 1, u)); this.thread.visible = false; { const y = this.low(p.x, p.z), k = ss(.45, 1, u) * (1 - .3 * min(1, p.y - y)); this.shade.visible = k > .02; this.shade.position.set(p.x, y + .016, p.z + .02); this.shade.scale.set(R * 4.6 * k, R * 3.2 * k, 1); } if (u === 1) { this.fly = null; v.set((F.b.x - F.c.x) * 1.1 - .9, -3.4, -1.1); } return; }
    for (let i = 0; i < n; i++) {
      const y0 = this.low(p.x, p.z) + R; if (this.held) { const H = this.held(); v.subVectors(H, p).multiplyScalar(22); } else if (this.to) { v.x = clamp((this.to.x - p.x) * 13, -6, 6); v.z = clamp((this.to.z - p.z) * 13, -6, 6); v.y = clamp((this.to.y - p.y) * 13, -6, 6); } else { v.y -= 9.5 * h; const f = p.y < y0 + .02 ? exp(-1.25 * h) : 1; v.x *= f; v.z *= f; }
      const x0 = p.x, z0 = p.z; p.addScaledVector(v, h); if (!this.held) { if (p.y < y0) { p.y = y0; if (v.y < -.6) { v.y *= -.42; this.S.mind.tell('bump', p.x, min(1, -v.y)); } else v.y = 0; } this.wall(); } const a = hypot(p.x - x0, p.z - z0); if (a > 1e-5) this.q.premultiply(Q.setFromAxisAngle(AX.set(p.z - z0, 0, x0 - p.x).normalize(), a / R));
    }
    const s = hypot(v.x, v.z); if (!this.held && !this.to && s < .05 && p.y < this.low(p.x, p.z) + R + .02) { v.x = v.z = 0; this.still = (this.still || 0) + dt; } else this.still = 0; this.g.position.copy(p); this.g.quaternion.copy(this.q); this.g.scale.setScalar(max(.02, this.k)); const lift = max(0, p.y - this.low(p.x, p.z) - R); this.shade.position.set(p.x, this.low(p.x, p.z) + .016, p.z + .02); const w = R * 4.6 * this.k * (1 + lift * .5); this.shade.scale.set(w, w * .7, 1); this.lace();
  }
  /** Domo's feet, the cat's playground, the edges of the picture. */
  wall() { const { p, v } = this, q = this.S.mind.keep(W1.copy(p), R), dx = q.x - p.x, dz = q.z - p.z, D = hypot(dx, dz); if (D < 1e-4) return; const nx = dx / D, nz = dz / D, vn = v.x * nx + v.z * nz; p.x = q.x; p.z = q.z; if (vn < 0) { v.x -= 1.6 * vn * nx; v.z -= 1.6 * vn * nz; if (vn < -.7) this.S.mind.tell('bump', p.x, .5); } }
  /** The thread lies where the ball has rolled, a little slack. */
  lace() {
    const L = this.path, p = this.p, l = L[L.length - 1]; if (!l || far(l, p) > .05) { L.push({ x: p.x, z: p.z, y: max(0, p.y - R - this.low(p.x, p.z)) }); if (L.length > N - 1) L.shift(); } for (const q of L) q.y *= .8; const G = this.t.attributes, P = G.position.array, M = G.normal.array, n = L.length;
    for (let j = 0; j < N; j++) { const i = min(j, n - 1), q = j < n ? L[i] : p, a = L[max(0, i - 1)], b = L[min(n - 1, i + 1)], tx = b.x - a.x, tz = b.z - a.z, l = hypot(tx, tz) || 1, w = .03 * sin((l0(q) + i) * .9) * ss(0, 5, n - i) * ss(-1, 4, i), x = q.x - tz / l * w, z = q.z + tx / l * w, y = this.low(x, z) + .012 + (j < n ? q.y : p.y - R - this.low(p.x, p.z)), r = .0095 * this.k; for (let s = 0; s < SIDE; s++) { const c = cos(s / SIDE * 2 * PI), m = sin(s / SIDE * 2 * PI), k = (j * SIDE + s) * 3; M[k] = -tz / l * c; M[k + 1] = m; M[k + 2] = tx / l * c; P[k] = x + M[k] * r; P[k + 1] = y + m * r; P[k + 2] = z + M[k + 2] * r; } }
    G.position.needsUpdate = G.normal.needsUpdate = true; }
  hit(px, py) { return this.on && near(this.d, px, py, this.p, R) < 1; }
}
const Q = new T.Quaternion(), AX = V(), W1 = V(), l0 = q => q.x * 7 + q.z * 5;
/** How near a finger is to something, 1 at its edge (never smaller than a fingertip). */
const near = (d, px, py, at, r) => { const p = V().copy(at).project(d.cam), k = d.h / 2 / Math.tan(12 * PI / 180) / max(.2, d.cam.position.z - at.z); return hypot((p.x + 1) / 2 * d.w - px, (1 - p.y) / 2 * d.h - py) / max(34, r * k * 1.35); };

// ---------- the little light ----------
class Glow {
  constructor(d, S) {
    this.d = d; this.S = S; this.p = V(1, 1.2, 1); this.v = V(); this.k = 0; this.on = 0; this.t = 0; this.to = null; this.free = 0; this.hid = 0; const soft = (L, n) => d.kit.soft(L, n), spot = (L, order, n = 96) => { const m = new T.Sprite(new T.SpriteMaterial({ map: soft(L, n), transparent: true, depthWrite: false, depthTest: false })); m.renderOrder = order; m.visible = false; d.scene.add(m); return m; };
    this.halo = spot([[0, 'rgba(255,206,92,.62)'], [.3, 'rgba(255,178,50,.34)'], [1, 'rgba(255,170,40,0)']], 7, 128); this.core = spot([[0, 'rgba(255,255,250,1)'], [.3, 'rgba(255,246,196,1)'], [.52, 'rgba(255,208,84,.95)'], [.8, 'rgba(255,170,40,.35)'], [1, 'rgba(255,160,30,0)']], 9); this.tail = Array.from({ length: 9 }, () => spot([[0, 'rgba(255,240,180,.95)'], [.4, 'rgba(255,205,90,.6)'], [1, 'rgba(255,170,40,0)']], 8, 32)); this.was = [];
    this.pool = d.mesh(new T.PlaneGeometry(1, 1), d.kit.flat({ map: soft([[0, 'rgba(255,224,130,.8)'], [.4, 'rgba(255,196,80,.34)'], [1, 'rgba(255,180,60,0)']], 128) }), d.scene); this.pool.rotation.x = -PI / 2; this.pool.renderOrder = 3; this.pool.visible = false;
  }
  /** A small brown body with two wings; what shines is its tail. */
  bug() { const d = this.d, g = this.b = new T.Group(), B = pot(); d.scene.add(g); add(B, new T.SphereGeometry(1, 14, 10).scale(.036, .034, .052), '#5B3A2A', [0, .006, .01]); add(B, new T.SphereGeometry(1, 12, 9).scale(.027, .026, .025), '#3B2620', [0, .012, .062]); this.lamp = d.mesh(new T.SphereGeometry(1, 14, 10).scale(.031, .029, .036), d.kit.flat({ color: '#FFE27A' }), g, [0, .001, -.03]); for (const s of [-1, 1]) add(B, new T.TubeGeometry(new T.CatmullRomCurve3([V(s * .01, .03, .07), V(s * .024, .062, .09), V(s * .04, .072, .112)]), 6, .0042, 5), '#3B2620'); done(B, d, g, { gloss: .5 }); const w = new T.CircleGeometry(1, 18); w.scale(.062, .034, 1); w.translate(.05, 0, 0); this.w = [-1, 1].map(s => { const m = d.mesh(w, d.kit.flat({ color: '#FFF6DC', opacity: .72 }), g, [s * .012, .034, 0]); m.material.side = T.DoubleSide; m.rotation.set(-1.2, 0, 0); m.scale.x = s; m.renderOrder = 10; return m; }); g.traverse(m => { if (m.isMesh && m.renderOrder < 10) m.renderOrder = 10; }); return g; }
  lay() { this.on = 1; this.p.set(this.S.left(1) + .3, 2.3, 1); this.v.set(0, 0, 0); this.free = 9; this.hid = 0; this.next = 0; this.to = null; }
  away() { this.on = 0; this.to = null; }
  /** Left alone it wanders, rests on the grass, and now and then lands on Domo. */
  roam(dt) { this.next -= dt; if (this.next <= 0 || !this.aim) { const L = this.S.left(1) + .7, H = this.S.right(1) - .5, r = random(), d = this.d; this.aim = this.fled || r < .5 ? V(mix(max(L, -1.5), H, random()), .09, .95 + .22 * random()) : r < .72 && !d.act ? V(d.s.px + .16 * (random() - .5), random() < .5 ? .62 : 1.42, 1) : V(mix(L, H, random()), .7 + random() * .9, 1); this.next = this.fled ? 1.5 : 2.2 + random() * 2.4; this.fled = 0; } return this.aim; }
  step(dt) {
    this.k += ((this.on ? 1 : 0) - this.k) * (1 - exp(-dt * 7)); const see = this.k > .02; for (const m of [this.halo, this.core, this.pool, ...this.tail]) m.visible = see; if (this.b) this.b.visible = see; if (!see) return; const g0 = this.b || this.bug(); const t = this.t += dt, { p, v, d, S } = this; this.free = this.to ? 0 : this.free + dt; const go = this.to || (this.free > 1.6 && !this.hid && !d.calm ? this.roam(dt) : null);
    if (go && !this.hid) { const w = this.to ? 170 : 26, c = this.to ? 21 : 7.5; v.x += ((go.x - p.x) * w - v.x * c) * dt; v.y += ((go.y - p.y) * w - v.y * c) * dt; v.z += ((go.z - p.z) * w - v.z * c) * dt; } else v.multiplyScalar(exp(-6 * dt)); const top = hypot(v.x, v.y, v.z), cap = this.to ? 11 : 3.4; if (top > cap) v.multiplyScalar(cap / top); p.addScaledVector(v, dt); const g = S.mind.wool.low(p.x, p.z); p.y = max(g + .07, p.y);
    this.speed = hypot(v.x, v.y, v.z); this.rest = this.speed < .35 ? (this.rest || 0) + dt : 0; const on = this.k * (1 - .82 * this.hid), b = .9 + .1 * sin(t * 9) + .05 * sin(t * 23), x = p.x + .018 * sin(t * 5.1), y = p.y + .022 * sin(t * 6.7) * (1 - this.hid), z = p.z;
    this.core.position.set(x, y, z); this.core.scale.setScalar(.33 * b * (.35 + .65 * on)); this.core.material.opacity = on; this.halo.position.set(x, y, z - .02); this.halo.scale.setScalar(1.35 * b * (.5 + .5 * on)); this.halo.material.opacity = on * (d.night ? 1 : .8); const h = clamp(1 - (p.y - g) / 1.3); this.pool.position.set(x, g + .02, z); this.pool.scale.set(1.15 * (1.4 - .4 * h), .62 * (1.4 - .4 * h), 1); this.pool.material.opacity = h * h * on * (d.night ? .95 : .7);
    { const q = clamp(hypot(v.x, v.z) * 1.4), to = q > .1 ? atan2(v.x, v.z + .35) : .35; this.dir = (this.dir ?? 0) + clamp(to - (this.dir ?? 0), -9 * dt, 9 * dt); g0.position.set(x - .01, y + .03, z + .05); g0.rotation.set(-.25 - .2 * q, this.dir, 0); g0.scale.setScalar(this.k * (1 - .7 * this.hid) * 1.15); this.w.forEach((m, i) => { m.rotation.y = (i ? 1 : -1) * (.15 + .75 * abs(sin(t * 47))) * (1 - .8 * this.hid); }); }
    this.was.unshift([x, y, z]); if (this.was.length > 40) this.was.pop(); this.tail.forEach((m, i) => { const q = this.was[min(this.was.length - 1, (i + 1) * 4)], k = 1 - i / 9; m.position.set(q[0] + .02 * sin(t * 7 + i * 2), q[1] - .012 * i, q[2] - .03); m.scale.setScalar(.13 * k); m.material.opacity = on * k * .8 * ss(.02, .2, hypot(q[0] - x, q[1] - y)); });
  }
}

// ---------- milk and fish ----------
const BOWL = [[0, .012], [.1, .012], [.118, 0], [.128, .012], [.15, .05], [.1525, .056], [.1535, .0575], [.162, .0785], [.163, .08], [.172, .102], [.178, .112], [.17, .118], [.158, .106], [.138, .055], [.12, .028], [0, .022]];
const lathe = (L, n) => new T.LatheGeometry(L.map(([x, y]) => new T.Vector2(x, y)), n);
const FISH = { g: '#8FB0BC', b: '#DCE6E4', f: '#6E93A3' };

// ---------- the cat's own mind: one thing after the other, each written as it happens ----------
export class Kitty {
  constructor(d, S) { this.d = d; this.S = S; this.c = S.cat; this.co = null; this.name = ''; this.toy = ''; this.t = 0; this.next = 14 + random() * 8; this.wool = new Wool(d, S); this.glow = new Glow(d, S); this.petAt = -9; this.taps = 0; this.glee = -9; }
  get on() { return !!this.co; }
  /** Something moves here, so every picture counts. */
  get live() { return !!this.co && !/nap/.test(this.name) || this.wool.k > .02 && this.wool.still < 1 || this.glow.k > .02; }
  tell(what, x, v) { this.d.onCat?.(what, x, v); return what; }
  free() { const S = this.S, a = this.d.act; return !!this.c.g.visible && !S.arms && !S.leap && !this.c.go && !this.busy(a); }
  busy(a) { return !!a && (WHO.test(a.name) || a.name === 'eat' && !!a.mem.two); }
  start(name, o) { if (!this.free()) return false; this.end(1); const c = this.c; this.name = name; this.o = o; c.up = c.near = c.tip = 0; this.co = this[name](o); return true; }
  /** Over. `quick`: somebody else needs the cat at once, wherever it is; otherwise it goes back to its place. */
  end(quick) { if (!this.co) return; const { c, S } = this; this.co = null; this.name = ''; c.hug = c.grab = c.rub = c.kick = c.wag = c.up = c.near = c.chew = c.tip = 0; if (!S.leap) c.quick = 0; c.at.y = S.leap || S.arms ? c.at.y : S.floor(); if (this.tongue) this.tongue.visible = false; if (this.wool.held) { this.wool.held = null; this.wool.v.set(-.5, .6, .4); } this.glow.hid = 0; this.next = this.t + 12 + random() * 14; if (S.leap || S.arms) return; c.to = 'sit'; if (!quick && !S.sits) { this.co = this.back(); this.name = 'back'; } }
  /** The cat's own time: more ground in front of him to play on. */
  stage(on) { this.d.ample = on ? 1 : 0; this.d.reframe(); if (!on) this.play(''); }
  /** A toy comes out, or is put away. */
  play(toy, tile) { this.used = this.t; if (this.toy === toy) return; this.toy = toy; if (toy !== 'wool') this.wool.away(); if (toy !== 'light') this.glow.away(); if (toy === 'wool') this.wool.lay(tile); if (toy === 'light') this.glow.lay(); if (/hunt|chase/.test(this.name)) this.end(); }
  /** Where something of this size may be: not in Domo, the plants or the bundle, and not outside the picture. */
  keep(p, r) {
    const { d, S } = this; p.z = clamp(p.z, mix(.84, -.02, ss(.62, 1.05, p.x)), r > .2 ? 1.06 : 1.18); { const H = d.house, g = H?.here && !H.on && H.g; p.x = clamp(p.x, max(S.left(p.z) + r + .12, g && g.at.x < d.s.px ? g.at.x + g.is.r + r + .04 : -2.1), min(S.right(p.z) - r - .1, 2)); } const X = d.s.px, Z = d.s.pz || 0, D = hypot(p.x - X, p.z - Z) || .01, G = .64 + girth(d) + r; if (D < G && !(d.s.uy > .5)) { p.x = X + (p.x - X) / D * G; p.z = max(Z + (p.z - Z) / D * G, p.x < X + .6 ? Z + sqrt(max(0, G * G - (p.x - X) ** 2)) : -9); p.z = min(p.z, 1.36); } return p; }

  // ---------- small steps of which everything is made ----------
  *wait(s, f) { for (let t = 0; t < s;) { const dt = yield; t += dt; f?.(min(1, t / s), t, dt); } }
  look(p) { const c = this.c; let q = (toward(c.at, p) - c.ry) % (2 * PI); if (q > PI) q -= 2 * PI; if (q < -PI) q += 2 * PI; c.eye = clamp(q, -.95, .95); }
  turn(p) { this.c.want = toward(this.c.at, p); }
  *run(to, v, close = .03, long = 4) {
    const { c, S } = this; S.sits = false; c.quick = 0; c.up = 0; let last = 9, slow = 0; for (let t = 0; t < long;) { const g = this.keep(V().copy(typeof to === 'function' ? to() : to), .3); const left = far(c.at, g); if (left <= close) break; const w = S.detour(c.at, g), D = far(c.at, w) || 1, dt = yield; slow = left > last - .1 * v * dt ? slow + dt : 0; last = left; if (slow > .5) break; const m = min(v * dt * ss(-.05, .16, t), D); t += dt; c.to = 'walk'; c.pace = 5 + v * 3.6; c.eye = 0; c.want = toward(c.at, w); c.at.x += (w.x - c.at.x) / D * m; c.at.z += (w.z - c.at.z) / D * m; c.at.y = S.floor(); } }
  *leap(to, high = .4, T = .42) { const { c, S } = this, A = c.at.clone(), B = this.keep(V().copy(to), .3); B.y = S.floor(); S.sits = false; if (far(A, B) > .05) this.turn(B); c.to = 'leap'; c.quick = 1; c.eye = 0; this.tell('hop', A.x); for (let t = 0; t < T;) { t += yield; const u = min(1, t / T); c.at.lerpVectors(A, B, u); c.at.y += high * hop(u); } c.at.copy(B); S.dust(B.x, 3, B.z); this.tell('land', B.x); }
  /** Low in the grass, eyes on it, and then the rear starts to wiggle. Breaks off when it gets away. */
  *stalk(at, s) { const c = this.c; c.to = 'crouch'; c.quick = 0; c.wag = 0; c.face('wide'); for (let t = 0; t < s;) { const p = at(); if (far(c.at, p) > 1.5) return false; this.turn(p); this.look(p); c.wag = ss(s * .3, s * .5, t); t += yield; } return true; }
  *back() { const { c, S } = this; c.face('happy'); yield* this.run(() => S.seat(), 1.8); c.at.copy(S.seat()); c.to = 'sit'; c.want = -.35; S.sits = true; }

  // ---------- the ball of wool ----------
  *chase() {
    const { c, S, wool: W, d } = this; let n = 0, alone = 0; const paws = () => V(c.at.x + sin(c.ry) * .48, W.low(c.at.x, c.at.z) + R, c.at.z + cos(c.ry) * .48); c.face('wide'); c.up = -.3; for (let t = 0; t < .5 || W.fly;) { this.turn(W.p); this.look(W.p); t += yield; } c.up = 0;
    while (this.toy === 'wool') {
      if (W.still > 3 && alone >= 3) { // nobody plays along: it lies down beside its ball and waits
        yield* this.run(() => V(W.p.x + .5, 0, W.p.z), 1.1, .05, 3); c.to = 'lie'; c.face('happy'); this.turn(W.p); while (this.toy === 'wool' && W.still > 0) { this.look(W.p); c.face(sin(this.t * .7) > .6 ? 'sleep' : 'happy'); yield; } alone = 0; c.face('wide'); continue; }
      if (far(c.at, W.p) > 1.05) { c.face('wide'); yield* this.run(() => { const a = toward(W.p, c.at); return V(W.p.x + sin(a) * .85, 0, W.p.z + cos(a) * .85); }, 2.7, .12, 2.2); }
      if (!(yield* this.stalk(() => W.p, W.v.length() > .8 ? .22 : .7 + random() * .5))) continue;
      const a = toward(c.at, W.p), T = .36, x = W.p.x + W.v.x * T * .8, z = W.p.z + W.v.z * T * .8; c.face('happy', true); yield* this.leap(V(x - sin(a) * .42, 0, z - cos(a) * .42), .34, T); c.face('wide');
      if (W.to || far(paws(), W.p) > .42 || W.p.y > .75) { this.turn(W.p); yield* this.wait(.25, () => this.look(W.p)); continue; } // it got away
      n++; if (W.still > 0 || !this.pushed) alone++; else alone = 0; this.pushed = 0; W.held = paws; this.glee = this.t; c.to = 'sit'; c.hug = .78; c.near = .5; c.up = -.75; this.tell('got', c.at.x); yield* this.wait(.5);
      if (n % 3 === 0) yield* this.tussle(); else { // one good knock
        const s = random() < .5 ? -1 : 1; c.to = 'swat'; c.up = -.5; c.swat = -1; yield* this.wait(.2); c.quick = 1; yield* this.wait(.1, u => { c.swat = mix(-1, 1, u); }); W.held = null; const q = c.ry + s * (.35 + random() * .5), v = 1.7 + random() * .9; W.v.set(sin(q) * v, 1.1, abs(cos(q)) * v * .6); W.still = 0; this.tell('bat', c.at.x); yield* this.wait(.18); c.quick = 0; }
      c.hug = c.near = c.up = 0; c.face('wide');
    }
  }
  /** The nearest place with room all around, beside him. */
  room() { const { d, S, c } = this, w = girth(d), X = d.s.px, r = V(min(max(1.2, X + 1.32 + w), S.right(.95) - .55), 0, .95), l = V(max(-1.12 - .7 * w, S.left(1.12) + .6), 0, 1.14); return X < -.3 || d.house?.here || far(c.at, r) < far(c.at, l) + .3 ? r : l; }
  /** Over on its back, the ball between all four paws. First it carries its prize away to where there is room. */
  *tussle() { const { c, wool: W } = this; c.quick = 0; c.hug = c.near = c.up = 0; { const to = this.room(); if (far(c.at, to) > .08) { W.held = () => c.P.head.localToWorld(V(0, -.17, .37)); c.face('happy'); yield* this.run(to, 1.7, .04, 2.6); } } c.to = 'hug'; c.kick = 0; c.want = toward(c.at, V(0, 0, 9)) - .5; const L = V(); W.held = () => { const q = c.ry, w = .02 * sin(this.t * 19); L.set(w, .47, -.09); return V(c.at.x + cos(q) * L.x + sin(q) * L.z, c.at.y + L.y, c.at.z - sin(q) * L.x + cos(q) * L.z); }; yield* this.wait(.5); c.face('happy'); this.tell('purr', c.at.x); yield* this.wait(2.3, (u, t) => { c.kick = t % 1.1 < .75 ? 1 : 0; c.face(c.kick ? 'strain' : 'happy'); }); W.held = null; const q = c.ry + (random() - .5); W.v.set(sin(q) * 1.9, 1.4, abs(cos(q)) * 1); W.still = 0; this.tell('bat', c.at.x); c.kick = 0; c.face('happy'); yield* this.wait(.45); c.to = 'sit'; yield* this.wait(.35); }

  // ---------- the light ----------
  *hunt() {
    const { c, S, glow: G, d } = this; c.face('wide'); c.up = .3; for (let t = 0; t < .5;) { this.turn(G.p); this.look(G.p); t += yield; } c.up = 0;
    while (this.toy === 'light') {
      const p = G.p, on = () => abs(p.x - d.s.px) < .72 && p.y > .34 && p.y < 2.3; if (on()) { const X = d.s.px + (c.at.x < d.s.px ? -.95 - girth(d) : .98 + girth(d)); if (hypot(c.at.x - X, c.at.z - .98) > .25) yield* this.run(() => V(X, 0, 1.02), 2.2, .08, 1.6); c.to = 'crouch'; c.want = toward(c.at, V(d.s.px, 0, c.at.z - .3)); let t = 0; for (; on() && this.toy === 'light' && t < 1.5;) { c.eye = 0; c.up = clamp((p.y - .4) * .7); c.wag = ss(.5, .8, t); t += yield; } if (t >= 1.5 && !d.act && !d.astray && d.mood === 'idle' && !(d.petting > 0) && !S.wet()) { d.do('oof'); return; } if (t >= 1.5) { c.to = 'sit'; c.up = 1; yield* this.wait(1); } continue; }
      if (p.y > .5) { // above its head: up on the hind legs
        const h = () => V(p.x, 0, 1.0); if (far(c.at, this.keep(h(), .3)) > .34) { yield* this.run(h, 2.3, .16, 1.2); continue; } c.to = 'beg'; c.want = -.12; c.face('happy'); for (let t = 0; t < 1.3 && p.y > .5 && far(c.at, this.keep(h(), .3)) < .5;) { c.grab = 1; this.look(p); t += yield; } if (p.y > .5 && far(c.at, this.keep(h(), .3)) < .5) { const y0 = S.floor(), up = clamp(p.y - 1.05, .12, .75); c.quick = 1; this.tell('hop', c.at.x); for (let t = 0, T = .52; t < T;) { t += yield; c.at.y = y0 + up * hop(min(1, t / T)); if (abs(t / T - .5) < .12 && hypot(c.at.x - p.x, c.at.y + 1.0 - p.y) < .34 && !G.to) { yield* this.caught(1); break; } } c.at.y = y0; c.quick = 0; this.tell('land', c.at.x); } continue; }
      if (far(c.at, p) > 1.05) { c.face('wide'); yield* this.run(() => { const a = toward(p, c.at); return V(p.x + sin(a) * .85, 0, p.z + cos(a) * .85); }, 2.9, .12, 1.4); if (p.y > .5) continue; }
      if (!(yield* this.stalk(() => p, G.speed > 1 ? .2 : .6 + random() * .4)) || p.y > .5) continue; const a = toward(c.at, p); c.face('happy', true); yield* this.leap(V(p.x - sin(a) * .4, 0, p.z - cos(a) * .4), .34, .34); if (p.y < .5 && hypot(c.at.x + sin(c.ry) * .42 - p.x, c.at.z + cos(c.ry) * .42 - p.z) < .34) yield* this.caught(); else { c.face('wide'); yield* this.wait(.2); }
    }
  }
  /** Both paws on it. Is it still there? It lifts one paw, and off it goes. */
  *caught(high) { const { c, S, glow: G } = this; this.glee = this.t; G.hid = 1; G.v.set(0, 0, 0); this.tell('got', c.at.x); if (high) { const y = c.at.y; yield* this.wait(.2, u => { c.at.y = mix(y, S.floor(), u); G.p.set(c.at.x + sin(c.ry) * .42, c.at.y + .16, c.at.z + cos(c.ry) * .42); }); } c.at.y = S.floor(); c.to = 'sit'; c.hug = .45; c.near = .6; c.up = -.8; c.face('happy'); yield* this.wait(.7); c.face('wide'); yield* this.wait(.55, u => { c.hug = .45 + .25 * u; c.tip = .2 * u; }); G.hid = 0; G.fled = 1; G.next = 0; G.free = 9; const s = c.at.x > .2 ? -1 : 1; G.v.set(s * 3.2, 2.4, .2); this.tell('gone', c.at.x); c.near = 0; c.tip = 0; yield* this.wait(.4, () => { this.look(G.p); c.up = clamp((G.p.y - .5) * .6, -.6, .6); }); c.hug = c.up = 0; }

  // ---------- a bowl of milk ----------
  async pour() { const d = this.d; if (!this.bowl) { const g = this.bowl = new T.Group(), B = pot(); g.visible = false; d.scene.add(g); add(B, lathe(BOWL, 40), (p, n) => hex(n[1] > .2 && hypot(p[0], p[2]) < .16 ? '#F3EDE2' : p[1] > .0565 && p[1] < .0795 ? '#F6EFE2' : '#4F86A0')); done(B, d, g, { gloss: .75, haze: 1 }); const c = new T.CircleGeometry(1, 36); c.rotateX(-PI / 2); this.milk = d.mesh(c, d.clay('#F4F0E6', { gloss: .5 }), g); const K = this.c.P.head, pink = d.clay('#E08D92', { gloss: .6, haze: 1 }), wet = d.clay('#FFFFFF', { gloss: .4, haze: 1 }), t = new T.SphereGeometry(1, 14, 10); this.tongue = d.mesh(t, pink, K, [0, -.14, front(0, -.13) + .012]); this.tongue.scale.set(.024, .009, .042); this.tongue.visible = false; this.beard = new T.Group(); K.add(this.beard); for (const [x, y, r] of [[-.042, -.112, .022], [.042, -.112, .022], [0, -.152, .024], [-.022, -.143, .017], [.022, -.143, .017]]) { const m = d.mesh(t, wet, this.beard, [x, y, front(x, y) + .012]); m.scale.set(r, r * .72, .011); } this.beard.visible = false; } await d.ready(); }
  /** The fish that Domo holds out (MOVES.fish): sculpted once, drawn ready before it is seen. */
  fish() { const d = this.d; return d.treating || (d.treating = fish(d).then(async g => { d.treat = g; g.visible = true; const r = d.ready(); g.visible = false; await r; return g; })); }
  *drink() {
    const { c, S, d } = this, g = this.bowl, M = this.milk, A = S.sits ? -.5 : c.ry, low = this.wool.low.bind(this.wool); g.position.set(c.at.x + sin(A) * .37, 0, c.at.z + cos(A) * .37); g.position.y = low(g.position.x, g.position.z) - (d.kind === 'snow' ? .02 : 0); g.visible = true; const fill = k => { M.position.y = mix(.03, .1, k); const r = mix(.119, .157, k); M.scale.set(r, 1, r); }; fill(1); this.tell('bowl', g.position.x); yield* this.wait(.4, u => { const k = ss(0, 1, u) + .14 * sin(u * PI); g.scale.setScalar(max(.02, k)); }); g.scale.setScalar(1); c.face('wide'); c.want = A; c.up = -.5; yield* this.wait(.45);
    c.up = 0; c.to = 'drink'; yield* this.wait(.5); c.face('sleep'); this.lapAt = 0; yield* this.wait(5.2, (u, t) => { fill(1 - u); const w = sin(t * 17); this.tongue.visible = w > -.2; this.tongue.position.y = -.145 - .016 * max(0, w); if (t - this.lapAt > .37) { this.lapAt = t; this.tell('lap', c.at.x); } }); this.tongue.visible = false; M.visible = false; this.beard.visible = true; c.to = 'sit'; c.face('happy'); c.up = .25; this.tell('milk', c.at.x); this.glee = this.t; yield* this.wait(1.5, u => { c.tip = .16 * sin(u * PI); }); c.face('sleep'); yield* this.wait(1, (u, t) => { this.tongue.visible = sin(t * 13) > 0; this.tongue.position.set(.05 * sin(t * 6.5), -.115, front(.05 * sin(t * 6.5), -.115) + .012); if (u > .6) this.beard.visible = false; }); this.tongue.visible = this.beard.visible = false; this.tongue.position.set(0, -.14, front(0, -.13) + .012); S.purr(); c.up = 0; yield* this.wait(1.1, u => { g.scale.setScalar(max(.02, 1 - ss(.55, 1, u))); }); g.visible = false; M.visible = true;
  }

  // ---------- strokes and taps ----------
  /** A finger moves over it: `x` from -1 (left) to 1. */
  stroke(x = 0) { this.petAt = this.t; this.petX = clamp(x, -1, 1); if (this.name === 'petted') return 1; if (/nap|wash|stretch|spin|yawn|paw|mew|news/.test(this.name) || !this.on) return this.start('petted') ? 1 : 0; return 0; }
  *petted() {
    const { c, S } = this, fresh = () => this.t - this.petAt < .55; let k = 0, h = 9; c.to = 'sit'; if (!S.sits) c.want = c.ry; this.tell('purr', c.at.x);
    while (fresh() && k < 3) { const dt = yield; k += dt; h += dt; c.face('sleep'); c.eye = -.45 * this.petX; c.tip = -.24 * this.petX + .05 * sin(this.t * 4); c.near = .3; c.up = .18; if (h > 1.5) { h = 0; S.purr(); } }
    if (k < 3) { c.face('happy'); c.near = 0; yield* this.wait(.5); return; }
    c.near = c.up = c.tip = 0; c.to = 'hug'; c.kick = 0; const was = c.want; c.want = -.2; this.tell('belly', c.at.x); c.face('sleep'); let j = 0, idle = 0; h = 0;
    while (idle < 1.5) { const dt = yield; if (fresh()) { idle = 0; j += dt; h += dt; if (h > 1.7) { h = 0; S.purr(); } } else idle += dt; c.eye = .16 * sin(this.t * 2); if (j > 2.6) { j = 0; this.tell('gotcha', c.at.x); c.face('wide'); c.kick = 1; yield* this.wait(1.05); c.kick = 0; c.face('happy'); yield* this.wait(.35); c.face('sleep'); } }
    c.want = was; c.to = 'sit'; c.face('happy'); yield* this.wait(.5);
  }
  /** The same from the page: the finger is at `px`. */
  rub(px) { const d = this.d, p = this.c.P.head.getWorldPosition(V()).project(d.cam); return this.stroke((px - (p.x + 1) / 2 * d.w) / max(24, d.w * .05)); }
  /** Is the finger on its nose? */
  nose(px, py) { return near(this.d, px, py, this.c.P.head.localToWorld(V(0, -.05, .24)), .1) < .55; }
  /** One touch: it answers, each time in another way. */
  tap(nose) { if (this.on && !/nap|wash|stretch|spin|yawn|petted|news/.test(this.name)) return ''; const woke = this.name === 'nap', what = woke ? 'stretch' : nose ? 'boop' : ['mew', 'paw', 'wash', 'spin'][this.taps++ % 4]; return this.start(what) ? what : ''; }
  *mew() { const c = this.c; c.to = 'sit'; this.tell('mew', c.at.x); c.up = .3; c.tip = .16; c.face('happy', true); yield* this.wait(.42); c.face('happy'); yield* this.wait(.7); }
  *paw() { const c = this.c, w = c.want; c.to = 'paw'; c.want = -.15; c.lift = 0; c.face('happy'); this.tell('paw', c.at.x); yield* this.wait(.3, u => { c.lift = u; }); yield* this.wait(1.7, (u, t) => { c.lift = 1 + .06 * sin(t * 6); c.tip = .12; }); c.want = w; yield* this.wait(.25, u => { c.lift = 1 - u; }); }
  *boop() { const c = this.c; c.to = 'sit'; c.quick = 1; c.face('wide'); c.near = -.3; c.up = .1; this.tell('boop', c.at.x); yield* this.wait(.35); c.quick = 0; c.near = 0; yield* this.wait(.5, (u, t) => { c.eye = .12 * sin(t * 26) * (1 - u); }); c.face('strain'); yield* this.wait(.3, u => { c.up = .4 * u; }); c.quick = 1; c.up = -.5; c.near = .5; c.face('strain'); this.tell('sneeze', c.at.x); yield* this.wait(.28); c.quick = 0; c.up = c.near = 0; c.face('happy'); yield* this.wait(.5); }

  // ---------- by itself ----------
  *wash() { const c = this.c; c.face('sleep'); c.to = 'wash'; for (let i = 0; i < 3; i++) { c.rub = 0; yield* this.wait(1.15); yield* this.wait(.2, u => { c.rub = u; }); yield* this.wait(1.35); yield* this.wait(.2, u => { c.rub = 1 - u; }); } c.to = 'sit'; c.face('happy'); yield* this.wait(.4); }
  *stretch() { const c = this.c, w = c.want; c.to = 'stretch'; c.want = -.75; c.face('sleep'); yield* this.wait(.55); c.face('sleep', true); this.tell('yawn', c.at.x); yield* this.wait(.95); c.face('happy'); yield* this.wait(.5); c.to = 'sit'; c.want = w; yield* this.wait(.4); }
  *yawn() { const c = this.c; c.to = 'sit'; c.up = .45; c.face('sleep', true); this.tell('yawn', c.at.x); yield* this.wait(.95); c.up = 0; c.face('sleep'); yield* this.wait(.4); c.face('happy'); }
  *spin() { const { c, S } = this, A = c.at.clone(), q = c.want; c.to = 'crouch'; c.face('wide'); c.wag = 0; yield* this.wait(.5, u => { c.eye = .9 * ss(0, .5, u); }); c.want = undefined; c.to = 'walk'; c.pace = 13; const r = c.ry; yield* this.wait(1.9, u => { const a = 15.7 * ss(0, 1, u); c.ry = r + a; c.eye = .9; c.at.set(A.x - .11 * (cos(c.ry) - cos(r)), A.y, A.z + .11 * (sin(c.ry) - sin(r))); }); c.at.copy(A); c.ry %= 2 * PI; c.want = q; c.to = 'sit'; c.eye = 0; c.face('strain'); this.tell('dizzy', A.x); yield* this.wait(1.4, (u, t) => { c.tip = .2 * sin(t * 6) * (1 - u); c.eye = .25 * cos(t * 6) * (1 - u); }); c.face('happy'); }
  /** Hide and seek: it has seen where he went. First it only keeps looking there; asked, or when it takes too long, it goes and shows it. */
  *spy() {
    const { c, d } = this, D = d.den; c.to = 'sit'; c.face('happy'); const peer = q => { this.turn(q[2]); this.look(q[2]); c.up = q[3]; };
    while (D?.mode === 'hid' && !D.told) { peer(D.clue()); c.tip = .1 * sin(this.t * 2.2); yield; }
    if (D?.mode === 'hid') { this.tell('mew', c.at.x); c.face('happy', true); yield* this.wait(.4); c.face('happy'); yield* this.run(() => { const q = D.clue(); return V(q[0], 0, q[1]); }, 2.1, .05, 3); }
    if (D?.at === 'top' && D.mode === 'hid') { c.to = 'beg'; c.want = 0; while (D.mode === 'hid') { c.up = .3; c.grab = .5 + .5 * sin(this.t * 7); yield; } c.grab = 0; }
    else { c.to = 'sit'; for (let n = 1.2; D?.mode === 'hid';) { peer(D.clue()); n -= yield; if (n < 0) { n = 3.4; this.tell('mew', c.at.x); c.face('happy', true); yield* this.wait(.4); c.face('happy'); } } }
    c.up = c.tip = 0; c.to = 'sit'; for (let n = 0; D?.mode === 'out' && n < 4;) { const q = V(d.s.px, 0, d.s.pz || 0); if (far(q, c.at) > .3) { this.turn(q); this.look(q); } n += yield; } /* out he comes: it stays where it is until he stands again */ c.want = -.35; yield* this.wait(.5);
  }
  *lounge() { const c = this.c, w = c.want; c.to = 'lie'; c.want = -.8; c.face('happy'); yield* this.wait(7 + random() * 6, (u, t) => { c.eye = .35 + .3 * sin(t * .7); c.face(t % 4.3 > 3.9 ? 'sleep' : 'happy'); }); c.want = w; }
  *nap() { const { c, d } = this, w = c.want; c.to = 'lie'; c.want = -.62; c.eye = .2; c.face('sleep'); yield* this.wait(1.3); c.to = 'nap'; c.eye = 0; this.tell('nap', c.at.x); for (let t = 0; d.mood === 'sleep' || t < 38;) t += yield; c.want = w; }

  /** Neither its head nor its other end may be inside him: it gives way. */
  apart(dt) {
    const { c, d } = this, n = c.to, air = n === 'leap', low = /leap|crouch|walk|drink|stretch|lie|nap/.test(n); if (d.s.uy > .5 || c.at.y > .9) return;
    const rx = .64 + 1.5 * (d.cut.wide || 0), rz = .57 + 1.3 * (d.cut.front || 0), s = sin(c.ry), k = cos(c.ry); let x = 0, z = 0;
    for (const [q, r] of [[low ? .42 : .14 + .14 * (c.near || 0), .29], [0, .2], [n === 'hug' ? -.5 : low ? -.32 : -.2, .18]]) { const u = c.at.x + x + s * q - d.s.px, w = c.at.z + z + k * q - (d.s.pz || 0), D = hypot(u, w) || .01, m = 1 / hypot(u / D / rx, w / D / rz) + r - D; if (m > 0) { x += u / D * m; z += w / D * m; } }
    const M = hypot(x, z); if (M < .003) return; const f = air ? 1 : min(1, 2.2 * dt / M); c.at.x += x * f; c.at.z = min(c.at.z + z * f, max(c.at.z, 1.3)); }
  step(dt) {
    const { d, S, c } = this, a = d.act; this.t += dt; if (this.toy && (this.t - this.used > 80 || S.wet())) { this.play(''); this.tell('tired'); } this.wool.step(dt); this.glow.step(dt); if (!c?.g.visible) return; if (this.co && (S.arms || S.leap || c.go || this.busy(a) && (this.name !== 'back' || a.name === 'wx'))) this.end(1); if (!this.co && !S.sits && !S.arms && !S.leap && !c.go && (!a && c.to === 'sit' || /^(change|which)$/.test(a?.name) && !a.mem.ph)) { this.co = this.back(); this.name = 'back'; } // left somewhere: home. He goes to change: it wants to come along
    if (!this.co && S.sits && !S.busy && !S.arms && !S.leap && !this.busy(a)) { if (this.toy === 'wool' && !S.wet()) this.start('chase'); else if (this.toy === 'light' && !S.wet()) this.start('hunt'); else if (this.wish) { const w = this.wish; this.wish = ''; this.start(w); } else if (this.t > this.next && !d.calm && /home|play/.test(d.framed) && !S.wet() && !(S.gust() > .2) && !/ball|snow/.test(d.mood) && !(c.glad > S.t)) { this.next = this.t + 16 + random() * 16; const n = (d.night || d.mood === 'sleep' ? ['nap', 'yawn', 'lounge'] : ['wash', 'stretch', 'yawn', 'lounge', 'wash', 'spin', 'nap', ...d.press?.key ? ['news', 'news'] : []]).filter(x => x !== this.last), w = n[random() * n.length | 0]; this.last = w; this.start(w); } }
    if (this.co) { if (this.co.next(dt).done) this.end(S.sits); if (this.co && !S.sits) this.apart(dt); }
  }

  // ---------- the finger ----------
  /** Where it points: a spot on the grass in front, or higher up in the air. */
  aim(px, py) { const d = this.d, o = d.cam.position, D = V(px / d.w * 2 - 1, 1 - py / d.h * 2, .5).unproject(d.cam).sub(o); let q = (.98 - o.z) / D.z, y = o.y + D.y * q; const g = this.wool.low(0, 1) + .08; if (y < g) { q = min(q, (g - o.y) / D.y); y = g; } return V(o.x + D.x * q, y, min(1.3, o.z + D.z * q)); }
  touch(how, px, py) {
    this.used = this.t;
    const W = this.wool, G = this.glow; if (this.toy === 'light') { if (how === 'up') G.to = null; else { G.to = this.aim(px, py); G.fled = 0; } return true; } if (this.toy !== 'wool') return false; const p = this.aim(px, py);
    if (how === 'down') { this.t0 = this.t; this.p0 = p; W.held ? this.drag = 0 : this.drag = near(this.d, px, py, W.p, R) < 1.25 ? 1 : 0; if (this.drag) W.to = V(p.x, max(p.y, W.low(p.x, p.z) + R), p.z); } else if (how === 'move') { if (this.drag) { const q = this.keep(p.clone(), R); W.to = V(q.x, clamp(p.y, W.low(q.x, q.z) + R, 1.7), q.z); } } else { this.pushed = 1; if (this.drag) { W.to = null; const v = hypot(W.v.x, W.v.z), k = v > 3.6 ? 3.6 / v : 1; W.v.x *= k; W.v.z *= k; W.v.y = min(W.v.y, 3); if (v < .3 && this.t - this.t0 < .35) { const s = p.x > W.p.x ? -1 : 1; W.push(W.p.x + s * 1.3, W.p.z + .1); } } else if (!W.held) W.push(p.x, p.z); this.drag = 0; W.still = 0; } return true; }
}

// ---------- Domo's part ----------
/** While the cat plays he watches, and claps when it has got it. */
export function watch(p, d, S) {
  const K = S.mind; if (!K.toy && (S.sits || !K.on)) return false; const c = S.cat, G = K.glow, L = K.toy === 'light' && G.on && !G.hid ? G.p : V(c.at.x, c.at.y + .5, c.at.z), X = L.x - d.s.px, s = K.see || (K.see = { x: 0, y: 0 }); s.x += (clamp(X * .75, -.95, .95) - s.x) * .06; s.y += (clamp((L.y - 1.35) * .7, -.75, .75) - s.y) * .06; p.lx = s.x; p.ly = s.y; p.hy += s.x * .34; p.hx -= s.y * .16; const g = K.t - K.glee; if (g < 1.5) { const e = ss(0, .12, g) * (1 - ss(1.2, 1.5, g)), q = .13 + .1 * abs(sin(g * 11)); face(p, 'grin', e); p.blush = .6 * e; p.sq += .022 * sin(g * 22) * e; hands(p, [q, .66, .62], [q, .66, .62], e); } else if (abs(X) < .55 && L.y > 1.1 && K.toy === 'light') face(p, 'wide'); return true;
}
const here = (d, a, k, f) => { const m = a.mem, S = d.sky; if (m.at !== undefined) return k - m.at; if (!m.ask) { m.ask = 1; if (f) m.ready = 0; d.pal().then(S => { if (d.act === a) { S.visit(); f?.(S, m); } }).catch(() => 0); } if (S?.cat?.g.visible && S.sits && !S.mind.on && m.ready !== 0) { m.at = k; return 0; } if (S?.mind?.on && S.sits) S.mind.end(1); return -1; };
const hold = (p, a, e = 1) => { a.long = .8; hands(p, [.2, .64 - UP, .64], [.2, .64 - UP, .64], e); };

/** The light sat on his belly, and the cat has jumped. He catches it, a little surprised. */
MOVES.oof = { d: 3.4, start: d => { d.sky.take(); d.sky.mind.glow.hid = 0; }, end: d => { if (d.sky?.arms) d.sky.hop(); }, f: (p, k, d, a) => { p.alone = 1; once(d, 'hit', () => { d.v.sq += 2.6; d.v.bz -= .7; d.v.hx -= 1.2; d.sky.mind.tell('oof'); }); face(p, k < .7 ? 'wide' : 'grin'); hold(p, a, 1 - ss(2.2, 2.42, k)); p.hx += .16 * ss(.6, 1, k); p.ly = -.6 * ss(.5, .9, k); p.bz += .05 * sin(k * 5) * ss(.7, 1.1, k); p.blush = .7 * ss(.7, 1.2, k); if (k > 1) once(d, 'l', () => d.hearts(4, .8)); if (k > 2.2) { if (k > 2.44) once(d, 'h', () => { d.sky.hop(); d.v.sq -= 1.2; }); hands(p, [.56, .6, .52], [.82, .34, .14], ss(2.2, 2.4, k) * (1 - ss(2.95, 3.3, k))); } } };

/** He takes it into his arms and rocks it. */
MOVES.cuddle = {
  d: 99, start: () => {}, end: d => { const S = d.sky; if (S) { S.doze = 0; if (S.arms) S.hop(); } },
  f: (p, k, d, a) => {
    const w = here(d, a, k), S = d.sky; p.alone = 1; if (w < 0) { face(p, 'open'); p.lx = .8 * ss(0, .4, k); p.hy += .3 * ss(0, .4, k); hands(p, [.6, .7, .5], [.66, .86, .5], ss(0, .4, k)); if (k > 6) d.stop(); return; }
    const X = S.seat().x - .7 - .8 * d.front, st = sin(k * 19), go = ss(0, .42, w), g = 1 - ss(.4, .5, w), u = ss(.56, .8, w), home = ss(.95, 1.5, w), q = w - 1.5, T = 6.4, out = ss(T, T + .32, q), let1 = ss(T + .34, T + .5, q), fin = ss(T + .6, T + .85, q), r = ss(0, .8, q) * (1 - out);
    p.px = X * go * (1 - home); p.pz = .1 * go * (1 - home); const step = g + (w > .95 && w < 1.45 ? 1 : 0); p.fl = max(0, st) * .15 * step; p.fr = max(0, -st) * .15 * step; p.ry = mix(mix(-.16, .98, go), -.1, home) + mix(0, .72, out * (1 - fin)); p.bx = .3 * ss(.3, .5, w) * (1 - u); p.hx += .16 * go * (1 - u) + .17 * r; face(p, q < .2 ? 'happy' : q < T ? 'bliss' : 'grin'); if (q < 0) p.ly = -.7 * (1 - u); hold(p, a, ss(.25, .5, w) * (1 - let1)); if (w > .52) once(d, 'up', () => { S.take(); d.v.sq += 1.6; S.mind.tell('hug', 0); }); S.doze = q > .5 && q < T ? 1 : 0;
    const s = sin(q * 2.1); p.bz += .1 * s * r; p.hz += (-.06 * s + .1) * r; p.sq += .016 * sin(q * 4.2) * r; p.blush = .8 * r; p.fl = max(p.fl, .05 * max(0, s) * r); p.fr = max(p.fr, .05 * max(0, -s) * r); for (const [i, t] of [1, 2.9, 4.9].entries()) if (q > t) once(d, 'l' + i, () => { d.hearts(3, .8); S.mind.tell('purr', 0); if (i < 2) S.mind.tell('hum', 0); }); hands(p, [.5, .62, .56], [.62, .7, .56], let1 * (1 - fin)); if (q > T + .34) once(d, 'hop', () => { S.hop(); d.v.sq -= 1.2; }); if (q > T + 1.1) d.stop();
  } };

/** Too far away for a cuddle? His arm is long: it comes down on the cat's head from above and strokes it, from the forehead to the neck. */
MOVES.pat = {
  hobby: 1,
  d: 99, far: 6, arc: .3, start: () => {}, end: d => { const c = d.sky?.cat; if (c) { c.near = c.up = c.tip = 0; c.face('happy'); } },
  f: (p, k, d, a) => {
    const w = here(d, a, k), S = d.sky, T = .78, N = 4, IN = .95, OUT = IN + N * T; p.alone = 1; if (w < 0) { const e = ss(0, .4, k); face(p, 'open'); p.lx = .8 * e; p.ly = -.2 * e; p.hy += .26 * e; if (k > 6) d.stop(); return; }
    const c = S.cat, e = ss(.05, .4, w) * (1 - ss(OUT + .5, OUT + 1, w)), on = ss(IN - .1, IN + .1, w) * (1 - ss(OUT - .1, OUT, w)), u = clamp((w - IN) / T, 0, N), q = u - Math.floor(u), down = on * ss(0, .16, q) * (1 - ss(.62, .74, q)), z = mix(.17, -.19, ss(.06, .66, q) * (1 - ss(.7, 1, q))), top = [.243, -1.25];
    const h = c.P.head.localToWorld(V(0, top[0] + top[1] * z * z + .1 + .09 * (1 - down), z)); if (w < IN) h.y += .16 * (1 - ss(.55, IN, w));
    p.ry = mix(-.16, .16, e); p.hy += .3 * e; p.hz -= .05 * e; p.bz -= .045 * e; p.px += .05 * e; p.lx = .7 * e; p.ly = -.45 * e; face(p, w < .9 ? 'happy' : w < OUT ? 'bliss' : 'grin'); p.blush = .7 * ss(1, 1.6, w) * e; p.sq += .012 * sin(w * 8) * on; hands(p, [.52, .56, .46], null, e);
    if (w > .35 && w < OUT) long(d, 1, h, (w - .35) / .42); else if (w >= OUT && d.grips[1]) d.grips[1].on = 0;
    const g = ss(IN, IN + .25, w) * (1 - ss(OUT + .7, OUT + 1.1, w)); c.face(w > IN && w < OUT + .35 ? 'sleep' : 'happy'); c.near = .26 * g; c.up = mix(.2, .06, down) * g; c.tip = -.1 * g + .05 * sin(w * 2.6) * g;
    for (const i of [1, 3]) if (w > IN + i * T) once(d, 'p' + i, () => { S.purr(); S.mind.tell('purr', c.at.x); }); if (w > IN + 2 * T) once(d, 'hum', () => S.mind.tell('hum', 0)); if (w > OUT + .1) once(d, 'out', () => { d.v.sq -= 1; d.hearts(2, .6); S.mind.tell('paw', c.at.x); }); if (w > OUT + 1.3) d.stop();
  } };

/** A small fish by its tail. First a little higher, then a little lower. */
const body = (x, y, z) => { const k = -y; return smin(((x / .062) ** 2 + ((k - .2) / .125) ** 2 + (z / .034) ** 2) ** .5 * .036 - .036, smax(abs(z) - .009 - .008 * ss(.1, .02, k), smax(hypot(x, k - .035) - .062, -(k - .012 + abs(x) * .45), .01), .008), .014); }, cutAt = [.33, .235, .14, .07];
async function fish(d) { const g = new T.Group(), L = []; g.visible = false; d.scene.add(g); for (let i = 0; i < 4; i++) { const m = await piece(d, g, { f: (x, y, z) => { const b = body(x, y, z), c = cutAt[i]; return i ? smax(b, -y - c + .012 * sin(x * 90), .006) : b; }, box: [[-.09, -.35, -.06], [.09, .01, .06]], h: .0125, o: { gloss: .5 }, tone: ([x, y, z], n) => { const k = -y; if (i && k > cutAt[i] - .022) return hex('#E9C9B4'); const c = blend(hex(FISH.b), hex(FISH.g), ss(-.035, .02, x)); return k < .085 ? hex(FISH.f) : k > .262 && k < .272 ? hex(FISH.f) : blend(c, hex(FISH.f), .3 * ss(.2, .9, sin(k * 130 + abs(x) * 60)) * ss(.25, .2, k)); } }); if (!i) for (const s of [-1, 1]) { const e = d.mesh(new T.SphereGeometry(.0105, 10, 8), d.clay('#2C2A2C', { gloss: .7 }), m, [-.012, -.292, s * .026]); e.scale.set(1, 1, .6); } L.push(m); } g.userData.L = L; return g; }
MOVES.fish = {
  d: 99, start: (d, o) => { o.go = 1; }, end: (d, a) => { const S = d.sky; if (d.treat) d.treat.visible = false; if (S?.cat && !S.arms && !S.leap) { S.cat.hug = S.cat.grab = 0; S.cat.to = 'sit'; S.cat.at.y = S.floor(); S.calmed(); } },
  f: (p, k, d, a) => {
    const m = a.mem, w = here(d, a, k, (S, m) => { S.mind.fish().then(() => { m.ready = 1; }).catch(() => { if (d.act === a) d.stop(); }); }), S = d.sky; p.alone = 1; if (w < 0) { face(p, 'open'); const e = ss(0, .4, k); p.lx = .7 * e; p.hy += .26 * e; hands(p, [.56, .7, .5], null, e); if (k > 8) d.stop(); return; }
    const c = S.cat, g = d.treat, L = g.userData.L, s = S.seat(), t = S.t; S.busy = 1; const show = ss(0, .5, w), low = ss(3.2, 3.6, w), his = w > 3.75, done = w > 7.1, back = ss(7.4, 7.9, w), jump = [1.55, 2.5].map(b => clamp((w - b) / .46)).map(u => u > 0 && u < 1 ? hop(u) : 0), J = max(...jump);
    // the cat: up on its hind legs, two hops, and then it has it
    if (w < .55) { c.to = 'sit'; c.up = .6 * show; c.face('wide'); c.want = -1.05; c.eye = 0; } else if (!his) { c.to = 'beg'; c.grab = 1; c.want = -1.05; c.eye = 0; c.face('happy', w > 1.5 && w < 1.95); c.quick = J > 0 ? 1 : 0; c.at.y = S.floor() + .17 * J; } else { c.at.y = S.floor(); c.quick = 0; c.want = mix(-1.05, -.45, ss(3.8, 4.3, w)); c.to = 'sit'; c.hug = done ? max(0, 1 - (w - 7.1) * 4) : 1; c.up = 0; c.chew = !done && (w - 3.9) % 1.05 > .3 ? 1 : 0; c.face(c.chew || w > 6.9 ? 'sleep' : 'happy'); c.tip = done ? .14 * (1 - back) + .04 * sin(w * 5) : 0; c.near = 0; }
    if (w > .1) once(d, 'o', () => S.mind.tell('offer', 0)); if (w > 1.55) once(d, 'j1', () => S.mind.tell('hop', c.at.x)); if (w > 2.5) once(d, 'j2', () => S.mind.tell('hop', c.at.x)); if (w > .75) once(d, 'mew', () => S.mind.tell('mew', c.at.x)); if (his) once(d, 'got', () => { S.mind.tell('got', c.at.x); d.v.sq += .8; });
    const bite = his ? min(3, w > 6.7 ? 3 : w > 5.6 ? 2 : w > 4.5 ? 1 : 0) : 0; if (bite > (m.bite || 0)) { m.bite = bite; S.mind.tell('crunch', c.at.x); const h = c.P.head.localToWorld(V(0, -.12, .3)); for (const b of d.crumbs) { if (b.visible) continue; b.visible = true; b.life = 0; b.position.copy(h); b.v.set((random() - .5) * 1.1, .4 + random() * .7, .2 + random() * .5); b.scale.setScalar(.5 + random() * .4); if (++m.nn % 4 === 0) break; } }
    // the fish: from his hand, then between its paws
    g.visible = w > .12 && !done; L.forEach((o, i) => o.visible = i === bite); const hx = s.x - .42 + .02 * sin(t * 3), hy = 1.5 + .1 * J + .05 * sin(w * 2.6) - .27 * low, hz = s.z + .22, H = V(hx, hy, hz), n = m.R || (m.R = V()); const Z = 1.55; g.scale.setScalar(Z * ss(.1, .4, w) || .02);
    if (!his) { g.position.lerpVectors(V(d.s.px + .7, .95, .66), H, show); g.rotation.set(0, .5, .16 * sin(t * 4.4) * (1 - low)); m.g0 = null; } else { if (!m.g0) { m.g0 = g.position.clone(); m.r0 = g.rotation.z; } const e = ss(3.75, 4.05, w), to = c.P.head.localToWorld(V(-(bite ? cutAt[bite] - .035 : .2) * Z, -.13, .35)); g.position.lerpVectors(m.g0, to, e); g.rotation.set(c.ry * .0, mix(.5, c.ry, e), mix(m.r0, PI / 2, e)); }
    // his side of it
    a.long = .8; const go = show * (1 - back); p.px = .2 * go; p.pz = .08 * go; p.ry = -.16 + .2 * go; p.hy += .34 * go; p.lx = .85 * go; p.ly = mix(.1, -.35, low) * go; p.hx += .05 * low; face(p, w < 3.2 ? (J > 0 ? 'grin' : 'happy') : 'grin'); if (!his) { const q = d.body.worldToLocal(H.clone()); hands(p, null, [q.x, q.y - UP + .015, q.z], show); if (w > .2) { p.hz += .04 * sin(w * 3); } } else { const h = c.P.head.localToWorld(V(-.03 + .05 * sin(w * 6.5), .33, .04)), q = d.body.worldToLocal(h); hands(p, null, [q.x, q.y - UP, q.z], ss(6.9, 7.2, w) * (1 - ss(8.1, 8.5, w))); hands(p, [.24, .62, .62], [.24, .62, .62], ss(4, 4.4, w) * (1 - ss(6.6, 6.9, w))); p.blush = .6; }
    if (w > 7.25) once(d, 'l', () => { S.purr(); d.hearts(3, .7); }); if (w > 8.8) d.stop();
  } };
