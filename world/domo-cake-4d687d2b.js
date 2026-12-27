// The birthday cake: a small round table springs up before Domo, his cake lands on it, the candles pop in, and he lights them one after the other (cake.js decides when).
// Every flame is alive on its own: breath or a finger bends it until it goes out, and its light falls on Domo and the cat. Afterwards somebody gets the first slice.
import * as T from './three-1cf3b209.js'; import { Domo, kit, AIR } from './domo-4d687d2b.js'; import { clamp, mix, ss, hex, blend, rough } from './domo-make-5bdda191.js'; import { ball, stickG, tube, pot, add as join, done, drape } from './domo-place-4d687d2b.js'; import { sheet } from './domo-yule-4d687d2b.js'; import { Kitty } from './domo-kitty-4d687d2b.js';
const { face, hands, once, MOVES, UP, V } = Domo.kit, { sin, cos, abs, max, min, PI, floor, random, atan2, hypot, exp, sqrt } = Math;
const lathe = (L, n = 44) => new T.LatheGeometry(L.map(q => new T.Vector2(...q)), n), add = (B, g, c, ...o) => join(B, g, Array.isArray(c) ? () => c : c, ...o);
const wave = (k, a, b, r = .3) => ss(a, a + r, k) * (1 - ss(b - r, b, k)), pop = q => q + .3 * sin(q * PI) * (1 - q);
/** The hand exactly there (in the frame of his body), as far as `e` says. */
const put = (d, p, side, x, y, z, e = 1) => { [x, y, z].forEach((v, i) => { const q = side + 'xyz'[i]; p[q] = mix(p[q], v, e); d.s[q] = mix(d.s[q] ?? v, v, e); if (e > .9) d.v[q] = 0; }); };
/** Points a stick: one end lies at `tip`, the other way goes to `grip`. */
const X = V(), Y = V(), Z = V(), M = new T.Matrix4(), aim = (g, tip, grip) => { Y.copy(grip).sub(tip).normalize(); X.set(1, 0, .2); X.addScaledVector(Y, -X.dot(Y)).normalize(); Z.crossVectors(X, Y); M.makeBasis(X, Y, Z); g.position.copy(tip); g.quaternion.setFromRotationMatrix(M); };

const TOP = .34, FAR = 1.2, WIDE = .6, BIG = 1.28; // how high the table is, how far in front of him its middle stands, half its width, and how much larger the cake is than it is modelled
const CR = .36, CH = .245, SEAT = TOP + .088 * BIG, LID = SEAT + CH * BIG; // the cake: its radius and height, where it sits and where it ends
const CELL = PI / 5, CUTS = [[CELL / 2, CELL * 1.5], [-CELL * 1.5, -CELL / 2]], FULL = 12; // ten pieces; the two beside his face can be served
const CREAM = hex('#EBDCC7'), WHITE = hex('#F1E4D2'), ORANGE = hex('#EE8236'), GLAZE = hex('#F0862F'), GLAZE2 = hex('#DE6A1D'), PLUM = hex('#4A2440'), SPONGE = hex('#F0C983'), SPONGE2 = hex('#DBA658'), JAM = hex('#C9334A'), BERRY = hex('#D22F45'), BLUE = hex('#5A3A78'), WICK = hex('#4A3430'), WOOD = hex('#E3B981');

// ---------- the numbers as candles: soft round digits of his own, one unit high ----------
const DIGIT = [
  [[.3, 1], [.07, .8], [.02, .5], [.07, .2], [.3, 0], [.53, .2], [.58, .5], [.53, .8], [.3, 1]], [[.1, .74], [.24, .86], [.34, 1], [.34, .66], [.34, .33], [.34, 0]], [[.03, .72], [.1, .93], [.32, 1], [.53, .88], [.54, .66], [.36, .4], [.05, .03], [.1, 0], [.34, .015], [.6, 0]],
  [[.05, .9], [.26, 1], [.5, .9], [.5, .66], [.27, .54], [.3, .54], [.55, .4], [.54, .13], [.3, 0], [.03, .09]], [[.46, 0], [.46, .5], [.46, .97], [.43, 1], [.2, .62], [.02, .31], [.05, .28], [.34, .28], [.62, .28]], [[.54, 1], [.32, 1], [.12, .99], [.09, .8], [.07, .58], [.1, .57], [.32, .63], [.55, .5], [.55, .16], [.32, 0], [.04, .08]],
  [[.46, .99], [.22, .82], [.06, .5], [.05, .2], [.28, 0], [.52, .12], [.54, .38], [.32, .53], [.1, .4]], [[.02, 1], [.3, 1], [.54, .99], [.55, .94], [.4, .6], [.26, .3], [.2, 0]], [[.3, .54], [.1, .67], [.1, .88], [.3, 1], [.5, .88], [.5, .67], [.3, .54], [.04, .38], [.05, .12], [.3, 0], [.55, .12], [.56, .38], [.3, .54]], [[.14, .01], [.38, .18], [.54, .5], [.55, .8], [.32, 1], [.08, .88], [.06, .62], [.28, .47], [.5, .6]]];

// ---------- the flames and their smoke: one small picture that always faces us, painted by the graphics chip ----------
const FLAMEV = `attribute vec2 aC; attribute float aI; uniform vec4 uF[${FULL + 1}]; uniform vec3 uAt[${FULL + 1}]; varying vec2 vP; varying vec4 vF; varying float vI;
void main() { int i = int(aI + .5); vF = uF[i]; vI = aI; vP = vec2(aC.x * .23, mix(-.21, .46, aC.y)); vec4 q = modelViewMatrix * vec4(uAt[i], 1.); q.xy += vP; if (vF.x < .003 && vF.w <= 0.) q = vec4(9., 9., 9., 1.); gl_Position = projectionMatrix * q; }`;
/** x: how high it burns, y: how far it leans, z: how brightly it shines around itself, w: how long ago it went out (1 just now, 0 long ago). */
const FLAMEF = `precision highp float; uniform float uT, uGlow; varying vec2 vP; varying vec4 vF; varying float vI;
void main() {
 float h = .132 * vF.x + .0001, y = vP.y / h, up = clamp(y, 0., 1.), t = uT * 7. + vI * 2.4;
 float x = vP.x - vF.y * h * up * up * 1.2 - h * .055 * up * sin(t * 1.3 - y * 4.) - h * .03 * up * sin(t * 2.9 - y * 7.);
 float w = h * (.5 * sqrt(clamp(y + .06, 0., 1.)) * pow(clamp(1. - y, 0., 1.), .72)), e = .006, on = step(.003, vF.x) * step(-.06, y) * step(y, 1.);
 float body = on * (1. - smoothstep(-e * .4, e, abs(x) - w)), core = on * (1. - smoothstep(-.004, w * .3 + .002, abs(x) - w * .52)) * (1. - smoothstep(.3, .86, y));
 vec3 c = mix(vec3(1., .46, .09), vec3(1., .74, .26), 1. - smoothstep(.25, 1., y)); c = mix(c, vec3(1., .965, .8), core); c = mix(c, vec3(.42, .46, .95), .5 * (1. - smoothstep(.0, .2, y)) * (1. - .6 * core));
 vec2 q = vP - vec2(0., h * .42); float r = dot(q, q), halo = vF.z * uGlow * (.5 * exp(-r / .0028) + .3 * exp(-r / .0105)) * (1. - smoothstep(.015, .0441, r));
 vec4 o = vec4(c * body + vec3(1., .6, .24) * halo * (1. - .8 * body), body);
 if (vF.w > 0.) { float g = 1. - vF.w, s = vP.y / (.05 + .36 * g), cx = .024 * sin(vP.y * 26. - uT * 3.6 + vI * 1.9) * smoothstep(.02, .3, vP.y) + .012 * sin(vI * 5.) * s, d = abs(vP.x - cx), m = exp(-d * d / (.00002 + .0009 * vP.y * vP.y + .00001)) * smoothstep(-.004, .02, vP.y) * (1. - smoothstep(.45, 1., s)) * vF.w * .55; o += vec4(vec3(.93, .92, .95) * m, m) * (1. - o.a); float b = exp(-dot(vP, vP) / .00004) * smoothstep(.55, 1., vF.w); o += vec4(1., .42, .1, .5) * b; }
 gl_FragColor = o; }`;

