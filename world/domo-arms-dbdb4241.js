// Domo's arms. Close to him they are soft clay, as in his picture. When a hand has to go farther than clay can, the elbow opens along the line that is drawn across his arm:
// polished tubes slide out of each other, the thinnest first, and the hand keeps its shape on the end of them. Closed again, nothing of it shows.
import * as T from './three-1cf3b209.js'; import { info } from './domo-shape-da7b8990.js'; import { clamp, mix, ss, hex } from './domo-make-5bdda191.js';
const { sin, cos, PI, hypot, max, min, atan2, sqrt } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
/** The length of the clay, its round end in the shoulder, how far clay may stretch before the elbow opens, when it shuts again; the distance between two tubes and how many there are at most. */
const L = info.len, C = .19, OPEN = 1.37, SHUT = 1.2, STEP = .08, MOST = 40, DIR = info.dir;

/** The drawn line: how far a point lies beyond it, towards the hand. */
const lineOf = side => { const w = info.wrist, q = w[side]; return p => { const e = p.map((v, i) => v - w.c[i]); let x = dot(e, w.u) + 1e-5, y = dot(e, w.v) + 1e-5; const l = hypot(x, y); x /= l; y /= l; const a = x * x - y * y, b = 2 * x * y; return dot(e, w.n) - q[0] - q[1] * x - q[2] * y - q[3] * a - q[4] * b - q[5] * (x * a - y * b) - q[6] * (y * a + x * b); }; };

/** Cuts a net of points along a line into two that fit together without a seam. The points of the edge come along, as they lie when the arm is lifted. */
function halves(g, line) {
  const A = g.attributes, P = A.position.array, n = A.position.count, I = g.index.array, far = new Float32Array(n), more = [], seen = new Map(), out = [[], []]; for (let i = 0; i < n; i++) far[i] = line([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]);
  const between = (a, b) => { if (a > b) [a, b] = [b, a]; const key = a * n + b; let q = seen.get(key); if (q === undefined) { q = n + more.length; more.push([a, b, far[a] / (far[a] - far[b])]); seen.set(key, q); } return q; };
  for (let i = 0; i < I.length; i += 3) { let q = [I[i], I[i + 1], I[i + 2]]; const s = q.map(v => far[v] > 0 ? 1 : 0), k = s[0] + s[1] + s[2]; if (k === 0 || k === 3) { out[k ? 1 : 0].push(...q); continue; } const one = s.indexOf(k === 1 ? 1 : 0), [a, b, c] = [q[one], q[(one + 1) % 3], q[(one + 2) % 3]], u = between(a, b), w = between(a, c), side = s[one]; out[side].push(a, u, w); out[1 - side].push(u, b, c, u, c, w); }
  const cut = list => { const own = new Map(), from = [], idx = new Uint16Array(list.length), h = new T.BufferGeometry(); list.forEach((v, i) => { let q = own.get(v); if (q === undefined) { q = from.length; own.set(v, q); from.push(v); } idx[i] = q; });
    for (const name in A) { const { array: S, itemSize: k, normalized } = A[name], D = new S.constructor(from.length * k), unit = /ormal|N$/.test(name); from.forEach((v, i) => { if (v < n) { for (let c = 0; c < k; c++) D[i * k + c] = S[v * k + c]; return; } const [a, b, t] = more[v - n], w = []; for (let c = 0; c < k; c++) w.push(mix(S[a * k + c], S[b * k + c], t)); const l = unit ? 127 / (hypot(...w) || 1) : 1; for (let c = 0; c < k; c++) D[i * k + c] = normalized ? Math.round(w[c] * l) : w[c]; }); h.setAttribute(name, new T.BufferAttribute(D, k, normalized)); }
    h.setIndex(new T.BufferAttribute(idx, 1)); return h; };
  const F = A.aFull.array; return { near: cut(out[0]), far: cut(out[1]), rim: more.map(([a, b, t]) => [0, 1, 2].map(c => mix(F[a * 3 + c], F[b * 3 + c], t))) };
}

