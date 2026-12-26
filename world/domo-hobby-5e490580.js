// What Domo does by himself while nobody needs him: a cup of tea, a book, three tangerines, the broom, his guitar.
// The file comes when he has been left in peace for a while. Any touch, any word and any change on the page ends a hobby at once.
import * as T from './three-1cf3b209.js'; import { Domo, kit } from './domo-5e490580.js'; import { clamp, mix, ss, hex, blend } from './domo-make-5bdda191.js'; import { ball, stickG, tube, pot, add as join, done } from './domo-place-5e490580.js';
const { face, hands, once, up, MOVES, UP, V } = Domo.kit, { sin, cos, abs, max, min, exp, PI, hypot, random, floor, atan2 } = Math;
const lathe = (L, n = 40) => new T.LatheGeometry(L.map(q => new T.Vector2(...q)), n), box = (...a) => kit.rbox(...a), add = (B, g, c, ...o) => join(B, g, Array.isArray(c) ? () => c : c, ...o), E = new T.Euler();

/** What he takes in his hands is made once and hangs on his body: it breathes and leans with him. */
const thing = (d, name, make) => (d.hob || (d.hob = {}))[name] || ((d.hob || (d.hob = {}))[name] = (() => { const g = new T.Group(); g.userData = {}; make(g, d); g.visible = false; d.body.add(g); return g; })());
/** Things come up out of nowhere with a small bounce and go the same way. */
const pop = (g, k, end) => { const a = ss(0, .28, k), b = 1 - ss(end - .22, end, k); g.scale.setScalar(max(.001, (a + .14 * sin(a * PI)) * b)); g.visible = a * b > .01; };
/** A hand goes exactly there, without the soft delay of its spring. */
const put = (d, p, side, x, y, z, e = 1) => { [x, y + UP, z].forEach((v, i) => { const q = side + 'xyz'[i]; p[q] = mix(p[q], v, e); d.s[q] = mix(d.s[q] ?? v, v, e); if (e > .9) d.v[q] = 0; }); };
const inside = (d, v) => d.body.worldToLocal(v), wave = (k, a, b, r = .3) => ss(a, a + r, k) * (1 - ss(b - r, b, k));
/** Where his mouth is, seen from his body. */
const mouth = (d, p) => inside(d, d.visor.localToWorld(V(p.mx * .003 + .012, -.2, .17)));
/** A few flakes, leaves or crumbs of earth jump up from a place on the ground. */
export const dust = (d, at, n, k = 1) => { const snow = d.kind === 'snow'; const L = snow ? [d.white] : (d.hob.earth || (d.hob.earth = (d.kind === 'autumn' ? ['#D9822B', '#B5502A', '#E2B04A'] : ['#CFC3B4']).map(c => d.clay(c, { lit: 1 })))); for (const b of d.bits) { if (n < 1) break; if (b.visible && b.life < .3) continue; b.material = L[n % L.length]; b.visible = true; b.life = random() * .15; const a = random() * 7; b.position.copy(at).add(V(cos(a) * .12, random() * .06, sin(a) * .12)); b.v.set((random() - .5) * k + at.push * 1.5, (.6 + random() * 1.3) * k, .1 + random() * .5 * k); b.scale.setScalar(.35 + random() * .65); n--; } };

