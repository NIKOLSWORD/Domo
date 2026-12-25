// Soft bodies: what the cat and the visitors are made with. Fur with a painted coat, smooth lumps, brush strokes for mouths, and the family's eyes.
import * as T from './three.js';
import { clamp, mix, hex, ss, net, pack } from './domo-make.js';
import { FORMS, front } from './domo-forms.js';
const { sin, cos, abs, min, max, PI, sqrt } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), rest = () => new Promise(f => setTimeout(f));
const INK = '#2A1F1B', HAIR = .0125;

/** Points, normals and shade become something the graphics card can draw; with `shells` it can grow fur. */
export const solid = (S, tone, shells) => { const p = pack(S, tone || (() => [255, 255, 255])), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(p.nor, 3, true)); g.setAttribute('aAO', new T.BufferAttribute(p.ao, 2, true)); g.setAttribute('aTone', new T.BufferAttribute(p.tone, 4, true)); g.setIndex(new T.BufferAttribute(p.idx, 1)); if (S.uv) g.setAttribute('uv', new T.Float32BufferAttribute(S.uv, 2)); if (shells) { g.isInstancedBufferGeometry = true; g.instanceCount = shells; } return g; };
/** The painted coat of one part, with real fur on it. */
export function coat(d, F, part, { len = HAIR, shells = 6, lean = 1.5, dense = 124, trim } = {}) { const k = F.coat[part], [W, H] = F.size, m = d.clay('#FFFFFF', { lit: 1, hue: 1, haze: 1, fur: [len, dense, shells], coat: k.f ? 1 : 2, ...(trim ? { trim } : {}) }), u = m.uniforms; u.uCoat.value = F.pic; if (k.f) { u.uCo.value.set(...F[part].c); if (F[part].r) u.uCr.value.set(...F[part].r.map(v => 1 / v)); u.uCf.value = { x: k.f[0] / W, y: 1 - k.f[1] / H, z: k.b[0] / W, w: 1 - k.b[1] / H }; u.uCk.value = { x: k.f[2] / W, y: k.f[2] / H, z: k.b[2] / W, w: k.b[2] / H }; } u.uDroop.value = V(0, -lean, 0); return m; }
export const dressed = async (d, name) => ({ ...FORMS[name], pic: await d.picture(`coat-${name}.webp`) });
export const on = (d, g, m, to, at) => { const o = d.mesh(g, m, to, at); if (g.isInstancedBufferGeometry) o.frustumCulled = false; return o; };
/** A little cushion wears two pieces of the picture, one on each side. */
export const wrap = (F, S, a, b) => { const [W, H] = F.size, uv = S.uv = []; for (const [x, y, s] of S.U) { const n = s > 0 ? a : b, [u, v, w, h] = F.coat[n], [[x0, y0], [x1, y1]] = F.cuts[n].box; uv.push((u + (x - x0) / (x1 - x0) * w) / W, 1 - (v + (y1 - y) / (y1 - y0) * h) / H); } return S; };
/** Something smooth in one colour, made from a rule. */
export async function lump(d, to, f, lo, hi, h, col, o = {}, at) { const it = net(f, lo, hi, h); let q; while (!(q = it.next()).done) await rest(); return on(d, solid(q.value, typeof col === 'function' ? col : (c => () => c)(hex(col)), o.fur && o.fur[2]), d.clay('#FFFFFF', { lit: 1, hue: 1, haze: 1, felt: 1, ...o }), to, at); }
/** Several soft things side by side, each with its own edge and a shade where they touch. */
export async function lumps(d, to, L, h, col, o = {}) { const P = [], N = [], A = [], I = []; for (const [f, lo, hi] of L) { const it = net(f, lo, hi, h); let q; while (!(q = it.next()).done) await rest(); const g = q.value, o = P.length; g.P.forEach((p, i) => { const n = g.N[i]; let s = 1; for (const [e] of L) if (e !== f) s = min(s, .42 + .58 * ss(-.004, .022, e(p[0] + n[0] * .008, p[1] + n[1] * .008, p[2] + n[2] * .008))); P.push(p); N.push(n); A.push(g.A[i] * s); }); g.I.forEach(i => I.push(i + o)); } return on(d, solid({ P, N, A, I }, (c => () => c)(hex(col))), d.clay('#FFFFFF', { lit: 1, hue: 1, haze: 1, felt: 1, ...o }), to); }
/** A soft brush stroke lying on the skin: thick in the middle, round at both ends. */
export function stroke(f, L, r, { lift = .0118, end = .62, flat = .85, n = 24, m = 9, out: O } = {}) {
  const c = new T.CatmullRomCurve3(L.map(([x, y]) => { const z = front(f, x, y), e = .003; return O ? V(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)).normalize().multiplyScalar(O).add(V(x, y, z)) : V(x, y, z + lift); })), len = c.getLength(), P = [], N = [], A = [], I = [], out = V(), e = .004; const U = [0, .15, .4, .75].map(q => q * r * end / len), Us = [...U, ...Array.from({ length: n - 7 }, (_, i) => mix(r * end * 1.25 / len, 1 - r * end * 1.25 / len, i / (n - 8))), ...U.map(q => 1 - q).reverse()];
  Us.forEach((u, i) => { const p = c.getPointAt(u), t = c.getTangentAt(u), k = min(u, 1 - u) * len / (r * end), cap = k < 1 ? sqrt(max(0, 1 - (1 - k) ** 2)) : 1, w = r * mix(end, 1, sin(PI * u) ** .8) * cap; out.set(front(f, p.x - e, p.y) - front(f, p.x + e, p.y), front(f, p.x, p.y - e) - front(f, p.x, p.y + e), 2 * e).normalize(); const s = V().crossVectors(t, out).normalize(), o = V().crossVectors(s, t); for (let j = 0; j < m; j++) { const a = j / m * 2 * PI, x = cos(a), y = sin(a); P.push([p.x + s.x * x * w + o.x * y * w * flat, p.y + s.y * x * w + o.y * y * w * flat, p.z + s.z * x * w + o.z * y * w * flat]); N.push([s.x * x + o.x * y, s.y * x + o.y * y, s.z * x + o.z * y]); A.push(1); if (i < Us.length - 1) { const a = i * m + j, b = i * m + (j + 1) % m; I.push(a, a + m, b, b, a + m, b + m); } } });
  return { P, N, A, I };
}
/** The family's eyes: a smile, asleep, or squeezed shut. No eyeballs. */
export function eyes(d, to, f, { x: X, y: Y, w, h, r, lift, tilt = 0 }) {
  const P = {}, ink = d.clay(INK, { haze: 1, gloss: .22 }), bow = (w, h) => [-1, -.72, -.36, 0, .36, .72, 1].map(u => [u * w, h * (1 - abs(u) ** 2.2) - h * .5]), L = { smile: k => bow(w, h).map(([a, b]) => [a, b - tilt * a * k]), sleep: () => bow(w * .92, -h * .55), strain: k => [[k * w * .8, h * .55], [k * w * .1, h * .22], [k * -w * .75, -h * .06], [k * w * .1, -h * .3], [k * w * .72, -h * .52]] };
  for (const n in L) { const g = P[n] = new T.Group(); g.visible = n === 'smile'; g.position.set(0, Y, 0); to.add(g); const B = { P: [], N: [], A: [], I: [] }; for (const k of [-1, 1]) { const q = stroke(f, L[n](k).map(([a, b]) => [k * X + a, Y + b]), r, { lift }), o = B.P.length; q.P.forEach(p => B.P.push([p[0], p[1] - Y, p[2]])); B.N.push(...q.N); B.A.push(...q.A); q.I.forEach(i => B.I.push(i + o)); } d.mesh(solid(B), ink, g); }
  return P;
}