/** Everything that is turned on a lathe, with its colour and how much of it is metal. */
const paint = (P, N, K, AO, I, more = {}) => { const g = new T.BufferGeometry(), n = P.length / 3; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('aTone', new T.BufferAttribute(new Uint8Array(K), 4, true)); const a = new Uint8Array(n * 2); for (let i = 0; i < n; i++) a[i * 2] = a[i * 2 + 1] = AO[i] * 255; g.setAttribute('aAO', new T.BufferAttribute(a, 2, true)); for (const k in more) g.setAttribute(k, more[k]); g.setIndex(I); return g; };
const CLAY = [225, 201, 181], LIGHT = hex('#F0E6DA'), DARK = hex('#7A6672'), RING = hex('#F98A2C');

/** One tube: a dark neck and a bright lip at the end where the next thinner one comes out. Its width is 1, its lip lies at 0, the hand is above. */
function tubeShape(n = 30) {
  const R = [[.8, -.12, DARK, 1, 0, .4], [.8, -.081, DARK, 1, 0, .4], [.8, -.0795, DARK, .2, -1, .3], [.925, -.078, LIGHT, .4, -.9, .6], [.95, -.074, LIGHT, 1, -.25, .92], [.95, -.029, LIGHT, 1, 0, 1], [.962, -.0255, LIGHT, .75, -.66, .82], [1, -.0215, LIGHT, 1, -.15, 1], [1, -.006, LIGHT, 1, .15, 1], [.968, 0, LIGHT, .5, .86, 1], [.8, .0005, DARK, 0, 1, .4]], P = [], N = [], K = [], A = [], I = [], w = n + 1;
  R.forEach(([r, y, c, nr, ny, a], j) => { for (let i = 0; i <= n; i++) { const q = i / n * 2 * PI, s = sin(q), k = cos(q), l = hypot(nr, ny); P.push(r * s, y, r * k); N.push(nr / l * s, ny / l, nr / l * k); K.push(...c, 255); A.push(a); if (j && i < n) { const o = j * w + i; I.push(o - w, o - w + 1, o, o - w + 1, o + 1, o); } } });
  return paint(P, N, K, A, I);
}

/** The end of the clay: its edge rolls inward, and in the middle sits a ring like the ones at his ears. way: 1 on the arm, -1 on the hand. inner: the hole the tubes come out of. */
function capShape(rim, E, way, inner) {
  const [x, y, z] = DIR, U = info.wrist.u, W = [y * U[2] - z * U[1], z * U[0] - x * U[2], x * U[1] - y * U[0]], pts = rim.map(p => { const e = p.map((v, i) => v - E[i]), a = dot(e, U), b = dot(e, W); return { f: atan2(b, a), r: hypot(a, b), h: dot(e, DIR), p }; }).sort((a, b) => a.f - b.f).filter((q, i, S) => !i || q.f - S[i - 1].f > .01); pts.push(pts[0]);
  const R1 = inner + .027, rows = [(q => [q.r, q.h, 1, 0, CLAY, 0, .95]), (q => [q.r * .985, q.h + .0045 * way, .72, .7, CLAY, 0, .95]), (q => [q.r * .95, q.h * .95 + .0085 * way, .3, .95, CLAY, 0, .9]), (q => [q.r * .88, q.h * .78 + .0105 * way, .05, 1, CLAY, 0, .82]), (q => [mix(q.r, R1, .8), q.h * .3 + .0105 * way, 0, 1, CLAY, 0, .62]), (q => [R1, q.h * .1 + .0105 * way, 0, 1, CLAY, 0, .45]),
    (() => [R1, .004 * way, 1, 0, RING, 1, .7]), (() => [R1, .019 * way, 1, .15, RING, 1, 1]), (() => [R1 - .003, .0245 * way, .7, .7, RING, 1, 1]), (() => [R1 - .009, .027 * way, .1, 1, RING, 1, 1]), (() => [inner + .006, .027 * way, -.1, 1, RING, 1, .9]), (() => [inner, .023 * way, -.8, .5, RING, 1, .7]), (() => [inner, -.026 * way, -1, 0, DARK, 1, .15]), (() => [inner, -.026 * way, 0, 1, DARK, 0, .16]), (() => [.004, -.026 * way, 0, 1, DARK, 0, .1])];
  const P = [], N = [], K = [], A = [], I = [], w = pts.length; rows.forEach((row, j) => pts.forEach((q, i) => { const [r, h, nr, nh, c, m, a] = row(q), s = sin(q.f), k = cos(q.f), l = hypot(nr, nh); for (let e = 0; e < 3; e++) { P.push(E[e] + (U[e] * k + W[e] * s) * r + DIR[e] * h); N.push(((U[e] * k + W[e] * s) * nr + DIR[e] * nh * way) / l); } K.push(...c, m * 255); A.push(a); if (j && j !== 6 && i < w - 1) { const o = j * w + i; way > 0 ? I.push(o - w, o - w + 1, o, o - w + 1, o + 1, o) : I.push(o - w, o, o - w + 1, o - w + 1, o, o + 1); } }));
  const at = new T.Float32BufferAttribute(P, 3); return paint(P, N, K, A, I, { aFull: at, aFullN: new T.Float32BufferAttribute(N, 3) });
}

