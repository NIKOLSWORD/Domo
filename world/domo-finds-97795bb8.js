// What Domo brings home from his walks. Once a day a cloth bundle waits beside him; tapped, it hops into his arms, he unwraps it
// and the find stands next to him for the rest of the day. Which find it is, its words and the album: finds.js. This file only plays.
import * as T from './three-1cf3b209.js'; import { Domo } from './domo-97795bb8.js'; import { clamp, mix, ss, hex, blend } from './domo-make-5bdda191.js'; import { ball, pot, add as join, done } from './domo-place-97795bb8.js';
const { face, hands, once, MOVES, UP, V } = Domo.kit, { sin, cos, abs, max, min, PI, hypot, random, atan2 } = Math;
/* beside the Christmas tree it stands further back, clear of his arm when he fetches a present */ const LAMP = V(-1.69, 0, .3), FIR = V(-1.5, 0, -.3), SIZE = .66, BIG = .8, MID = .2, NEAR = .98; // where it waits; how large a find stands there and in his hands; the middle of the bundle above its foot; how close he may come before it makes room
const RED = hex('#DC5B41'), DEEP = hex('#AE3B2B'), CREAM = hex('#FFF1DC'), back = q => { const c = 2.2, u = clamp(q) - 1; return 1 + (c + 1) * u * u * u + c * u * u; }; // comes a little too far and settles
const add = (B, g, c, ...o) => join(B, g, Array.isArray(c) ? () => c : c, ...o);

/** The outline of the full bundle, and how its folds gather under the knot. */
const LINE = [[0, 0], [.13, 0], [.2, .012], [.243, .05], [.262, .115], [.254, .19], [.216, .262], [.15, .322], [.085, .362], [.05, .39], [.044, .415], [0, .42]];
const fold = (a, y) => 1 + ss(.08, .36, y) * (.1 * cos(a * 7 + .6) + .045 * cos(a * 13 + 2)) + .025 * sin(a * 2 + 1);
const wide = y => { for (let i = 1; i < LINE.length; i++) if (y <= LINE[i][1]) { const [r0, y0] = LINE[i - 1], [r1, y1] = LINE[i]; return mix(r0, r1, (y - y0) / (y1 - y0 || 1)); } return 0; };
/** One corner of the cloth above the knot. */
const corner = (len, w) => { const g = ball(1, 20, 18), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = (P.getY(i) + 1) / 2, x = P.getX(i), z = P.getZ(i), k = w * Math.pow(max(0, sin(PI * (.1 + .9 * u) ** .8)), .75) / max(.03, 2 * Math.sqrt(u * (1 - u))); P.setXYZ(i, x * k, u * len, z * .02 + .05 * u * u - .035 * (x * k / w) ** 2); } g.computeVertexNormals(); return g; };
const dot = (r, x, y, z, pitch, yaw) => { const g = ball(r, 12, 7); g.scale(1, 1, .2); g.rotateX(pitch); g.rotateY(yaw); g.translate(x, y, z); return g; };