// ---------- a cup of tea ----------
const cup = d => thing(d, 'cup', g => {
  const B = pot(), cream = hex('#F7EBDA'), clayRed = hex('#D9713A'), dark = hex('#B9562A');
  add(B, lathe([[0, 0], [.1, 0], [.128, .008], [.143, .03], [.152, .075], ...Array.from({ length: 19 }, (_, i) => { const y = .082 + i * .006; return [.1525 + .0075 * ss(.08, .19, y), y]; }), [.16, .25], [.158, .285], [.152, .296], [.144, .292], [.14, .27], [.138, .2], [.13, .06], [0, .05]], 120), ([x, y, z]) => { const r = hypot(x, z), a = atan2(x, z); if (r < .147 && y > .02 && y < .285) return cream; if (y > .272) return clayRed; const w = .136 + .016 * sin(a * 5) + .013 * sin(a * 3 + 1); return blend(blend(clayRed, dark, .7 * ss(.022, .004, w - y)), cream, ss(-.006, .006, y - w)); }); // cream glaze that ran down over the red clay
  add(B, new T.TorusGeometry(.078, .024, 12, 30, PI * 1.16), clayRed, [.148, .155, 0], [0, 0, -PI * .58]);
  // the thread of the tea bag with its little label
  add(B, tube([[.03, .24, .09], [.05, .29, .14], [.06, .28, .166], [.066, .2, .165], [.07, .14, .163]], .0045, 20, 6), cream); add(B, box(.03, .034, .005, .004), hex('#E9A33B'), [.072, .108, .166], [0, .4, .06]);
  done(B, d, g, { gloss: .22 }); const t = pot(); add(t, new T.CircleGeometry(.139, 32), hex('#A8531D'), [0, .252, 0], [-PI / 2, 0, 0]); done(t, d, g, { gloss: .5 });
});
/** Warm steam over the cup; blown at, it bends away. */
const steam = (d, at, on, blow = 0) => {
  const L = d.hob.steam || (d.hob.steam = Array.from({ length: 6 }, () => { const m = new T.Sprite(new T.SpriteMaterial({ map: d.smoke[0].material.map, transparent: true, depthWrite: false, opacity: 0 })); m.renderOrder = 6; d.scene.add(m); return m; }));
  L.forEach((m, i) => { const q = (d.t * .42 + i / L.length) % 1; m.visible = on > .01; m.position.set(at.x + sin(d.t * 1.5 + i * 2.1) * .035 * (1 + q) + (d.gust || 0) * q * .6, at.y + q * .52 * (1 - .5 * blow), at.z + blow * q * .5); m.scale.setScalar(.09 + .24 * q); m.material.opacity = on * .55 * ss(0, .16, q) * (1 - ss(.35, 1, q)); });
};
MOVES.tea = {
  d: 10.4, long: .75, hobby: 1, start: d => { d.idle = null; }, end: d => { cup(d).visible = false; steam(d, V(), 0); },
  f(p, k, d, a) {
    const g = cup(d), e = ss(0, .3, k) * (1 - ss(10, 10.4, k)), sip = max(wave(k, 3, 4.55, .42), wave(k, 6.35, 7.75, .42)), blow = max(wave(k, 1.15, 1.75, .16), wave(k, 2.05, 2.6, .16)), gl = max(wave(k, 3.55, 3.75, .1), wave(k, 3.9, 4.1, .1), wave(k, 6.9, 7.1, .1), wave(k, 7.2, 7.4, .1));
    face(p, sip > .3 ? 'bliss' : k > 4.6 && k < 6.2 ? 'bliss' : k > 8.6 ? 'grin' : 'happy'); p.blush = max(p.blush || 0, .5 + .5 * ss(4.4, 5, k)); if (blow) { p.mw = mix(p.mw, 8, blow); p.mt = mix(p.mt, -8, blow); p.mb = mix(p.mb, 8, blow); p.puff = blow; p.bx += .05 * blow; p.hx += .06 * blow; }
    const sway = wave(k, 4.7, 6.2, .3) + wave(k, 7.9, 9.6, .3); p.hz += sin(k * 2.6) * .075 * sway; p.bz -= sin(k * 2.6) * .03 * sway; p.sq += .035 * ss(4.55, 4.9, k) * (1 - ss(5.1, 5.6, k)) - .02 * gl; p.ly = (k < 2.9 ? -.55 : 0) * e; p.hx += (.07 * (1 - sip) * (k < 2.9 ? 1 : 0) + .1 * sip) * e; p.palm = 0;
    const tilt = -(.5 + .16 * ss(3.4, 4.2, k)) * sip, rest = V(.005, .59 + .012 * sin(k * 2.2), .79 + d.front), to = mouth(d, p).sub(V(0, .288, -.148).applyEuler(E.set(tilt, 0, 0))).add(V(0, 0, .012)), at = rest.lerp(to, sip); g.position.copy(at); g.rotation.set(tilt, -.42, 0); pop(g, k, 10.4);
    const by = ss(.2, .5, k) * (1 - ss(9.9, 10.1, k)); hands(p, [.215, at.y + .1 - UP, at.z - .09], [.215, at.y + .1 - UP, at.z - .09], e); for (const q of 'LR') put(d, p, q, .215, at.y + .1 - UP, at.z - .09, by); // the hands stay on the cup
    steam(d, g.localToWorld(V(0, .27, 0)), e * (1 - .75 * sip), blow); if (k > 4.6) once(d, 'warm', () => { d.puff(4, { size: .3, max: 2.4 }); d.v.sq += .9; }); if (k > 7.85) once(d, 'warm2', () => d.puff(3, { size: .28, max: 2.2 })); if (k > 8.8) once(d, 'nod', () => { d.v.hx += 1.5; if (random() < .5) d.hearts(2, .6); });
  } };

