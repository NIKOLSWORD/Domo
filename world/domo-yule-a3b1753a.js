// The holidays: a Christmas tree stands where the post stood. Its star is the lantern, he pulls a small bell instead of a cord,
// the cat hangs from it and he holds on to it in the wind just as before, because it bends like the post. Presents lie beneath it (domo-gift.js).
import * as T from './three-1cf3b209.js';
import { clamp, mix, ss, hex, blend } from './domo-make-5bdda191.js';
import { add, ball, done, pot, stickG, tube } from './domo-place-a3b1753a.js'; import { Gifts } from './domo-gift-a3b1753a.js';
const { sin, cos, abs, max, min, PI, hypot, sqrt, exp, floor } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

/** An open sheet of points with its normals: u runs around, v runs down. */
export const sheet = (nu, nv, f, A) => {
  const P = [], N = [], I = [], a = [], w = nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { P.push(f(i / nu, j / nv, i, j)); a.push(A ? A(i / nu, j / nv, i, j) : 1); }
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = P[j * w + max(0, i - 1)], q = P[j * w + min(nu, i + 1)], r = P[max(0, j - 1) * w + i], s = P[min(nv, j + 1) * w + i], x = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], y = [r[0] - s[0], r[1] - s[1], r[2] - s[2]], n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = hypot(...n); N.push(l > 1e-9 ? n.map(v => v / l) : null); }
  N.forEach((n, i) => { if (!n) { const j = i / w | 0, k = (j ? j - 1 : 1) * w; let q = [0, 0, 0]; for (let e = 0; e <= nu; e++) q = q.map((v, c) => v + (N[k + e]?.[c] || 0)); const l = hypot(...q) || 1; N[i] = q.map(v => v / l); } }); // where all points meet
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * w + i; I.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); } return { P, N, I, A: a };
};
/** The rows of leaves from the foot to the tip: where each begins and ends, how far it stands out there, how many leaves go once around, and by how much of a leaf it is turned. Nobody ever sees the tree from behind, so it has no back. */
const ROWS = [[.98, .27, .2, .54, 13, .1], [1.22, .57, .16, .465, 12, .62], [1.45, .88, .12, .385, 11, .2], [1.66, 1.18, .08, .295, 9, .7], [1.9, 1.47, .02, .2, 7, .35]], HALF = 1.95, EDGE = .034;
const odd = (k, s) => { const q = sin(k * 12.9898 + s * 78.233) * 43758.5453; return q - floor(q); };
/** One leaf of a row: q counts the leaves, f is 0 in its middle and 1 at the seam, e its lower edge there. */
const leafAt = (R, a) => { const [, low, , , n, s] = R, q = a / (2 * PI) * n + s + 40, k = floor(q), f = abs((q - k) * 2 - 1), seam = exp(-(((1 - f) / .2) ** 2)); return { k, f, seam, e: low + .052 * (1 - 2 * sqrt(max(0, 1 - f * f * .985))) * (.8 + .4 * odd(k, low)) + EDGE }; };
/** How far a leaf stands out, v of the way down. */
const out = (R, L, v) => (mix(R[2], R[3], v ** 1.12) + .014 * v * v * (1 - L.f * L.f)) * (1 - .055 * L.seam * ss(.45, 1, v));
/** The outermost place of the whole tree in a direction and at a height. */
const skin = (a, y) => { let best = .02; for (const R of ROWS) { const L = leafAt(R, a); if (y <= R[0] && y >= L.e - EDGE) best = max(best, out(R, L, clamp((R[0] - y) / (R[0] - L.e)))); } return best; };
const around = (a, y) => { let m = 0; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) m = max(m, skin(a + i * .06, y + j * .035)); return m; };
const at = (a, y, k = 0) => { const r = around(a, y) + k; return [sin(a) * r, y, cos(a) * r]; };

/** The halos of the small lights, all in one: they bend with the tree, and every one breathes in its own time. */
const HALOS = `attribute vec3 aU; uniform float uT, uOn; uniform vec3 uBow; varying vec3 vU; void main() { vU = vec3(aU.xy, (.74 + .26 * sin(uT * 1.6 + aU.z)) * uOn); vec4 W = modelMatrix * vec4(position, 1.); { vec2 o = vec2(W.x - uBow.x, max(W.y - uBow.y, 0.)); float q = uBow.z * o.y, c = cos(q), s = sin(q); if (abs(uBow.z) > 1e-4) W.xy = uBow.xy + vec2((1. - c) / uBow.z + o.x * c, s / uBow.z - o.x * s); }
 vec4 p = viewMatrix * W; p.xyz -= normalize(p.xyz) * .07; p.xy += aU.xy * .1; gl_Position = projectionMatrix * p; }`;
const SHINE = `varying vec3 vU; void main() { float d = dot(vU.xy, vU.xy); if (d > 1.) discard; float k = exp(-d * 5.2) * (1. - d); gl_FragColor = vec4(mix(vec3(1., .74, .3), vec3(1., .93, .7), k), min(1., k * 1.15) * vU.z); }`;

