// How Domo looks while he talks: what his hands do with a sentence, and for reading aloud a sheet of paper and his round glasses.
import * as T from './three-1cf3b209.js'; import { Domo, kit } from './domo-07a99593.js'; import { clamp, mix, ss, hex } from './domo-make-5bdda191.js'; import { pot, add as join, done, tube } from './domo-place-07a99593.js';
const { face, hands, once, up, MOVES, UP, V } = Domo.kit, { sin, cos, max, PI } = Math, add = (B, g, c) => join(B, g, () => c);

/** [face, his hands and body at second k; e: how far he is in it, b: a small beat with every word]. x of a hand counts outwards, y from the ground, z towards us. */
const HOW = {
  open: ['open', (p, k, e, b) => { hands(p, [.94, .62 + .09 * max(0, b), .42], [.94, .62 + .09 * max(0, -b), .42], e); p.hz += .035 * b * e; p.bz -= .015 * b * e; }],
  count: ['happy', (p, k, e, b) => { const t = max(0, sin(k * 7.4)); hands(p, [.3, .52, .62], [.22 - .04 * t, .74 - .13 * t, .64], e); p.hy = .1 * e; p.hx += (.05 + .03 * t) * e; p.lx = -.15 * e; p.ly = -.55 * e; }],
  sky: ['open', (p, k, e) => { hands(p, [.62, .5, .46], [1.12, 1.32 + .03 * sin(k * 5), .3], e); p.lx = .6 * e; p.ly = .8 * e; p.hx -= .12 * e; p.hz -= .05 * e; p.bz -= .03 * e; }],
  wag: ['proud', (p, k, e) => { hands(p, [.66, .5, .42], [.62 + .09 * sin(k * 9.5), .98, .56], e); p.hz += .03 * sin(k * 9.5) * e; p.hx += .04 * e; }],
  belly: ['grin', (p, k, e) => { const a = k * 5.4; hands(p, [.5, .5, .5], [.2 + .1 * cos(a), .52 + .075 * sin(a), .64], e); p.blush = .7 * e; p.hz += .03 * sin(k * 2.7) * e; p.sq += .015 * sin(a) * e; }],
  sad: ['sorry', (p, k, e) => { hands(p, [.2, .54, .6], [.2, .54, .6], e); p.hx += .1 * e; p.hz += .05 * sin(k * 2.2) * e; p.sq -= .02 * e; }],
  me: ['bliss', (p, k, e, b) => { hands(p, [.96, .6, .4], [.2, .76, .6], e); p.blush = .8 * e; p.hz += .05 * sin(k * 2.4) * e; p.hx += .04 * e; }],
  cheer: ['grin', (p, k, e, b, d) => { const w = sin(k * 9); hands(p, [1.05, 1.02 + .1 * w, .2], [1.05, 1.02 - .1 * w, .2], e); p.hz += .05 * w * e; p.blush = .6 * e; if (k > .06) once(d, 'hop', () => { d.v.by = 2.7; d.v.sq = -2; }); }],
  think: ['ponder', (p, k, e) => { hands(p, [.4, .47, .52], [.3, .74 + .012 * sin(k * 9), .62], e); p.lx = .45 * e; p.ly = .7 * e; p.hz -= .1 * e; p.hy = .12 * e; }],
  big: ['wide', (p, k, e) => { const o = ss(.1, .55, k); hands(p, [mix(.4, 1.14, o), .72 + .24 * o, .36], [mix(.4, 1.14, o), .72 + .24 * o, .36], e); p.sq -= .05 * o * e; p.hx -= .06 * o * e; }],
};
/** One sentence, told with his hands: `how` as above, `d` how many seconds. A new sentence begins where the last one ended. */
MOVES.tell = { d: 2.4, start: (d, o) => { d.idle = null; if (o.d) d.act.d = o.d; }, f(p, k, d, a) { const [f, g] = HOW[a.opt.how] || HOW.open, D = a.d || 2.4, e = ss(0, .22, k) * (1 - ss(D - .26, D, k)); face(p, f, ss(0, .16, k)); g(p, k, e, sin(k * 6.2), d); } };

