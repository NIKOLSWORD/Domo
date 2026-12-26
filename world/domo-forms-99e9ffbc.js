// The visitors' shapes, measured in their drawings (tools/pictures/ref). One unit is the height of the animal in its drawing: x to its left, y up, z to the front.
// Only numbers and rules live here, so that the tool which paints their coats can use them too.
import { clamp, mix, ss, smin, smax, stick } from './domo-make-5bdda191.js';
const { sin, cos, abs, max, min, PI, hypot, sqrt, atan2 } = Math;

/** How steep a smooth curve through points is at each of them, so that it never swings past them. */
const slopes = (X, Y) => { const n = X.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((Y[i + 1] - Y[i]) / (X[i + 1] - X[i])); m.push(d[0]); for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : 3 * (X[i + 1] - X[i - 1]) / ((2 * X[i + 1] - X[i] - X[i - 1]) / d[i - 1] + (X[i + 1] + X[i] - 2 * X[i - 1]) / d[i])); m.push(d[n - 2]); return m; };
/** Several curves over the same heights: fills `v` with their values at y. The pieces are worked out once, because this is asked for tens of thousands of times. */
const pieces = (X, Ys, Ms, v = new Float64Array(Ys.length)) => {
  const n = X.length - 1, w = Ys.length, K = new Float64Array(n * w * 4), lo = X[0], span = X[n] - lo, at = new Uint8Array(130);
  for (let i = 0; i < n; i++) for (let k = 0; k < w; k++) { const h = X[i + 1] - X[i], a = Ys[k][i], b = Ys[k][i + 1], p = Ms[k][i] * h, q = Ms[k][i + 1] * h; K.set([a, p, 3 * (b - a) - 2 * p - q, 2 * (a - b) + p + q], (i * w + k) * 4); }
  for (let j = 0, i = 0; j < 130; j++) { while (i < n - 1 && lo + span * j / 128 > X[i + 1]) i++; at[j] = i; }
  return y => { let i = at[clamp((y - lo) / span) * 128 | 0]; while (i < n - 1 && y > X[i + 1]) i++; const t = clamp((y - X[i]) / (X[i + 1] - X[i])); for (let k = 0, o = i * w * 4; k < w; k++, o += 4) v[k] = ((K[o + 3] * t + K[o + 2]) * t + K[o + 1]) * t + K[o]; return v; };
};
/** A round body from its outline. Every row: height, half the width, reach to the front, reach to the back and how much narrower it is in front than behind. `thin` takes the length of the fur off. */
export const round = (c, rows, thin = 0) => {
  const X = rows.map(r => r[0]), Ys = [r => r[1] ** 2, r => ((r[2] - r[3]) / 2) ** 2, r => (r[2] + r[3]) / 2, r => r[4] || 0].map(f => rows.map(f)), at = pieces(X, Ys, Ys.map(Y => slopes(X, Y))), lo = X[0], hi = X[X.length - 1], [cx, cy, cz] = c;
  /** How far out a point lies: under 1 inside, 1 on the skin. */
  const out = (x, y, z) => { if (y <= lo || y >= hi) return 2; const v = at(y), W = v[0] > 1e-9 ? v[0] : 1e-9, D = v[1] > 1e-9 ? v[1] : 1e-9, a = v[3], e = (z - v[2]) / sqrt(D); let k = 1; if (a) { const s = (sqrt(1 + 8 * a * a) - 1) / (4 * a), u = 1 - a * e; k = (u > .05 ? u : .05) / (sqrt(1 - s * s) * (1 + a * s)); } return sqrt(x * x / (W * k * k) + e * e); };
  const far = rows.reduce((m, r, i) => { const q = rows[max(i - 1, 0)], of = k => max(abs(r[k] - c[2]), abs(q[k] - c[2])); return max(m, hypot(max(r[1], q[1]), max(of(2), of(3)), max(abs(r[0] - cy), abs(q[0] - cy)))); }, 0), heart = out(cx, cy, cz) - 1;
  /** How far the skin is from the middle in a direction. The guess gets better with every step, seven are usually enough. */
  const reach = (x, y, z) => { let a = 0, b = min(far, y > 1e-6 ? (hi - cy) / y : y < -1e-6 ? (lo - cy) / y : far), A = heart, B = out(cx + x * b, cy + y * b, cz + z * b) - 1, was = 0; if (B <= 0) return b - thin; for (let i = 1; i < 40 && b - a > 1e-6; i++) { const m = i % 4 ? (a * B - b * A) / (B - A) : (a + b) / 2, q = out(cx + x * m, cy + y * m, cz + z * m) - 1; if (abs(q) < 1e-6) return m - thin; if (q < 0) { a = m; A = q; if (was < 0) B /= 2; was = -1; } else { b = m; B = q; if (was > 0) A /= 2; was = 1; } } return (a + b) / 2 - thin; };
  return { c, reach, /** half the width at a height and depth */ side: (y, z) => { if (y <= lo || y >= hi) return 0; const v = at(y), D = max(v[1], 1e-9), e = (z - v[2]) / sqrt(D); return sqrt(max(0, v[0] * (1 - e * e))); }, f: (x, y, z) => { x -= cx; y -= cy; z -= cz; const r = sqrt(x * x + y * y + z * z) || 1e-6; return r > far + .13 ? (r - far) * .92 : (r - reach(x / r, y / r, z / r)) * .92; } };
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
export const front = (f, x, y, z = .7) => { for (let i = 0; i < 90; i++) { const q = f(x, y, z); if (q < 1e-4 || z < 0) break; z -= max(q * .9, 2e-4); } return z; };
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
    head: round([0, .75, .055], [[.455, 0, .05, .05], [.5, .2, .235, -.12], [.55, .266, .318, -.2, .02], [.6, .296, .341, -.232, .035], [.65, .3035, .349, -.237, .035], [.7, .301, .349, -.235, .035], [.75, .292, .348, -.231, .035], [.8, .278, .34, -.221, .035], [.85, .257, .322, -.202, .04], [.9, .227, .288, -.172, .05], [.95, .1735, .234, -.118, .03], [.98, .112, .167, -.055], [1.003, 0, .055, .055]], FUR),
};
/** The hooked beak of the owl, and the part that opens. */
export const HOOK = { up: round([0, .685, .345], [[.628, 0, .379, .374], [.638, .0165, .3855, .356], [.654, .034, .389, .338], [.675, .0445, .3885, .33], [.7, .0385, .381, .33], [.72, .026, .367, .33], [.737, 0, .345, .345]]), low: round([0, .655, .345], [[.626, 0, .352, .35], [.634, .021, .369, .335], [.648, .034, .376, .325], [.665, .0385, .374, .32], [.68, .029, .362, .325], [.688, 0, .345, .345]]) };
const DUCK = {
  size: [W, 648], coat: LAY, cuts: {
    wing: { box: [[-.125, .22], [.26, .505]], mid: [.05, .365], line: [[-.07, .465], [-.02, .487], [.04, .482], [.1, .455], [.15, .422], [.2, .388], [.235, .355], [.244, .328], [.228, .303], [.2, .296], [.206, .276], [.185, .256], [.145, .243], [.09, .238], [.03, .248], [-.03, .274], [-.075, .314], [-.1, .358], [-.108, .398], [-.096, .435]] },
    under: { box: [[.17, .335], [.465, .625]], mid: [.32, .475], line: [[.186, .487], [.23, .516], [.29, .54], [.345, .573], [.385, .6], [.418, .612], [.442, .596], [.449, .565], [.436, .53], [.424, .514], [.443, .505], [.448, .488], [.434, .458], [.402, .434], [.392, .427], [.393, .405], [.373, .378], [.34, .358], [.285, .349], [.25, .36], [.23, .392], [.205, .437]] },
  },
  body: round([0, .32, -.02], [[.105, 0, -.02, -.02], [.13, .112, .075, -.115], [.16, .186, .158, -.192], [.2, .229, .212, -.25], [.24, .248, .244, -.287], [.28, .257, .264, -.313], [.32, .256, .274, -.325], [.36, .248, .277, -.32], [.4, .234, .274, -.295], [.44, .213, .262, -.252], [.48, .182, .237, -.185], [.52, .135, .17, -.115], [.55, .072, .08, -.05], [.565, 0, .02, .02]], FUR),
  head: round([0, .7, .08], [[.468, 0, .07, .07], [.485, .125, .19, -.02], [.5, .178, .235, -.06], [.52, .218, .266, -.093], [.56, .258, .297, -.131, -.01], [.6, .2755, .313, -.154, -.02], [.64, .276, .323, -.165, -.03], [.68, .267, .33, -.17, -.03], [.72, .2565, .332, -.167, -.03], [.76, .246, .325, -.161, -.02], [.8, .23, .309, -.147, -.01], [.84, .2065, .286, -.128], [.88, .164, .246, -.087, .04], [.91, .106, .19, -.03], [.925, .06, .14, .015], [.934, 0, .075, .075]], FUR),
};
DUCK.cuts.over = DUCK.cuts.under;
const box = (x0, y0, x1, y1) => ({ box: [[x0, y0], [x1, y1]], mid: [(x0 + x1) / 2, (y0 + y1) / 2], line: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] });
/** Roughly how far a point is from an egg. */
export const egg = (x, y, z, a, b, c, A, B, C) => { const u = (x - a) / A, v = (y - b) / B, w = (z - c) / C, k = sqrt(u * u + v * v + w * w), g = sqrt((u / A) ** 2 + (v / B) ** 2 + (w / C) ** 2); return g < 1e-6 ? -min(A, B, C) : k * (k - 1) / g; };
const BUNNY = {
  size: [W, 648], coat: { head: LAY.head, body: LAY.body, ear: [2, 390, 172, 252], back: [178, 390, 172, 252], sole: [354, 390, 206, 250], fell: [564, 390, 200, 250] }, cuts: {
    ear: { box: [[.035, .69], [.25, 1.005]], mid: [.155, .86], line: [[.047, .762], [.05, .8], [.063, .845], [.086, .893], [.118, .943], [.155, .982], [.192, .998], [.222, .985], [.238, .95], [.24, .9], [.231, .845], [.21, .79], [.186, .745], [.16, .708], [.125, .7], [.08, .722]] }, back: box(.035, .69, .25, 1.005),
    sole: { box: [[.085, -.012], [.29, .222]], mid: [.185, .1], line: [[.13, .004], [.16, 0], [.192, .012], [.22, .038], [.244, .072], [.264, .106], [.276, .14], [.276, .17], [.262, .193], [.238, .205], [.21, .207], [.184, .199], [.162, .184], [.146, .158], [.131, .125], [.115, .09], [.102, .056], [.1, .03], [.11, .012]] }, fell: box(.085, -.012, .29, .222),
  },
  body: round([0, .2, -.02], [[.016, 0, -.02, -.02], [.03, .1, .07, -.13], [.06, .147, .115, -.178], [.1, .166, .137, -.199], [.15, .171, .145, -.205], [.2, .168, .15, -.202], [.25, .16, .156, -.187], [.3, .147, .157, -.157], [.35, .13, .138, -.124], [.39, .108, .108, -.097], [.43, .066, .06, -.055], [.45, 0, 0, 0]], FUR),
  head: round([0, .55, .055], [[.354, 0, .06, .06], [.362, .082, .148, -.035], [.38, .138, .195, -.083], [.4, .181, .229, -.101], [.42, .212, .25, -.121], [.44, .23, .262, -.137], [.48, .2465, .274, -.156, .01], [.52, .2465, .275, -.167, .015], [.56, .2275, .267, -.167, .015], [.6, .2155, .259, -.162, .015], [.64, .2015, .246, -.148, .01], [.68, .18, .224, -.129], [.7, .1645, .206, -.115], [.72, .1445, .183, -.094], [.74, .115, .15, -.066], [.76, .068, .106, -.02], [.772, 0, .042, .042]], FUR),
};
{ const b = BUNNY.body.f, h = BUNNY.head.f; BUNNY.shapes = {
  /** the haunches it sits on */
  body: (x, y, z) => smin(b(x, y, z), egg(abs(x), y, z, .142, .104, -.008, .075, .095, .12) * .8, .022),
  /** two soft cushions over the mouth */
  head: (x, y, z) => smin(h(x, y, z), egg(abs(x), y, z, .036, .468, .226, .046, .037, .05) * .8, .03) }; }
