// What Domo wears for everyday things: a cap and an apron for the shopping list, a green visor for money, a red uniform for plans, a beret for the diary, and wool for frost.
// Cut like his costumes in domo-wear.js, to the same measures, and sewn on the spot the first time he needs them.
import { clamp, mix, ss, smin, smax, stick } from './domo-make-5bdda191.js';
import { SEW, WEAR, cuts } from './domo-wear-c9802eab.js';
const { form, sheet, around, infront, band, patch, round, square, cut, puff, onArm, sleeve, cuff, chin, tickOn, coat, drape, rim, roll, lining, cord, hem, slope, cubic, unit, sub, along, FUR } = cuts, { sin, cos, abs, max, min, PI, hypot, exp } = Math, TAU = 2 * PI;

/** The upright of a hat that sits on one side of his roof: across, up, forward. It leans to the right if `a` is positive. */
const stand = ([x, y, z], a) => { const S = sin(a), K = cos(a); return (u, v, t) => [x + u * K + v * S, y - u * S + v * K, z + t]; };
/** Something turned on a wheel: rings of [half width, half depth, height, how far aside], smoothly joined. */
const turned = (at, L, { nu = 96, nv = 44, k = () => 1, uv, A } = {}) => { const n = L.length - 1, g = (q, e) => { const i = min(n - 1, q | 0); return cubic((L[i - 1] || L[i])[e] || 0, L[i][e] || 0, L[i + 1][e] || 0, (L[i + 2] || L[i + 1])[e] || 0, q - i); }, mid = at(0, (L[0][2] + L[n][2]) / 2, 0); return sheet(nu, nv, (u, v) => { const a = u * TAU, q = v * n, m = k(a, v); return at(sin(a) * g(q, 0) * m + g(q, 3), g(q, 2), cos(a) * g(q, 1) * m); }, { out: p => sub(p, mid), uv, A }); };
/** The peak of a cap: it leaves the rim along `at(a)` = [place, outward], `far(a)` long, and falls by `drop`. Two sides and a soft edge. */
const peak = (at, wide, far, drop, th = .014, { nu = 56, A } = {}) => sheet(nu, 20, (u, v) => { const a = (2 * u - 1) * wide, [p, n] = at(a), q = v < .46 ? v / .46 : v > .54 ? (1 - v) / .46 : 1, up = v < .46 ? 1 : v > .54 ? -1 : 1 - (v - .46) / .04, l = far(2 * u - 1) * q; return [p[0] + n[0] * l, p[1] - drop(q, a) + up * th * (1 - .35 * q) * max(0, 1 - abs(2 * u - 1) ** 14) ** .5, p[2] + n[2] * l]; }, { loop: 0, out: (p, u, v) => v < .5 ? [0, 1, .15] : [0, -1, -.15], A });
/** A strip of cloth lying on him, from top to bottom, with rounded edges: a tie, a braid, the end of a scarf. */
const strip = (D, x, w, y0, y1, h, { nu = 14, nv = 30, up = 0, rib = 0, uv, A } = {}) => sheet(nu, nv, (u, v) => { const t = 2 * u - 1, y = mix(y0, y1, v), p = infront(D, (x.call ? x(v) : x) + t * (w.call ? w(v) : w), y), e = max(0, 1 - abs(t) ** 6) ** .5 * max(0, 1 - (2 * v - 1) ** 24) ** .5; return along(p, slope(D, p, .04), up + h * e * (1 + rib * cos(t * 3 * PI)) - .004); }, { loop: 0, out: () => [0, 0, 1], uv, A });
const metal = '#C79A3E', shine = { gloss: .5 };