// ---------- a book ----------
const book = d => thing(d, 'book', g => {
  const red = hex('#B4482F'), edge = hex('#8E3522'), paper = hex('#FBF3E2'), gold = hex('#F1C36B'), U = g.userData;
  for (const s of [-1, 1]) {
    const h = new T.Group(), B = pot(); g.add(h); U[s] = h; add(B, box(.178, .245, .013, .011), ([x, y]) => abs(x) > .166 || abs(y) > .233 ? edge : red, [s * .19, 0, 0]);
    // the pages: a soft wave that rises towards the middle
    const w = new T.BoxGeometry(.33, .452, .03, 14, 1, 1), P = w.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) / .33 + .5, q = s > 0 ? u : 1 - u; P.setZ(i, (P.getZ(i) > 0 ? 0 : -.026 - .026 * exp(-q * 5) * (1 - exp(-q * 26)) - .006 * (1 - q)) - .012); } w.computeVertexNormals(); add(B, w, paper, [s * .185, 0, 0]);
    if (s > 0) { // the front: a little house that looks like him, in a golden frame
      const z = .0135, fr = (x, y, a, b) => add(B, box(a, b, .003, .002), gold, [x, y, z]); fr(.19, .205, .14, .004); fr(.19, -.205, .14, .004); fr(.052, 0, .004, .205); fr(.328, 0, .004, .205);
      const S = new T.Shape(); S.moveTo(-.075, -.07); S.lineTo(.075, -.07); S.lineTo(.075, .03); S.lineTo(.105, .03); S.lineTo(0, .115); S.lineTo(-.105, .03); S.lineTo(-.075, .03); add(B, new T.ExtrudeGeometry(S, { depth: .004, bevelEnabled: true, bevelSize: .008, bevelThickness: .004, bevelSegments: 3 }), gold, [.19, 0, z]);
      for (const x of [-.03, .03]) add(B, new T.TorusGeometry(.016, .0055, 6, 12, PI), red, [.19 + x, -.012, z + .009]); add(B, new T.TorusGeometry(.017, .0055, 6, 12, PI), red, [.19, -.036, z + .009], [0, 0, PI]);
    } else add(B, new T.TorusGeometry(.05, .006, 8, 28), gold, [-.19, 0, .0145]);
    done(B, d, h, {});
  }
  const B = pot(); add(B, box(.02, .245, .012, .011), edge, [0, 0, .003]); done(B, d, g, {});
  const h = U.page = new T.Group(), C = pot(); g.add(h); add(C, box(.16, .22, .003, .0025), paper, [.165, 0, 0]); done(C, d, h, {});
});
MOVES.read = {
  d: 12.4, long: .2, hobby: 1, start: d => { d.idle = null; }, end: d => { book(d).visible = false; },
  f(p, k, d, a) {
    const g = book(d), U = g.userData, e = ss(0, .3, k) * (1 - ss(12, 12.4, k)), open = ss(.45, 1, k) * (1 - ss(11.05, 11.5, k)), turns = [4.1, 7.6], turn = turns.reduce((q, t) => k > t - .1 ? k - t : q, -1), u = clamp(turn / .75), funny = wave(k, 5.6, 7, .25), oh = wave(k, 9, 10.3, .2);
    const line = (k * .62) % 1, rd = line < .86 ? mix(.5, -.5, line / .86) : mix(-.5, .5, (line - .86) / .14), busy = open * (1 - max(funny, oh)); face(p, funny > .4 ? 'grin' : oh > .4 ? 'wide' : k > 11.2 ? 'happy' : 'focus'); p.lx = rd * busy; p.ly = -.8 * busy - .2 * (1 - busy) * open; p.hx = .13 * busy + .02; p.hy = rd * .07 * busy;
    if (funny) { p.hz = sin(k * 15) * .045 * funny; p.by = abs(sin(k * 13)) * .03 * funny; p.sq += .02 * funny; } if (oh) { p.hx = -.05 * oh; p.sq -= .03 * oh; }
    const y = .6 + .01 * sin(k * 2), z = .735 + d.front - .03 * (1 - open); g.position.set(0, y, z); g.rotation.set(.3 * open + .1, 0, sin(k * 1.3) * .015); pop(g, k, 12.4);
    const w = mix(PI / 2 - .04, .2, open); U[1].rotation.y = w; U[-1].rotation.y = -w; U.page.visible = turn >= 0 && u < 1 && open > .9; U.page.rotation.y = mix(PI - .26, .26, ss(0, 1, u)); U.page.position.z = -.045;
    const hx = mix(.13, .325, open), hz = z - .02 - .07 * open, sw = turn >= 0 && turn < 1.1 ? wave(turn, 0, 1.05, .3) : 0, sx = mix(.3, -.12, ss(.2, .72, turn)); hands(p, [mix(hx, sx, sw), mix(y - .1, y + .2, sw) - UP, hz + .05 * sw], [hx, y - .1 - UP, hz], e);
  } };