/** One arm, in two halves that lie together: k is -1 for the one on the viewer's left. */
export function arm(d, k, G) {
  const [x, y, z] = info.shoulder, group = () => { const g = new T.Group(); g.matrixAutoUpdate = false; d.body.add(g); return g; }, a = { k, S: V(k * x, y + info.rise, z), D: V(k * DIR[0], DIR[1], DIR[2]), g: group(), end: group(), hold: new T.Group(), hand: V(), s: V(), on: 0, o: 0, gap: 0, p0: V(), p1: V() };
  a.skin = d.part(k < 0 ? 'armL' : 'armR', G.arm, a.g, k); a.skin.geometry.setAttribute('aFull', G.arm2.attributes.position); a.skin.geometry.setAttribute('aFullN', G.arm2.attributes.normal);
  const two = halves(a.skin.geometry, lineOf(k < 0 ? 'L' : 'R')); a.skin.geometry = two.near; a.palm = d.mesh(two.far, a.skin.material, a.end); a.palm.name = a.skin.name; a.palm.scale.x = k; d.painted.push(a.palm);
  a.rim = two.rim; a.mid = [0, 1, 2].map(i => two.rim.reduce((s, p) => s + p[i], 0) / two.rim.length); { const e = dot(a.mid, DIR); a.E = V(k * a.mid[0], a.mid[1], a.mid[2]); a.e = e; } a.hold.position.copy(a.D).multiplyScalar(L); a.end.add(a.hold); return a;
}

/** What is inside: made once, when it is needed for the first time or when there is time for it. */
let TUBE; export function inside(d, a) {
  if (a.tube) return a; const u = a.skin.material.uniforms, cap = (g, way, inner) => { const m = d.mesh(capShape(a.rim, a.mid, way, inner), d.clay('#FFFFFF', { arm: 1, full: 1, lit: 1, hue: 1, metal: 1 }), g); for (const n of ['uBend', 'uBig', 'uAlong', 'uFree']) m.material.uniforms[n] = u[n]; m.scale.x = a.k; m.visible = false; return m; };
  a.caps = [cap(a.g, 1, .104), cap(a.end, -1, .083)]; a.tube = new T.InstancedMesh(TUBE || (TUBE = tubeShape()), d.clay('#FFFFFF', { lit: 1, hue: 1, metal: 1 }), MOST); a.tube.frustumCulled = false; a.tube.visible = false; d.body.add(a.tube); return a;
}

