// The last day of the year: Christmas tree or Santa? He runs off to dress, comes half back in one thing after the other, likes none of it,
// and in the end he leans into the picture and asks. What is chosen, and when he asks: dress.js. This file is only his part of it.
import { Domo } from './domo-f20a0a9d.js'; import { mix, ss } from './domo-make-5bdda191.js';
const { face, hands, once, MOVES } = Domo.kit, { sin, abs, max, min } = Math;
/** What he tries on: the hat of one, the clothes of another, and for how long. */
const SHOW = [['santa', 'santa', 3.5], ['santa', 'tree', 3.6], ['chef', 'tree', 1.75], ['tree', 'summer', 1.7], ['summer', 'santa', 1.5]], NEED = ['santa', 'tree', 'chef', 'summer'], LEAN = .6;
const wave = (u, a, b, r = .16) => ss(a, a + r, u) * (1 - ss(b - r, b, u));
const run = (p, k, dir, w) => { const s = sin(k * 20); p.fl = max(0, s) * .2 * w; p.fr = max(0, -s) * .2 * w; p.by = abs(s) * .08 * w; p.bz = s * .07 * w; p.hz = mix(p.hz, -s * .04, w); p.bx = mix(p.bx, .12, w); p.ry = mix(p.ry, dir * 1.15, w); hands(p, [.78, .6 + .1 * s, .16 + .3 * s], [.78, .6 - .1 * s, .16 - .3 * s], w); };
/** His mouth wide open, as long as he calls. */
const call = (p, e, q) => { p.mw = mix(p.mw, 19, e); p.mt = mix(p.mt, -5, e); p.mb = mix(p.mb, 17 + 5 * sin(q * 22), e); };
const down = (p, e) => { p.hx += .36 * e; p.ly = mix(p.ly, -.95, e); p.bx += .07 * e; }, up = (p, e) => { p.hx -= .2 * e; p.ly = mix(p.ly, .95, e); };
const TRY = [
  (p, u, d) => { // Santa from top to toe: he looks down at himself, turns a little to both sides, and does not like it
    const a = wave(u, .72, 1.72), n = wave(u, 1.72, 2.92), q = u - 1.74, s = sin(q * 15); face(p, 'focus', a); down(p, a); p.ry += .5 * sin((u - .86) * 4.4) * a; hands(p, [.62, .5, .42], [.62, .5, .42], a);
    face(p, 'sorry', n); call(p, n * (1 - ss(2.5, 2.8, u)), q); p.hy += .44 * s * n * (1 - .45 * ss(2.3, 2.8, u)); p.hx -= .05 * n; p.bx -= .06 * n; hands(p, [.36 + .24 * s, .94, .64], [.36 - .24 * s, .94, .64], n); if (u > 1.76) once(d, 'no0', () => { d.v.sq -= 1.4; d.onWhich?.('no', 0); }); },
  (p, u, d) => { // the hat of one, the skirt of the other: up, down, up again, and no
    const a = wave(u, .72, 1.18), b = wave(u, 1.12, 1.66), c = wave(u, 1.6, 1.94, .12), n = wave(u, 1.94, 3.0), q = u - 1.98, s = sin(q * 17); face(p, 'open', max(a, c)); face(p, 'focus', b); up(p, a + .8 * c); down(p, b); hands(p, [.7, .46, .4], [.7, .46, .4], b);
    face(p, 'sorry', n); call(p, n * (.35 + .65 * abs(sin(q * 7.4))), q); p.hy += .3 * s * n; p.hz += .07 * n; hands(p, [.72 + .15 * s, 1.22, .5], [.8, .56, .24], n); if (u > 1.96) once(d, 'no1', () => d.onWhich?.('no', 1)); },
  (p, u, d) => { // a cook under a fir tree: ta-da, and then he sees it
    const a = wave(u, .3, .82, .14), n = wave(u, .84, 1.44, .12), s = sin((u - .86) * 19); face(p, 'grin', a); hands(p, [.98, 1.14, .22], [.98, 1.14, .22], a); p.hx -= .08 * a; face(p, 'sorry', n); call(p, n * .8, u); p.hy += .34 * s * n; p.ly = mix(p.ly, -.7, n * (1 - ss(1, 1.15, u))); hands(p, [.8, .52, .4], [.8, .52, .4], n); if (u > .88) once(d, 'no2', () => d.onWhich?.('no', 2)); },
  (p, u, d) => { // a star on his head and a duck round his middle: that one he nearly keeps
    const a = wave(u, .28, 1.36, .14), s = sin(u * 17); face(p, 'grin', a); p.yaw += .26 * s * a; p.bz += .06 * s * a; p.hy -= .2 * s * a; hands(p, [.96, .84 + .08 * s, .3], [.96, .84 - .08 * s, .3], a); p.ly = mix(p.ly, -.8, wave(u, .8, 1.2, .12)); if (u > .42) once(d, 'no3', () => d.onWhich?.('no', 3)); },
  (p, u, d) => { // off to the beach, Santa? He only shrugs
    const a = wave(u, .3, 1.16, .14); face(p, 'ponder', a); p.hz += .2 * a; p.by += .05 * a; hands(p, [.98, .82, .34], [.98, .82, .34], a); if (u > .4) once(d, 'no4', () => d.onWhich?.('no', 4)); }];
