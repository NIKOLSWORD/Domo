// The light of the place. Everybody throws a shadow on the ground: from the sun or the moon, which stand on the left in every background picture, and from the lamp, whose warm light lies around its foot.
// A shadow here is no picture and needs no second drawing. Every corner of a fine net on the ground looks towards the light and asks how closely the others pass by: a few rounded sticks stand for each figure.
// So it follows every move, is sharp at the feet and soft far away, and costs a phone next to nothing.
import * as T from './three-1cf3b209.js'; import { AIR } from './domo-ccda0699.js';
import { AT, LOW, TALL, bent, snowAt } from './domo-place-ccda0699.js';
const { min, max, sqrt } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), ss = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, N = 32;
/** Where the light comes from at each hour, how soft its edges are, how dark its shadow is, and the thin edge it draws on everybody. */
export const HOURS = {
  morning: { at: [-1, .66, -.12], soft: .19, dark: .36, edge: [.2, .15, .1] }, day: { at: [-.64, 1, -.16], soft: .085, dark: .56, edge: [.12, .115, .1] },
  evening: { at: [-1, .5, -.07], soft: .085, dark: .74, edge: [.62, .33, .12] }, night: { at: [-.72, 1, -.18], soft: .13, dark: .42, edge: [.12, .19, .28] } };
/** The ground of each picture where he stands, and what a shadow on it looks like: on grass its own colour, darker; on snow a quiet grey-blue, never violet. */
const SOIL = { spring: [[132, 130, 86], [179, 176, 117], [150, 129, 73], [39, 61, 53]], summer: [[94, 109, 71], [146, 158, 83], [101, 92, 37], [32, 54, 43]], autumn: [[146, 116, 68], [187, 164, 100], [154, 116, 59], [45, 55, 44]], winter: [[151, 140, 130], [199, 185, 163], [169, 140, 110], [52, 69, 83]] },
  COLD = [[104, 118, 134], [112, 130, 152], [96, 102, 112], [20, 31, 42]], TIMES = ['morning', 'day', 'evening', 'night'];
const NET = `#define N ${N}
uniform vec4 uA[N], uB[N], uSun, uLamp; uniform int uAll, uFew; uniform float uGlow; varying vec2 vL;
float open(vec3 o, vec3 d, float far, float k, int n) { float f = 1.;
 for (int i = 0; i < N; i++) { if (i >= n) break; vec3 a = uA[i].xyz, u = uB[i].xyz - a, w = o - a; float b = dot(d, u), p = dot(d, w), q = dot(u, u) - b * b, s = q > 1e-5 ? clamp((dot(u, w) - b * p) / q, 0., 1.) : 0., t = clamp(s * b - p, 0., far), r = mix(uA[i].w, uB[i].w, s), h = .06 + k * t;
  f *= 1. - (1. - smoothstep(r - h, r + h, length(w + d * t - u * s))) * min(1., 1.3 * r / h); }
 return f; }
void main() { vec4 W = modelMatrix * vec4(position, 1.), E = viewMatrix * W; vec3 o = W.xyz; float rim = smoothstep(4., 3.1, abs(o.x)) * uv.y; vL = vec2((1. - open(o, uSun.xyz, 9., uSun.w, uAll)) * rim, 0.);
 if (uGlow > .003) { vec3 d = uLamp.xyz - o; float l = length(d); d /= l; vL.y = uGlow * d.y * d.y * d.y * open(o, d, l, uLamp.w, uFew) * rim; }
 gl_Position = projectionMatrix * E; vec4 q = projectionMatrix * (E + vec4(0., 0., .4, 0.)); gl_Position.z = q.z / q.w * gl_Position.w; }`;
const LAY = `uniform vec3 uInk, uWarm; uniform float uDark; varying vec2 vL;
void main() { float a = uDark * vL.x, n = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 200.; gl_FragColor = vec4(uInk * a + uWarm * vL.y + n * step(.002, a + vL.y), a); }`;