function sack(d) {
  const g = new T.Group(), B = pot(), H = new T.LatheGeometry(LINE.map(q => new T.Vector2(...q)), 56), P = H.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), q = fold(atan2(x, z), y); P.setXYZ(i, x * q, y, z * q); } H.computeVertexNormals();
  add(B, H, ([x, y, z]) => blend(RED, DEEP, clamp(.5 - .5 * cos(atan2(x, z) * 7 + .6)) * ss(.1, .34, y) * .75 + .5 * ss(.03, 0, y)));
  for (let i = 0; i < 24; i++) { const a = i * 2.39996 + .5, y = .045 + .255 * ((i + .5) / 24), r = wide(y) * fold(a, y), s = (wide(y - .02) - wide(y + .02)) / .04; add(B, dot(.031 - .012 * ss(.2, .3, y), sin(a) * r, y, cos(a) * r, -Math.atan(s), a), CREAM); }
  add(B, new T.TorusGeometry(.043, .024, 12, 26), RED, [0, .405, 0], [PI / 2, 0, 0]); add(B, ball(.046, 16, 12), DEEP, [0, .418, 0], [0, 0, 0], [1, .8, 1]);
  for (const s of [-1, 1]) add(B, corner(.225, .075), ([, y]) => blend(DEEP, RED, ss(0, .09, y)), [s * .012, .415, .006], [.12, s * .25, -s * .72]);
  const m = new T.Group(); done(B, d, m, {}); m.position.y = -MID; g.add(m); g.visible = false; d.scene.add(g); return g;
}
/** The same cloth, open on his hands: flat where the find stands, one corner hangs down in front, one over each arm. */
const lap = (u, v) => { const X = (u - v) * .7071, Z = (u + v) * .7071, r = hypot(X, Z), a = atan2(X, Z), s = max(0, r - .2), q = s - .08 * (1 - Math.exp(-s / .08)), out = min(r, .2) + (s - q) + (.26 + .16 * cos(a * 8 + .4)) * q; return [sin(a) * out, -.93 * q - .02 * r, cos(a) * out]; };
function cloth(d) {
  const g = new T.Group(), B = pot(), H = new T.BoxGeometry(1, .012, 1, 34, 1, 34), P = H.attributes.position, tone = [];
  for (let i = 0; i < P.count; i++) { const u = P.getX(i), v = P.getZ(i), [x, y, z] = lap(u, v); tone.push(max(abs(u), abs(v)) > .445); P.setXYZ(i, x, y + P.getY(i), z); } H.computeVertexNormals(); let n = 0; const col = () => tone[n++] ? CREAM : RED; add(B, H, col);
  for (let i = -3; i < 4; i++) for (let j = -3; j < 4; j++) { const u = i * .15 + (j & 1 ? .075 : 0), v = j * .13; if (max(abs(u), abs(v)) > .4) continue; const e = .012, A = V(...lap(u + e, v)).sub(V(...lap(u - e, v))), C = V(...lap(u, v + e)).sub(V(...lap(u, v - e))), N = C.cross(A).normalize(), q = ball(.03, 12, 7); q.scale(1, .2, 1); q.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), N)); const [x, y, z] = lap(u, v); add(B, q, CREAM, [x + N.x * .007, y + N.y * .007, z + N.z * .007]); }
  done(B, d, g, {}); g.visible = false; d.scene.add(g); return g;
}
/** A star with four points, drawn once. */
export const star = () => { const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.translate(48, 48); const g = x.createRadialGradient(0, 0, 0, 0, 0, 46); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,244,214,.95)'); g.addColorStop(1, 'rgba(255,222,150,0)'); x.fillStyle = g; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = i % 2 ? 11 : 46; x[i ? 'lineTo' : 'moveTo'](sin(a) * r, cos(a) * r); } x.fill(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };

export class Finds {
  constructor(d) { this.d = d; this.t = 0; this.wait = this.vis = this.bump = this.v = 0; this.pic = null; this.at = LAMP.clone(); this.next = 1.2; this.sparks = []; this.glow = 0;
    const flat = o => new T.SpriteMaterial({ transparent: true, depthWrite: false, ...o }); this.g = sack(d); this.sheet = cloth(d);
    // the picture keeps its soft edge: its colours are already mixed with their own clearness
    this.find = new T.Sprite(flat({ blending: 5, blendEquation: 100, blendSrc: 201, blendDst: 205, alphaTest: .01 })); this.find.renderOrder = 5; this.find.visible = false; d.scene.add(this.find);
    this.halo = new T.Sprite(flat({ map: d.kit.soft([[0, 'rgba(255,214,130,.85)'], [.35, 'rgba(255,190,96,.42)'], [1, 'rgba(255,170,70,0)']], 128), blending: T.AdditiveBlending })); this.halo.renderOrder = 4; this.halo.visible = false; d.scene.add(this.halo);
    this.shade = d.mesh(new T.PlaneGeometry(2.7, 1.5, 6, 4), d.shade.material, d.scene, [LAMP.x, .012, LAMP.z]); this.shade.rotation.x = -PI / 2; this.shade.renderOrder = 2; this.shade.visible = false; this.lit = d.rays.heed([this.g, this.sheet], 'bag', .25); this.lay(0); }
  get ground() { return this.d.kind === 'snow' ? .06 : 0; }
  get acting() { return this.d.act?.name === 'unwrap'; }
  get busy() { return this.acting || this.sparks.some(m => m.visible) || abs(this.v) > .05 || this.wait && !this.d.calm && this.t - this.next > -.1; }
  /** Is there something to tap, and how near is the finger? Below 1 it is on it. */
  near(px, py) { const d = this.d; if (this.acting || this.vis < .35 || !(this.wait || this.pic)) return 9; const p = V(this.at.x, this.ground + (this.wait ? .24 : SIZE * .5), this.at.z).project(d.cam), k = d.h / 2 / Math.tan(12 * PI / 180) / max(.2, d.cam.position.z - this.at.z), r = max(30, k * .36); return hypot((p.x + 1) / 2 * d.w - px, (1 - p.y) / 2 * d.h - py) / r; }
  /** A picture, ready to be shown. */
  make(im) { const t = new T.Texture(im); t.premultiplyAlpha = true; t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; }
  /** `n` things wait in the bundle; without any the find of today stands there. */
  lay(n, pic) { this.wait = n; this.times = 0; if (pic !== undefined) this.wear(pic); this.next = this.t + .9; this.d.dirty = true; }
  wear(t) { if (this.pic && this.pic !== t) this.pic.dispose?.(); this.pic = t; this.find.material.map = t; this.find.material.needsUpdate = true; }
  /** It gives a sign: "I am here". */
  stir() { this.next = this.t; }
  burst(at, n = 14) { this.map || (this.map = star()); for (let i = 0; i < n; i++) { let m = this.sparks.find(q => !q.visible); if (!m) { if (this.sparks.length > 21) return; m = new T.Sprite(new T.SpriteMaterial({ map: this.map, transparent: true, depthWrite: false, depthTest: false })); m.v = V(); m.renderOrder = 8; this.d.scene.add(m); this.sparks.push(m); } const a = (i + random() * .7) / n * 2 * PI, v = 1.3 + random() * 1.5; m.visible = true; m.life = -random() * .1; m.max = .7 + random() * .6; m.size = .12 + random() * .15; m.v.set(cos(a) * v, sin(a) * v * .9 + .5, .3); m.position.copy(at).add(V(cos(a) * .16, sin(a) * .16, .06)); m.spin = (random() - .5) * 3; m.material.rotation = random(); } }
  /** The picture at a place: with its own light it is bright, else it has the light of the hour. */
  put(at, size, lit = 0, turn = 0, sq = 0) { const m = this.find, q = this.lit.tint.value, f = this.lit.fire.value, t = { x: q.x + f.x * .5, y: q.y + f.y * .5, z: q.z + f.z * .5 }, c = m.material.color; m.position.copy(at); m.scale.set(size * (1 + sq), size * (1 - sq), 1); m.material.rotation = turn; c.setRGB(mix(min(1, t.x), 1, lit), mix(min(1, t.y), 1, lit), mix(min(1, t.z), 1, lit)); m.visible = !!this.pic && size > .01; }
  step(dt) {
    const d = this.d; this.t += dt; const t = this.t, far = d.framed === 'peek' || d.framed === 'cup' || d.framed === 'ball' || d.act?.name === 'wx', y = this.ground; this.vis += clamp((far ? 0 : 1) - this.vis, -dt * 5, dt * 4);
    for (const m of this.sparks) { if (!m.visible) continue; m.life += dt; const k = m.life / m.max; if (k >= 1) { m.visible = false; continue; } m.v.multiplyScalar(1 - 2.6 * dt); m.v.y -= .5 * dt; m.position.addScaledVector(m.v, dt); m.material.rotation += m.spin * dt; m.scale.setScalar(max(.001, m.size * ss(0, .12, k) * (1 - ss(.45, 1, k)) * (1 + .35 * sin(t * 26 + m.size * 90)))); }
    if (!this.acting) this.glow = max(0, this.glow - dt * 1.6); this.halo.visible = this.glow > .01; this.halo.material.opacity = this.glow;
    if (this.acting) return; { const SPOT = d.yule ? FIR : LAMP, px = d.s.px || 0, pz = d.s.pz || 0, x = SPOT.x - px, z = SPOT.z - pz, r = hypot(x, z) || 1, N = NEAR + .7 * (d.cut.wide || 0), k = r < N && !(d.s.uy > .5) ? N / r : 1, e = 1 - Math.exp(-dt * 9); this.at.x += (px + x * k - this.at.x) * e; this.at.z += (min(pz + z * k, .34) - this.at.z) * e; } // he needs the place: it moves aside
    // on the ground: a wobble every few seconds, two when it is impatient
    this.bump += this.v * dt; this.v += (-150 * this.bump - 9 * this.v) * dt; const a = this.vis * (this.vis < 1 ? back(this.vis) : 1), on = this.wait > 0; this.sheet.visible = false;
    if (on && t > this.next && !d.calm) { const k = t - this.next, h = k < .34 ? sin(k / .34 * PI) : k > .44 && k < .7 ? .55 * sin((k - .44) / .26 * PI) : 0; this.hop = h; this.lean = sin(k * 19) * .11 * (1 - ss(.55, 1, k)); if (!this.down && k > .34) { this.down = 1; this.v += 1.5; } if (k > 1) { this.next = t + min(24, 4.6 * 1.3 ** (this.times = (this.times || 0) + 1)) + random() * 2; this.hop = this.lean = this.down = 0; } }
    const sq = clamp(this.bump, -.3, .3), h = (this.hop || 0) * .13, s = .92 * a; this.g.visible = on && a > .02; this.g.scale.set(s * (1 + sq * .7), s * (1 - sq), s * (1 + sq * .7)); this.g.position.set(this.at.x, y + h + MID * s * (1 - sq), this.at.z); this.g.rotation.set(0, .5, this.lean || 0);
    if (!on && this.pic) this.put(V(this.at.x, y + SIZE * .5 * a * (1 - sq), this.at.z), SIZE * a, 0, 0, sq); else this.find.visible = false;
    const w = on ? .3 : .27; this.shade.visible = a > .05 && (on || !!this.pic); this.shade.position.set(this.at.x + .03, y + .012, this.at.z + .01); this.shade.scale.set(w * a * (1 - h * 1.4), .2 * a * (1 - h * 1.4), 1); this.shade.material.opacity = d.shade.material.opacity;
  }
  /** The end of the show, however it came: the find stands on the ground. */
  settle() { this.g.visible = this.sheet.visible = false; this.hop = this.lean = this.down = 0; this.next = this.t + 1.6; this.vis = 1; }
}