const WORK = {
  // ---------- the grocer: a striped apron with a pocket, and a soft cap ----------
  *shop() {
    const green = '#4F7350', dark = '#33503A', cream = '#D9CDB6', wool = { felt: 1 }, M = form(), C = [0, -.12], R = rim(C, .775, .605, .665, .13);
    // worn as a cap should be: all the way round his roof, with the chimney tucked in, pulled forward onto the peak and a little to one side
    const at = (x, y, z) => [x, y + .13 * z * ss(1.08, .72, y) + .1 * x * max(ss(.74, 1, y), ss(.78, .88, abs(x))), -.12 + z + .05 * ss(.72, .95, y)];
    yield { brim: [.6 + .13 * .12, .13, .3, .045] };
    const crown = [[.745, .575, .665], [.81, .645, .705], [.885, .725, .79, -.012], [.885, .725, .89, -.03], [.79, .645, .99, -.045], [.6, .49, 1.065, -.055], [.33, .27, 1.105, -.06], [.1, .08, 1.115, -.06], [.002, .002, 1.116, -.06]];
    yield { on: 'head', m: turned(at, crown, { nu: 160, nv: 50, k: (a, v) => 1 - .026 * exp(-((sin(a * 4) / .15) ** 2)) * ss(.06, .3, v) * ss(1, .82, v) + .012 * sin(a * 3 + 5 * v) * ss(.1, .4, v), A: (p, u, v) => mix(.55, 1, ss(.03, .27, v)) * (1 - .22 * exp(-((sin(u * TAU * 4) / .19) ** 2)) * ss(.12, .32, v) * ss(1, .86, v)) }), c: green, o: wool };
    yield { on: 'head', m: puff(at(-.06, 1.125, 0), .05, 0, 12), c: green, o: wool };
    yield { on: 'head', m: roll(R, .026, .064, { sq: 4, nu: 140, nv: 12 }), c: dark, o: wool }; yield { on: 'head', m: lining(C, .77, .6, .638, .13), c: dark, o: wool };
    const edge = a => { const [o, n] = R(a), k = max(0, .045 - M.headS(...o)); return [[o[0] + n[0] * k, o[1] - .012, o[2] + n[2] * k], unit([n[0] * .5, 0, n[2] + .3])]; }, arc = t => max(0, 1 - t * t) ** .8;
    yield { on: 'head', m: peak(edge, 1.05, t => .34 * arc(t), (q, a) => (.075 * q + .115 * q * q) * arc(a / 1.05), .019, { nu: 80, A: (p, u, v) => v < .5 ? mix(.72, 1, ss(0, .16, v)) : .7 }), c: green, o: wool };
    // the apron: narrow on the chest, wide from the waist down, open at the back
    const D0 = coat(.026, -1.372, .02), side = y => mix(.6, 2.35, ss(-.85, -1.0, y)) - .16 * ss(-.7, -.58, y), up = -.632, low = -1.36, N = 72, rows = Array.from({ length: 40 }, (_, j) => { const t = j / 39; return t < .22 ? mix(up, -.83, t / .22) : t < .66 ? mix(-.83, -1.02, (t - .22) / .44) : mix(-1.02, low, (t - .66) / .34); });
    const turn = y => side(y) - .5 * ss(-1.27, low, y) ** 2.2, stripes = 34;
    yield { on: 'body', m: sheet(N, 39, (u, v, i, j) => { const y = rows[j], p = around(D0, y, (2 * u - 1) * turn(y)); return p; }, { loop: 0, uv: (u, v, p) => [Math.atan2(p[0], p[2]) / TAU, 0], A: q => chin(q) }), c: green, o: { stripe: [cream, 0, stripes, .06], felt: 1 } };
    const line = []; for (let j = 0; j <= 60; j++) { const y = mix(up, low, j / 60), p = around(D0, y, -turn(y)); line.push(p); } for (let i = 1; i < 60; i++) { const a = turn(low); line.push(around(D0, low, mix(-a, a, i / 60))); } for (let j = 60; j >= 0; j--) { const y = mix(up, low, j / 60); line.push(around(D0, y, turn(y))); } for (let i = 1; i < 14; i++) { const a = turn(up); line.push(around(D0, up, mix(a, -a, i / 14))); }
    yield { on: 'body', m: cord(line, .0135, p => [p[0], .1, p[2]], { nv: 8, A: q => chin(q) }), c: cream, o: wool };
    yield { on: 'body', m: band((x, y, z) => M.bodyS(x, y, z) - .03, -.955, .05, .012, { nv: 6, sq: 4, A: () => .92 }), c: cream, o: wool };
    // the bow at the back
    for (const k of [-1, 1]) { yield { on: 'body', m: sheet(30, 18, (u, v) => { const a = u * TAU, r = sin(v * PI) ** .8, x = k * mix(.02, .235, v); return [x, -.95 + cos(a) * .085 * r + .02 * v, -.572 - .012 * sin(v * PI) - sin(a) * .034 * r]; }, { out: (p, u, v) => { const a = u * TAU; return [0, cos(a), -sin(a)]; } }), c: cream, o: wool }; yield { on: 'body', m: sheet(12, 16, (u, v) => { const t = 2 * u - 1; return [k * mix(.02, .13, v) + t * mix(.028, .05, v), mix(-.96, -1.24, v), -.572 - .008 * sin(v * 9) - .012 * (1 - t * t)]; }, { loop: 0, out: () => [0, 0, -1] }), c: cream, o: { felt: 1, two: 1 } }; }
    yield { on: 'body', m: puff([0, -.952, -.588], .045, 0, 10), c: cream, o: wool };
    // the pocket, with a carrot, a leek and the pencil for the list
    const D = (x, y, z) => D0(x, y, z) - .004, px = .0, py = -1.185; yield { on: 'body', m: patch(D, [px, py], square(.3, .118, 7), .036, { n: 56, soft: 8, A: () => .97 }), c: green, o: wool }; yield { on: 'body', m: strip((x, y, z) => D(x, y, z) - .03, px, .298, py + .118, py + .076, .012, { nu: 24, nv: 6 }), c: cream, o: wool };
    const z0 = infront(D, .12, -1.03)[2] + .012, veg = (x, w, y0, y1, lean, c, o = { gloss: .18 }, z = z0) => ({ on: 'body', m: sheet(20, 14, (u, v) => { const a = u * TAU, r = w.call ? w(v) : w, y = mix(y0, y1, v), s = x + lean * (y - y0); return [s + sin(a) * r, y, z + cos(a) * r * .8]; }, { out: (p, u) => [sin(u * TAU), 0, cos(u * TAU)] }), c, o });
    yield veg(.165, v => .05 * max(0, 1 - ss(.74, 1, v) ** 2.2) ** .5, -1.1, -.975, .16, '#E07A2A'); for (const [dx, l, a] of [[-.012, .1, -.35], [.01, .125, .08], [.03, .098, .5]]) yield veg(.183 + dx, v => .017 * (1 - .6 * v) * (1 + .35 * sin(v * 14)), -.985, -.985 + l, a, '#5E8C3C');
    yield veg(-.18, v => .02 * (v > .86 ? max(.05, (1 - v) / .14) : 1), -1.1, -.93, -.12, '#D98A2B', { gloss: .25 }); yield veg(-.203, v => .0085 * max(.1, 1 - v), -.955, -.921, -.12, '#3A2A2A'); yield* tickOn(D, M.info.tickAt[0], -.79, .8);
  },
  // ---------- the bookkeeper: a green visor, a waistcoat, and bands that keep his sleeves up ----------
  *bank() {
    const M = form(), C = [0, -.12], R = rim(C, .785, .612, .625, .13), leather = '#33262E', plum = '#4A3049', linen = '#D6D1C8';
    yield { brim: [9, 0, 0] }; yield { on: 'head', m: roll(R, .02, .062, { sq: 5, nu: 140, nv: 12 }), c: leather, o: { gloss: .3 } };
    yield { on: 'head', m: roll(a => { const [o, n] = R(a); return [[o[0], o[1] + .052, o[2]], n]; }, .024, .009, { nu: 140, nv: 8 }), c: metal, o: shine };
    const edge = a => { const [o, n] = R(a), k = max(0, .04 - M.headS(...o)); return [[o[0] + n[0] * k, o[1] + .035, o[2] + n[2] * k], n]; };
    yield { on: 'head', m: peak(edge, 1.12, t => .37 * max(0, 1 - abs(t) ** 2.6) ** .6, q => .055 * q + .1 * q * q, .011, { nu: 72 }), c: '#2F8F5B', o: { vinyl: 1, gloss: 1, sheer: .72 } };
    const S = coat(.026, -1.33, .008), V = coat(.05, -1.375, .015), top = a => -.59 - .43 * max(0, 1 - abs(a) / .62) ** .85, end = a => -1.325 - .05 * exp(-(((abs(a) - .2) / .15) ** 2)), wrap = u => (u * 2 - 1) * PI;
    yield { on: 'body', m: drape(S, -1.33, { nu: 96, nv: 18 }), c: linen, o: { felt: 1 } }; yield { on: 'body', m: band(S, a => -.605 - .02 * cos(a), .1, .024, { nv: 6, sq: 4, A: q => mix(.6, 1, ss(-.56, -.68, q[1])) }), c: linen, o: { felt: 1 } };
    yield { on: 'body', m: sheet(168, 24, (u, v) => { const a = wrap(u), y = mix(top(a), end(a), v); return around(V, y, a); }, { A: q => chin(q) }), c: plum, o: { felt: 1 } };
    const loop = f => Array.from({ length: 200 }, (_, i) => { const a = wrap(i / 200); return around(V, f(a), a); }), out = p => [p[0], .05, p[2]]; yield { on: 'body', m: cord(loop(top), .0125, out, { nv: 8, A: q => chin(q) }), c: plum, o: { felt: 1 } }; yield { on: 'body', m: cord(loop(end), .014, out, { nv: 8 }), c: plum, o: { felt: 1 } };
    const on = (x, y, z) => V(x, y, z) - .004; for (const y of [-1.05, -1.155, -1.26]) yield { on: 'body', m: patch(on, [.01, y], round(.03), .022, { n: 20, m: 5, soft: 3 }), c: metal, o: shine };
    // the watch chain
    yield { on: 'body', m: cord(Array.from({ length: 26 }, (_, i) => { const t = i / 25, x = mix(.02, -.33, t), p = infront(on, x, -1.105 - .075 * sin(t * PI) + .012 * t); return along(p, slope(V, p), .008); }), u => .0075 + .0028 * sin(u * 150), () => [0, 0, 1], { loop: 0, nv: 7 }), c: metal, o: shine }; yield { on: 'body', m: cut(on, [[-.42, -1.085], [-.24, -1.075], [-.24, -1.1], [-.42, -1.11]], .012), c: plum, o: { felt: 1 } };
    // the bow tie
    const [, , bz] = infront(S, 0, -.73), knot = [.01, -.735, bz + .045]; for (const k of [-1, 1]) yield { on: 'body', m: sheet(30, 18, (u, v) => { const a = u * TAU, r = mix(.36, 1, ss(0, .8, v)) * max(0, 1 - ss(.82, 1, v) ** 2.4) ** .5, x = k * mix(.01, .185, v); return [knot[0] + x, knot[1] + cos(a) * .078 * r, knot[2] - .012 * v - .02 * v * v + sin(a) * .036 * r * (1 - .3 * exp(-((cos(a) / .3) ** 2)))]; }, { out: (p, u) => [0, cos(u * TAU), sin(u * TAU)] }), c: '#D9762B', o: { felt: 1 } }; yield { on: 'body', m: puff(knot.map((v, i) => i === 2 ? v + .012 : v), .042, 0, 12), c: '#D9762B', o: { felt: 1 } };
    yield { on: 'arm', m: sleeve(.034, .285, .165), c: linen, o: { felt: 1 } }; yield { on: 'arm', m: cuff(.044, .3, .2, 0, 6), c: linen, o: { felt: 1 } }; yield { on: 'arm', m: cuff(.05, .085, .035, 0, 5, 10), c: leather, o: { gloss: .3 } }; yield* tickOn(V, .335, -.93, .62);
  },
  // ---------- the bellboy: a red uniform with golden braid, and a small round cap ----------
  *bell() {
    const M = form(), red = '#A3261F', navy = '#2B2A45', cloth = { felt: 1 }, at = stand([-.375, .775, -.05], -.6), D = coat(.04, -1.372, .02), out = p => [p[0], .05, p[2]];
    yield { brim: [9, 0, 0] }; yield { on: 'head', m: turned(at, [[.35, .35, -.24], [.355, .355, -.1], [.362, .362, .06], [.366, .366, .2], [.352, .352, .262], [.29, .29, .285], [.12, .12, .292], [.002, .002, .293]], { nu: 88, nv: 40, A: (p, u, v) => mix(.6, 1, ss(.1, .42, v)) }), c: red, o: cloth };
    const ring = (y, r) => Array.from({ length: 90 }, (_, i) => at(sin(i / 90 * TAU) * r, y, cos(i / 90 * TAU) * r)), mid = at(0, 0, 0); yield { on: 'head', m: cord(ring(.252, .356), .0145, p => sub(p, mid), { nv: 8 }), c: metal, o: shine }; yield { on: 'head', m: turned(at, [[.352, .352, -.09], [.372, .372, -.07], [.376, .376, -.01], [.372, .372, .05], [.352, .352, .07]], { nu: 88, nv: 10 }), c: navy, o: cloth }; for (const y of [-.075, .058]) yield { on: 'head', m: cord(ring(y, .374), .0115, p => sub(p, mid), { nv: 8 }), c: metal, o: shine };
    yield { on: 'head', m: puff(at(0, .305, 0), .038, 0, 12), c: metal, o: shine };
    yield { on: 'body', m: drape(D, -1.372, { nu: 132 }), c: red, o: cloth }; const ringOn = (y, r, c, o) => ({ on: 'body', m: cord(Array.from({ length: 120 }, (_, i) => { const p = around(D, y, i / 120 * TAU); return along(p, slope(D, p), r * .3); }), r, out, { nv: 8 }), c, o }); yield ringOn(-1.338, .013, metal, shine);
    yield { on: 'body', m: band(D, a => -.628 - .022 * cos(a), .125, .03, { nv: 8, sq: 4, A: q => mix(.62, 1, ss(-.56, -.7, q[1])) }), c: navy, o: cloth }; yield { on: 'body', m: cord(Array.from({ length: 110 }, (_, i) => { const a = i / 110 * TAU, p = around(D, -.694 - .022 * cos(a), a); return along(p, slope(D, p), .014); }), .0125, out, { nv: 8, A: q => chin(q) }), c: metal, o: shine };
    // two rows of buttons, joined by braid
    const on = (x, y, z) => D(x, y, z) - .003, X = .185, c0 = -.05; for (const y of [-.815, -.945, -1.075, -1.205]) { yield { on: 'body', m: cord(Array.from({ length: 22 }, (_, i) => { const t = i / 21, x = c0 + mix(-X, X, t), p = infront(on, x, y - .028 * sin(t * PI)); return along(p, slope(D, p), .005); }), .0115, () => [0, 0, 1], { loop: 0, nv: 8 }), c: metal, o: shine }; for (const k of [-1, 1]) yield { on: 'body', m: patch(on, [c0 + k * X, y], round(.036), .034, { n: 22, m: 6, soft: 2.4 }), c: metal, o: shine }; }
    yield { on: 'body', m: cord(Array.from({ length: 30 }, (_, i) => infront(D, c0, mix(-.72, -1.36, i / 29))), .007, () => [0, 0, 1], { loop: 0, nv: 6 }), c: '#7C1713', o: cloth };
    yield { on: 'arm', m: sleeve(.036, .285, .165), c: red, o: cloth }; yield { on: 'arm', m: cuff(.046, .302, .165, 0, 7), c: navy, o: cloth }; yield { on: 'arm', m: cuff(.054, .182, .16, 0, 2, 6), c: metal, o: shine }; yield* tickOn(D, .345, -.905, .62);
  },
  // ---------- the diarist: a beret, a sailor's shirt and a long scarf ----------
  *art() {
    const M = form(), wine = '#7A2138', wool = { felt: 1 }, C = [0, -.12], R = rim(C, .765, .595, .655, .13), D = coat(.028, -1.335, .01);
    // the band goes round his roof; the wide top hangs down on one side
    const at = (x, y, z) => [x, y + .13 * z * ss(1.02, .7, y) + .19 * x * max(ss(.7, .92, y), ss(.77, .93, abs(x))), -.12 + z];
    yield { brim: [.6 + .13 * .12, .13, .3, .045] }; yield { on: 'head', m: turned(at, [[.735, .567, .645], [.77, .605, .68], [.87, .705, .702, -.02], [.94, .775, .77, -.05], [.945, .78, .86, -.08], [.86, .7, .95, -.1], [.66, .54, 1.015, -.105], [.36, .3, 1.045, -.1], [.05, .04, 1.054, -.1], [.002, .002, 1.054, -.1]], { nu: 150, nv: 56, k: (a, v) => 1 + (.022 * sin(a * 3 + 1) + .014 * sin(a * 5 + 2) + .01 * sin(a * 8 + v * 9)) * ss(.16, .45, v) * ss(1, .72, v), A: (p, u, v) => mix(.5, 1, ss(.06, .34, v)) }), c: wine, o: wool };
    yield { on: 'head', m: cord([[0, 1.04, 0], [-.006, 1.08, 0], [.006, 1.12, .004], [.028, 1.145, .008]].map(([x, y, z]) => at(-.1 + x, y, z)), u => .02 * (1 - .25 * u), () => [0, 0, 1], { loop: 0, nv: 10 }), c: wine, o: wool }; yield { on: 'head', m: roll(R, .022, .042, { sq: 3, nu: 140, nv: 10 }), c: '#4F1424', o: wool }; yield { on: 'head', m: lining(C, .76, .59, .638, .13), c: '#4F1424', o: wool };
    const linen = '#D8D0C2', navy = '#36456B', str = (n, k = 0) => ({ stripe: [navy, n, k, .06], felt: 1 }), lines = (u, v, p) => [0, p[1]]; { const m = drape(D, -1.335, { nu: 112, nv: 26 }); m.U = m.P.map(p => [0, p[1] + .02]); yield { on: 'body', m, c: linen, o: str(8.2) }; } yield { on: 'body', m: hem(D, -1.327, .013), c: linen, o: wool };
    { const m = sleeve(.03, .245, .245); m.U = m.P.map((p, i) => [0, Math.floor(i / (form().arm.nu + 1)) / 18 * .44]); yield { on: 'arm', m, c: linen, o: str(8.2) }; } yield { on: 'arm', m: cuff(.036, .262, .225, 0, 5, 8), c: linen, o: wool };
    yield* scarf(D, '#C98A2B', '#E3C27A', { long: -1.2, x: -.25 }); yield* tickOn(D, .2, -1.03, .82);
  },
  // ---------- for frost: a ribbed hat with a bobble, a thick scarf, and mittens ----------
  *frost() {
    const M = form(), teal = '#2E6A70', cream = '#DAD2C4', C = [0, -.12], R = rim(C, .765, .6, .69, .13), rib = a => abs(sin(a * 23)), at = (u, v, t) => [u, v + .13 * t * ss(1.15, .7, v), -.12 + t];
    yield { brim: [.6 + .13 * .12, .13, .3, .045] }; const nu = 46 * 6; yield { on: 'head', m: turned(at, [[.69, .585, .64], [.7, .59, .74], [.655, .56, .87], [.55, .475, 1.0], [.385, .335, 1.11], [.18, .16, 1.17], [.002, .002, 1.185]], { nu, nv: 34, k: (a, v) => 1 + .03 * rib(a) * ss(1.02, .7, v), A: (p, u, v) => (.8 + .2 * rib(u * TAU)) * mix(.6, 1, ss(.0, .2, v)) }), c: teal, o: { felt: 1 } };
    yield { on: 'head', m: roll(R, .052, .118, { nu, nv: 14, sq: 3, A: (p, u) => .78 + .22 * rib(u * TAU) }), c: cream, o: { felt: 1 } }; yield { on: 'head', m: lining(C, .755, .59, .634, .13), c: teal, o: { felt: 1 } }; yield { on: 'head', m: puff([0, 1.27, -.12], .15), c: '#E6E0D6', o: FUR };
    yield* scarf(M.bodyS, teal, cream, { long: -1.2, x: -.3, bands: 1, up: .038, thin: .024 });
    const { arm, arm2 } = M, mit = [.44, .43, .415, .395, .37, .345, .32, .295, .27, .245, .225]; /* mittens go where the hand goes, also when the elbow opens */ yield { on: 'arm', hand: 1, m: onArm(mit, () => .02), c: teal, o: { felt: 1 } }; yield { on: 'arm', hand: 1, m: cuff(.038, .26, .16, 0, 5), c: cream, o: { felt: 1 } };
  },
};
/** A knitted scarf: once around the neck, and one end hanging down in front, with a fringe. */
function* scarf(D, c, c2, { long, x, bands = 0, up = 0, thin = 0 }) {
  const M = form(), wool = { felt: 1 }, B = (a, b, z) => M.bodyS(a, b, z) - .02, y = a => -.672 + up - .035 * cos(a), fold = (a, t) => .3 * exp(-(((t + .1 + .16 * sin(a * 2 + .6)) / .12) ** 2)) + .16 * exp(-(((t - .5 + .1 * sin(a * 3)) / .1) ** 2));
  yield { on: 'body', m: band(B, y, a => .235 - 2 * thin + .02 * cos(a), .098, { nu: 132, nv: 18, sq: 2.6, groove: fold, A: q => mix(.55, 1, ss(-.55, -.68, q[1])) }), c, o: wool };
  const w = v => mix(.095, .118, v), X = v => x - .03 * v, E = (a, b, z) => D(a, b, z) - .004, nu = 18, nv = 64, m = strip(E, X, w, -.7 + up, long, .05, { nu, nv, rib: .1, up: .004, A: (q, u, v) => mix(.62, 1, ss(0, .16, v)) * (1 - .16 * abs(sin(u * 3 * PI)) ** 8) });
  // the bands are knitted in: the second colour lies where the measure is above a whole number
  const K = bands ? [.62, .745, .87] : [.68, .82]; m.U = m.P.map((p, i) => { const v = Math.floor(i / (nu + 1)) / nv; return [0, 1 + clamp((.034 - min(...K.map(k => abs(v - k)))) * 9, -.24, .24)]; }); yield { on: 'body', m, c, o: { stripe: [c2, 1, 0, .05], felt: 1 } };
  for (let i = 0; i < 6; i++) { const u = (i + .5) / 6 * 2 - 1, p = infront(E, X(1) + u * w(1) * .86, long), q = along(p, [0, 0, 1], .022); yield { on: 'body', m: sheet(9, 7, (s, v) => { const a = s * TAU, r = .0165 * (1 + .25 * v) * max(.05, 1 - v ** 8) ** .5; return [q[0] + u * .012 * v + sin(a) * r, q[1] - .095 * v + .014, q[2] + cos(a) * r * .8 - .008 * v]; }, { out: (p, s) => [sin(s * TAU), 0, cos(s * TAU)] }), c, o: wool }; }
}
Object.assign(SEW, WORK); Object.assign(WEAR, { shop: { hat: 1, tall: .16, wide: .05, front: .08, roof: [-.765, .6, .55] }, bank: { hat: 1, tall: .02, wide: .05, front: .06, post: .06, corner: 1 }, bell: { hat: 1, tall: .16, wide: .05, corner: 1, cuff: .05 }, art: { hat: 1, tall: .12, wide: .06, front: .06, post: .1, roof: [-.765, .6, .55] }, frost: { hat: 1, tall: .36, wide: .05, front: .05, roof: [-.765, .6, .55] } });