// ---------- three tangerines ----------
const FRUIT = { snow: ['#F0851F', '#F7A540', 1], winter: ['#F0851F', '#F7A540', 1], autumn: ['#C63A2B', '#E9A23C', 0], spring: ['#F2CE3E', '#F8E07A', 1], summer: ['#F0A05A', '#E2603F', 0] };
const fruits = d => { const kind = FRUIT[d.kind] ? d.kind : 'winter', H = d.hob || (d.hob = {}); if (H.fruit?.kind === kind) return H.fruit; H.fruit?.forEach(g => g.visible = false); const [c1, c2, dots] = FRUIT[kind], A = hex(c1), C = hex(c2), leaf = hex('#4E8A3E'), stem = hex('#7A5A34');
  const L = H.fruit = [0, 1, 2].map(i => { const g = new T.Group(), B = pot(); add(B, ball(.122, 30, 22), ([x, y, z]) => blend(A, C, clamp(ss(.05, .12, y) * .7 + (dots ? .16 * (.5 + .5 * sin(x * 160) * sin(y * 150 + 1) * sin(z * 170)) : .2 * ss(.02, .1, x + .3 * y)))), [0, 0, 0], [0, 0, 0], [1, .9, 1]);
    add(B, stickG(.006, .009, .04, 8), stem, [0, .1, 0], [.2, 0, .1]); const lf = ball(.05, 14, 10), P = lf.attributes.position; for (let j = 0; j < P.count; j++) { const x = P.getX(j) / .05, w = 1 - .55 * x * x - .25 * x; P.setXYZ(j, P.getX(j), P.getY(j) * .16 + .01 * x * x, P.getZ(j) * .55 * max(.05, w)); } lf.computeVertexNormals(); add(B, lf, leaf, [.045, .118, .01], [.15, i * 2 + .4, .25]);
    done(B, d, g, { gloss: .2 }); g.visible = false; d.body.add(g); return g; }); L.kind = kind; return L; };