const T1 = .28, T2 = .88, OPEN = 2, HOME = 4.7, LAND = 5.24;
MOVES.unwrap = {
  d: 5.7, long: .28, start: (d, o) => { d.idle = null; d.bag.show = o.pic; }, end: (d, a) => { const B = d.bag; if (a?.mem && !a.mem.out && B.show) B.wear(B.show); B.show = null; if (!a?.mem?.down) B.v += 1.6; B.settle(); },
  f(p, k, d, a) {
    const B = d.bag, m = a.mem, F = d.front, y0 = B.ground, W = (x, y, z) => d.body.localToWorld(V(x, y, z)), e = ss(.08, .36, k) * (1 - ss(5.25, 5.65, k)), g = B.g, S = V(B.at.x, y0 + MID * .92, B.at.z);
    let look = null; g.visible = k < OPEN; B.shade.visible = k < T2 || k > HOME + .2;
    if (k < T2) { // it crouches and jumps, once over its own head: up beside him, then down into his hands, so that it never crosses his eyes
      const c = ss(0, .18, k) * (1 - ss(T1 - .03, T1 + .07, k)), u = clamp((k - T1) / (T2 - T1)), v = S.clone().lerp(W(0, .6, .82 + F), u ** 1.7); v.y = mix(S.y, W(0, .6, 0).y, u) + sin(PI * u ** .8) * .92 - .05 * c; g.position.copy(v); g.scale.set(.92 + .16 * c, .92 - .24 * c + .14 * sin(u * PI), .92 + .16 * c); g.rotation.set(0, .5 * (1 - u), -2 * PI * ss(.02, .96, u)); look = v; B.shade.scale.set(.3 * (1 - u), .2 * (1 - u), 1); if (k > T1) once(d, 'jump', () => d.onStir?.(1));
      face(p, u > .3 ? 'wide' : 'open'); hands(p, [.44, .56 + .1 * u, .6], [.44, .56 + .1 * u, .6], e); p.palm = .4 * e;
    } else if (k < OPEN) { // caught; what is inside? he shakes it twice
      once(d, 'got', () => { d.v.sq += 3; d.v.by -= .6; d.shine(); }); const q = ss(1.14, 1.2, k) * (1 - ss(1.4, 1.48, k)) + ss(1.54, 1.6, k) * (1 - ss(1.76, 1.82, k)), r = sin(k * 44) * q, full = ss(1.8, OPEN, k), y = .6 + .02 * abs(r) + .03 * full, bang = max(0, 1 - (k - T2) / .22);
      g.position.copy(W(.05 * r, y, .82 + F)); g.rotation.set(.1, .1, .17 * r + .1 * sin(k * 70) * full); const s = .92 * (1 + .1 * full); g.scale.set(s * (1 + .12 * bang), s * (1 - .14 * bang + .1 * full), s * (1 + .12 * bang));
      face(p, full > .3 ? 'wide' : 'focus'); p.hz = -.1 * ss(1, 1.15, k) * (1 - full); p.hy = .08 * r; p.ly = -.6; p.hx = .08; hands(p, [.29 - .05 * r, y - .05 - UP, .76], [.29 + .05 * r, y - .05 - UP, .76], 1); p.palm = 0;
    } else {
      once(d, 'open', () => { m.out = 1; B.wear(B.show); B.show = null; B.burst(W(0, .78, 1 + F)); B.glow = .95; d.v.sq -= 2.6; d.shine(); d.onFind?.('open'); });
      const u = clamp((k - HOME) / (LAND - HOME)), up = back((k - OPEN) / .46), hold = 1 - ss(HOME - .12, HOME + .1, k), show = W(.012 * sin(k * 2.1), mix(.5, .56 + BIG * .5 + .012 * sin(k * 3), up), .98 + F), land = V(B.at.x, y0 + SIZE * .5, B.at.z);
      if (u < 1) { const v = show.lerp(land, u * u * (3 - 2 * u)); v.y += 4 * u * (1 - u) * .34; B.put(v, mix(BIG, SIZE, u) * clamp(up, 0, 1.2), 1 - u, .055 * sin(k * 2.4) * (1 - u) - 2 * PI * 0); look = v; }
      else { once(d, 'land', () => { m.down = 1; B.bump = 0; B.v = 2.2; d.onFind?.('land'); }); const dt = clamp(k - (m.k ?? k), 0, .05); for (let i = 0; i < 2; i++) { B.bump += B.v * dt / 2; B.v += (-150 * B.bump - 9 * B.v) * dt / 2; } B.put(V(B.at.x, y0 + SIZE * .5 * (1 - B.bump), B.at.z), SIZE, 0, 0, B.bump); } m.k = k;
      B.shade.scale.set(.27 * u, .2 * u, 1); B.halo.position.copy(B.find.position); B.halo.position.z -= .08; B.halo.scale.setScalar(1.9 * clamp(up, 0, 1.15)); B.glow = (.34 + .6 * (1 - ss(OPEN, OPEN + .7, k)) + .05 * sin(k * 5)) * hold;
      const s = clamp(back((k - OPEN) / .34), 0, 1.2) * hold; B.sheet.visible = s > .01; B.sheet.position.copy(W(0, .56, .82 + F)); B.sheet.scale.set(.82 * s, .82 * s, .82 * s); B.sheet.rotation.set(.16, .02 * sin(k * 1.7), .02 * sin(k * 2.2));
      const joy = ss(OPEN + .3, OPEN + .45, k); face(p, !joy ? 'wide' : k < HOME ? 'open' : 'grin'); if (joy) once(d, 'joy', () => { d.v.by = 2.3; d.v.sq -= 1; }); p.blush = max(p.blush || 0, .8 * joy); p.hz = .06 * sin(k * 3.2) * joy * hold; p.bz = -.03 * sin(k * 3.2) * joy * hold; p.ly = -.45 * (1 - joy) * hold; p.hx = -.03 * joy;
      const c = min(1, s); hands(p, [.36, .5 - UP, .74], [.36, .5 - UP, .74], hold); if (hold < .98) hands(p, [mix(.36, .7, 1 - hold), .5, .4], [.42, .42, .36], (1 - hold) * e); p.palm = .5 * c;
    }
    if (look && (k < T2 || k > HOME)) { const f = k < T2 ? 1 - .7 * ss(.55, T2, k) : ss(HOME, HOME + .2, k) * (1 - ss(LAND + .1, 5.6, k)); p.hy = clamp(look.x * .42, -.5, .5) * f; p.lx = clamp(look.x * .9, -1, 1) * f; p.ly = clamp((look.y - 1.1) * 1.1, -.8, .9) * f; p.hx = -.16 * p.ly; p.uy = clamp(look.x * .2, -.25, .25) * f; }
  } };
/** "Look what I found!": he turns to the bundle and shows it with his hand. */
MOVES.point = { d: 2.3, long: .3, f(p, k, d) { const B = d.bag, e = ss(0, .26, k) * (1 - ss(1.85, 2.25, k)), x = B ? clamp((B.at.x - (d.s.px || 0)) * .5, -.8, .8) : -.6, b = sin(k * 8.5) * e; once(d, 'hop', () => { d.v.by = 2.2; d.v.sq -= 1; }); face(p, k < 1.5 ? 'open' : 'grin'); const s = ss(.25, .6, k) * (1 - ss(1.2, 1.55, k)); p.hy = x * .55 * s; p.lx = x * s; p.ly = -.7 * s; p.hx = .1 * s + .03 * b; p.uy = x * .3 * e; p.hz = .05 * b; hands(p, [1.02, .62 + .03 * b, .52], [.5, .8 + .06 * b, .5], e); p.palm = .5 * e; } };