/** A line through numbers: [[at, value] …], soft in between. */
const along = L => t => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, u] = L[i], [b, v] = L[i + 1]; return mix(u, v, ss(0, 1, (t - a) / (b - a))); };
const HOG = {
  size: [W, 512], coat: { head: LAY.head, body: LAY.body }, cuts: {},
  body: round([0, .42, -.05], [[.07, 0, -.05, -.05], [.085, .13, .09, -.2], [.12, .212, .172, -.285], [.16, .264, .227, -.33], [.2, .292, .255, -.355], [.24, .308, .275, -.372], [.3, .318, .295, -.388], [.36, .322, .295, -.397], [.43, .322, .27, -.4], [.5, .32, .2, -.392], [.58, .31, .12, -.372], [.66, .29, .06, -.342], [.74, .25, 0, -.297], [.81, .186, -.04, -.235], [.86, .11, -.08, -.18], [.88, 0, -.13, -.13]], FUR),
  head: round([0, .67, .06], [[.422, 0, .06, .06], [.435, .115, .18, -.06], [.46, .183, .25, -.12], [.5, .238, .298, -.165, -.02], [.54, .268, .321, -.19, -.05], [.58, .286, .334, -.2, -.07], [.62, .289, .341, -.205, -.08], [.66, .283, .343, -.205, -.08], [.7, .272, .341, -.2, -.07], [.74, .261, .333, -.195, -.03], [.78, .249, .318, -.185], [.82, .23, .293, -.17], [.86, .195, .248, -.145], [.895, .143, .183, -.11], [.918, .08, .115, -.07], [.928, 0, .02, .02]], FUR),
};
{ const h = HOG.head.f, up = along([[0, .77], [.05, .793], [.1, .812], [.16, .81], [.21, .79], [.3, .77]]), edge = along([[.06, -.4], [.12, -.3], [.145, -.2], [.18, -.12], [.23, -.07], [.3, -.02], [.37, .03], [.45, .07], [.5, .09], [.6, .105], [.7, .115], [.76, .14], [.85, .16]]);
  HOG.shapes = { body: HOG.body.f, head: (x, y, z) => smin(h(x, y, z), egg(x, y, z, 0, .588, .33, .108, .084, .122) * .85, .075) };
  /** How far inside the cloak of spines a point is (below 0: cream). */
  HOG.cloak = { body: (x, y, z) => edge(y) - z, head: (x, y, z) => max(y - up(abs(x)), edge(y) - z) }; }