/** A puffy star with five soft rays and a ridge along each, as on his own tree costume. */
export const star = (R = .2, r = .108, deep = .08) => { const spike = a => { const q = abs((((a * 5 / 2 / PI + .5) % 1 + 1) % 1) - .5) * 2 * PI / 5; return R * r * sin(PI / 5) / (R * sin(q) + r * sin(PI / 5 - q)); }, rays = a => (spike(a - .09) + 2 * spike(a - .045) + 2 * spike(a) + 2 * spike(a + .045) + spike(a + .09)) / 8;
  return sheet(80, 20, (u, v) => { const a = -u * 2 * PI, t = v * 2 - 1, k = 1 - abs(t) ** 1.7, q = rays(a) * max(0, k) ** .75; return [sin(a) * q, cos(a) * q, -Math.sign(t) * deep * abs(t) ** .9]; }); };

const GREEN = hex('#3F6239'), DEEP = hex('#2C4A2C'), FRESH = hex('#557A45'), RED = '#A8161F', GOLD = '#C2933E', SNOW = '#F2F4F6';
export function* yule(d, L) {
  const B = pot(), bark = ([x, y, z]) => blend(hex('#7A5233'), hex('#5B3B24'), .5 + .5 * sin(Math.atan2(x, z) * 7 + y * 9)); add(B, stickG(.075, .1, .5, 20, 3), bark, [0, -.06, 0]); yield;
  // the leaves, row by row from below: thin where a row begins under the next, thick at its scalloped edge, which rolls under
  for (const R of ROWS) {
    const V1 = 9, V2 = 4, nu = Math.round(R[4] * 11 * HALF / PI); add(B, sheet(nu, V1 + V2 + 1, (u, v, i, j) => { const a = mix(-HALF, HALF, u), l = leafAt(R, a), t = min(1, j / V1), b = max(0, min(j, V1 + V2) - V1) / V2 * PI * 1.1; let r = out(R, l, t), y = mix(R[0], l.e, t); if (j > V1) { r += EDGE * (cos(b) - 1); y -= EDGE * sin(b); } if (j > V1 + V2) { r *= .45; y += .1; } return [sin(a) * r, y, cos(a) * r]; },
      (u, v, i, j) => { const l = leafAt(R, mix(-HALF, HALF, u)), t = min(1, j / V1); return (1 - .22 * l.seam * ss(.6, 1, t)) * mix(.42, 1, ss(.1, .52, t)) * (j > V1 ? mix(.95, .4, (j - V1) / (V2 + 1)) : 1); }),
      ([x, y, z]) => { const l = leafAt(R, Math.atan2(x, z)), t = clamp((R[0] - y) / (R[0] - l.e)); return blend(blend(DEEP, GREEN, ss(.15, .75, t)), FRESH, .5 * ss(.62, 1, t) * (.5 + .5 * odd(l.k, R[1] + 3))); }); yield;
  }
  done(B, d, L.g, { gloss: .2, bump: .1 }); yield;
  // snow has settled on the leaves, on some more and on some less; the green edge stays free
  const W = pot(); for (const R of ROWS) { const nu = Math.round(R[4] * 11 * HALF / PI), top = R[0] > 1.8; add(W, sheet(nu, 9, (u, v, i, j) => { const a = mix(-HALF, HALF, u), l = leafAt(R, a), much = (top ? .5 : .26 + .42 * odd(l.k, R[1] + 9)) * sqrt(max(0, 1 - l.f * l.f * .96)) + .05 * sin(a * 9 + R[1] * 20), from = top ? .02 : .3, to = max(from + .02, from + much), t = min(1, j / 6), b = max(0, j - 6) / 3 * PI * .55, thick = .034 * ss(0, .3, much) * ss(0, .5, t) + .002, q = mix(from, to, t), r = out(R, l, q) + thick * cos(b) - (j === 9 ? .012 : 0); return [sin(a) * r, mix(R[0], l.e, q) - thick * sin(b) * .8, cos(a) * r]; }), SNOW); yield; }
  // a mound around the foot, and a little on the star's holder
  { const g = ball(1, 40, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .06 * sin(5 * x + 2) * cos(4 * z); p.setXYZ(i, x * .3 * k, max(-.02, y) * .1 * k, z * .27 * k); } g.computeVertexNormals(); add(W, g, SNOW, [0, .15, .02]); } done(W, d, L.g, { bump: .45, pale: .8 }); yield;
  // one string of lights winds up around it, with glass balls on the tips of the leaves
  const n = 168, turn = 4.25, wind = u => { const a = -HALF + u * turn * 2 * PI, y = mix(.47, 1.72, u ** .92) - .028 * sin(u * turn * 2 * PI * 2.5) ** 2; return [a, y]; }, far = Array.from({ length: n }, (_, i) => around(...wind(i / (n - 1))) + .01); let R1 = far; for (let k = 0; k < 14; k++) R1 = R1.map((r, i) => max(far[i] - .012, (R1[max(0, i - 1)] + 2 * r + R1[min(n - 1, i + 1)]) / 4)); const wire = R1.map((r, i) => { const [a, y] = wind(i / (n - 1)); return [sin(a) * r, y, cos(a) * r]; }); yield;
  const C = pot(), runs = []; let run = []; for (const p of wire) { if (p[2] > -.03) run.push(p); else { if (run.length > 3) runs.push(run); run = []; } } if (run.length > 3) runs.push(run); for (const r of runs) add(C, tube(r, .0062, r.length * 2, 6), GOLD); yield;
  const lights = []; { let far = 9, was = null; for (const p of wire) { if (was) far += hypot(p[0] - was[0], p[1] - was[1], p[2] - was[2]); was = p; if (far > .142 && p[2] > .02) { far = 0; const r = hypot(p[0], p[2]); lights.push([p[0] * (1 + .018 / r), p[1] - .012, p[2] * (1 + .018 / r)]); } } }
  for (const [a, y, c, r] of [[-.78, .41, RED, .062], [.22, .4, GOLD, .058], [.98, .45, RED, .054], [-.2, .72, RED, .056], [-1.12, .75, GOLD, .052], [.72, .76, GOLD, .056], [-.62, 1.04, GOLD, .05], [.34, 1.05, RED, .053], [.05, 1.36, GOLD, .045], [-.85, 1.34, RED, .043], [.8, 1.38, RED, .043]]) { const [x, , z] = at(a, y + .05, .016); add(C, ball(r, 20, 14), c, [x, y - .02, z]); add(C, stickG(.018, .02, .03, 10), GOLD, [x, y - .026 + r, z]); add(C, new T.TorusGeometry(.013, .0038, 6, 12), GOLD, [x, y + .016 + r, z]); } done(C, d, L.g, { gloss: .85 }); yield;
  // the small lights themselves, and their halos
  const D = pot(); for (const p of lights) add(D, ball(.0215, 10, 8), '#FFFFFF', p); const bulbs = done(D, d, L.g, { bump: 0 }), lit = bulbs.material.uniforms.uGlow.value; bulbs.material.uniforms.uMul.value.multiplyScalar(.55); L.glow.push([lit, [.95, .86, .62], [0, 0, 0]]); yield;
  { const P = [], U = [], I = []; lights.forEach((p, i) => { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(...p); U.push(x, y, i * 1.9); } const q = i * 4; I.push(q, q + 1, q + 2, q, q + 2, q + 3); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aU', new T.Float32BufferAttribute(U, 3)); g.setIndex(I);
    const U2 = { uT: { value: 0 }, uOn: { value: 1 }, uBow: d.bow }, m = d.mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U2, vertexShader: HALOS, fragmentShader: SHINE }), L.g); m.frustumCulled = false; m.renderOrder = 4; L.live = (t, on) => { U2.uT.value = t; U2.uOn.value = on * ({ night: 1, evening: .85, morning: .55 }[d.time] || .42); m.visible = on > .02; }; } yield;
  // the star is the lantern
  { const g = L.on(0, 2.01, .012), S = pot(); add(S, star(), '#EDB04C'); const s = done(S, d, g, { gloss: .3, bump: .03 }); L.glow.push([s.material.uniforms.uGlow.value, [.3, .2, .06]]); const K = pot(); add(K, stickG(.022, .034, .2, 12), GOLD, [0, 1.78, 0]); done(K, d, L.g, { gloss: .5 }); L.star = g; } yield;
  // he pulls a small bell on a red ribbon
  { const c = L.pull = L.on(.455, 1.0, .2, 1), K = pot(); add(K, tube([[0, 0, 0], [.004, -.05, .004], [0, -.1, 0]], .006, 8, 6), RED); for (const k of [-1, 1]) add(K, ball(1, 12, 8), RED, [k * .03, -.1, .006], [0, 0, k * .5], [.034, .019, .014]); add(K, new T.LatheGeometry([[0, .062], [.012, .062], [.026, .05], [.034, .03], [.039, .004], [.054, -.022], [.056, -.03], [.046, -.03], [0, -.02]].map(q => new T.Vector2(...q)).reverse(), 26), '#E0A93C', [0, -.17, 0]); add(K, ball(.016, 10, 8), '#8A5A22', [0, -.203, 0]); done(K, d, c, { gloss: .8 }); L.bead = [.455, .82, .2]; }
  L.bare = 1; L.light = [0, 2.01, .06]; L.tip = [0, 1.96, .06]; L.perch = [.235, 1.25, .225]; L.sit = [.4, .07, .06, .06]; L.hold = [.1, .27]; L.wide = [[.42, .46], [.9, .34], [1.4, .22]]; yield; d.gifts = yield* Gifts.make(d, L);
}