/** One part of the cake between two angles, with its cut sides if it has any. */
const swirl = (r0, h) => sheet(49, 12, (u, q) => { const v = 1 - q, a = u * 2 * PI + v * 1.7, r = r0 * (v < .3 ? .93 + .07 * sin(v / .3 * PI / 2) : mix(1, .16, ((v - .3) / .7) ** 1.5)) * (1 + .085 * cos(u * 2 * PI * 7)) * (v > .985 ? .02 : 1); return [sin(a) * r, h * v, cos(a) * r]; }, (u, q) => (.8 + .2 * cos(u * 2 * PI * 7)) * mix(1, .74, ss(.7, 1, q)));
const flip = g => ({ ...g, N: g.N.map(n => n.map(v => -v)), I: g.I.map((_, i, L) => L[i % 3 === 1 ? i + 1 : i % 3 === 2 ? i - 1 : i]) });
/* the drops of the glaze, the same after one turn; over his smile they stay short */ const drop = a0 => { const a = a0 > PI ? a0 - 2 * PI : a0, f = exp(-((a / .33) ** 4)), q = sin(a * 10 + 1.4 * sin(a * 2 + .6)), k = .5 + .5 * q; return mix(.034 + .068 * k ** 1.6 * (.75 + .25 * sin(a * 3 + 1)), .026 + .012 * (.5 + .5 * cos(a * 24)), f); };
const LAYERS = [[0, .062, SPONGE], [.062, .076, WHITE], [.076, .088, JAM], [.088, .15, SPONGE], [.15, .164, WHITE], [.164, .176, JAM], [.176, .232, SPONGE], [.232, CH, WHITE]];
function piece(d, to, a0, a1) {
  const B = pot(), G = pot(), n = Math.round((a1 - a0) / .042), A = u => mix(a0, a1, u), side = (v, a) => { const s = v * 1.0; let r, y; if (s < .34) { r = (CR - .035) * s / .34; y = CH; } else if (s < .5) { const q = (s - .34) / .16 * PI / 2; r = CR - .035 + .035 * sin(q); y = CH - .035 + .035 * cos(q); } else { r = CR; y = (CH - .035) * (1 - (s - .5) / .5); } return [sin(a) * r, y, cos(a) * r]; };
  add(B, sheet(n, 22, (u, v) => side(v, A(u)), (u, v) => v > .5 ? mix(1, .72, ss(.8, 1, v)) : 1), WHITE);
  add(G, sheet(n * 2, 16, (u, v) => { const a = A(u), y1 = CH - .024 - drop(a), o = .0095; let r, y; if (v < .3) { r = (CR - .03) * v / .3; y = CH + o + .001 * sin(a * 7); } else if (v < .5) { const q = (v - .3) / .2 * PI / 2; r = CR - .03 + (.03 + o) * sin(q); y = CH - .03 + (.03 + o) * cos(q); } else if (v < .86) { r = CR + o + .0035 * ss(.7, .86, v); y = mix(CH - .03, y1 + .009, (v - .5) / .36); } else { const q = (v - .86) / .14 * PI / 2; r = CR - .002 + (o + .0055) * cos(q); y = y1 + .009 - .012 * sin(q); } return [sin(a) * r, y, cos(a) * r]; }), p => blend(GLAZE, GLAZE2, .4 * ss(CH - .06, CH - .12, p[1]) + .12 * rough(p[0] * 3, p[1] * 3, p[2] * 3)));
  if (a1 - a0 < 6.28) for (const [a, s] of [[a0, -1], [a1, 1]]) { const s1 = sin(a), c1 = cos(a), face1 = (y0, y1, r0, r1, c, m = 14) => { const g = sheet(m, 3, (u, v) => { const r = mix(r0, r1, u), y = mix(y1, y0, v); return [s1 * r, y, c1 * r]; }); add(B, s > 0 ? flip(g) : g, c); }; for (const [y0, y1, c] of LAYERS) face1(y0, y1, 0, CR - .012, c === SPONGE ? p => blend(SPONGE, SPONGE2, clamp(.2 + .75 * rough(p[0] * 9 + p[2] * 7, p[1] * 11, p[2] * 9))) : c, 22); face1(0, CH - .03, CR - .012, CR, WHITE, 1); face1(CH - .001, CH + .0095, 0, CR - .024, GLAZE, 6); }
  done(B, d, to, { gloss: .12 }); done(G, d, to, { gloss: .55 });
}

export class Cake {
  constructor(d) {
    this.d = d; this.on = 0; this.k = this.v = 0; this.mode = 'stand'; this.since = d.t; this.wind = this.gust = 0; this.lit = this.glow = 0; this.L = []; this.y = 1; this.vy = 0; this.sq = this.vs = 0; this.near = []; this.shows = 0;
    const g = this.g = new T.Group(); g.visible = false; d.scene.add(g); this.table(); this.cake(); this.candles(); this.flames();
    const q = this.shade = d.mesh(new T.PlaneGeometry(2.0, 1.8, 14, 12), new T.MeshBasicMaterial({ map: kit.soft([[0, 'rgba(34,20,30,.62)'], [.56, 'rgba(34,20,30,.56)'], [.7, 'rgba(34,20,30,.2)'], [1, 'rgba(34,20,30,0)']], 128), transparent: true, depthWrite: false }), d.scene); q.rotation.x = -PI / 2; q.renderOrder = 2; q.visible = false;
    /** The warm pool that the candles throw on the ground, and the air around them. */ const warm = kit.soft([[0, 'rgba(255,150,62,.62)'], [.4, 'rgba(255,132,48,.26)'], [1, 'rgba(255,120,40,0)']], 128); this.pool = d.mesh(new T.PlaneGeometry(4.4, 2.7, 22, 14), new T.MeshBasicMaterial({ map: warm, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 }), d.scene); this.pool.rotation.x = -PI / 2; this.pool.renderOrder = 3; this.pool.visible = false;
    const h = this.aura = new T.Sprite(new T.SpriteMaterial({ map: warm, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, opacity: 0 })); h.renderOrder = 4; h.visible = false; d.scene.add(h);
    this.light = d.rays.heed([g], 'cake', .8); this.light.after = L => this.shine(L); this.gleam = new Gleam(this);
  }