const FROG = {
  size: [W, 512], coat: { head: LAY.head, body: LAY.body }, cuts: {},
  body: round([0, .3, -.07], [[.002, 0, -.12, -.12], [.016, .11, 0, -.2], [.05, .185, .09, -.265], [.1, .235, .15, -.315], [.15, .262, .19, -.36], [.2, .28, .215, -.385], [.26, .294, .236, -.399], [.32, .303, .25, -.4], [.38, .303, .255, -.39], [.44, .29, .25, -.367], [.5, .262, .2, -.332], [.55, .225, .13, -.295], [.6, .17, .05, -.25], [.64, .09, -.05, -.2], [.655, 0, -.13, -.13]], .006),
  head: round([0, .67, .09], [[.42, 0, .1, .1], [.432, .12, .2, -.05], [.45, .2, .262, -.1], [.48, .262, .313, -.14], [.52, .303, .352, -.175], [.56, .333, .374, -.2], [.6, .35, .391, -.215], [.64, .357, .402, -.222], [.68, .354, .404, -.217], [.72, .344, .395, -.207], [.76, .325, .377, -.191], [.8, .298, .35, -.171], [.84, .26, .312, -.142], [.88, .205, .255, -.102], [.91, .145, .19, -.06], [.93, .075, .12, -.01], [.94, 0, .05, .05]], .006),
};
{ const h = FROG.head.f; FROG.shapes = { body: FROG.body.f, /** two domes for the eyes */ head: (x, y, z) => smin(h(x, y, z), egg(abs(x), y, z, .203, .876, .092, .107, .122, .124) * .9, .035) };
  /** The yellow buttons in which its eyes sit. */
  FROG.button = (x, y, z) => { const X = abs(x) - .203, Z = z - .18, c = .966, s = .259; return egg(X * c - Z * s, y, X * s + Z * c, 0, .884, 0, .09, .092, .056) * .85; }; }