/** How wide and how deep his body is at every height: the tubes go around it. */
const waist = d => { const g = d.torso.geometry.attributes.position, m = new T.Matrix4(), v = V(), W = Array.from({ length: 16 }, () => [.02, .02, .02]); d.torso.updateMatrix(); m.copy(d.torso.matrix); for (let o = d.torso.parent; o && o !== d.body; o = o.parent) { o.updateMatrix(); m.premultiply(o.matrix); } for (let i = 0; i < g.count; i++) { v.fromBufferAttribute(g, i).applyMatrix4(m); const q = W[clamp(Math.floor(v.y / .08), 0, 15)]; q[0] = max(q[0], Math.abs(v.x)); q[1] = max(q[1], v.z); q[2] = max(q[2], -v.z); } return W; };
const around = (d, p, r) => { const W = d.waist || (d.waist = waist(d)), h = clamp(p.y / .08 - .5, 0, 14.99), i = Math.floor(h), f = h - i, z = p.z > 0 ? 1 : 2, A = mix(W[i][0], W[i + 1][0], f) + r + .5 * (d.cut.wide || 0), B = mix(W[i][z], W[i + 1][z], f) + r + (p.z > 0 ? d.front || 0 : 0), e = hypot(p.x / A, p.z / B); if (e < 1 && e > .3) { p.x /= e; p.z /= e; } return p; };

/** The shoulder is no fixed point: it glides along his body, from the side to the front, just as far as the hand needs it. So his arms keep their size when he holds a cup. */
const SIDE = 1.673, shoulder = (a, q, out) => { const m = mix(-.02, .08, ss(.7, SIDE, q)); return out.set(a.k * (.51 + m) * sin(q), a.S.y - .03 * ss(1.5, .8, q), (.455 + m) * cos(q)); };
function glide(a, h, ahead, out) {
  let lo = mix(SIDE, clamp(atan2(a.k * h.x / .51, h.z / .455), .66, SIDE), ahead), hi = SIDE; if (shoulder(a, hi, out).distanceTo(h) <= L * 1.12) return out; if (shoulder(a, lo, out).distanceTo(h) >= L * 1.12) return out;
  for (let i = 0; i < 9; i++) { const q = (lo + hi) / 2; if (shoulder(a, q, out).distanceTo(h) > L * 1.12) hi = q; else lo = q; } return shoulder(a, hi, out);
}

/** Would the straight way lead through his head? Then the tubes go around it: behind it when the hand is behind him, otherwise in front. arc: how much higher the middle lies, to come down on something from above. */
const detour = (S, H, arc, out) => { let best = 1, dz = 0; for (let i = 1; i < 12; i++) { const q = i / 12, x = mix(S.x, H.x, q) / 1.2, y = (mix(S.y, H.y, q) - 1.72) / .98, z = mix(S.z, H.z, q) + .14, e = hypot(x, y, z / .78); if (e < best) { best = e; dz = (H.z < 0 ? -1 : 1) * .78 * sqrt(max(0, 1 - x * x - y * y)) - z; } } return out.set(0, arc, dz); };

const Q = new T.Quaternion(), Q2 = new T.Quaternion(), X = new T.Matrix4(), M = new T.Matrix4(), S = V(), t = V(), b = V(), H = V(), e0 = V(), e1 = V(), B = V(), c0 = V(), c1 = V(), v = V(), w = V(), UP = V(0, 1, 0), LINE = Array.from({ length: 25 }, () => V()), RUN = new Float32Array(25);
/** Turned and stretched along itself; a little thinner across, so the clay keeps its volume. */
const shape = (m, D, q, along, across) => { const e = (i, j) => (i === j ? 1 + across : 0) + (along - across) * D.getComponent(i) * D.getComponent(j); X.set(e(0, 0), e(0, 1), e(0, 2), 0, e(1, 0), e(1, 1), e(1, 2), 0, e(2, 0), e(2, 1), e(2, 2), 0, 0, 0, 0, 1); return m.makeRotationFromQuaternion(q).multiply(X); };