const BEAT = .3, FLY = .6, HOLD = .3, HIGH = .74, IN = .24, OUT = .46, HY = .58, HZ = .55; // three in the air: one throw every BEAT seconds, one hand after the other
/** Where a hand is while he juggles: it scoops from outside to inside with a fruit, and goes back empty. */
const scoop = (q, t) => { const c = ((t - q * BEAT) / (2 * BEAT) % 1 + 1) % 1, full = c > .5, v = full ? (c - .5) * 2 : c * 2; return full ? [mix(OUT, IN, ss(0, 1, v)), HY - .06 * sin(v * PI), HZ] : [mix(IN, OUT, ss(0, 1, v)), HY + .035 * sin(v * PI), HZ - .02 * sin(v * PI)]; };
const on = (h, F) => V(h.x, h.y + .11, h.z + .1 + F);
MOVES.juggle = {
  d: 12.6, long: .1, hobby: 1, start: d => { d.idle = null; fruits(d); d.act.mem.gag = !d.wear?.suit && !(d.snowR > .4) && !d.cut.wide; }, end: d => { for (const g of fruits(d)) g.visible = false; },
  f(p, k, d, a) {
    const L = fruits(d), m = a.mem, T0 = 1.1, N = 18, last = T0 + N * BEAT, F = d.front, t = k - T0, side = q => q ? 1 : -1, hand = q => on(d.arms[q].hand, F), e = ss(0, .3, k), go = ss(T0 - .3, T0, k) * (1 - ss(last + .3, last + .6, k));
    const show = (g, v, s = 1) => { g.visible = s > .01; g.position.copy(v); g.scale.setScalar(max(.001, s)); }, size = j => { const q = ss(.1 + j * .1, .36 + j * .1, k); return (q + .14 * sin(q * PI)) * (1 - ss(12.2, 12.55, k)); };
    // after the last throw two fruits lie side by side in front of him, and the third one is on its way
    const T1 = last + .3, pile = ss(T1, T1 + .5, k), nest = q => V(side(q) * .121, .79, .745 + F), tip = V(0, 1, 0); let eye = null, top = null;
    if (k < T1 + .02) { hands(p, [.4, HY, HZ], [.4, HY, HZ], e); [0, 1].forEach(q => { const [x, y, z] = scoop(q, t); put(d, p, q ? 'R' : 'L', mix(.4, x, go), mix(HY, y, go), mix(HZ, z, go), go); }); } else hands(p, [.2, .57, .57], [.2, .57, .57], 1);
    L.forEach((g, j) => {
      const n = floor(t / BEAT), own = min(n, N - 1) < j ? -1 : min(n, N - 1) - ((min(n, N - 1) - j) % 3), s = size(j); g.rotation.set(sin(j * 2) * .3, j * 2 + k * .4, .12);
      if (own < 0) return show(g, j < 2 ? hand(j) : hand(0).add(V(.03, .2, -.01)), s);
      const u = (t - own * BEAT) / FLY, from = own % 2, to = 1 - from, A = V(side(from) * IN, HY + UP + .11, HZ + .1 + F);
      if (own === N - 1) { top = { g, s, A, u: (t - own * BEAT) }; return; } // the third: up, up, up
      if (u < 1) { const v = A.lerp(V(side(to) * OUT, HY + UP + .11, HZ + .1 + F), u), h = 4 * u * (1 - u); v.y += HIGH * h; v.z += .24 * h; g.rotation.x = k * 5; if (!eye || v.y > eye.y) eye = v; if (u > .92 && m.c !== own) { m.c = own; d.onCatch?.(own); } return show(g, v, s); }
      show(g, hand(to).lerp(nest(to), pile), s);
    });
    const arc = (A, B, h, w, tt) => { const v = A.clone().lerp(B, w); v.y += 4 * h * w * (1 - w); return v; };
    if (top) {
      const { g, s, A } = top, hat = inside(d, d.top.getWorldPosition(V())).add(V(0, .085 + .05 * ss(.1, .6, d.snowR || 0), .005)), home = V(0, .985, .75 + F), x = top.u; let v;
      if (m.gag) { // it falls on the chimney and sits there like a cork, until the warm air is stronger
        if (x < .95) { const w = x / .95; v = arc(A, hat, 1.75, w); v.z = mix(A.z, hat.z, ss(.36, 1, w)); g.rotation.x = k * 6; }
        else if (x < 2.55) { v = hat; const q = ss(1.75, 2.5, x); v.y += .012 * sin(k * 60) * q; g.rotation.set(.1, 1, .12 + .06 * sin(k * 47) * q); once(d, 'plop', () => { d.v.sq += 2; d.onPlop?.(); }); }
        else { const w = min(1, (x - 2.55) / 1.05); once(d, 'pop', () => { d.v.sq -= 3; d.v.by = 2; d.puff(5, { size: .36, a: .75, max: 1.6 }); d.onPlop?.(true); }); v = arc(hat, home, 1.35, w); v.z = mix(hat.z, home.z, ss(0, .5, w)); g.rotation.x = -k * 7 * (1 - w); }
      } else { const w = min(1, x / 1.35); v = arc(A, home, 2.1, w); g.rotation.x = k * 6 * (1 - w); }
      show(g, v, s); const end = m.gag ? 3.6 : 1.35; if (x < end) eye = v; else once(d, 'got', () => { d.v.sq += 2.2; d.onCatch?.(99); d.shine(); });
      if (x > .3 && x < end) { const w = m.gag ? wave(x, 1.7, 2.56, .3) : 0; face(p, m.gag && x > .95 && x < 2.55 ? 'open' : 'wide'); if (w) { p.puff = w; p.mw = mix(p.mw, 7, w); p.sq += .07 * w; p.squint = max(p.squint || 0, .5 * w); } p.lx = clamp(eye.x * 1.3, -1, 1); p.ly = .95; p.hx = -.2; p.hy = clamp(eye.x * .3, -.3, .3); }
      if (x >= end) { const j = ss(end, end + .25, x) * (1 - ss(11.9, 12.4, k)); face(p, 'grin'); p.tick = j; p.hx = -.05 * j; p.hz = sin(k * 6) * .045 * j; }
    } else { face(p, k < T0 ? 'proud' : k > 3 ? 'grin' : 'open'); if (eye) { p.lx = clamp(eye.x * 1.5, -1, 1); p.ly = clamp((eye.y - 1.15) * 1.6, -.6, .8); } p.hx = -.05 * go; p.hz = sin(t / BEAT * PI) * .035 * go; p.bz = -sin(t / BEAT * PI) * .025 * go; p.sq += .012 * sin(t / BEAT * 2 * PI) * go; }
  } };

