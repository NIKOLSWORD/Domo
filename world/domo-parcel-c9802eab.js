// A present from somebody in the family. It floats down to him, he shakes it by his ear and hands it down to the page, where it can be unwrapped. The other way round he pats the bow into shape and throws it off.
// Who sent what, the words and the boxes on the page: party.js and index.html (GIFTS). The boxes are those from under the Christmas tree (domo-gift.js).
import * as T from './three-1cf3b209.js'; import { Domo } from './domo-c9802eab.js'; import { clamp, mix, ss } from './domo-make-5bdda191.js'; import { done } from './domo-place-c9802eab.js'; import { box, SET } from './domo-gift-c9802eab.js'; import { Hug, curve } from './domo-hug-c9802eab.js';
const { face, hands, once, MOVES, UP, V } = Domo.kit, { sin, abs, max, PI } = Math;
const BIG = [[1.53, 1.5], [2.15, 1.32], [1.53, 1.6], [2.8, 2.6], [2.4, 2.3]], HAND = .098; // width and height: an armful each, because with shut elbows his hands come no closer together than this; from the wall of a box to the middle of his hand

export class Parcel {
  constructor(d) { this.d = d; this.all = []; this.at = V(); this.k = 0; this.turn = 0; this.lean = 0; this.tip = 0; this.soft = 0; this.w = .25; this.h = .2; this.z = .82; this.g = new T.Group(); this.g.visible = false; d.scene.add(this.g); d.rays?.heed?.([this.g], 'parcel', .3); }
  /** The box with this paper. */
  take(i) {
    i = SET[i] ? i : 0; const { d } = this, is = SET[i], [s, u] = BIG[i]; if (!this.all[i]) { const o = this.all[i] = new T.Group(), lid = new T.Group(), [b, l] = box(d.kit, is); o.scale.set(s, u, s); o.position.y = -u * (is.h + .03); lid.position.y = 2 * is.h; o.add(lid); this.g.add(o); done(b, d, o, { gloss: .22, bump: .12 }); done(l, d, lid, { gloss: .22, bump: .12 }); }
    this.all.forEach((o, j) => { if (o) o.visible = j === i; }); this.w = is.w * s; this.h = is.h * u; this.z = .61 + is.d * s; }
  hide() { this.k = 0; this.g.visible = false; }
  step() { const { g, k, soft: q } = this; g.visible = k > .01; if (!g.visible) return; g.position.copy(this.at); g.rotation.set(this.tip, this.turn, this.lean); g.scale.set(k * (1 + .07 * q), k * (1 - .1 * q), k * (1 + .07 * q)); }
  /** Small hearts on its way. */
  trail() { Hug.prototype.trail.call(this); }
}

/** Both hands on its walls: x to the side, y how high, z how far in front of him; `gap` before they close. */
const grip = (p, w, x, y, z, gap, k) => hands(p, [w + HAND + gap - x, y - UP, z], [w + HAND + gap + x, y - UP, z], k);
const GOT = 1.85, GO = 4.05, burst = (k, t) => ss(t, t + .05, k) * (1 - ss(t + .2, t + .27, k));

