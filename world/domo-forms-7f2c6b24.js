// The visitors' shapes, measured in their drawings (tools/pictures/ref). One unit is the height of the animal in its drawing: x to its left, y up, z to the front.
// Only numbers and rules live here, so that the tool which paints their coats can use them too.
import { clamp, mix, ss, smin, smax } from './domo-make-2035624a.js';
const { sin, cos, abs, max, min, PI, hypot, sqrt, atan2 } = Math;

/** A smooth curve through points that never swings past them. */
const curve = (X, Y) => {
  const n = X.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((Y[i + 1] - Y[i]) / (X[i + 1] - X[i])); m.push(d[0]); for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : 3 * (X[i + 1] - X[i - 1]) / ((2 * X[i + 1] - X[i] - X[i - 1]) / d[i - 1] + (X[i + 1] + X[i] - 2 * X[i - 1]) / d[i])); m.push(d[n - 2]);
  return x => { let i = 0; while (i < n - 2 && x > X[i + 1]) i++; const h = X[i + 1] - X[i], t = clamp((x - X[i]) / h), u = 1 - t; return Y[i] * (1 + 2 * t) * u * u + m[i] * h * t * u * u + Y[i + 1] * t * t * (3 - 2 * t) - m[i + 1] * h * t * t * u; };
};
/** A round body from its outline. Every row: height, half the width, reach to the front, reach to the back and how much narrower it is in front than behind. `thin` takes the length of the fur off. */
export const round = (c, rows, thin = 0) => {
  const X = rows.map(r => r[0]), q = [r => r[1] ** 2, r => ((r[2] - r[3]) / 2) ** 2, r => (r[2] + r[3]) / 2, r => r[4] || 0].map(f => curve(X, rows.map(f))), lo = X[0], hi = X[X.length - 1];
  const out = (x, y, z) => { if (y <= lo || y >= hi) return 1; const W = max(q[0](y), 1e-9), D = max(q[1](y), 1e-9), a = q[3](y), e = (z - q[2](y)) / sqrt(D), s = a ? (sqrt(1 + 8 * a * a) - 1) / (4 * a) : 0, k = max(.05, 1 - a * e) / (sqrt(1 - s * s) * (1 + a * s)); return x * x / (W * k * k) + e * e - 1; };
  /** How far the skin is from the middle in a direction. */
  const reach = (x, y, z) => { let a = 0, b = y > 1e-6 ? (hi - c[1]) / y : y < -1e-6 ? (lo - c[1]) / y : 2; b = min(b, 2); for (let i = 0; i < 26; i++) { const m = (a + b) / 2; out(c[0] + x * m, c[1] + y * m, c[2] + z * m) < 0 ? a = m : b = m; } return a - thin; };
  return { c, reach, /** half the width at a height and depth */ side: (y, z) => { if (y <= lo || y >= hi) return 0; const W = q[0](y), D = max(q[1](y), 1e-9), e = (z - q[2](y)) / sqrt(D); return sqrt(max(0, W * (1 - e * e))); }, f: (x, y, z) => { x -= c[0]; y -= c[1]; z -= c[2]; const r = hypot(x, y, z) || 1e-6; return (r - reach(x / r, y / r, z / r)) * .92; } };
};
/** The skin of such a body as a net of points; `shape` may add bumps to it, `near` tells how close other parts are (for the soft shade between them). */
export const skin = (B, n, m, shape, near) => {
  const P = [], N = [], A = [], I = [], [cx, cy, cz] = B.c, id = (i, j) => i === 0 ? 0 : i === n ? 1 + (n - 1) * m : 1 + (i - 1) * m + (j % m + m) % m, put = (x, y, z) => { let r = B.reach(x, y, z); if (shape) { let s = r + .24; for (let i = 0; i < 60 && s > 0; i++) { const q = shape(cx + x * s, cy + y * s, cz + z * s); if (q < 2e-4) break; s -= max(q * .8, 4e-4); } r = s; } P.push([cx + x * r, cy + y * r, cz + z * r]); };
  for (let i = 0; i <= n; i++) { const a = -PI / 2 + PI * i / n, h = i === 0 || i === n ? 1 : m; for (let j = 0; j < h; j++) { const b = j / m * 2 * PI; put(cos(a) * sin(b), sin(a), cos(a) * cos(b)); } }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; for (let i = 0; i <= n; i++) for (let j = 0; j < (i === 0 || i === n ? 1 : m); j++) { let q; if (i === 0 || i === n) q = [0, i ? 1 : -1, 0]; else { const u = sub(P[id(i, j + 1)], P[id(i, j - 1)]), v = sub(P[id(i + 1, j)], P[id(i - 1, j)]); q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = hypot(...q) || 1; q = q.map(k => k / l); } N.push(q); const p = P[id(i, j)]; let o = 0; if (near) for (let e = 1; e < 4; e++) { const s = e * .035; o += max(0, s - near(p[0] + q[0] * s, p[1] + q[1] * s, p[2] + q[2] * s)) / s / 2 ** e; } A.push(clamp(1 - o * 1.1, .2)); }
  for (let j = 0; j < m; j++) { I.push(0, id(1, j + 1), id(1, j)); for (let i = 1; i < n - 1; i++) I.push(id(i, j), id(i, j + 1), id(i + 1, j), id(i, j + 1), id(i + 1, j + 1), id(i + 1, j)); I.push(id(n - 1, j), id(n - 1, j + 1), id(n, 0)); }
  return { P, N, A, I };
};
/** Where the skin lies in front of a point. */
export const front = (f, x, y, z = .6) => { let a = -.1, b = z; if (f(x, y, a) > 0) return a; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; f(x, y, m) < 0 ? a = m : b = m; } return a; };
/** A closed line drawn softly through its points. */
export const loop = (L, k = 4) => { const n = L.length, R = []; for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map(o => L[(i + o + n) % n]); for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; R.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); } } return R; };
/** A little cushion cut out along a line: wings, ears. `at(a, b, h)` puts a point of the drawing at the height h above the middle layer into the world; both sides carry their own picture. */
export const cushion = (L, mid, H, at, rings = 5) => {
  if (L.reduce((s, [a, b], i) => { const [c, d] = L[(i + 1) % L.length]; return s + a * d - c * b; }, 0) < 0) L = [...L].reverse();
  const n = L.length, P = [], N = [], A = [], I = [], U = [], side = s => { const o = P.length; P.push(at(mid[0], mid[1], s * H)); U.push([mid[0], mid[1], s]); for (let r = 1; r <= rings; r++) { const u = sin(r / rings * PI / 2), h = H * sqrt(max(0, 1 - u * u)); for (const [a, b] of L) { const x = mid[0] + (a - mid[0]) * u, y = mid[1] + (b - mid[1]) * u; P.push(at(x, y, s * h)); U.push([x, y, s]); } } const id = (r, j) => r ? o + 1 + (r - 1) * n + j % n : o, t = (a, b, c) => s > 0 ? I.push(a, b, c) : I.push(a, c, b); for (let j = 0; j < n; j++) { t(o, id(1, j), id(1, j + 1)); for (let r = 1; r < rings; r++) { t(id(r, j), id(r + 1, j), id(r + 1, j + 1)); t(id(r, j), id(r + 1, j + 1), id(r, j + 1)); } } };
  side(1); side(-1); const M = P.map(() => [0, 0, 0]); for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [0, 1, 2].map(k => P[I[i + k]]), u = b.map((v, k) => v - a[k]), v = c.map((w, k) => w - a[k]), q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (let k = 0; k < 3; k++) for (let e = 0; e < 3; e++) M[I[i + k]][e] += q[e]; }
  const half = P.length / 2; for (let j = 0; j < n; j++) { const a = half - n + j, b = P.length - n + j, q = M[a].map((v, k) => v + M[b][k]); M[a] = q; M[b] = q; } for (const q of M) { const l = hypot(...q) || 1; N.push(q.map(v => v / l)); A.push(1); } return { P, N, A, I, U };
};