// ---------- the broom ----------
const broom = d => thing(d, 'broom', g => {
  const wood = hex('#A8713F'), wood2 = hex('#8C5A2E'), straw = hex('#E2B65A'), straw2 = hex('#C48F3A'), B = pot(); add(B, stickG(.021, .024, 1.04, 14, 6), ([x, y, z]) => blend(wood, wood2, .5 + .5 * sin(y * 24 + x * 90)), [0, .36, 0]); add(B, ball(.024, 12, 8), wood, [0, 1.4, 0]);
  const H = lathe([[0, .46], [.045, .45], [.058, .41], [.06, .36], [.075, .3], [.11, .2], [.145, .09], [.158, .02], [.15, -.004], [0, 0]], 44), P = H.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = atan2(x, z), r = hypot(x, z), low = ss(.34, .05, y), q = 1 + .09 * low * sin(a * 11) + .05 * low * sin(a * 23 + 1); P.setXYZ(i, sin(a) * r * q * (1 + .25 * low), y + .02 * low * sin(a * 7), cos(a) * r * q * (1 - .35 * low)); } H.computeVertexNormals();
  add(B, H, ([x, y, z]) => { const a = atan2(x, z); return blend(straw, straw2, clamp(.5 + .5 * sin(a * 22 + y * 9))); }); for (const y of [.375, .335]) add(B, new T.TorusGeometry(.066, .011, 8, 26), hex('#C8452F'), [0, y, 0], [PI / 2, 0, 0]); done(B, d, g, {});
});
MOVES.sweep = {
  d: 9.6, long: .42, hobby: 1, start: d => { d.idle = null; }, end: d => { broom(d).visible = false; },
  f(p, k, d, a) {
    const g = broom(d), m = a.mem, e = ss(0, .35, k) * (1 - ss(9.2, 9.6, k)), go = ss(.6, 1, k) * (1 - ss(7.5, 7.9, k)), w = (k - .6) * 3.5, s = sin(w), c = cos(w), lean = go * .06; face(p, k > 7.8 ? 'proud' : 'happy'); p.yaw += .2 * s * go; p.bz -= .045 * s * go; p.bx += lean; p.px += .1 * sin((k - .6) * .8) * go; p.lx = s * .55 * go; p.ly = -.6 * go; p.hx = .1 * go; p.fl = max(0, s) * .04 * go; p.fr = max(0, -s) * .04 * go;
    const wipe = wave(k, 7.95, 9, .22), x = mix(.62, .62 + .23 * s, go), ground = d.kind === 'snow' ? .1 : .09, low = V(x, ground + .05 * max(0, -c) * go, .73 + d.front + .05 * c * go), top = V(mix(-.05, -.05 + .1 * s, go), .92, .57 + d.front), D = top.clone().sub(low).normalize(); g.position.copy(low); g.quaternion.setFromUnitVectors(V(0, 1, 0), D); pop(g, k, 9.6);
    const L = top.distanceTo(low), hi = low.clone().addScaledVector(D, L - .04), lo = low.clone().addScaledVector(D, clamp(V(.46, .783, .02).sub(low).dot(D), .4, L - .32)), by = ss(.25, .6, k) * (1 - ss(9, 9.25, k)); hands(p, [-hi.x, hi.y - UP, hi.z - .03], [lo.x, lo.y - UP, lo.z - .03], e); put(d, p, 'L', -hi.x, hi.y - UP, hi.z - .03, by); put(d, p, 'R', lo.x, lo.y - UP, lo.z - .03, by); if (wipe) { p.hz = -.06 * wipe; p.hx = -.05 * wipe; }
    const dir = c > 0 ? 1 : -1; if (go > .6 && dir !== m.dir) { m.dir = dir; d.onStroke?.(); } if (go > .6 && k > (m.at || 0) && abs(c) > .55) { m.at = k + .07; const q = g.localToWorld(V(0, .02, .04)); q.push = dir * .8; dust(d, q, 2, .8); }
    if (k > 8.1) once(d, 'ok', () => { d.v.sq -= 1.4; d.v.by = 1.6; });
  } };