/** opt.box: its paper. */
MOVES.bringbox = {
  d: 5.7, start: (d, o) => { d.parcel.hide(); d.parcel.take(o.box); }, end: (d, a) => { d.parcel.hide(); if (!a.mem.down) d.onParcel?.('down'); d.onParcel?.('end'); },
  f(p, k, d, a) {
    const H = d.parcel, m = a.mem, F = d.front, w = H.w; p.alone = 1; if (!m.from) { m.from = V(1.28, d.ceil + .45, 1); m.b = V(1.42, 1.75, 1.05); m.c = V(1.3, 1.05, 1.12); }
    const ear = ss(2.3, 2.52, k) * (1 - ss(3.12, 3.34, k)), q = burst(k, 2.56) + burst(k, 2.86), r = sin(k * 43) * q, show = ss(3.4, 3.72, k), low = ss(GO - .26, GO - .04, k) * (1 - ss(GO, GO + .2, k)), x = -.05 * ear + .05 * r, y = mix(.6, .72, ear) + .08 * show + .1 * low, here = d.body.localToWorld(V(x, y, H.z + F + .2 * show));
    const t = clamp(k / GOT), e = mix(t, ss(0, 1, t), .45), sway = sin(k * 3.7) * (1 - e) * ss(0, .3, k), near = ss(GOT - .3, GOT, k), away = ss(GO, GO + .2, k); H.k = ss(0, .3, k); H.soft = max(0, 1 - abs(k - GOT - .06) / .12); H.tip = .2 * r * .4;
    if (k < GOT) { curve(H.at, m.from, m.b, m.c, here, e); H.at.x += .14 * sway; H.turn = .7 * sin(k * 1.7) * (1 - e) - .12 * e; H.lean = .28 * sway; if (k > (m.next || .3) && k < 1.4) { m.next = k + .19; H.trail(); } }
    else if (k < GO) { H.at.copy(here); H.turn = -.12; H.lean = -.12 * ear + .16 * r; m.last = here; }
    else { const u = clamp((k - GO) / .62), v = m.last || here; H.at.set(v.x, v.y + .32 * 4 * u * (1 - u) - 1.75 * u * u, v.z + .42 * u); H.turn = -.12 + .5 * u; H.lean = .1 * u; H.tip = .5 * u; if (u >= 1) H.k = 0; }
    // his eyes are on it
    const look = clamp((H.at.x - d.s.px) * .7, -1, 1), up = clamp((H.at.y - 1.8) * .9, -.55, 1), eye = k < GO + .45 ? 1 - .7 * ear : 0; p.lx = look * eye; p.ly = up * eye * (1 - show * .8); p.hx += (-.17 * clamp((H.at.y - 1.3) / 1.4)) * ss(0, .35, k) * (1 - near) + .1 * near * (1 - show) + .16 * ss(GO + .05, GO + .3, k) * (1 - ss(GO + .7, GO + 1, k)); p.hy += .16 * p.lx * (1 - near);
    face(p, k < GOT - .15 ? 'open' : k < 2.3 ? 'happy' : k < 3.3 ? 'focus' : k < 3.5 ? 'wide' : 'grin'); p.hz += .18 * ear + .03 * r; p.blush = max(p.blush || 0, .6 * near); p.bx += .07 * show * (1 - away);
    grip(p, w, k < GOT ? 0 : x, k < GOT ? mix(.98, .6, near) : y, .8 + .2 * show, .16 * (1 - ss(GOT - .16, GOT + .02, k)), ss(.95, 1.5, k) * (1 - away));
    // and then he is as glad as if it were his
    const joy = ss(GO + .34, GO + .55, k) * (1 - ss(5.3, 5.65, k)), b = sin((k - GO) * 13); hands(p, [.52, 1.12 + .07 * b, .34], [.52, 1.12 - .07 * b, .34], joy); p.by += .06 * abs(sin((k - GO) * 7)) * joy; p.hz += .05 * b * joy;
    if (k > .05) once(d, 'come', () => d.onParcel?.('come')); if (k > GOT - .02) once(d, 'got', () => { d.v.sq += 2; d.v.by -= .4; d.onParcel?.('got'); }); for (const [i, s] of [2.56, 2.86].entries()) if (k > s) once(d, 'r' + i, () => d.onParcel?.('rattle')); if (k > 3.42) once(d, 'show', () => d.onParcel?.('show')); if (k > GO) once(d, 'go', () => { d.v.sq -= 1.4; d.onParcel?.('go'); }); if (k > GO + .52) once(d, 'down', () => { m.down = 1; d.onParcel?.('down'); d.hearts(4, .7); });
  } };