/** A body as its own joint sees it: `at` is the joint, `turn` how far the part leans forward there. */
const own = (B, { at: [X, Y, Z], turn = [0] }) => { const c = cos(turn[0]), s = sin(turn[0]), into = (x, y, z) => [x, y * c - z * s, y * s + z * c], q = [B.c[0] - X, B.c[1] - Y, B.c[2] - Z]; return { c: [q[0], q[1] * c + q[2] * s, q[2] * c - q[1] * s], reach: (x, y, z) => B.reach(...into(x, y, z)), f: (x, y, z) => B.f(x + X, y * c - z * s + Y, y * s + z * c + Z) }; };
/** Numbers that run softly from row to row; the first of a row is the height. */
const track = L => { const X = L.map(r => r[0]), n = X.length - 1, Ys = L[0].map((_, k) => L.map(r => r[k])); return pieces(X, Ys, Ys.map(Y => Y.map((_, i) => { const p = max(i - 1, 0), q = min(i + 1, n); return (Y[q] - Y[p]) / (X[q] - X[p]); }))); };
const PILE = .0065;
/** The family's cat, measured in its character sheet. `rest` is how the drawing puts it together when it sits; every part is described as its own joint sees it. */
const CAT = {
  size: [W, 768], rest: { head: { at: [0, .658, .019] }, body: { at: [0, .185, -.115], turn: [.12, 0, 0] }, arm: { at: [.0986, .3068, .0052], turn: [-.25, 0, -.12] }, leg: { at: [.1568, .135, -.1378], turn: [-1.45, .33, .12] } },
  coat: { head: { f: [250, 250, 246], b: [628, 128, 124] }, body: { f: [888, 128, 124], b: [628, 384, 124] }, leg: { f: [888, 384, 124], b: [888, 640, 124] }, arm: { f: [628, 640, 124], b: [416, 616, 84] }, tail: [2, 726, 496, 40] }, cuts: {},
  head: round([0, .655, .03], [[.413, 0, .06, .06], [.42, .1, .14, .005], [.433, .157, .19, -.05], [.453, .205, .233, -.1], [.473, .241, .2565, -.15], [.493, .265, .271, -.183], [.518, .288, .2805, -.2035, .02], [.543, .3025, .286, -.2165, .04], [.568, .3125, .288, -.2265, .06], [.593, .3175, .2875, -.2345, .07], [.618, .3172, .2855, -.2385, .08], [.643, .3145, .2825, -.2405, .08], [.668, .3095, .2785, -.2395, .08], [.693, .302, .2755, -.2365, .07], [.718, .292, .271, -.231, .06], [.743, .28, .265, -.2235, .05], [.768, .2645, .2555, -.2125, .04], [.793, .2465, .242, -.198, .03], [.818, .225, .2215, -.1805, .02], [.843, .198, .193, -.1575], [.868, .162, .155, -.1275], [.888, .118, .112, -.089], [.9, .073, .07, -.05], [.906, 0, .008, .008]], PILE),
  body: round([0, .24, -.1], [[.008, 0, -.1, -.1], [.022, .115, -.01, -.21], [.05, .165, .045, -.275], [.1, .197, .08, -.325], [.15, .21, .1, -.343], [.2, .2145, .112, -.3475], [.25, .21, .1205, -.341], [.3, .199, .1285, -.3245], [.35, .188, .1335, -.297], [.4, .177, .131, -.2575], [.44, .163, .121, -.213], [.48, .138, .098, -.162], [.51, .095, .055, -.11], [.53, 0, -.03, -.03]], PILE),
  arm: { c: [0, -.15, .025], r: [.075, .2, .09] }, leg: { c: [.004, -.1, 0], r: [.1, .21, .13] },
};
{ const h = CAT.head.f, exp = Math.exp, soft = (x, y, z, a, b, c, A, B, C, p) => { const u = abs((x - a) / A), v = abs((y - b) / B), w = abs((z - c) / C), k = (u ** p + v ** p + w ** p) ** (1 / p); return hypot(x - a, y - b, z - c) * (1 - 1 / max(k, 1e-4)) * .92; };
  const toes = (x, z0, z1, z, y0, y1, y) => .005 * exp(-(((abs(x) - .0255) / .006) ** 2)) * ss(z0, z1, z) * ss(y1, y0, y);
  // the ear, row by row from the head up: from where to where it reaches sideways, where its edge lies, how deep it is behind that edge; then the same for the hollow
  const out = track([[.69, 0, .235, -.004, .06], [.72, 0, .272, -.01, .1], [.76, .01, .2965, -.012, .1466], [.8, .03, .3005, -.018, .138], [.85, .055, .302, -.021, .1217], [.9, .1, .2985, -.0105, .1075], [.94, .162, .2915, -.002, .0795], [.96, .1925, .287, .003, .0646], [.98, .2245, .2815, .007, .0395], [.9925, .245, .2735, .0095, .018], [1, .256, .265, .01, .005]]), cup = track([[.69, 0, .25, .1], [.76, .05, .276, .1], [.8, .09, .281, .095], [.85, .135, .285, .083], [.9, .18, .283, .064], [.94, .222, .274, .038], [.96, .2335, .262, .02], [.972, .2435, .2485, .006]]);
  const bowl = (x, v, a, b, deep, flat) => { const q = max((b - a) / 2, .003); return (hypot((x - (a + b) / 2) / q, v / (v > 0 ? deep : flat)) - 1) * min(q, deep) * .9; };
  /** How far a point is from the pink hollow of the ear (less than nothing: in it). */
  const hollow = CAT.hollow = (x, y, z) => { const [, a, b, e] = out(y), [, p, q, deep] = cup(y); return max(bowl(x, e + (b - x) * .44 - z, p, q, deep, 9), y - .972); };
  CAT.shapes = {
    /** Its muzzle: one soft cushion with a dent under the nose. */
    head: (x, y, z) => { const Y = y + CAT.rest.head.at[1], Z = z + CAT.rest.head.at[2]; return smin(h(x, Y, Z), egg(x, Y, Z, 0, .566, .2, .118, .066, .1145) * .8, .045) + .004 * exp(-((x / .012) ** 2)) * ss(.6, .57, Y) * ss(.535, .55, Y) * ss(.2, .27, Z); },
    /** An ear like a cup, grown out of the head behind it. */
    ear: (x, y, z) => { const [, a, b, e, deep] = out(y), o = smax(bowl(x, e + (b - x) * .44 - z, a, b, deep, .02), y - 1, .006), g = h(x, y, z) + .004; return max(smax(smin(o, g, .001 + .036 * ss(.02, -.03, z - .02)), -hollow(x, y, z), .011), o - .034); },
    /** A front leg down from the shoulder, with a round paw. */
    arm: (x, y, z) => smin(smin(stick(x, y, z, [.004, .012, -.012], [.004, -.13, .012], .074, .066), stick(x, y, z, [.004, -.13, .012], [0, -.25, .044], .066, .0535), .03), soft(x, y, z, 0, -.2855, .0665, .061, .0495, .079, 2.5), .03) + toes(x, .11, .135, z, -.27, -.245, y),
    /** A hind leg: the big soft thigh, then the long foot with its toes to the front. */
    leg: (x, y, z) => { const foot = soft(x * (1 - .9 * (z - .015)), y, z, 0, -.263, .018, .0655, .05, .103, 2.6); return smin(smin(soft(x, y, z, .006, -.04, -.008, .1, .158, .122, 2.15), stick(x, y, z, [.004, -.1, -.004], [0, -.235, -.002], .088, .064), .05), foot, .035) + toes(x, .085, .115, z, -.235, -.205, y); },
  };
  CAT.head = own(CAT.head, CAT.rest.head); CAT.body = own(CAT.body, CAT.rest.body); CAT.shapes.body = CAT.body.f; }
export const FORMS = { cat: CAT, robin: BIRD, owl: BIRD, duck: DUCK, bunny: BUNNY, hedgehog: HOG, frog: FROG };