  // ---------- what stands there ----------
  table() {
    const { d, g } = this, B = pot(), n = 12, hem = .045, low = (a, v) => { const w = sin(a * n), q = ss(.0, 1, v); return [WIDE + .012 + .04 * q + .026 * q * w + .012 * q * sin(a * 5 + 1), mix(TOP - .012, hem + .034 * (.5 - .5 * cos(a * n * 2)), v)]; };
    const cloth = sheet(264, 34, (u, v) => { const a = u * 2 * PI; if (v < .2) { const r = WIDE * v / .2; return [sin(a) * r, TOP, cos(a) * r]; } if (v < .3) { const q = (v - .2) / .1 * PI / 2; return [sin(a) * (WIDE + .012 * sin(q)), TOP - .012 + .012 * cos(q), cos(a) * (WIDE + .012 * sin(q))]; } const [r, y] = low(a, (v - .3) / .7); return [sin(a) * r, y, cos(a) * r]; }, (u, v) => v < .3 ? mix(.3, .62, ss(.13, .22, v)) : mix(.8, .6, ss(.4, 1, v)) * (.84 + .16 * sin(u * 2 * PI * n)));
    const band = (t, f0, f1, c) => { const s = sheet(264, 3, (u, v) => { const a = u * 2 * PI, [r, y] = low(a, mix(f0, f1, v)); return [sin(a) * (r + t), y, cos(a) * (r + t)]; }, u => .84 + .16 * sin(u * 2 * PI * n)); add(B, s, c); };
    add(B, cloth, CREAM); band(.0035, .8, .92, ORANGE); band(.0035, .7, .735, ORANGE); done(B, d, g, { gloss: 0, bump: .5 });
    const S = pot(); /* the stand */ add(S, lathe([[.0, .002], [.15, .002], [.16, .01], [.1, .022], [.055, .034], [.05, .05], [.09, .062], [.3, .068], [.415, .078], [.432, .09], [.424, .1], [.4, .09], [.3, .086], [0, .086]].reverse(), 72), p => { const r = hypot(p[0], p[2]); return r > .418 && p[1] > .075 ? ORANGE : CREAM; }, [0, TOP, 0], [0, 0, 0], BIG, p => p[1] > .07 ? .52 : .7); done(S, d, g, { gloss: .55 });
  }
  cake() {
    const { d } = this, C = this.body = new T.Group(); C.position.y = SEAT; this.g.add(C); const main = this.main = new T.Group(); C.add(main);
    // uncut as long as nobody has a piece; then the same cake with the two pieces beside his face cut out of it
    const full = this.full = new T.Group(), rest = this.rest = new T.Group(); C.add(full); C.add(rest); piece(d, full, 0, 2 * PI); piece(d, rest, CUTS[0][1], 2 * PI + CUTS[1][0]); piece(d, rest, CUTS[1][1], CUTS[0][0]);
    this.part = CUTS.map(([a, b]) => { const q = new T.Group(); C.add(q); piece(d, q, a, b); q.coat = [...q.children]; return q; });
    // cream roses all around, a berry on every one
    const rose = (to, i) => { const a = i * CELL, B = pot(), F = pot(), x = sin(a) * .296, z = cos(a) * .296, y = CH + .008; add(B, swirl(.058, .06), WHITE, [x, y - .002, z], [0, a, 0]); if (i % 2) for (const [u, w] of [[0, 0], [.021, .012], [-.017, .016]]) add(F, ball(.0195, 16, 12), BLUE, [x + u, y + .058 - .006 * abs(u) * 50, z + w - .008]); else { add(F, ball(.031, 20, 16), p => blend(BERRY, hex('#9E1B33'), ss(.0, -.03, p[1])), [x, y + .062, z], [.2, 0, .1], [1, 1.12, 1]); for (let k = 0; k < 5; k++) add(F, ball(.012, 8, 6), hex('#79A94A'), [x + cos(k * 1.257) * .015, y + .094, z + sin(k * 1.257) * .015], [0, -k * 1.257, 0], [1.25, .3, .55]); } done(B, d, to, { gloss: .15 }); done(F, d, to, { gloss: .6 }); };
    for (let i = 0; i < 10; i++) rose(i === 1 ? this.part[0] : i === 9 ? this.part[1] : main, i);
    { const B = pot(), at = (x, y, r = CR + .003) => { const a = x / CR; return [sin(a) * r, y, cos(a) * r]; }, line = (L, r, c) => { add(B, tube(L, r, 26, 10), c); for (const p of [L[0], L[L.length - 1]]) add(B, ball(r, 10, 8), c, p); }; /* his own smile on the front, in icing */
      for (const k of [-1, 1]) { line([at(k * .083, .098), at(k * .076, .122), at(k * .056, .134), at(k * .036, .122), at(k * .029, .098)], .0092, PLUM); add(B, ball(.0165, 14, 10), hex('#F5A08C'), at(k * .1, .073, CR + .0005), [0, k * .28, 0], [1.1, .62, .22]); } line([at(-.026, .083), at(-.015, .07), at(0, .0655), at(.015, .07), at(.026, .083)], .0085, ORANGE); done(B, d, main, { gloss: .5 }); }
    { const B = pot(); /* sprinkles on the glaze */ const Q = [hex('#FFF6E4'), hex('#F7C948'), JAM, BLUE]; let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 74; i++) { const a = r() * 2 * PI, e = .235 * sqrt(r()); if (abs(((a + PI) % (2 * PI)) - PI) > CELL / 2 && abs(((a + PI) % (2 * PI)) - PI) < CELL * 1.5 && e > .02) continue; /* the served pieces have none, so that nothing hangs in the air */ add(B, stickG(.0042, .0042, .021, 7), Q[i % 4], [sin(a) * e, CH + .013, cos(a) * e], [PI / 2, 0, r() * PI]); } done(B, d, main, { gloss: .4 }); }
  }
  candles() {
    const { d } = this, T0 = this.top = new T.Group(); this.body.add(T0); const H = this.tall = .155, kinds = [ORANGE, hex('#F2BC36'), hex('#7A4E9E'), JAM, hex('#5F9E6A')].map(c => [WHITE, c]);
    this.kinds = kinds.map(([a, b]) => { const B = pot(), q = new T.Group(); add(B, lathe([[0, 0], [.0185, 0], [.0185, H - .006], [.0145, H], [0, H - .003]].reverse(), 20), b); add(B, tube(Array.from({ length: 33 }, (_, i) => { const t = i / 32, s = t * PI * 5; return [sin(s) * .0165, .006 + (H - .014) * t, cos(s) * .0165]; }), .0056, 90, 7), a); add(B, stickG(.0028, .0032, .018, 7), WICK, [0, H - .004, 0]); done(B, d, q, { gloss: .35 }); return q.children[0]; });
    this.pins = Array.from({ length: 10 }, (_, i) => { const m = new T.Mesh(this.kinds[i % 5].geometry, this.kinds[i % 5].material), q = new T.Group(); q.add(m); q.visible = false; T0.add(q); return q; }); this.cast = {}; this.big = [];
  }
  /** The candle that shows a digit: thick and round, orange with a pale edge, on a small stick. */
  digit(n) {
    if (this.cast[n]) return this.cast[n]; const { d } = this, S = .205, q = new T.Group(), B = pot(), L = DIGIT[n], C = pot(), at = ([x, y], z) => [(x - .3) * S, .036 + .026 + y * S, z]; const c = ORANGE;
    add(C, tube(L.map(p => at(p, -.012)), .0345, 110, 12), WHITE); for (const p of [L[0], L[L.length - 1]]) add(C, ball(.0345, 16, 12), WHITE, at(p, -.012)); add(B, tube(L.map(p => at(p, .012)), .0245, 110, 12), c); for (const p of [L[0], L[L.length - 1]]) add(B, ball(.0245, 16, 12), c, at(p, .012));
    const top = L.reduce((m, p) => p[1] > m[1] ? p : m, [0, -1]), [x, y] = at(top, 0), low = L.filter(p => p[1] < .12), mid = low.reduce((s, p) => s + p[0], 0) / low.length; add(C, stickG(.0085, .0085, .06, 10), WHITE, [(mid - .3) * S, -.004, 0]); add(C, stickG(.0034, .0038, .022, 7), WICK, [x, y + .029, 0]); done(C, d, q, { gloss: .3 }); done(B, d, q, { gloss: .5 }); this.mine(q); q.wick = [x, y + .053, 0]; return this.cast[n] = q;
  }
  flames() {
    const n = FULL + 1, P = new Float32Array(n * 12), C = new Float32Array(n * 8), I = new Float32Array(n * 4), X1 = []; for (let i = 0; i < n; i++) { C.set([-1, 0, 1, 0, -1, 1, 1, 1], i * 8); I.fill(i, i * 4, i * 4 + 4); const k = i * 4; X1.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('aC', new T.BufferAttribute(C, 2)); G.setAttribute('aI', new T.BufferAttribute(I, 1)); G.setIndex(X1); this.uF = new Float32Array(n * 4); this.uAt = new Float32Array(n * 3); this.U = { uF: { value: this.uF }, uAt: { value: this.uAt }, uT: { value: 0 }, uGlow: { value: 1 } };
    const m = this.fire = new T.Mesh(G, new T.ShaderMaterial({ vertexShader: FLAMEV, fragmentShader: FLAMEF, uniforms: this.U, transparent: true, depthWrite: false, depthTest: false, premultipliedAlpha: true })); m.frustumCulled = false; m.renderOrder = 9; this.body.add(m);
    const B = pot(), q = this.match = new T.Group(); add(B, stickG(.0062, .0062, .5, 8), WOOD, [0, .012, 0]); add(B, ball(.0125, 12, 9), hex('#8E2B22'), [0, .012, 0], [0, 0, 0], [1, 1.5, 1]); done(B, this.d, q, {}); q.visible = false; this.g.add(q);
  }

  /** The flames above shine on everything that belongs to the cake. */
  mine(o) { const L = this.light; o.traverse(m => { const u = m.material?.uniforms; if (u?.uFire === AIR.uFire) { u.uFire = L.fire; u.uFireAt = L.to; u.uEdge = L.edge; if (u.uTint === AIR.uTint) u.uTint = L.tint; } }); }
  /** Which candles stand on it: one for every year up to ten, then the number and a few small ones around it. */
  years(n) {
    this.n = n; for (const q of this.pins) q.visible = false; for (const q of this.big) this.top.remove(q); this.big = []; this.L = []; const pin = (x, z) => { const i = this.L.length - this.big.length, q = this.pins[i]; q.position.set(x, CH + .004, z); q.rotation.z = .0; this.L.push({ g: q, at: [x, CH + .004 + this.tall + .013, z] }); };
    const s = n > 10 ? String(n).slice(0, 3) : ''; if (s) { const w = s.length > 2 ? .148 : .162; [...s].forEach((c, i) => { let q = this.digit(+c); if (this.big.includes(q)) { const e = q.clone(); e.wick = q.wick; q = e; } const x = (i - (s.length - 1) / 2) * w; q.position.set(x, CH, -.02); q.rotation.set(0, 0, 0); this.top.add(q); this.big.push(q); this.L.push({ g: q, at: [x + q.wick[0], CH + q.wick[1], -.02], big: 1 }); }); for (const [a, r] of s.length > 2 ? [[1.35, .245], [-1.35, .245]] : [[1.2, .228], [-1.2, .228], [1.98, .232], [-1.98, .232]]) pin(sin(a) * r, cos(a) * r); }
    else { const m = n || 7, gap = min(.13, .43 / max(1, m - 1)), mid = floor((m - 1) / 2); /* side by side, so that none hides another: turn about in front and at the back, and none on the two pieces he serves */ for (let i = 0; i < m; i++) { const x = (i - (m - 1) / 2) * gap, back = (mid - min(i, m - 1 - i)) % 2 === 0; pin(x, m < 3 ? 0 : back ? (m === 3 ? -.05 : -.8 * sqrt(.0552 - x * x)) : min(.05, abs(x) * .35)); } }
    this.L.forEach((c, i) => { c.i = i; c.k = c.v = 0; c.fire = 0; c.b = 0; c.out = 0; c.lean = 0; c.hurt = 0; c.hard = .62 + .5 * random(); c.g.visible = false; c.g.scale.setScalar(.01); }); this.L.sort((a, b) => a.at[0] - b.at[0] || a.at[2] - b.at[2]); const brave = this.L.length > 2 ? this.L[floor(random() * this.L.length)] : null; if (brave) brave.brave = 1; this.uF.fill(0); this.set = 0; for (const q of this.part) { q.position.set(0, 0, 0); q.rotation.set(0, 0, 0); q.scale.setScalar(1); q.visible = true; } this.cut(false); this.served = [0, 0];
  }
  cut(yes) { this.full.visible = !yes; this.rest.visible = yes; for (const q of this.part) for (const m of q.coat) m.visible = yes; }

  // ---------- it comes and goes ----------
  come(now) { this.on = 1; this.g.visible = true; const d = this.d; d.gleam = this.gleam; if (now) { this.k = 1; this.v = 0; } this.body.visible = false; this.y = 1; this.vy = 0; this.landed = 0; this.place(); this.go('wait'); }
  leave(now) { this.on = 0; for (const c of this.L) { c.fire = 0; c.out = 0; } this.match.visible = false; if (now || !this.k) this.gone(); }
  gone() { this.k = this.v = 0; this.g.visible = this.shade.visible = this.pool.visible = this.aura.visible = false; this.lit = this.glow = 0; const d = this.d; if (d.gleam === this.gleam) { d.gleam = null; d.dirty = true; } d.rays.candle = null; d.place.U.uGap.value.w = 0; }
  place() { const d = this.d, z = d.at.z + FAR + .55 * (d.cut.front || 0), x = d.at.x; this.g.position.set(x, d.kind === 'snow' ? .045 : -.012, z); this.shade.position.set(x, .014, z + .03); this.pool.position.set(x, .02, z + .12); if (d.kind === 'snow') { drape(this.shade, true); drape(this.pool, true); this.pool.position.y += .012; } }
  go(m) { this.mode = m; this.since = this.d.t; this.mem = {}; const a = this.d.act; if (a?.name === 'cake') { a.far = 0; a.long = m === 'eat' ? .75 : .5; } }
  /** The cake falls onto its stand, and the candles jump in one after the other. */
  lay() { this.body.visible = true; this.y = this.d.calm ? 0 : 2.6; this.vy = 0; this.landed = this.d.calm ? this.d.t : 0; this.go('fall'); }
  light1() { this.go('light'); }
  /** New candles on the same cake. */ again() { this.landed = this.d.t - .2; this.vs = this.d.calm ? 0 : -2.2; this.go('wait'); }
  /** Nothing moves but the flames: half as many pictures a second are enough. */ get still() { return /wait|wish|blow|serve/.test(this.mode) && !this.near.length && !!this.landed && this.d.t - this.landed > 3; }
  /** Seconds that lighting one candle takes. */ get pace() { return clamp(3.6 / max(1, this.L.length), .3, .62); }
  get left() { return this.L.filter(c => c.fire).length; }
  /** Where a flame stands on the canvas. */
  spot(c) { const q = this.body.localToWorld(V(c.at[0], c.at[1] + .045, c.at[2])).project(this.d.cam); return { x: (q.x + 1) / 2 * this.d.w, y: (1 - q.y) / 2 * this.d.h }; }
  /** Breath on them: k from 0 to 1. */
  blow(k) { this.wind = clamp(k); }
  /** A finger went from here to there: what it touches goes out. Returns how many. */
  wipe(x0, y0, x1, y1, r = 27) { let n = 0; for (const c of this.L) { if (!c.fire || this.d.t - (c.saved || -9) < .5) continue; const s = this.spot(c), a = x1 - x0, b = y1 - y0, t = clamp(((s.x - x0) * a + (s.y - y0) * b) / (a * a + b * b || 1)); if (hypot(s.x - x0 - a * t, s.y - y0 - b * t) > r) continue; if (c.brave && this.left > 1) { c.hurt = c.hard * .9; continue; } if (c.brave === 1) { c.brave = 2; c.saved = this.d.t; c.dip = this.d.t; this.d.onCake?.('brave'); continue; } this.douse(c); n++; } return n; }
  douse(c) { c.fire = 0; c.out = 1; c.brave = 0; this.d.onCake?.('poof', this.g.position.x + c.at[0] * BIG, this.left); if (!this.left) { this.dark = this.d.t; this.d.onCake?.('all'); } }

  /** The flames light the cake itself from close above: warm, and never so bright that its colours are lost. */
  shine(L) { const G = this.glow, f = L.fire.value, q = L.tint.value, w = .9 * G; f.multiplyScalar(1 - .8 * G); f.x += .3 * G; f.y += .14 * G; f.z += .045 * G; L.to.value.multiplyScalar(1 - G); L.to.value.y += .74 * G; L.to.value.z += .67 * G; L.to.value.normalize(); q.set(mix(q.x, .95, w), mix(q.y, .77, w), mix(q.z, .6, w)); }
  step(dt) {
    if (!this.on && !this.k) return; const { d, g } = this, calm = d.calm; if (calm) { this.k = this.on; this.v = 0; } else if (this.on) { this.v += ((1 - this.k) * 150 - this.v * 15) * dt; this.k = max(0, this.k + this.v * dt); } else { this.k = max(0, this.k - dt / .24); this.v = 0; } const k = this.k; if (!this.on && k <= 0) return this.gone();
    this.place(); g.visible = k > .02; const w = mix(.7, 1, min(1, k)); g.scale.set(max(.01, w * (1 + .18 * (k > 1 ? 1 - k : 0))), max(.01, k), max(.01, w)); this.shade.visible = k > .05; this.shade.scale.set(min(1, k), min(1, k), 1); this.shade.material.opacity = d.night ? .8 : 1; { const U = d.place.U.uGap.value; U.x = g.position.x - WIDE - .08; U.y = g.position.x + WIDE + .08; U.z = .55; U.w = clamp(k * 1.6); }
    // the cake: it falls, and gives way a little
    if (this.body.visible) { if (!this.landed) { this.vy -= 15 * dt; this.y += this.vy * dt; if (this.y <= 0) { this.y = 0; this.vs = -2.9; this.landed = d.t; d.onCake?.('land'); d.puff(5, { size: .3, max: .4, a: .25 }); } } this.vs += (-this.sq * 260 - this.vs * 13) * dt; this.sq += this.vs * dt; this.body.position.y = SEAT + this.y; this.body.scale.set(BIG * (1 - this.sq * .5), BIG * (1 + this.sq), BIG * (1 - this.sq * .5)); }
    const T0 = this.landed ? d.t - this.landed : -1; let burn = 0; this.gust = mix(this.gust, this.wind, 1 - exp(-dt * 12)); const G = this.gust, U = this.uF, A = this.uAt, now = performance.now(), real = max(dt, min(.3, (now - (this.clock || now)) / 1000)); this.clock = now; /* breath counts by the clock: on a slow phone the pictures lag behind it */
    this.L.forEach((c, n) => {
      const at = .55 + n * min(.17, 1.5 / this.L.length); if (T0 > at && !c.up) { c.up = 1; c.g.visible = true; d.onCake?.('pop', n, this.L.length); if (n === this.L.length - 1) { this.set = d.t; d.onCake?.('laid'); } } if (T0 < at) c.up = 0; if (c.up) { if (calm) c.k = 1; else { c.v += ((1 - c.k) * 340 - c.v * 17) * dt; c.k += c.v * dt; } c.g.scale.set(1 / max(.6, sqrt(max(.2, c.k))), max(.01, c.k), 1 / max(.6, sqrt(max(.2, c.k)))); }
      // the breath: they bend, become small, and one after the other gives up
      if (c.fire) { if (G > .22) c.hurt += (this.wind > .22 ? real : dt) * (G * 1.7 - .2) * (.8 + .4 * sin(d.t * 13 + c.i * 4)); else c.hurt = max(0, c.hurt - dt * .7); if (c.hurt > c.hard * (c.brave ? 1.5 : 1)) { if (c.brave === 1) { c.hurt = 0; c.brave = 2; c.saved = d.t; if (this.left === 1) d.onCake?.('brave'); } else if (d.t - (c.saved || -9) > .5) this.douse(c); } } else c.hurt = 0;
      const dip = c.dip ? wave(d.t - c.dip, 0, .7, .15) : 0, want = c.fire ? (1 - .55 * G - .3 * clamp(c.hurt / c.hard)) * (1 - .7 * dip) : 0; c.b = mix(c.b, want, 1 - exp(-dt * (c.fire ? 9 : 22))); if (!c.fire && c.b < .03) c.b = 0; c.out = max(0, c.out - dt / 1.9); const sw = calm ? 0 : sin(d.t * (15 + c.i % 4) + c.i * 2.3); c.lean = mix(c.lean, G * (c.at[0] * 2.2 + .9 * sw + (c.i % 2 ? .5 : -.5)) + .05 * sw * .4, 1 - exp(-dt * 14)); const f = calm ? 1 : 1 + .05 * sin(d.t * 8.3 + c.i * 1.7) + .035 * sin(d.t * 13.1 + c.i * 3.1);
      const o = c.i * 4; U[o] = c.b * f * (c.big ? 1.12 : 1); U[o + 1] = c.lean; U[o + 2] = c.b * f; U[o + 3] = c.out; A[c.i * 3] = c.at[0]; A[c.i * 3 + 1] = c.at[1]; A[c.i * 3 + 2] = c.at[2]; burn += c.b; });
    // their light: on the cake from above, on him and the cat from the front, on the ground around
    const sum = this.L.length ? burn / this.L.length : 0; this.lit = mix(this.lit, sum ? .42 + .58 * sum : 0, 1 - exp(-dt * (sum > this.lit ? 3 : 7))); const dusk = { night: 1, evening: .6, morning: .34 }[d.time] ?? .16, fl = calm ? 1 : 1 + .035 * sin(d.t * 7.1) + .03 * sin(d.t * 11.7), glow = this.glow = this.lit * dusk * fl; this.U.uT.value = calm ? 0 : d.t; this.U.uGlow.value = mix(.5, 1, dusk);
    { const R = d.rays, C = R.candle || (R.candle = { at: V(), k: 0 }); C.at.set(g.position.x, g.position.y + LID + .28, g.position.z); C.k = glow; }
    this.pool.visible = this.aura.visible = glow > .01; this.pool.material.opacity = .5 * glow; this.aura.material.opacity = .3 * glow; this.aura.position.set(g.position.x, g.position.y + LID + .2, g.position.z); this.aura.scale.setScalar(2.1);
    // what was served flies there
    for (const f of this.near) f.t += dt; this.near = this.near.filter(f => !f.f(f.t)); { const e = this.arm = clamp((this.arm || 0) + (this.hold ? dt : -dt) / .2); this.match.visible = this.mode === 'light' && !!this.tip; if (this.match.visible) { aim(this.match, this.tip, this.grip); const o = FULL * 4, q = this.body.worldToLocal(g.localToWorld(this.tip.clone())); U[o] = this.head * .95; U[o + 1] = this.sway || 0; U[o + 2] = this.head * .8; U[o + 3] = 0; A[FULL * 3] = q.x; A[FULL * 3 + 1] = q.y; A[FULL * 3 + 2] = q.z; } else U[FULL * 4] = U[FULL * 4 + 2] = 0; }
  }

  // ---------- what he does there ----------
  pose(p, k, a) { const { d } = this, t = d.t - this.since; p.palm = 0; DO[this.mode]?.(this, p, t, ss(.05, .35, t) * ss(0, .3, k), d); { const G = this.gust; if (G > .15 && /blow|wish/.test(this.mode)) { const e = ss(.15, .5, G); p.puff = max(p.puff || 0, e); p.mw = mix(p.mw, 8, e); p.mb = mix(p.mb, 8, e); p.mt = mix(p.mt, -3, e); p.hx += .1 * e; p.bx = (p.bx || 0) + .05 * e; } } }
  /** One of the two pieces jumps out of the cake; `f` leads it from there. */
  serve(i, f) { const q = this.part[i]; this.served[i] = 1; this.cut(true); const a = (CUTS[i][0] + CUTS[i][1]) / 2, m = V(sin(a) * .2, .1, cos(a) * .2); this.near.push({ t: 0, f: t => f(q, t, a, m) }); }
}

