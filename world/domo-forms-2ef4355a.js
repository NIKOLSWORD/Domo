// The visitors' shapes, measured in their drawings (tools/pictures/ref). One unit is the height of the animal in its drawing: x to its left, y up, z to the front.
// Only numbers and rules live here, so that the tool which paints their coats can use them too.
import { clamp, mix, ss, smin, smax, stick } from './domo-make-2035624a.js';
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
export const egg = (x, y, z, a, b, c, A, B, C) => { const u = (x - a) / A, v = (y - b) / B, w = (z - c) / C, k = hypot(u, v, w), g = hypot(u / A, v / B, w / C); return g < 1e-6 ? -min(A, B, C) : k * (k - 1) / g; };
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
export const FORMS = { robin: BIRD, owl: BIRD, duck: DUCK, bunny: BUNNY, hedgehog: HOG, frog: FROG };