/** The arm turns at the shoulder towards the hand's place, and its end follows a moment late. The shoulder goes along when the hand is in front of him, or the round end would stick out behind. With d.s.elbow it first goes forward and then curves up, around his chin. */
export function reach(d, a, x, y, z, vx = 0, vy = 0, rest) {
  const elbow = d.s.elbow || 0, low0 = info.rise - 1.51, only = d.act?.only, tele = d.far && !(only >= 0 && only !== (a.k < 0 ? 0 : 1)) ? d.far : 0; /* a move may say that only one of his elbows opens */ y -= elbow;
  if (d.cut.wide) { const q = ss(.28, .5, z), low = ss(.75, .45, y - low0); x += d.cut.wide * (1 - q) * low; y += (d.cut.lift || 0) * (1 - q) * low; z += min(.07, d.cut.wide) * q; }
  t.set(a.k * x, y, z).sub(a.S); const far = t.length() || 1; t.divideScalar(far); const ahead = t.z; let len = L * clamp(far / L, .82, max(mix(1.14, 1.7 + d.long, ss(.4, .85, ahead)), mix(1.14, 1.36, ss(.2, .7, t.y)), tele));
  const side = a.o * ss(.25, .6, ahead) * ss(3.1, 4.8, len / L); /* a hand that goes far towards us: the elbow stays at his side, or the tubes would seem to come out of his belly */ H.copy(a.S).addScaledVector(t, len); glide(a, H, ss(.2, .6, ahead) * (1 - side), S); t.copy(H).sub(S); len = t.length() || 1; t.divideScalar(len); a.s.copy(S);
  /* Only a move that is meant to reach far, or something he holds on to, opens the elbow. After it the arm comes in evenly. */
  const G = d.grips[a.k < 0 ? 0 : 1], free = !tele && (!(G?.k > .01) || G.umb || only >= 0), top = L * sqrt(max(.2, 1.36 ** 2 - (elbow / L) ** 2)); /* the umbrella stands so near that his mitten covers the stick: there the seam stays shut */ a.top = free ? max(top, min(a.top ?? top, len) - 4 * (d.beat || 0)) : 9; if (free && len > a.top) { len = a.top; H.copy(S).addScaledVector(t, len); }
  // is it too far for clay? then the elbow opens, in a tenth of a second
  const need = hypot(len, elbow) / L; if (need > OPEN) a.on = 1; else if (free || need < SHUT) a.on = 0; if (a.loud ? need < 1.4 : need > 1.8) { a.loud = !a.loud; d.onTele?.(a.loud, a.k); } a.o = clamp(a.o + (a.on ? 1 : -1) * (d.beat || 0) * 9); const o = ss(0, 1, a.o);
  const st = (len + C) / (L + C), along = (st - 1) * (1 - o), across = mix((1 / sqrt(min(st, 1.7)) - 1) * ss(.3, .8, t.z) * (1 - min(.7, elbow * 1.3)) + .06 * ss(.1, .6, t.y), -.04, o);
  if (o > 0) { detour(S, H, (d.arc || 0) * len, B); if (a.k < 0 || !d.cat?.g.visible) B.x += a.k * .1 * side; /* on the right sits the cat */ } const round = o > 0 && B.lengthSq() > 1e-6; e0.copy(t); if (round) { B.multiplyScalar(2.2 * o); e0.multiplyScalar(len / 2).add(B).normalize(); }
  Q.setFromUnitVectors(a.D, e0); shape(a.g.matrix, a.D, Q, along, across).setPosition(S.x + t.x * C * along, S.y + t.y * C * along, S.z + t.z * C * along); a.hand.copy(S).addScaledVector(t, len); a.hand.y += elbow;
  const out = ss(.04, .3, hypot(x - rest[0], y - rest[1], z - rest[2])), u = a.skin.material.uniforms; b.set(clamp(-a.k * vx * .035, -.1, .1), clamp(-vy * .035, -.1, .1) + elbow * 1.33 / (1 + across), 0).applyQuaternion(Q2.copy(Q).invert()); u.uBend.value.set(a.k * b.x, b.y, b.z).multiplyScalar(out * (1 - o)); u.uRes.value = 1 - .35 * out; u.uBig.value = a.k > 0 ? clamp(d.s.palm || 0, -.4, 1.6) * .42 : 0; u.uFree.value.set(out, out); d.torso.material.uniforms.uFree.value[a.k < 0 ? 'x' : 'y'] = out;
  if (!o) { a.end.matrix.copy(a.g.matrix); a.g.matrixWorldNeedsUpdate = a.end.matrixWorldNeedsUpdate = true; a.gap = 0; if (a.tube && a.tube.visible) a.tube.visible = a.caps[0].visible = a.caps[1].visible = false; return; }
  // the hand on the end of the tubes: it points where the curve ends, a little upwards when it is in front of him, and swings a moment behind
  const lift = .5 * ss(.35, .85, t.z); e1.copy(t).multiplyScalar(len / 2); if (round) e1.sub(B); e1.y += elbow + lift * len / 2; e1.x -= clamp(a.k * vx * .05, -.12, .12) * a.k; e1.y -= clamp(vy * .05, -.12, .12); e1.normalize().lerp(t, 1 - o).normalize(); const one = a.k < 0 ? 0 : 1, W = d.act?.aims?.[one] || d.act?.aim, aim = W && (W.i ?? one) === one ? W.k * o : 0; if (aim) e1.lerp(W.to, aim).normalize(); /* a move may say where the hand points */ H.y += elbow * o;
  Q2.setFromUnitVectors(a.D, e1); shape(a.end.matrix, a.D, Q2, along, across); v.copy(a.D).multiplyScalar(L).applyMatrix4(a.end.matrix); a.end.matrix.setPosition(H.x - v.x, H.y - v.y, H.z - v.z); a.g.matrixWorldNeedsUpdate = a.end.matrixWorldNeedsUpdate = true;
  a.p0.copy(a.E).applyMatrix4(a.g.matrix); a.p1.copy(a.E).applyMatrix4(a.end.matrix); a.gap = a.p0.distanceTo(a.p1); inside(d, a); const show = a.gap > .005; a.tube.visible = a.caps[0].visible = a.caps[1].visible = show; if (!show) return;
  // the way of the tubes, from the hand back to the arm: straight out at both ends, curved in between
  const k = a.gap * (round ? .55 : .38); c0.copy(a.p1).addScaledVector(e1, -mix(k, min(k, .85), aim)); c1.copy(a.p0).addScaledVector(e0, k); for (let i = 0; i < 25; i++) { const q = i / 24, r = 1 - q; LINE[i].set(0, 0, 0).addScaledVector(a.p1, r * r * r).addScaledVector(c0, 3 * r * r * q).addScaledVector(c1, 3 * r * q * q).addScaledVector(a.p0, q * q * q); if (i && i < 24) { v.copy(LINE[i]); LINE[i].lerp(around(d, v, .1), min(1, 6 * q * r)); } }
  for (let j = 0; j < 3; j++) for (let i = 1; i < 24; i++) LINE[i].multiplyScalar(2).add(LINE[i - 1]).add(LINE[i + 1]).multiplyScalar(.25); let run = 0; for (let i = 0; i < 25; i++) { if (i) run += LINE[i].distanceTo(LINE[i - 1]); RUN[i] = run; } a.run = run;
  const step = max(STEP, (run - .02) / (MOST - 1)); let n = 0; for (let i = 1; n < MOST; n++) { const s = .02 + n * step; if (s > run + .004) break; while (i < 24 && RUN[i] < s) i++; const q = clamp((s - RUN[i - 1]) / (RUN[i] - RUN[i - 1] || 1)); v.copy(LINE[i - 1]).lerp(LINE[i], q); w.copy(LINE[i - 1]).sub(LINE[i]).normalize(); const r = min(.101, .083 + n * .003); M.compose(v, Q2.setFromUnitVectors(UP, w), H.set(r, step / STEP, r)); /* on a very long way every tube is a little longer, so that none comes apart */ a.tube.setMatrixAt(n, M); }
  a.tube.count = n; a.tube.instanceMatrix.needsUpdate = true;
}

/** A long reach: hand i (0: on our left) shoots from where it is to a place in the world, a little beyond it, and stays there. q: 0 to 1, how far it has got. Let go with d.grips[i].on = 0 and it comes back by itself. */
export function long(d, i, to, q) {
  let G = d.grips[i]; if (!G?.from) { d.root.updateMatrixWorld(true); G = d.grips[i] = { from: d.body.localToWorld(d.arms[i].hand.clone()), at: V() }; } G.k = 1; G.on = 1; const e = q < 1 ? 1 + 2.3 * (q - 1) ** 3 + 1.3 * (q - 1) ** 2 : 1; G.at.copy(G.from).lerp(to, e); return G;
}