/** opt.box: its paper. He pats the bow, swings back and throws it out of the picture; then he waves after it. */
const FLY = 2.35;
MOVES.sendbox = {
  d: 5, start: (d, o) => { d.parcel.hide(); d.parcel.take(o.box); }, end: d => { d.parcel.hide(); d.onParcel?.('end'); },
  f(p, k, d, a) {
    const H = d.parcel, m = a.mem, F = d.front, w = H.w, u = k - FLY, come = ss(.12, .5, k), pat = max(0, 1 - abs(k - 1.12) / .14) + max(0, 1 - abs(k - 1.5) / .14), low = ss(1.82, 2.1, k) * (1 - ss(FLY - .1, FLY + .03, k)), up = ss(FLY - .12, FLY + .05, k) * (1 - ss(FLY + .4, FLY + .75, k)), y = mix(.6, .42, low) + .22 * ss(FLY - .1, FLY, k); p.alone = 1;
    face(p, k < .7 ? 'happy' : k < 1.8 ? 'focus' : k < FLY ? 'wide' : 'grin'); p.ly = u < 0 ? -.55 * come : .95 * (1 - ss(1.2, 1.7, u)); p.lx = u > 0 ? .75 * (1 - ss(1.2, 1.7, u)) : 0; p.hy += .12 * ss(0, .3, u) * (1 - ss(1.2, 1.7, u)); p.hx += .1 * come * (1 - ss(FLY - .2, FLY, k)) + .1 * low - .15 * ss(0, .2, u) * (1 - ss(1.2, 1.6, u)); p.sq += .05 * low; p.bx += .05 * low; p.hz += .05 * sin(k * 9) * ss(.9, 1, k) * (1 - ss(1.65, 1.8, k)); p.blush = max(p.blush || 0, .5 * come);
    grip(p, w, 0, y, .8, 0, come * (1 - up)); { const T2 = V(w * .5, y - UP + H.h + .17 - .07 * pat, .84), q = ss(.85, 1.02, k) * (1 - ss(1.66, 1.84, k)); if (q > 0) hands(p, null, [T2.x, T2.y, T2.z], q); } hands(p, [w + .3, .92, .62], [w + .3, .92, .62], up);
    if (u < 0) { H.at.copy(d.body.localToWorld(V(0, y, H.z + F))); H.k = ss(.18, .5, k) * (1 + .12 * sin(clamp((k - .2) / .5) * PI)); H.soft = pat; H.turn = -.12 + .5 * (1 - ss(.15, .6, k)); H.lean = 0; H.tip = 0; }
    else { once(d, 'fly', () => { m.at = H.at.clone(); d.v.by = 2.5; d.v.sq -= 2; d.onParcel?.('fly'); }); const e = clamp(u / 1.25), q = .5 * e + .5 * e * e; if (!m.b) { m.b = V(m.at.x + 1.15, m.at.y - .05, 1.15); m.c = V(1.5, 1.7, 1.05); m.to = V(1.05, d.ceil + .7, .7); } curve(H.at, m.at, m.b, m.c, m.to, q); H.at.x += .07 * sin(u * 8) * ss(.2, .5, u); H.turn = -.12 + 3.4 * u; H.lean = -.3 * ss(0, .3, u); H.tip = .12 * sin(u * 6); H.soft = 0; H.k = e < 1 ? 1 - .15 * e : 0; if (u > (m.next || .08) && e < 1) { m.next = u + .11; H.trail(); }
      const wv = ss(.8, 1.1, u) * (1 - ss(2.25, 2.55, u)), b = sin(u * 11); hands(p, null, [1.42 + .16 * b, 1.3 - .24 * b, .08], wv); p.hz += (.085 - .02 * b) * wv; p.bz -= .045 * wv; if (u > .8) once(d, 'wave', () => d.onParcel?.('wave')); }
    if (k > .14) once(d, 'make', () => { d.v.sq += .8; d.onParcel?.('make'); }); for (const [i, s] of [1.1, 1.48].entries()) if (k > s) once(d, 'p' + i, () => { d.v.sq += .5; d.onParcel?.('pat'); });
  } };