export class Rays {
  constructor(d) {
    this.d = d; this.A = new Float32Array(N * 4); this.B = new Float32Array(N * 4); this.n = 0; const nx = 104, nz = 34, g = new T.PlaneGeometry(8, 1, nx, nz), p = g.attributes.position; this.deep = []; // the cells are small only where he stands
    for (let i = 0; i < p.count; i++) { const v = .5 - p.getY(i), z = v < .3 ? -2.3 + 1.6 * (v / .3) ** .8 : v < .8 ? -.7 + 1.5 * (v - .3) / .5 : .8 + .75 * (v - .8) / .2; const x = p.getX(i) / 4, X = max(x, -x); p.setXYZ(i, (x < 0 ? -1 : 1) * (X < .615 ? X / .615 * 1.7 : 1.7 + (X - .615) / .385 * 2.3), 0, z); this.deep.push(z); }
    const U = this.U = { uA: { value: this.A }, uB: { value: this.B }, uSun: { value: { x: 0, y: 1, z: 0, w: .1 } }, uLamp: { value: { x: AT[0], y: 1.6, z: AT[2], w: .07 } }, uAll: { value: 0 }, uFew: { value: 0 }, uGlow: { value: 0 }, uInk: { value: V() }, uWarm: { value: V() }, uDark: { value: 0 } };
    this.net = d.mesh(g, new T.ShaderMaterial({ vertexShader: NET, fragmentShader: LAY, blending: 5, blendEquation: 100, blendSrc: 201, blendDst: 205, depthWrite: false, premultipliedAlpha: true, uniforms: U }), d.scene); this.net.frustumCulled = false; this.net.renderOrder = -2; /* painted onto the snow (-3) before anybody stands on it: so it may lie well above every bump and still touches nobody's feet */ this.hour = HOURS.day; this.at = V(0, 1, 0); this.own = []; Object.assign(d.place.U, { uLamp: U.uLamp, uGlow: U.uGlow }); this.q = V(); this.aim = V();
  }
  /** A new season or hour: the net lies on the snow or on the grass. */
  lay(kind, time) {
    const snow = kind === 'snow', H = this.hour = HOURS[time], k = TIMES.indexOf(time), U = this.U, g = this.net.geometry, p = g.attributes.position, u = g.attributes.uv; this.at.set(...H.at).normalize(); Object.assign(U.uSun.value, { x: this.at.x, y: this.at.y, z: this.at.z, w: H.soft });
    const c = snow ? COLD[k] : SOIL[kind][k].map(v => v * .28), w = snow ? [.6, .4, .21] : SOIL[kind][k].map((v, i) => [.62, .4, .15][i] * (.6 + v / 260)); U.uInk.value.set(...c.map(v => v / 255)); U.uWarm.value.set(...w); this.d.shade.material.color.set(`rgb(${c.map(v => Math.round(v * (snow ? .8 : .7)))})`);
    if (this.on !== snow) { this.on = snow; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = this.deep[i]; p.setY(i, snow ? snowAt(x, z - .12) * ss(-1.42, -1.1, z) : 0); u.setXY(i, 0, snow ? ss(-1.5, -1.05, z) * ss(1.18, 1.0, z) : ss(-2.3, -1.4, z) * ss(1.12, .74, z)); } p.needsUpdate = u.needsUpdate = true; }
  }
  /** One rounded stick: two ends and how thick it is there. */
  put(a, r, b = a, q = r) { const n = this.n; if (n >= N) return; const A = this.A, B = this.B, i = n * 4; A[i] = a.x; A[i + 1] = a.y; A[i + 2] = a.z; A[i + 3] = r; B[i] = b.x; B[i + 1] = b.y; B[i + 2] = b.z; B[i + 3] = q; this.n = n + 1; }
  /** How much of a light reaches a place: 1 nobody in between, 0 none. The same sum as in the net, for one point; `skip` leaves out the sticks of the one who stands there. */
  open(o, dir, far, soft, from = 0, to = 0, n = this.n) {
    let f = 1; const A = this.A, B = this.B; for (let i = 0; i < n * 4; i += 4) {
      if (i >= from * 4 && i < to * 4) continue; const ux = B[i] - A[i], uy = B[i + 1] - A[i + 1], uz = B[i + 2] - A[i + 2], wx = o.x - A[i], wy = o.y - A[i + 1], wz = o.z - A[i + 2], b = dir.x * ux + dir.y * uy + dir.z * uz, p = dir.x * wx + dir.y * wy + dir.z * wz, q = ux * ux + uy * uy + uz * uz - b * b;
      const s = q > 1e-5 ? min(1, max(0, (ux * wx + uy * wy + uz * wz - b * p) / q)) : 0, t = min(far, max(0, s * b - p)), r = A[i + 3] + (B[i + 3] - A[i + 3]) * s, h = .12 + soft * t; f *= 1 - (1 - ss(r - h, r + h, sqrt((wx + dir.x * t - ux * s) ** 2 + (wy + dir.y * t - uy * s) ** 2 + (wz + dir.z * t - uz * s) ** 2))) * min(1, 1.3 * r / h);
    } return f; }
  /** Somebody else in the picture gets the light that falls on their own place: less sun in Domo's shadow, more of the lamp close to it. `who` names their sticks in gather(). */
  heed(g, who, high = .35) { const G = [].concat(g), L = { g: G[0], who, high, fire: { value: V() }, tint: { value: V(1, 1, 1) }, to: { value: V(-.9, .1, .42) }, edge: { value: V() } }; for (const o of G) o.traverse(m => { const u = m.material?.uniforms; if (u?.uFire === AIR.uFire) { u.uFire = L.fire; u.uFireAt = L.to; u.uEdge = L.edge; if (u.uTint === AIR.uTint) u.uTint = L.tint; } }); this.own.push(L); return L; }
  /** The lamp as somebody at a place sees it: from where, and how strongly (1 where Domo usually stands). */
  warm(o, to, from, n) { const l = this.U.uLamp.value, v = this.q.set(l.x - o.x, l.y - o.y, l.z - o.z), f = v.length(), k = min(2.4, 5.7 / (f * f + .6)); v.multiplyScalar(1 / f); const s = from === undefined ? 1 : this.open(o, v, f, l.w, from, n, this.few); to.set(v.x, v.y, v.z + .42).normalize(); return k * s; }
  /** The candles on his cake shine on everybody near them; their light joins that of the lamp, from wherever it is stronger. */
  candles(o, to, s) { const C = this.candle; if (!C || C.k < .01) return s; const v = this.q.set(C.at.x - o.x, C.at.y - o.y, C.at.z - o.z), f = v.length(), k = C.k * min(1.1, 1.24 / (f * f + .7)); s *= 1 - .6 * C.k; /* beside so many candles the lamp seems weaker */ v.set(v.x / f, v.y / f, v.z / f + .2).normalize(); to.multiplyScalar(s).addScaledVector(v, k); const n = to.length() || 1; to.multiplyScalar(1 / n); return max(n, .8 * (s + k)); }
  /** Who stands where at this moment. */
  gather() {
    const at = this.where || (this.where = {}), mark = (k, f) => { const n = this.n; f(); at[k] = [n, this.n]; };
    const d = this.d, w = (o, x, y, z) => V(x, y, z).applyMatrix4(o.matrixWorld), both = f => { f(-1, 0); f(1, 1); }, known = this.known || (this.known = new Set()); this.n = 0;
    const here = g => { if (!g?.visible) { known.delete(g); return false; } if (!known.has(g)) { known.add(g); g.updateWorldMatrix(true, true); } return true; }; // whoever has just come does not know yet where they stand
    if (d.root.visible && !d.tiny && !(d.sunk > .05)) { // hidden, or far away: no shadow of his here
      const B = d.body, H = d.head, S = SUITS[d.wear.suit] || (d.wear.party ? SUITS.party : null); this.put(w(B, 0, .44, 0), .47, w(B, 0, .84, 0), .44); this.put(w(H, -.31, -.05, 0), .57, w(H, .31, -.05, 0), .57);
      both(k => this.put(w(H, k * .74, .37, 0), .14, w(H, k * .04, .86, 0), .15)); this.put(w(H, .568, .5, 0), .14, w(H, .568, .9, 0), .14); both((k, i) => this.put(w(d.feet[i], 0, .13, -.09), .15, w(d.feet[i], 0, .12, .12), .15));
      both((k, i) => { const a = d.arms[i]; this.put(a.s.clone().applyMatrix4(B.matrixWorld), a.o ? .13 : .17, a.hand.clone().applyMatrix4(B.matrixWorld), .15); }); if (S) for (const [on, a, r, b, q] of S) this.put(w(d[on], ...a), r, w(d[on], ...b), q);
    }
    const C = d.sky?.cat; if (here(C?.g)) mark('cat', () => { const k = C.k ?? 1, P = C.P; this.put(w(P.body, 0, -.08, -.02), .2 * k, w(P.body, 0, .26, .02), .17 * k); this.put(w(P.head, -.07, 0, 0), .24 * k, w(P.head, .07, 0, 0), .24 * k); });
    const Q = d.house?.g; if (here(Q?.g)) mark('guest', () => { const h = Q.is.tall * Q.is.k * Q.k, r = .3 * h; this.put(V(Q.at.x, Q.at.y + r, Q.at.z), r, V(Q.at.x, Q.at.y + h - r, Q.at.z), r * .85); });
    const F = d.fridge; if (here(F?.g)) mark('fridge', () => both(k => this.put(w(F.g, k * .26, .36, 0), .31, w(F.g, k * .26, 2.08, 0), .31)));
    const b = d.P.ball; if (b?.visible) this.put(b.getWorldPosition(V()), .27); const g = d.bag; if (g?.vis > .3 && g.at) mark('bag', () => this.put(V(g.at.x, g.at.y + .2, g.at.z), .21));
    const W = d.garden; if (W?.kind && W.vis > .3) mark('grow', () => W.sticks((...q) => this.put(...q)));
    const Y = d.tree; if (Y?.kind && Y.g.visible && Y.vis > .5) mark('tree', () => Y.sticks((...q) => this.put(...q)));
    const D = d.den; if (D?.k > .3 && D.at === 'heap') this.put(V(-.2, .1, -.05), .95 * D.k, V(-.2, .85 * D.k, -.05), .5 * D.k);
    const T0 = d.sky?.umb; if (here(T0) && d.sky.top) this.put(w(d.sky.top, -.62, -.16, 0), .3 * (d.sky.open || .2), w(d.sky.top, .62, -.16, 0), .3 * (d.sky.open || .2));
    this.U.uFew.value = this.few = this.n; const L = d.post; // the lamp stands in the way of the sun only
    if (L?.g && L.g.visible && !(d.away > .5)) { const q = L.g.position.y, [x, y] = bent(L.B || 0, 0, TALL), l = L.now || L.light, a = V(AT[0], q, AT[2]), m = V(AT[0] + x * .5 * LOW, q + y * .52 * LOW, AT[2]); if (L.wide) { const at = h => { const [u, v] = bent(L.B || 0, 0, h); return V(AT[0] + u * LOW, q + v * LOW, AT[2]); }, [A, B, C] = L.wide; this.put(at(A[0]), A[1] * LOW, at(B[0]), B[1] * LOW); this.put(at(B[0]), B[1] * LOW, at(C[0]), C[1] * LOW); } else { this.put(a, .05, m, .045); this.put(m, .045, V(AT[0] + x * LOW * .96, q + y * .9 * LOW, AT[2]), .045); } this.put(V(AT[0] + l[0], q + l[1] - .04, AT[2] + l[2]), .17, V(AT[0] + l[0], q + l[1] + .1, AT[2] + l[2]), .15); }
    this.U.uAll.value = this.n;
  }
  /** Before every picture. `lamp`: how bright it burns, 0 to 1 and a little over while it flickers. */
  step(lamp) {
    const d = this.d, U = this.U, L = d.post; this.gather(); U.uDark.value = this.hour.dark * (.18 + .82 * (d.sky?.dull ?? 1) ** 1.3); U.uGlow.value = lamp; if (L?.g) { const l = L.now || L.light, a = U.uLamp.value; a.x = AT[0] + l[0]; a.y = max(.5, L.g.position.y + l[1]); a.z = AT[2] + l[2]; }
    const F = this.fire || 0, c = this.aim, sh = this.hour.dark * (d.sky?.dull ?? 1), o = d.root.position; c.set(o.x, o.y + 1.25, o.z); AIR.uFire.value.set(1, .7, .3).multiplyScalar(this.candles(c, AIR.uFireAt.value, F * this.warm(c, AIR.uFireAt.value)));
    for (const L of this.own) { if (!L.g.visible) continue; L.g.getWorldPosition(c); c.y += L.high; const [a, b] = this.where[L.who] || [0, 0], s = this.open(c, this.at, 9, .2, a, b); const lamp = F * this.warm(c, L.to.value, a, b); L.fire.value.set(1, .7, .3).multiplyScalar(L.after ? lamp : this.candles(c, L.to.value, lamp)); L.tint.value.copy(AIR.uTint.value).multiplyScalar(1 - .5 * sh * (1 - s)); L.edge.value.copy(AIR.uEdge.value).multiplyScalar(s); L.after?.(L); }
  }
}
/** What a costume adds to his outline: on his head or body, from here to there. */
const SUITS = {
  tree: [['body', [0, .3, 0], .82, [0, 1.5, 0], .66], ['head', [0, .2, 0], .66, [0, 1.25, 0], .1]], santa: [['head', [0, .7, 0], .42, [.32, 1.18, 0], .14]], night: [['head', [0, .7, 0], .4, [.5, 1.02, 0], .13]],
  rain: [['head', [-.55, .38, 0], .3, [.55, .38, 0], .3]], chef: [['head', [0, .7, 0], .44, [0, 1.12, 0], .46]], summer: [['head', [-.7, .5, 0], .16, [.7, .5, 0], .16]], party: [['head', [0, .85, 0], .22, [0, 1.3, 0], .05]],
  shop: [['head', [-.42, .84, 0], .34, [.42, .9, 0], .32]], bank: [['head', [-.5, .62, .3], .06, [.5, .62, .3], .06]], bell: [['head', [-.22, .98, 0], .2, [-.28, 1.18, 0], .2]], art: [['head', [-.68, .76, 0], .22, [.52, .9, 0], .2]], frost: [['head', [0, .72, 0], .42, [0, 1.0, 0], .3]] };