// ---------- his guitar ----------
/* half of the outline, from the bottom to the neck: half width and height */
const SIDE = [[.0, -.3], [.1, -.288], [.168, -.243], [.203, -.17], [.205, -.1], [.18, -.03], [.152, .03], [.146, .065], [.156, .11], [.166, .155], [.157, .2], [.112, .237], [.05, .25]], RIM = new T.CatmullRomCurve3([...SIDE.map(([x, y]) => V(x, y, 0)), ...SIDE.slice(1).reverse().map(([x, y]) => V(-x, y, 0))], true, 'centripetal').getPoints(120);
const guitar = d => thing(d, 'guitar', g => {
  const top = hex('#EDBE79'), top2 = hex('#DEA65C'), side = hex('#8E4524'), dark = hex('#3B211A'), bone = hex('#FBF1DE'), warm = hex('#C9752F'), S = new T.Shape(RIM.map(p => new T.Vector2(p.x, p.y))), B = pot();
  { const G = new T.ExtrudeGeometry(S, { depth: .068, bevelEnabled: true, bevelThickness: .013, bevelSize: .013, bevelSegments: 5, steps: 1 }); add(B, G, ([x, y], n) => n[2] > .8 ? blend(top, top2, .5 + .5 * sin(x * 120 + sin(y * 8) * 1.2)) : side, [0, 0, -.048]); }
  add(B, new T.TubeGeometry(new T.CatmullRomCurve3(RIM.filter((_, i) => i % 3 === 0).map(p => V(p.x * 1.03, p.y * 1.02, .0265)), true), 110, .0062, 6, true), bone); /* the light edge all around */
  add(B, new T.CylinderGeometry(.0665, .0665, .002, 40), warm, [0, .055, .0335], [PI / 2, 0, 0]); add(B, new T.TorusGeometry(.0655, .0042, 6, 44), bone, [0, .055, .0345]); add(B, new T.CylinderGeometry(.053, .053, .003, 40), dark, [0, .055, .0342], [PI / 2, 0, 0]);
  { const Q = new T.Shape(); Q.moveTo(.052, .1); Q.bezierCurveTo(.1, .085, .125, .02, .112, -.035); Q.bezierCurveTo(.1, -.075, .062, -.06, .05, -.02); Q.bezierCurveTo(.075, .02, .075, .07, .052, .1); add(B, new T.ExtrudeGeometry(Q, { depth: .0015, bevelEnabled: false, curveSegments: 10 }), hex('#A5492A'), [0, 0, .0338]); } /* the red plate that guards the wood */
  add(B, box(.064, .0125, .009, .006), dark, [0, -.118, .04]); add(B, box(.05, .0035, .0035, .002), bone, [0, -.114, .05]); for (let i = 0; i < 6; i++) add(B, ball(.0045, 8, 6), bone, [-.03 + i * .012, -.125, .049]);
  add(B, box(.031, .305, .0125, .01), side, [0, .53, .014]); add(B, box(.0305, .335, .006, .004), dark, [0, .485, .033]); for (let i = 0; i < 9; i++) add(B, box(.0305, .0026, .0022, .0015), bone, [0, .262 + i * .062 - i * i * .0006, .0395]); for (const y of [.36, .475]) add(B, ball(.0075, 10, 6), bone, [0, y, .0385], [0, 0, 0], [1, 1, .3]);
  add(B, box(.034, .0055, .0065, .003), bone, [0, .826, .038]); add(B, box(.047, .066, .0125, .012), side, [0, .893, .012], [-.13, 0, 0]);
  for (let i = 0; i < 6; i++) { const x = i < 3 ? -1 : 1, y = .85 + i % 3 * .042; add(B, stickG(.006, .006, .036, 8), hex('#E6D3A8'), [x * .042, y, .012], [0, 0, -x * PI / 2]); add(B, ball(.0135, 12, 8), bone, [x * .084, y, .012], [0, 0, 0], [.75, 1, .5]); add(B, ball(.0062, 8, 6), hex('#E6D3A8'), [x * .023, y + .004, .0275]); }
  for (let i = 0; i < 6; i++) { const x = -.0225 + i * .009, r = .0021 - i * .00016; add(B, new T.CylinderGeometry(r, r, .945, 5, 1), i < 3 ? hex('#D9B98A') : bone, [x, .355, .0485], [.004, 0, 0]); }
  done(B, d, g, { gloss: .3 });
});
const note = (d, at) => {
  const L = d.hob.notes || (d.hob.notes = (() => { const pic = two => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 9; x.lineCap = x.lineJoin = 'round'; const head = (a, b) => { x.beginPath(); x.ellipse(a, b, 17, 12.5, -.35, 0, 7); x.fill(); }; if (two) { head(36, 97); head(90, 87); x.beginPath(); x.moveTo(50, 94); x.lineTo(50, 38); x.lineTo(104, 28); x.lineTo(104, 84); x.stroke(); x.lineWidth = 15; x.beginPath(); x.moveTo(51, 41); x.lineTo(103, 31); x.stroke(); } else { head(50, 95); x.beginPath(); x.moveTo(64, 92); x.lineTo(64, 28); x.stroke(); x.beginPath(); x.moveTo(64, 30); x.bezierCurveTo(70, 50, 94, 48, 88, 74); x.stroke(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }, A = [pic(0), pic(1)]; return Array.from({ length: 7 }, (_, i) => { const m = new T.Sprite(new T.SpriteMaterial({ map: A[i % 2], transparent: true, depthWrite: false, opacity: 0 })); m.renderOrder = 7; m.life = 9; d.scene.add(m); return m; }); })());
  if (at) { const m = L.find(m => m.life > 2); if (m) { m.life = 0; m.from = at.clone(); m.turn = random() * 6; m.way = -.55 - random() * .75; m.size = .2 + random() * .09; m.material.color.set(['#F2A65A', '#FFE3B0', '#E9795A'][random() * 3 | 0]); } }
  return L; };
const float = (d, dt) => { for (const m of note(d)) { if (m.life > 2) { m.visible = false; continue; } m.life += dt; const k = m.life / 2; m.visible = k < 1; m.position.set(m.from.x + m.way * k + sin(m.turn + k * 5) * .09, m.from.y + 1.25 * k, m.from.z + .05); m.scale.setScalar(m.size * (.55 + .45 * ss(0, .2, k))); m.material.rotation = sin(m.turn + k * 6) * .22; m.material.opacity = ss(0, .12, k) * (1 - ss(.62, 1, k)); } };
export const TUNE = { beat: .3, long: 11.4 }; // the length of one quaver of the tune in world/s3, and all of it
MOVES.strum = {
  d: 13, long: .35, hobby: 1, start: d => { d.idle = null; d.act.mem.n = -1; }, end: d => { guitar(d).visible = false; for (const m of note(d)) { m.life = 9; m.visible = false; } },
  f(p, k, d, a) {
    const g = guitar(d), m = a.mem, e = ss(0, .35, k) * (1 - ss(12.6, 13, k)), t = k - .6, play = ss(.5, .7, k) * (1 - ss(TUNE.long + .2, TUNE.long + .4, k)), b = t / TUNE.beat, n = floor(b), f = b - n, bar = sin(b / 3 * PI), hit = exp(-f * 5) * (n % 3 === 0 ? 1 : .6);
    face(p, k > 12.1 ? 'grin' : n % 24 > 15 ? 'grin' : 'bliss'); p.hz = .085 * bar * play; p.bz = -.04 * bar * play; p.hy = -.12 * e; p.hx = .03 + .03 * hit * play; p.by = .035 * abs(sin(b / 3 * PI * 1)) * play; p.fr = max(0, sin(b * PI * 2 / 3)) * .055 * play; p.sq += .014 * hit * play; p.blush = max(p.blush || 0, .6);
    const C = V(-.27, .53, .665 + d.front), q = -.96; g.position.copy(C); g.rotation.set(.04, 0, q + .02 * bar); pop(g, k, 13); const N = r => V(-sin(q) * r, cos(q) * r, 0).add(C), grip = N(.5 + .07 * sin(n * 1.7) * play), str = N(.02);
    hands(p, [-(str.x - .02), str.y + .02 + (.055 - .11 * f) * play * (n % 3 === 1 ? .5 : 1) - UP, str.z + .06], [grip.x + .02, grip.y - .03 - UP, grip.z - .03], e);
    if (play > .6 && n !== m.n) { m.n = n; if (n % 3 !== 1 || random() < .3) note(d, g.localToWorld(V(-.16 + random() * .1, -.05 + random() * .2, .12))); } const dt = clamp(k - (m.k ?? k), 0, .05); m.k = k; float(d, dt);
    if (k > 12.2) once(d, 'bow', () => { d.v.hx += 2.4; d.hearts(3, .7); }); if (k > 2 && d.sky?.sits && d.sky.cat) once(d, 'cat', () => { d.sky.cat.glad = d.sky.t + 9; });
  } };

/** What fits now. The rest of him decides when. */
export const fits = d => { const k = d.kind, L = ['tea', /evening|night/.test(d.time) ? 'read' : 'paper', 'strum', 'juggle']; /* the paper by day, the book in the evening */ if (/snow|autumn/.test(k)) L.push('sweep'); if (/summer/.test(k)) L.splice(0, 1); if (d.night) return ['tea', 'read', 'read']; return d.house?.here ? L.filter(n => !/juggle|sweep/.test(n)) : L; }; // with a guest beside him he does something quiet