const REST = [.5, .6, .62];
const DO = {
  /** He looks forward to it. */
  wait(C, p, t, e, d) { face(p, 'grin'); const r = .04 * sin(t * 13); p.ly = -.5 * e; hands(p, [.1, .74 + r, .66 + d.front], [.1, .74 - r, .66 + d.front], e); p.sq += .012 * sin(t * 13) * e; p.uy = (p.uy || 0) + (d.calm ? 0 : .05 * abs(sin(t * 6.5)) * e); },
  /** It comes from above; on every candle he nods. */
  fall(C, p, t, e, d) { const T1 = C.landed ? d.t - C.landed : -1; if (T1 < 0) { const u = clamp(1 - C.y / 2.6); face(p, 'wide'); p.ly = mix(1, -.9, ss(.2, 1, u)); p.hx += mix(-.2, .1, u) * e; hands(p, [.98, 1.32, .4], [.98, 1.32, .4], e); return; } face(p, 'wide', 1 - ss(.15, .4, T1)); face(p, 'grin', ss(.15, .4, T1)); const n = C.L.filter(c => c.up).length, m = C.mem; if (n !== m.n) { m.n = n; d.v.hx += n % 2 ? 1.5 : 1.1; d.v.sq += .7; } p.uy = (p.uy || 0) + (d.calm ? 0 : .22 * sin(PI * clamp(T1 / .42))); p.ly = -.62 * ss(.4, .8, T1); p.lx = n ? clamp(C.L[n - 1].at[0] * 2.4, -1, 1) : 0; const c = .5 + .5 * cos(T1 * 12), g = ss(.35, .7, T1); hands(p, [1.0, 1.36, .4], [1.0, 1.36, .4], 1 - g); hands(p, [mix(.08, .22, c), .8, .68 + d.front], [mix(.08, .22, c), .8, .68 + d.front], g); },
  /** A long match goes from wick to wick. */
  light(C, p, t, e, d) {
    const L = C.L, st = C.pace, t0 = 1.05, n = L.length, end = t0 + n * st, u = (t - t0) / st, i = clamp(floor(u), 0, n - 1), f = u - i, W = q => V(q.at[0] * BIG, SEAT + q.at[1] * BIG + .012, q.at[2] * BIG), base = V(.5, TOP + .42, -.42), hot = ss(.5, .75, t), a = d.act; a.far = 2;
    const from = i ? W(L[i - 1]) : V(.34, LID + .3, -.12), tip = from.clone().lerp(W(L[i]), ss(0, .62, f)); if (t < t0) tip.lerpVectors(V(.42, LID + .36, -.2), V(.34, LID + .3, -.12), ss(.4, t0, t)); else tip.y += .055 * sin(PI * clamp(f / .62)); const bye = ss(end + .1, end + .45, t); tip.lerp(V(.46, LID + .42, -.2), bye);
    for (let q = 0; q < n; q++) if (t > t0 + (q + .62) * st && !L[q].fire && !L[q].done) { L[q].done = 1; L[q].fire = 1; L[q].b = .15; d.onCake?.('lit', C.g.position.x + L[q].at[0] * BIG, q); }
    C.head = hot * (1 - ss(end + .5, end + .62, t)); C.sway = clamp((tip.x - (C.was ?? tip.x)) * -40, -1.2, 1.2); C.was = tip.x; const to = base.clone().add(V(tip.x * .4, 0, 0)).sub(tip).normalize(), grip = tip.clone().addScaledVector(to, .5); C.tip = t > .25 && t < end + .85 ? tip : null; C.grip = grip; if (t > .5) once(d, 'strike' + C.since, () => d.onCake?.('match')); if (t > end + .55) once(d, 'puff' + C.since, () => { d.onCake?.('matchout'); d.v.hx += 1.6; });
    const at = d.body.worldToLocal(C.g.localToWorld(grip.clone())), h = ss(.15, .45, t) * (1 - ss(end + .8, end + 1.1, t)); face(p, 'focus'); if (t > end) face(p, 'grin', ss(end + .55, end + .8, t)); { const b = wave(t, end + .4, end + .66, .08); p.puff = b; p.mw = mix(p.mw, 8, b); p.mb = mix(p.mb, 8, b); } p.ly = -.55 * h; p.lx = clamp(tip.x * 2.2, -1, 1) * h; p.hz += -.05 * clamp(tip.x * 3, -1, 1) * h; p.bx = (p.bx || 0) + .03 * h; hands(p, [.42, .62, .62], null, e); put(d, p, 'R', at.x, at.y, at.z, h);
    if (t > end + 1.15) once(d, 'burn' + C.since, () => { C.tip = null; a.far = 0; d.onCake?.('burning'); }); },
  /** The song: he sways and sings, then he closes his eyes tightly and wishes. */
  wish(C, p, t, e, d) { const s = C.song || 0, sing = s ? 1 - ss(s - .5, s, t) : 0, w = d.calm ? 0 : sin(t * PI / 1.08); /* one bar of the waltz to each side */ face(p, 'bliss'); p.rz += .045 * w * e * sing; p.hz += .06 * w * e * sing; p.by += .02 * abs(w) * e; hands(p, [.12, .8, .64 + d.front], [.12, .8, .64 + d.front], e); p.hx += .04 * e + .07 * (1 - sing); p.blush = max(p.blush || 0, .5 * e); p.ly = -.2 * (1 - sing); },
  /** Now it is your turn; he leans in and helps. */
  blow(C, p, t, e, d) { const c = t % 5; face(p, 'happy'); face(p, 'open', wave(c, 3.2, 4.6, .3) * .8); p.ly = -.45 * e * (1 - wave(c, 2.6, 4.8, .3)); hands(p, [.46, .66, .64 + d.front], [.46, .66, .64 + d.front], e); p.bx = (p.bx || 0) + .03 * e; p.sq += .008 * sin(t * 6); },
  /** All out! */
  out(C, p, t, e, d) { const c = .5 + .5 * sin(t * 9), g = 1 - ss(2.1, 2.7, t); face(p, 'grin'); if (t < .3) face(p, 'wide'); p.uy = (p.uy || 0) + (d.calm ? 0 : .26 * abs(sin(t * 4.6)) * g * ss(.05, .2, t)); p.blush = .8; hands(p, [1.1, mix(1.35, 1.6, c), .25], [1.1, mix(1.6, 1.35, c), .25], e * g); hands(p, REST, REST, 1 - g); p.hz += .08 * sin(t * 9) * g; if (t > .5) once(d, 'h' + C.since, () => d.hearts(6, 1.1)); p.ly = -.35 * (1 - g); },
  /** Who gets the first piece? He looks at the cake, at you, at the cake. */
  serve(C, p, t, e, d) { const c = t % 6, w = wave(c, 2.2, 5, .35); face(p, w > .5 ? 'open' : 'happy'); p.ly = -.6 * e * (1 - w); p.hz += .07 * sin(t * 1.4) * e; hands(p, REST, REST, e); p.blush = max(p.blush || 0, .3); },
  /** He thumps on the table, the piece jumps up and lands in his hands, and he eats it. */
  eat(C, p, t, e, d) {
    const m = C.mem, o = d.F.cake, J = .42, Q = J + .72, F = d.P.food; if (!o?.stage.length) { C.since = d.t; face(p, 'open'); hands(p, REST, REST, 1); return; }
    if (t < J) { const up1 = ss(0, .22, t) * (1 - ss(.27, .36, t)); face(p, 'open'); p.ly = -.7; hands(p, [.62, .56 + .36 * up1, .66], [.62, .56 + .36 * up1, .66], ss(0, .12, t)); if (t > .34) once(d, 'thump' + C.since, () => { d.onCake?.('thump'); d.v.sq += 2; C.vs = -1.5; }); return; }
    if (!m.go) { m.go = 1; m.i = C.served[0] ? 1 : 0; const h = d.head.getWorldPosition(V()); m.to = V(mix(d.at.x, h.x, .3), d.root.position.y + .68 + UP, d.at.z + .86 + d.front); d.onCake?.('slice', d.at.x); C.serve(m.i, (q, s, a, mid) => { const u = clamp(s / .72), to = C.body.worldToLocal(m.to.clone()); q.position.set(mix(0, to.x - mid.x, u), 4 * .66 * u * (1 - u) + (to.y - .1) * u, mix(0, to.z - mid.z, u)); q.rotation.y = -a * u + (d.calm ? 0 : 2 * PI * ss(.1, .9, u)); q.scale.setScalar(1 - .1 * u); if (u >= 1) { q.visible = false; m.got = d.t; d.onCake?.('catch'); return 1; } }); }
    if (!m.got) { const u = clamp((t - J) / .72); face(p, 'wide'); p.ly = mix(-.5, .7, sin(PI * u)); hands(p, [.34, .74, .74 + d.front], [.34, .74, .74 + d.front], ss(.1, .6, u)); return; }
    MOVES.eat.f(p, d.t - m.got + .5, d, m.act || (m.act = { opt: { food: 'cake' }, mem: {} })); const k = d.t - m.got + .5; if (k > 3.15) p.drip = ss(3.15, 3.25, k) * (1 - ss(4.5, 4.8, k)); if (k > 5.2) { F.visible = false; o.g.visible = false; once(d, 'eaten' + C.since, () => { C.go('serve'); d.onCake?.('eaten'); }); } },
  /** The piece for the cat: he pushes it over on its plate. */
  cat(C, p, t, e, d) { const m = C.mem, w = wave(t, .25, 1.15, .22); face(p, 'happy'); if (t > .4) once(d, 'give' + C.since, () => { C.give(); }); p.lx = .8 * e; p.ly = -.4 * e; p.hy = .22 * e; hands(p, REST, REST, 1 - w); hands(p, [.5, .7, .62], [.78, .98, .42], w); if (t > 1.5) { face(p, 'grin'); p.hz += .06 * sin(t * 5); } if (t > 6.6) once(d, 'fed' + C.since, () => { C.go('serve'); d.onCake?.('fed'); }); }
};

