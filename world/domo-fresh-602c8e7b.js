// Is it still good? He holds something from the family's fridge under his face, sniffs at it three times, thinks for a moment and shows it to you.
// Which food it is and what he says about it: larder.js
import { Domo } from './domo-602c8e7b.js'; import { mix, ss } from './domo-make-5bdda191.js';
const { face, hands, once, MOVES, UP, V } = Domo.kit, { sin, max } = Math, SNIFF = [1.12, 1.5, 1.88], S = 1.12;

MOVES.sniff = { d: 6, long: .75, start: (d, o) => { d.taste(o.food); for (const n in d.F) d.F[n].g.visible = false; }, end: d => { d.P.food.visible = false; }, f: (p, k, d, a) => {
  const o = d.F[a.opt.food], f = d.P.food, bad = a.opt.bad; if (!o?.stage.length) { a.t0 = d.t; face(p, 'open'); return; }
  f.visible = o.g.visible = true; o.stage.forEach((g, i) => { g.visible = !i; });
  const F = o.is, h = d.head.getWorldPosition(V()), pop = ss(0, .28, k), out = 1 - ss(5.35, 5.62, k), e = ss(.08, .36, k) * (1 - ss(5.45, 5.8, k)), near = ss(.55, .98, k) * (1 - ss(2.12, 2.55, k)), show = ss(2.75, 3.2, k) * (1 - ss(5, 5.35, k)), nose = SNIFF.reduce((q, t) => max(q, ss(t - .1, t + .02, k) * (1 - ss(t + .08, t + .27, k))), 0), think = ss(2.2, 2.5, k) * (1 - ss(2.95, 3.2, k)), nod = show * sin((k - 3) * 7) * (1 - ss(4.1, 4.4, k));
  const rest = [mix(d.at.x, h.x, .3), d.root.position.y + .62 + UP + max(0, d.s.by) + .07 * show, d.at.z + .84 + d.front + .05 * show], high = [h.x, h.y - .36 - F.top * S * .9 + .035 * nose, h.z + .83];
  f.position.set(...rest.map((v, i) => mix(v, high[i], near))); const [tx, ty, tz] = F.turn; f.rotation.set(tx - .12 * near, ty + sin(k * 3) * .1 * show, tz + sin(k * 6.5) * .07 * show * (bad ? 0 : 1)); f.scale.setScalar(S * max(.001, out) * (pop + .16 * sin(pop * Math.PI)));
  face(p, k < .7 ? 'open' : k < 2.2 ? 'bliss' : k < 3 ? 'ponder' : bad ? 'sorry' : 'grin'); if (k < .6) p.ly = -.7 * ss(0, .15, k);
  p.hx = .13 * near + .085 * nose - .09 * think + (bad ? .03 : .05) * nod; p.sq += .022 * nose; p.hz += .1 * think + (bad ? 0 : sin(k * 6.5) * .04 * show); if (bad) p.hy = sin(k * 8) * .12 * show; if (nose > 0) { p.mw = mix(p.mw, 15, nose); p.mt = mix(p.mt, -4, nose); p.mb = mix(p.mb, 7, nose); }
  p.blush = max(p.blush, bad ? 0 : .7 * ss(2.8, 3.4, k)); const W = F.hold * S + .085, q = d.body.worldToLocal(f.position.clone()); hands(p, [W - q.x, q.y - .05 - UP, q.z - .02], [W + q.x, q.y - .05 - UP, q.z - .02], e); if (k > 3 && !bad) once(d, 'l', () => { d.v.sq += 1.8; }); } };
