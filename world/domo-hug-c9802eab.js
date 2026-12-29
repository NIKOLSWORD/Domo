// A hug from somebody in the family. A felt heart floats down to him, he presses it to his chest, and then he hugs you: his arms come out of his picture and close around the page below it.
// The other way round he hugs the heart first and lets it fly. Who sent what, the words and the card on the page: hug.js. This file only shows it.
import * as T from './three-1cf3b209.js'; import { Domo } from './domo-c9802eab.js'; import { clamp, mix, ss, hex, blend } from './domo-make-5bdda191.js'; import { ball, pot, add as join, done } from './domo-place-c9802eab.js';
const { face, hands, once, long, MOVES, UP, V } = Domo.kit, { sin, cos, abs, max, min, PI, atan2, hypot } = Math;
const add = (B, g, c, ...o) => join(B, g, Array.isArray(c) ? () => c : c, ...o);

const RED = hex('#E0553C'), DEEP = hex('#B93A2B'), THREAD = hex('#FFF3E2');
/** The outline of the heart, one measure wide, and how thick its filling is at u (0: the middle, 1: the seam). */
const line = a => [sin(a) ** 3 * .5, (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 32 + .06], thick = u => .205 * (1 - u ** 2.6) ** .6;

/** A cushion of felt, sewn together from two hearts. */
function cushion() {
  const N = 26, M = 96, P = [], I = [], at = (side, i, j) => i === 0 ? side * 1 : 2 + (i === N ? 0 : side * (N - 1) * M) + (i === N ? 2 * (N - 1) * M : (i - 1) * M) + j % M;
  P.push(0, .02, thick(0), 0, .02, -thick(0)); const row = (u, k) => { for (let j = 0; j < M; j++) { const [x, y] = line(j / M * 2 * PI); P.push(x * u, .02 + (y - .02) * u, k * thick(u)); } };
  for (const k of [1, -1]) for (let i = 1; i < N; i++) row(sin(i / N * PI / 2), k); row(1, 1);
  for (const side of [0, 1]) for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = at(side, i, j), b = at(side, i + 1, j), c = at(side, i + 1, j + 1), d = at(side, i, j + 1); if (side) { I.push(a, b, c); if (i) I.push(a, c, d); } else { I.push(a, c, b); if (i) I.push(a, d, c); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}

export class Hug {
  constructor(d) {
    this.d = d; this.k = 0; this.at = V(); this.held = 0; this.wide = .44; this.turn = 0; this.lean = 0; this.soft = 0; this.press = 0;
    const g = this.g = new T.Group(), B = pot(); g.visible = false; d.scene.add(g); add(B, cushion(), p => { const u = min(1, hypot(p[0], p[1]) * 2); return blend(RED, DEEP, .55 * ss(.75, 1, u) + .12 * u); });
    // the seam: a row of stitches on both sides
    for (const s of [1, -1]) for (let i = 0; i < 27; i++) { const a = (i + .5) / 27 * 2 * PI, u = .84, [x, y] = line(a), [x2, y2] = line(a + .05), [x1, y1] = line(a - .05); if (abs(x) < .03 && y > 0) continue; add(B, ball(1, 10, 8), THREAD, [x * u, .02 + (y - .02) * u, s * (thick(u) + .003)], [0, 0, atan2(y2 - y1, x2 - x1)], [.026, .0085, .008]); }
    this.mesh = done(B, d, g, { gloss: .1, bump: .5 }); d.rays?.heed?.([g], 'hug', .3);
    const w = this.glow = new T.Sprite(new T.SpriteMaterial({ map: d.kit.soft([[0, 'rgba(255,190,130,.8)'], [.35, 'rgba(255,130,84,.36)'], [1, 'rgba(255,110,70,0)']], 128), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); w.renderOrder = 4; w.visible = false; d.scene.add(w);
  }
  hide() { this.k = 0; this.held = 0; this.g.visible = this.glow.visible = false; }
  /** After his body has moved: between his hands, or where it flies. */
  step() {
    const { d, g, glow } = this, on = this.k > .01; g.visible = on; glow.visible = on || this.shine > .01; if (!glow.visible) return;
    if (this.held > 0) { const [L, R] = d.arms, q = V().copy(L.hand).add(R.hand).multiplyScalar(.5); q.y += .035; q.z += .05; d.root.updateMatrixWorld(true); d.body.localToWorld(q); this.at.lerp(q, this.held); }
    g.position.copy(this.at); g.rotation.set(-.08 + .1 * sin(d.t * 2.2) * (1 - this.held), this.turn, this.lean); const s = this.wide * this.k, q = this.soft; g.scale.set(s * (1 - .16 * q), s * (1 + .08 * q), s * (1 + .3 * q));
    glow.position.copy(this.at).lerp(d.cam.position, .03); glow.scale.setScalar(1.25 + 1.1 * (this.shine || 0)); glow.material.opacity = min(1, .34 * this.k + .9 * (this.shine || 0)) * (d.night ? 1 : .62);
  }
  /** A small light that it leaves behind on its way. */
  trail() { const { d, at } = this, m = d.love.find(q => !q.visible); if (!m) return; m.visible = true; m.life = 0; m.max = .9; m.size = .11; m.x0 = at.x + (Math.random() - .5) * .16; m.y0 = at.y - .2; m.position.set(m.x0, m.y0, at.z - .05); m.w = Math.random() * 6; m.material.opacity = 0; m.material.rotation = (Math.random() - .5) * .5; }
}

/** Somewhere on a curve with two handles. The heart never crosses his face: it comes down beside his head, and leaves on the same side. */
export const curve = (out, A, B, C, D, t) => { const r = 1 - t; return out.set(0, 0, 0).addScaledVector(A, r * r * r).addScaledVector(B, 3 * r * r * t).addScaledVector(C, 3 * r * t * t).addScaledVector(D, t * t * t); };

/** When the heart has reached him and is part of him, in seconds. */
const IN = 3.15;
/** How near to us his hands come over the page (a part of the way from him to us), how long they are on their way there and back, and how long he holds you. */
const NEAR = .47, OUT = .66, HOLD = 3.9, BACK = .72;

/** opt.gift: somebody sent a heart. opt.page(): the part of the page below his picture, nothing when it lies beside it. opt.press(k): how firmly he holds the page at the moment. */
MOVES.hug = {
  start: (d, opt) => { d.hug.hide(); d.hug.shine = 0; }, end: (d, a) => { const H = d.hug; H.hide(); H.shine = 0; d.out?.close(); a.opt.press?.(0); d.onHug?.('end'); },
  f: (p, k, d, a) => {
    const o = a.opt, m = a.mem, H = d.hug, G = o.gift ? IN : 0, q = k - G; p.alone = 1;
    if (o.gift && k < IN + .4) {
      if (!m.from) { m.from = V(1.28, d.ceil + .45, 1); m.b = V(1.42, 1.75, 1.05); m.c = V(1.3, 1.0, 1.12); H.at.copy(m.from); H.held = 0; H.wide = .44; }
      const e = mix(clamp(k / 1.9), ss(0, 1, k / 1.9), .45), sway = sin(k * 4.2) * (1 - e) * ss(0, .3, k), to = V(d.s.px + .01, .98 + UP, 1.0), catch1 = ss(1.55, 1.9, k); H.k = ss(0, .3, k) * (1 - ss(2.72, 3.1, k)); H.turn = .5 * sin(k * 2) * (1 - e); H.lean = .3 * sway;
      if (k < 1.9) { curve(H.at, m.from, m.b, m.c, to, e); H.at.x += .13 * sway; H.held = ss(1.68, 1.9, k); if (k > (m.next || .3) && k < 1.5) { m.next = k + .17; H.trail(); } } else H.held = 1;
      face(p, k < 1.8 ? 'open' : k < 2.05 ? 'happy' : 'bliss'); p.lx = clamp((H.at.x - d.s.px) * .7, -1, 1) * (1 - catch1); p.ly = mix(clamp((H.at.y - 1.8) * .9, -.5, 1), -.5, catch1) * (1 - ss(2.0, 2.3, k)); p.hx += (-.17 * clamp((H.at.y - 1.3) / 1.4) + .06 * ss(1.4, .9, H.at.y)) * ss(0, .35, k) * (1 - catch1) + .12 * ss(2.05, 2.35, k) * (1 - ss(2.9, 3.2, k)); p.hy += .16 * p.lx;
      const lift = ss(1.0, 1.6, k), hug1 = ss(2.02, 2.4, k), off = ss(3.0, 3.3, k); hands(p, [mix(.36, .29, catch1), mix(.98, .7, hug1), mix(.74, .6, hug1)], [mix(.36, .29, catch1), mix(.98, .7, hug1), mix(.74, .6, hug1)], lift * (1 - off)); H.soft = hug1 * (.7 + .3 * sin(k * 9)); p.hz += .09 * hug1 * (1 - off); p.blush = max(p.blush || 0, .9 * hug1);
      if (k > .05) once(d, 'come', () => d.onHug?.('come')); if (k > 1.82) once(d, 'got', () => { d.v.sq += 1.9; d.hearts(3, .5); d.onHug?.('got'); }); if (k > 2.7) once(d, 'in', () => { d.onHug?.('in'); d.shine(); d.v.sq += 1.6; }); H.shine = ss(2.6, 2.85, k) * (1 - ss(2.95, 3.5, k));
    }
    if (q < 0) return;
    const T0 = .52, T1 = T0 + OUT, T2 = T1 + HOLD, T3 = T2 + BACK, END = T3 + 1.5, wide = ss(0, .3, q) * (1 - ss(T0, T0 + .3, q)), held = ss(T0 + .1, T1 + .1, q) * (1 - ss(T2, T3 - .1, q)), w = q - T1;
    if (q > .02) once(d, 'wide', () => { d.v.by = min(2.2, 2.2); d.v.sq -= 1.4; d.onHug?.('wide'); }); if (q > .26) once(d, 'near', () => d.onHug?.('near')); face(p, q < T1 - .1 ? 'grin' : q < T2 + .1 ? 'bliss' : 'grin'); p.lx = 0; hands(p, [1.06, 1.0, .34], [1.06, 1.0, .34], wide);
    // the body: a step towards you, then he leans on it and rocks
    const rock = sin(w * 1.75) * held; p.pz += .42 * held; p.bx += .1 * held; p.hx += .1 * held; p.bz += .055 * rock; p.hz += .085 * rock + .05 * held; p.px += .05 * rock; p.blush = max(p.blush || 0, .95 * held); const firm = held * (.62 + .38 * sin(w * 2.6 - .6)) * ss(-.12, .25, w); p.sq += .035 * firm;
    if (q >= T0 && q < T3) {
      const out = clamp((q - T0) / OUT), back = clamp((q - T2) / BACK), O = o.page && d.out, W = d.w, h = d.h, z = d.cam.position.z * NEAR, box = O && o.page(); a.far = 26; a.arc = 0; a.aims = a.aims || [{ to: V(), k: 0 }, { to: V(), k: 0 }]; m.out = O ? 1 : 0; if (O && box) { if (!O.on) O.open({ getBoundingClientRect: o.page }); O.place(); O.high = 1 - .92 * ss(.8, 1, out) * (1 - ss(0, .3, back)); }
      const look = m.look || (m.look = V()), edge = O && box ? 1 : 0; for (const i of [0, 1]) {
        const s = i ? 1 : -1, x = edge ? (i ? W - box.width * .085 : box.width * .085) - s * box.width * .035 * firm : W * (.5 + s * .37) - s * W * .03 * firm, y = edge ? h - (d.lip || 0) + min(box.height * .5, h * .74) + 5 * sin(w * 2.6) : h * .8; look.set(x / W * 2 - 1, 1 - y / h * 2, .5).unproject(d.cam).sub(d.cam.position); look.multiplyScalar((z - d.cam.position.z) / look.z).add(d.cam.position);
        const e = back ? 1 - ss(0, 1, back) : out, g = long(d, i, look, back ? 1 : e); if (back) { const home = d.body.localToWorld(V(s * .78, .72 + UP, .42)); g.at.lerp(home, ss(0, 1, back)); } const bow = sin(PI * (back ? 1 - back : ss(.1, 1, out))); g.at.x += s * .34 * bow * (back ? .5 : 1); g.at.y += .3 * bow; g.fast = 22;
        a.aims[i].to.set(-s * .82, -.5, .06).normalize(); a.aims[i].k = ss(.35, .95, out) * (1 - ss(.1, .8, back)); }
      if (back >= .97 || d.stopped) for (const G of d.grips) if (G) G.on = 0;
    } else if (m.out || a.far) { if (q >= T3) { m.out = 0; a.far = 0; a.aims = null; for (const G of d.grips) if (G) G.on = 0; d.out?.close(); } }
    o.press?.(q > T1 - .06 && q < T2 + .25 ? firm * (1 - ss(T2, T2 + .22, q)) : 0); if (q > T1) once(d, 'hold', () => { d.v.sq += 1.5; d.hearts(5, .7); d.onHug?.('hold'); }); for (const [i, t] of [1.25, 2.5, 3.5].entries()) if (w > t) once(d, 'h' + i, () => { d.hearts(i === 1 ? 4 : 3, .8); d.onHug?.('hum', i); });
    if (q > T2) once(d, 'go', () => d.onHug?.('go')); if (q > T3) once(d, 'back', () => { d.v.by = 2.4; d.v.sq -= 1.6; d.onHug?.('back'); }); const last = ss(T3, T3 + .3, q) * (1 - ss(END - .3, END, q)); hands(p, [.33, .6, .6], [.33, .6, .6], last); p.hz += .07 * sin(q * 5) * last; p.blush = max(p.blush, .7 * last); if (q > END) d.stop();
  } };

/** He hugs a heart, winds up and lets it fly out of the picture; then he waves after it. */
MOVES.sendhug = {
  d: 4.7, start: d => { d.hug.hide(); d.hug.shine = 0; }, end: d => { d.hug.hide(); d.hug.shine = 0; },
  f: (p, k, d, a) => {
    const H = d.hug, m = a.mem, FLY = 2.05, u = k - FLY, come = ss(.12, .55, k), squeeze = ss(.7, 1.0, k) * (1 - ss(1.45, 1.7, k)), low = ss(1.6, 1.85, k) * (1 - ss(1.93, 2.06, k)), up1 = ss(1.93, 2.1, k) * (1 - ss(2.45, 2.8, k)); p.alone = 1; H.wide = .42; H.turn = 0;
    if (k > .1) once(d, 'make', () => { d.v.sq += 1; d.onHug?.('make'); }); if (k > .95) once(d, 'love', () => { d.hearts(3, .6); d.onHug?.('hum', 0); });
    face(p, k < .7 ? 'happy' : k < 1.6 ? 'bliss' : k < 1.95 ? 'focus' : 'grin'); p.ly = k < .7 ? -.55 * come : u > 0 ? .95 * (1 - ss(1.2, 1.7, u)) : 0; p.lx = u > 0 ? .75 * (1 - ss(1.2, 1.7, u)) : 0; p.hy += .12 * ss(0, .3, u) * (1 - ss(1.2, 1.7, u)); p.blush = .85 * squeeze; p.hx += .1 * squeeze + .1 * low - .15 * ss(0, .2, u) * (1 - ss(1.2, 1.6, u)); p.hz += .1 * squeeze; p.sq += .05 * low; p.bx += .05 * low;
    hands(p, [mix(.31, .25, squeeze), mix(mix(.86, .72, squeeze), .56, low), mix(.74, .6, squeeze)], [mix(.31, .25, squeeze), mix(mix(.86, .72, squeeze), .56, low), mix(.74, .6, squeeze)], come * (1 - ss(1.95, 2.06, k))); hands(p, [.2, .82, .62], [1.12, 1.12, .5], up1); p.ry += .34 * up1; p.bz -= .06 * up1;
    if (u < 0) { H.k = come * (1 + .1 * sin(clamp((k - .12) / .5) * PI)); H.held = 1; H.soft = squeeze * (.75 + .25 * sin(k * 11)); H.lean = 0; }
    else {
      once(d, 'fly', () => { m.at = H.at.clone(); H.held = 0; d.v.by = 2.5; d.v.sq -= 2; d.onHug?.('fly'); }); const e = clamp(u / 1.3), q = .5 * e + .5 * e * e; if (!m.b) { m.b = V(m.at.x + 1.15, m.at.y - .12, 1.1); m.c = V(1.5, 1.7, 1.0); m.to = V(1.05, d.ceil + .6, .7); } curve(H.at, m.at, m.b, m.c, m.to, q); H.at.x += .08 * sin(u * 8) * ss(.2, .5, u); H.lean = -.4 * ss(0, .3, u) * (1 - ss(.5, .9, u)) - .2 * sin(u * 7); H.turn = .5 * sin(u * 5); H.soft = 0; H.k = e < 1 ? 1 : 0; if (u > (m.next || .08) && e < 1) { m.next = u + .11; H.trail(); }
      const wv = ss(.8, 1.1, u) * (1 - ss(2.25, 2.55, u)), b = sin(u * 11); hands(p, null, [1.42 + .16 * b, 1.3 - .24 * b, .08], wv); p.hz += (.085 - .02 * b) * wv; p.bz -= .045 * wv; if (u > .8) once(d, 'wave', () => d.onHug?.('wave'));
    }
  } };