/** The plate with the piece flies to the cat, which licks off the cream first. */
Cake.prototype.give = function () {
  const { d } = this, K = d.kitty, S = d.sky, c = S?.cat; if (!c || !K) { d.onCake?.('nocat'); return; } const i = this.served[0] ? (this.served[1] ? 0 : 1) : 0; if (!this.dish) { const q = this.dish = new T.Group(), B = pot(); add(B, lathe([[0, .004], [.1, .004], [.13, .012], [.215, .03], [.222, .038], [.212, .042], [.13, .024], [0, .02]].reverse(), 48), p => hypot(p[0], p[2]) > .2 ? ORANGE : CREAM); done(B, d, q, { gloss: .5 }); q.visible = false; d.scene.add(q); }
  const A = S.sits ? -.5 : c.ry, to = V(c.at.x + sin(A) * .46, 0, c.at.z + cos(A) * .46); to.y = K.wool.low.call(K.wool, to.x, to.z) - (d.kind === 'snow' ? .02 : 0); d.onCake?.('slice', to.x); const P = this.dish; this.treat = this.part[i];
  this.serve(i, (q, s, a, mid) => { const u = clamp(s / .8), at = this.body.worldToLocal(to.clone().add(V(0, .03, 0))), e = ss(0, 1, u); q.position.set((at.x) * e - mid.x * .72 * e, at.y * u + 4 * .62 * u * (1 - u), at.z * e - mid.z * .72 * e); q.scale.setScalar(mix(1, .72, u)); P.visible = true; P.position.copy(to); P.scale.setScalar(max(.01, pop(ss(.1, .5, u)))); if (u >= 1) { d.onCake?.('plate', to.x); if (!K.start('cake', { C: this, q, P })) K.wish = 'cake'; K.gift = { C: this, q, P }; return 1; } });
};
Kitty.prototype.cake = function* (o) {
  const { c, S, d } = this, G = (o && o.q ? o : null) || this.gift; if (!G) return; const { q, P } = G; if (!this.tongue) this.pour().catch(() => 0); c.want = S.sits ? -.5 : c.ry; c.face('wide'); c.up = -.5; yield* this.wait(.4); c.up = 0; c.to = 'drink'; yield* this.wait(.45); c.face('sleep'); this.lapAt = 0; const s0 = q.scale.x;
  yield* this.wait(3.6, (u, t) => { const w = sin(t * 15); this.tongue.visible = w > -.2; this.tongue.position.y = -.145 - .016 * max(0, w); q.scale.set(s0 * (1 - .75 * ss(.1, 1, u)), s0 * (1 - .6 * ss(.2, 1, u)), s0 * (1 - .75 * ss(.1, 1, u))); if (t - this.lapAt > .42) { this.lapAt = t; this.tell('lap', c.at.x); } }); q.visible = false; this.tongue.visible = false; this.beard.visible = true; c.to = 'sit'; c.face('happy'); c.up = .25; this.tell('milk', c.at.x); this.glee = this.t; yield* this.wait(1.6, u => { c.tip = .16 * sin(u * PI); }); S.purr(); c.up = 0; this.beard.visible = false; yield* this.wait(.8, u => { P.scale.setScalar(max(.01, 1 - ss(.4, 1, u))); }); P.visible = false; this.gift = null;
};