MOVES.which = {
  start(d) {
    const a = d.act, m = a.mem, mine = f => () => { if (d.act === a) f(); }; m.has = {}; m.was = d.on; a.opt.to = ''; d.roomy = .47; d.frame(d.framed); d.onSay?.('wait');
    (async () => { for (const n of NEED) { await d.sewn(n); if (d.closet[n]?.is) m.has[n] = 1; } })().catch(() => 0);
    d.pal().then(async S => { await S.hat('tree', true); await S.hat('santa', true); }).then(mine(() => m.pal = 1), mine(() => m.alone = 1)); },
  end(d, a) {
    const m = a.mem, S = d.sky, D = d.edge(), to = m.pick || m.was || ''; d.roomy = 0; if (d.on !== to || d.wear.hat !== undefined) d.put(to); else d.frame(d.framed);
    if (S?.arms) d.s.px > D - .8 ? S.come() : S.hop(); else if (m.cats && S?.cat && !S.cat.g.visible) S.come(); if (d.s.px > .4) { d.s.px = min(d.s.px, D - .4); d.v.px = -5; } if (m.ph !== 4) d.onSay?.(''); d.onWhich?.('over', m.pick || ''); },
  f(p, k, d, a) {
    const m = a.mem, S = d.sky; if (!m.mid || m.mid === 3) { MOVES.change.f(p, k, d, a); if (m.mid || m.ph !== 2) return; // off he goes, with the cat in his arms; out there it is put down
      m.mid = 1; m.i = 0; m.q = k; m.cats = !!S?.cat?.g.visible; if (S?.cat) { S.arms = 0; S.leap = null; S.sits = false; S.cat.go = null; S.cat.g.visible = false; } return; }
    const D = d.edge(), E = D - 1.3 - 1.6 * (d.cut.wide || 0), q = k - m.q; /* the side of the picture */
    if (m.mid === 1) {
      if (!m.in) { p.px = D + .5; p.ry = -1.15; const L = SHOW[m.i]; if (!L || m.fast) { m.mid = 2; m.q = k; d.put(''); return; } if (q > (m.i > 2 ? .2 : m.i ? .55 : .85)) { if (m.has[L[0]] && m.has[L[1]]) { d.mix(L[0], L[1]); m.in = 1; m.s = k; } else if (q > (m.i > 1 ? 1.2 : 15)) { m.i++; m.q = k; } } return; }
      const u = k - m.s, len = SHOW[m.i][2], big = m.i < 2, X = E - (big ? .78 : .74), I = big ? .6 : .32, O = len - (big ? .6 : .34); if (m.fast && u > I && u < O) { m.s -= O - u; return; }
      p.px = mix(D, X, u < I ? 1 - (1 - u / I) ** 1.7 : u > O ? 1 - min(1, (u - O) / (len - O)) ** 1.5 : 1); face(p, 'happy'); TRY[m.i](p, u, d); if (u < I + .16) run(p, k, -1, 1 - ss(I * .7, I + .14, u)); else if (u > O - .06) run(p, k, 1, ss(O - .06, O + .1, u)); if (u > len) { m.in = 0; m.i++; m.q = k; d.onSay?.(''); } return; }
    // he leans in from the side, only his head and one hand to be seen, and waits
    const e = ss(.3, .72, q), r = m.pick ? k - m.got : 0, back = m.pick ? ss(.62, .98, r) : 0, w = e * (1 - back), c = q % 6.4; p.px = mix(D + .3, E - .14, w); p.rz = LEAN * w; p.ry = -.12; p.hz = -.27 * w + .045 * sin(q * 1.7) * w; p.hy = -.12 * w; p.uy = .04 * w;
    if (!m.pick) { face(p, q < 2.6 ? 'open' : 'happy'); const L = wave(c, 1.5, 3.6, .2); p.lx = -.85 * L; p.ly = -.25 * L; p.hy -= .16 * L; p.hz += .07 * wave(c, 4.3, 5.4, .2); hands(p, [.98, 1.0 + .04 * sin(q * 2.3), .42], null, e); if (q > 1.04) once(d, 'ask', () => d.onWhich?.('ask')); /* once his face is where it stays: the two buttons stand right beside it */ return; }
    face(p, 'grin'); p.hx += .16 * abs(sin(r * 9)) * (1 - ss(.5, .7, r)); hands(p, [.8, 1.2, .4], null, w); if (r > 1.05) { a.opt.to = m.pick; m.mid = 3; m.ph = 2; m.at = k; m.sewn = m.has[m.pick]; m.on = m.cat = m.t2 = 0; } } };
Object.assign(Domo.prototype, {
  /** The answer. */
  chosen(n) { const a = this.act; if (a?.name !== 'which' || a.mem.mid !== 2 || a.mem.pick || !a.mem.ask) return false; a.mem.pick = n; a.mem.got = this.t - a.t0; return true; },
  /** Somebody is in a hurry: straight to the question. */
  hurry() { const a = this.act; if (a?.name === 'which' && !(a.mem.mid > 1)) a.mem.fast = 1; } });