// ---------- the drawings in numbers ----------
const W = 1024, FUR = .009;
/** Where everything lies in the picture: the face is painted biggest, then the front of the body. */
const LAY = { head: { f: [192, 192, 188], b: [896, 128, 125] }, body: { f: [576, 192, 188], b: [896, 384, 125] }, wing: [2, 388, 296, 250], under: [302, 388, 232, 250], over: [536, 388, 232, 250] };
/** Wings lie flat in the picture: `box` is the piece of the drawing that is shown there, `line` the outline that is cut out of it. */
const CUTS = {
  wing: { box: [[-.2, .25], [.235, .615]], mid: [.02, .43], line: [[-.10, .605], [-.02, .61], [.05, .585], [.10, .545], [.14, .49], [.165, .44], [.2, .395], [.225, .345], [.228, .3], [.2, .262], [.15, .268], [.118, .253], [.08, .252], [.02, .268], [-.045, .293], [-.105, .333], [-.158, .385], [-.19, .44], [-.197, .5], [-.185, .555], [-.15, .59]] },
  under: { box: [[.255, .385], [.61, .762]], mid: [.4, .55], line: [[.262, .56], [.285, .612], [.34, .648], [.42, .682], [.48, .717], [.53, .744], [.565, .752], [.592, .735], [.598, .705], [.58, .675], [.555, .655], [.585, .648], [.597, .622], [.59, .597], [.555, .577], [.525, .562], [.54, .54], [.546, .51], [.53, .482], [.49, .463], [.45, .452], [.46, .436], [.452, .412], [.42, .397], [.37, .395], [.325, .402], [.3, .43], [.282, .48]] },
};
CUTS.over = CUTS.under;
const BIRD = {
    size: [W, 648], coat: LAY, cuts: CUTS,
    body: round([0, .39, 0], [[.105, 0, -.01, -.01], [.15, .196, .164, -.196], [.2, .262, .242, -.286], [.25, .296, .286, -.335], [.3, .312, .313, -.36], [.35, .316, .335, -.36], [.4, .313, .345, -.343], [.45, .305, .349, -.326], [.5, .293, .341, -.308], [.55, .276, .327, -.285], [.6, .25, .29, -.256], [.65, .205, .225, -.205], [.7, .125, .12, -.12], [.725, 0, 0, 0]], FUR),
    head: round([0, .75, .055], [[.455, 0, .05, .05], [.5, .2, .235, -.12], [.55, .266, .318, -.2, .05], [.6, .296, .341, -.232, .12], [.65, .3035, .349, -.237, .12], [.7, .301, .349, -.235, .12], [.75, .292, .348, -.231, .12], [.8, .278, .34, -.221, .12], [.85, .257, .322, -.202, .12], [.9, .227, .288, -.172, .1], [.95, .1735, .234, -.118, .05], [.98, .112, .167, -.055], [1.003, 0, .055, .055]], FUR),
};
/** The hooked beak of the owl, and the part that opens. */
export const HOOK = { up: round([0, .685, .345], [[.628, 0, .379, .374], [.638, .0165, .3855, .356], [.654, .034, .389, .338], [.675, .0445, .3885, .33], [.7, .0385, .381, .33], [.72, .026, .367, .33], [.737, 0, .345, .345]]), low: round([0, .655, .345], [[.626, 0, .352, .35], [.634, .021, .369, .335], [.648, .034, .376, .325], [.665, .0385, .374, .32], [.68, .029, .362, .325], [.688, 0, .345, .345]]) };
export const FORMS = { robin: BIRD, owl: BIRD };
