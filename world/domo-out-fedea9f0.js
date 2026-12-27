// What comes out of the picture. His view ends where the page begins, but his hand does not have to: this part of him is drawn once more, on a clear sheet that lies above the page,
// through the same eye as everything else. So both fit together without a seam, and the hand throws a soft shadow on the page below it.
import * as T from './three-1cf3b209.js'; import { Domo } from './domo-fedea9f0.js'; import { clamp, mix, ss } from './domo-make-5bdda191.js';
const { face, long, MOVES, V } = Domo.kit, { sin, cos, min, max, round, tan, PI } = Math, ROOM = 48, LAYER = 2;
/** How near to us the hand comes over the page (a part of the way from him to us), how long it is on its way there, how long it holds still, and how long it takes back. */
const NEAR = .36, OUT = .54, TAKE = .1, BACK = .66;

export class Out {
  constructor(d) { this.d = d; this.on = 0; this.high = 1; this.fly = new Map(); }
  /** page: what he reaches over, an element of the page. */
  open(page) {
    if (!page) return; this.page = page; if (!this.sheet) { const c = this.sheet = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'position:fixed;pointer-events:none;z-index:23;display:none'; this.ink = c.getContext('2d'); }
    if (!this.sheet.isConnected) document.body.append(this.sheet); this.on = 1; this.place();
  }
  /** Where the page lies, seen from his view, and how fine the sheet has to be. */
  place() {
    const d = this.d, r = this.page.getBoundingClientRect(), v = d.canvas.getBoundingClientRect(), k = min(2.5, d.r.getPixelRatio()), w = round(r.width * k), h = round(r.height * k), s = this.sheet; this.x = r.left - v.left; this.y = r.top - v.top; this.w = r.width; this.h = r.height; this.k = k;
    if (s.width !== w || s.height !== h) { s.width = w; s.height = h; } Object.assign(s.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  }
  /** A place on the page, given in the dots of his view, as a place in his world: so near to us. */
  at(px, py, z) { const d = this.d, c = d.cam.position, q = V(px / d.w * 2 - 1, 1 - py / d.h * 2, .5).unproject(d.cam).sub(c); return q.multiplyScalar((z - c.z) / q.z).add(c); }
  /** How many dots of the page one measure of his world is there. */
  dots(z) { const d = this.d; return d.h / (2 * tan(d.cam.fov * PI / 360) * (d.cam.position.z - z)); }
  close() { if (!this.on) return; this.on = 0; this.fly.clear(); this.ink.clearRect(0, 0, this.sheet.width, this.sheet.height); this.sheet.style.display = 'none'; }
  /** Something that flies from the page into his view: how large it is there. As long as a part of it is over the page it is drawn here as well. */
  take(g, r, page) { this.fly.set(g, r); this.open(page); }
  /** Before every picture of his view: the arm and what it holds, or what flies, alone, as they lie over the page. Then his own view is drawn as always, on the same canvas. */
  draw() {
    const act = this.d.act, hug = act?.name === 'hug' && act.mem.out, hand = hug || act?.name === 'eat' && act.opt.over && !act.mem.got, parts = hand ? [...this.d.arms.flatMap(a => [a.g, a.end, a.tube]), ...hug ? [] : [this.d.P.food]] : [], spots = [], u = this.v || (this.v = V());
    for (const [g, r] of this.fly) { u.copy(g.position).project(this.d.cam); const x = (u.x + 1) / 2 * this.d.w, y = (1 - u.y) / 2 * this.d.h, n = r * g.scale.x * this.dots(g.position.z); if (!g.visible || y + n < this.y || x + n < this.x) this.fly.delete(g); else { parts.push(g); spots.push([x - n, x + n]); } }
    if (!parts.length) return this.close(); const d = this.d, { r, cam, scene } = d, { ink: X, sheet: s, k } = this, W = d.w, H = d.h, m = this.y > H * .5 ? [0, ROOM] : [ROOM, 0]; /* a little more than the page shows, or the shadow would be cut at the edge */
    for (const g of parts) g?.traverse(o => o.layers.enable(LAYER)); cam.layers.set(LAYER); cam.setViewOffset(W, H, this.x - m[0], this.y - m[1], W, H); r.render(scene, cam); cam.clearViewOffset(); cam.layers.set(0); for (const g of parts) g?.traverse(o => o.layers.disable(LAYER));
    const c = d.canvas, q = c.width / W, h = min(H, this.h + m[1]), v = u; let a = 1e9, b = -1e9; /* only the strip where something is: a shadow costs a phone something */ for (const [x0, x1] of spots) { a = min(a, x0 - this.x + m[0]); b = max(b, x1 - this.x + m[0]); } if (hand) for (const o of d.arms) if (d.grips[o.k < 0 ? 0 : 1]?.k > .01) for (const e of [o.s, o.hand]) { const x = (d.body.localToWorld(v.copy(e)).project(cam).x + 1) / 2 * W - this.x + m[0]; a = min(a, x); b = max(b, x); } a = max(0, a - 95); const w = min(W, this.w + m[0], b + 95) - a; X.clearRect(0, 0, s.width, s.height); const f = this.high; /* 1: high above the page, 0: it touches it */ X.shadowColor = `rgba(66,34,52,${mix(.36, .24, f)})`; X.shadowBlur = mix(7, 24, f) * k; X.shadowOffsetX = mix(2, 9, f) * k; X.shadowOffsetY = mix(5, 26, f) * k; if (w > 0) X.drawImage(c, a * q, 0, w * q, h * q, (a - m[0]) * k, -m[1] * k, w * k, h * k); if (s.style.display) s.style.display = '';
  }
}

/** The snack lies on the page below his view. The hand comes out of the picture and over the edge, takes it from there and brings it back to him; then he eats as always. a.opt.over() tells where it lies at the moment. */
MOVES.eat.shelf = (p, d, a, got) => {
  const m = a.mem, O = d.out, at = a.opt.over(), F = d.F?.[a.opt.food]?.is, home = () => { O.close(); m.got = 1; a.t0 = d.t; a.far = a.arc = 0; a.aim = null; for (const G of d.grips) if (G) G.on = 0; }; if (at === false) return home(); /* the visit ended meanwhile: he has it with him and eats it there */ a.t0 = d.t; m.f = (m.f || 0) + (d.beat || 0); const k = m.f;
  if (at) { m.z = d.cam.position.z * NEAR; m.to = O.at(at.x, at.y, m.z); m.size = at.size; if (!O.on) O.open(a.opt.page); O.place(); } if (!m.to || !O.on || k > 9) return home(); if (m.i === undefined) m.i = m.to.x > d.s.px ? 1 : 0; a.far = 26; a.arc = .045; const s = m.i ? 1 : -1, G0 = d.grips[m.i], was = {}; for (const h of ['L', 'R']) for (const c of 'xyz') was[h + c] = p[h + c];
  if (!m.at) { const q = clamp(k / OUT), e = ss(0, .22, k), G = long(d, m.i, m.to, q); const w = ss(.25, 1, q); const side = O.y < d.h - 2; /* the page lies beside his view, on a phone held sideways: there he reaches straight across */ G.at.y += (side ? .1 : .4) * sin(PI * w) * (1 - w * .5); /* first towards us, then down on it */ a.aim = { i: m.i, to: (side ? V(.86 * s, -.46, .22) : V(-.1 * s, -1, .12)).normalize(), k: ss(.15, .7, q) }; O.high = 1 - ss(.72, 1, k / OUT); face(p, 'open', e); p.lx = .55 * s * e; p.ly = -.9 * e; p.hx += .2 * e; p.hy += .16 * s * e; p.bx += .1 * e; p.bz -= .05 * s * e;
    if (k > OUT + TAKE && got) { m.at = k; a.opt.got?.(); d.onFetch?.(m.to.x); m.from = m.to.clone(); } return; }
  const u = clamp((k - m.at) / BACK), q = u < 1 ? ss(0, 1, u) * .35 + (1 - (1 - u) ** 2.4) * .65 : 1, to = m.from; m.got = 1; MOVES.eat.f(p, .34, d, a); const f = d.P.food, rest = f.position.clone(), h = d.body.localToWorld(V(s * p[m.i ? 'Rx' : 'Lx'], p[m.i ? 'Ry' : 'Ly'], p[m.i ? 'Rz' : 'Lz'])).sub(rest), o = m.i ? 'L' : 'R', small = clamp((m.size || 58) * .94 / (2.24 * (F?.top || .25) * O.dots(m.z)), .3, 1.5); a.aim.k = 1 - ss(.15, .85, u); O.high = ss(0, .35, u);
  f.position.set(mix(to.x, rest.x, q), mix(to.y, rest.y, q) + .3 * sin(PI * q), mix(to.z, rest.z, q)); f.rotation.z += .4 * s * sin(PI * q); f.scale.multiplyScalar(mix(small, 1, q)); if (G0) { G0.k = G0.on = 1; h.x *= mix(.3, 1, q); h.y *= mix(.6, 1, q); h.z = mix(-.14, h.z, q); (G0.at || (G0.at = V())).copy(f.position).add(h); }
  for (const c of 'xyz') p[o + c] = mix(was[o + c], p[o + c], ss(.55, 1, u)); p.lx = .45 * s * (1 - q); p.ly = mix(-.9, p.ly, q); p.hx += .12 * (1 - q); p.hy += .14 * s * (1 - q); p.bx += .06 * (1 - q); p.bz -= .04 * s * (1 - q);
  if (u < 1) m.got = 0; else { a.t0 = d.t - .34; a.far = 0; a.arc = 0; a.aim = null; if (G0) G0.on = 0; d.v.sq += 1; O.close(); }
};