// ---------- reading aloud ----------
/** His round golden glasses sit on the glass of his face; they come with a small plop and go the same way. */
const specs = d => (d.got.specs || (d.got.specs = (() => {
  const g = new T.Group(), B = pot(), gold = hex('#E2A645'), R = .232, X = .366, Z = zs(d, X, .02);
  for (const s of [-1, 1]) { const L = Array.from({ length: 41 }, (_, i) => { const a = i / 40 * 2 * PI, x = s * X + .017 + R * cos(a), y = .02 + R * sin(a); return [x, y, zs(d, x, y) + .03]; }); add(B, tube(L, .0135, 80, 10), gold); }
  add(B, tube([-1, -.5, 0, .5, 1].map(t => { const x = .017 + t * (X - R), y = .07 + .035 * (1 - t * t); return [x, y, zs(d, x, y) + .034]; }), .0125, 24, 10), gold);
  done(B, d, g, { gloss: .75 });
  // a soft gleam on each lens
  const m = d.kit.flat({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.translate(64, 64); x.rotate(-.7); x.fillStyle = '#fff'; x.globalAlpha = .5; x.beginPath(); x.ellipse(0, -30, 34, 7, 0, 0, 7); x.fill(); x.globalAlpha = .34; x.beginPath(); x.ellipse(6, -14, 17, 4, 0, 0, 7); x.fill(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })(), opacity: .8 });
  for (const s of [-1, 1]) { const q = new T.Mesh(new T.PlaneGeometry(R * 1.9, R * 1.9), m); q.position.set(s * X + .017, .02, Z + .034); q.rotation.y = s * .22; q.renderOrder = 4; g.add(q); }
  g.visible = false; d.visor.add(g); return g; })()));
/** How far the glass of his face stands out at a place, seen from its middle. */
const zs = (d, x, y) => { const G = d.got.dome || (d.got.dome = (() => { const g = d.visor.geometry || d.visor.children.find(c => c.geometry)?.geometry, P = g.attributes.position, L = []; for (let i = 0; i < P.count; i++) if (P.getZ(i) > 0) L.push([P.getX(i), P.getY(i), P.getZ(i)]); return L; })()); let s = 0, w = 0; for (const [a, b, c] of G) { const q = (a - x) ** 2 + (b - y) ** 2, v = 1 / (q * q + 1e-7); s += c * v; w += v; } return w ? s / w : .17; };
/** The note he reads: a sheet in the colour it has on the fridge, its written side towards him. */
const sheet = d => (d.got.sheet || (d.got.sheet = (() => { const g = new T.Group(), B = pot(), q = new T.BoxGeometry(.5, .54, .012, 14, 12, 1), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); P.setZ(i, P.getZ(i) + .05 * (1 - (x / .25) ** 2) - .035 * max(0, -y - .1) / .17); } q.computeVertexNormals(); add(B, q, hex('#FFFFFF')); g.userData.m = done(B, d, g, { hue: 0 }); g.visible = false; d.body.add(g); return g; })()));
/** The note is on the door above him: he looks up to it, and his hand follows the line. */
const above = (p, k, d, a) => { const D = a.d || 90, s = specs(d), e = ss(0, .3, k) * (1 - ss(D - .4, D, k)), o = ss(.1, .34, k) * (1 - ss(D - .3, D - .1, k)), l = (k * .45) % 1, x = l < .85 ? mix(-.5, .5, l / .85) : mix(.5, -.5, (l - .85) / .15); face(p, 'open', e); p.lx = x * .8 * e; p.ly = .85 * e; p.hx -= .17 * e; p.hy = x * .07 * e; s.visible = o > .02; s.scale.setScalar(max(.001, o * (1 + .22 * sin(PI * clamp((k - .1) / .3))))); s.position.set(0, 0, 0); hands(p, [.58, .5, .46], [.98 + x * .2, 1.24, .4], e); };
MOVES.recite = { d: 90, start: (d, o) => { d.idle = null; if (o.d) d.act.d = o.d; if (o.door) return; const g = sheet(d); g.userData.m.material.uniforms.uMul.value.copy(kit.mulOf(o.c || '#FFE79A')); }, end: d => { sheet(d).visible = specs(d).visible = false; }, f(p, k, d, a) {
  if (a.opt.door) return above(p, k, d, a);
  const D = a.d || 90, g = sheet(d), s = specs(d), e = ss(0, .3, k) * (1 - ss(D - .4, D, k)), o = ss(.28, .5, k) * (1 - ss(D - .3, D - .1, k)), l = (k * .5) % 1, x = l < .85 ? mix(-.5, .5, l / .85) : mix(.5, -.5, (l - .85) / .15), nudge = up(k, 1.1, 2);
  face(p, 'open', e); p.lx = x * e; p.ly = -.72 * e; p.hx += .1 * e; p.hy = x * .06 * e; const y = .56 + .012 * sin(k * 2.1), z = .74 + d.front;
  g.visible = e > .02; g.position.set(0, y, z); g.rotation.set(-.32, 0, .03 * sin(k * 1.4)); g.scale.setScalar(max(.001, e * (1 + .12 * sin(PI * clamp(k / .34)))));
  s.visible = o > .02; s.scale.setScalar(max(.001, o * (1 + .22 * sin(PI * clamp((k - .28) / .3))))); s.position.set(0, -.03 * ss(1, 5, k % 7) * (1 - nudge) * o, 0);
  hands(p, [.27, y - .07 - UP, z - .02], [.27, y - .07 - UP, z - .02], e);
} };
export const styles = Object.keys(HOW);