/** Small warm lights at the lower edge of his glass: the candles are mirrored in it. */
class Gleam {
  constructor(C) { this.C = C; }
  key() { const C = this.C; return C.glow > .02 && C.g.visible ? 'g' + (C.d.calm ? C.glow.toFixed(1) : C.d.t * 9 | 0) : ''; }
  draw(c) {
    const C = this.C; if (C.glow < .02 || !C.g.visible) return; c.save(); c.globalCompositeOperation = 'lighter'; { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1), a = .34 * C.glow; g.addColorStop(0, `rgba(255,120,44,${a})`); g.addColorStop(1, 'rgba(255,120,44,0)'); c.save(); c.translate(262, 337); c.scale(190, 74); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); } /* the glow that lies over all of them */
    for (const q of C.L) { if (q.b < .05) continue; const h = (13 + 7 * q.b) * (C.d.calm ? 1 : 1 + .07 * sin(C.d.t * 9 + q.i * 2)), x = 262 + q.at[0] * 520, y = 309 - q.at[2] * 34, a = .62 * q.b * min(1, C.glow * 1.2); c.save(); c.translate(x, y); c.shadowColor = `rgba(255,140,50,${a})`; c.shadowBlur = 14; c.fillStyle = `rgba(255,190,110,${a})`; c.beginPath(); c.moveTo(0, -h); c.bezierCurveTo(5.4, -h * .35, 5.8, h * .2, 0, h * .34); c.bezierCurveTo(-5.8, h * .2, -5.4, -h * .35, 0, -h); c.fill(); c.restore(); } c.restore(); }
}

/** One endless move for the whole feast; what he does in it is decided above. */
MOVES.cake = { long: .5, start: d => { d.idle = null; }, end: d => { const C = d.cake; if (!C) return; C.tip = null; C.match.visible = false; d.P.food.visible = false; if (C.on) { C.leave(); d.onCake?.('off'); } }, f: (p, k, d, a) => d.cake.pose(p, k, a) };
