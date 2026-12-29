// The way to work on his glass: for a few seconds his smile makes room for the minutes. When he has time for it he plays that he drives there.
import * as T from './three-1cf3b209.js'; import { Domo, kit } from './domo-dbdb4241.js'; import { clamp, mix, ss, hex } from './domo-make-5bdda191.js'; import { pot, add as join, done, stickG } from './domo-place-dbdb4241.js';
const { face, hands, once, MOVES, UP } = Domo.kit, { sin, cos, abs, max, min, floor, PI } = Math, CREAM = '#FEF1D7', WARM = '#FA8427', SHINE = 'rgba(255,145,90,.72)', X = 262, Y = 176;
const add = (B, g, c, ...o) => join(B, g, Array.isArray(c) ? () => c : c, ...o), wave = (k, a, b, r = .3) => ss(a, a + r, k) * (1 - ss(b - r, b, k));

// ---------- small pictures, drawn like his smile: glowing lines on dark glass ----------
const path = (c, L, close) => { c.beginPath(); L.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (close) c.closePath(); };
/** A car seen from the side, `s` wide, standing on its wheels at x, y; it drives to the right. */
const car = (c, x, y, s, color = WARM, stop = 0) => { const u = s / 64; c.save(); c.translate(x, y); c.scale(u, u); c.fillStyle = color; c.beginPath(); c.moveTo(-32, -10); c.bezierCurveTo(-32, -21, -27, -23, -19, -24); c.bezierCurveTo(-13, -38, -8, -40, 3, -40); c.bezierCurveTo(13, -40, 17, -34, 21, -24); c.bezierCurveTo(30, -22, 32, -19, 32, -10); c.quadraticCurveTo(32, -5, 27, -5); c.lineTo(-27, -5); c.quadraticCurveTo(-32, -5, -32, -10); c.fill(); c.fillStyle = '#3A1735'; path(c, [[-13, -25], [-8, -34], [0, -34], [0, -25]], 1); c.fill(); path(c, [[5, -25], [5, -34], [10, -33], [15, -25]], 1); c.fill(); for (const k of [-16, 16]) { c.fillStyle = CREAM; c.beginPath(); c.arc(k, -5, 7.5, 0, 7); c.fill(); c.fillStyle = '#3A1735'; c.beginPath(); c.arc(k, -5, 3, 0, 7); c.fill(); } if (stop) { c.fillStyle = '#FF5A4A'; c.beginPath(); c.arc(-31, -14, 4 * stop, 0, 7); c.fill(); } c.restore(); };
const SIGN = {
  home: c => { path(c, [[-17, -1], [0, -17], [17, -1]]); c.stroke(); path(c, [[-12, 0], [-12, 15], [12, 15], [12, 0]]); c.stroke(); },
  work: c => { c.beginPath(); c.roundRect(-18, -9, 36, 25, 6); c.stroke(); path(c, [[-7, -9], [-7, -16], [7, -16], [7, -9]]); c.stroke(); path(c, [[-18, 2], [18, 2]]); c.stroke(); },
  '': c => { c.beginPath(); c.arc(0, -5, 12, PI * .86, PI * 2.14); c.lineTo(0, 17); c.closePath(); c.stroke(); c.beginPath(); c.arc(0, -5, 3.5, 0, 7); c.fill(); } };
const sign = (c, what, x, y, k = 1) => { c.save(); c.translate(x, y); c.scale(k, k); c.lineWidth = 5; c.strokeStyle = c.fillStyle = CREAM; (SIGN[what] || SIGN[''])(c); c.restore(); };

/** What his glass shows instead of his face. `a` is how far it has turned: 0 his smile, 1 the picture; in between it closes to a line, like an eye. */
export class Dial {
  constructor(d) { this.d = d; this.a = 0; this.till = -9; this.q = null; this.lap = 0; }
  /** The minutes, for so many seconds; `drive`: until then he sees the road. */
  show(q, sec, drive = 0) { const t = this.d.t; this.q = q; this.with = this.d.act; this.from = t; this.till = t + sec; this.turn = t + drive; this.lap = 0; this.d.dirty = true; }
  /** The minutes are still being looked up: the road goes on for that long. */
  hold(dt) { this.from += dt; this.turn += dt; this.till += dt; this.lap += dt; }
  end() { this.till = min(this.till, this.d.t + .34); }
  get on() { return this.d.t < this.till; }
  key() { const t = this.d.t, act = this.d.act; if (act && act !== this.with && act.name !== 'road') this.end(); if (!this.q || t > this.till) { this.a = 0; return ''; } this.a = min(ss(0, .34, t - this.from), 1 - ss(0, .34, t - this.till + .34)); return 'd' + (this.d.calm && this.a === 1 ? 'x' + (t < this.turn) : t * 30 | 0); }
  draw(c) { if (this.d.t < this.turn) this.road(c); else this.time(c); c.shadowBlur = 0; }
  /** A bend to the left, one to the right; the wheel, the road and his body follow the same line. */
  bend(t = this.d.t - this.from) { return sin((t + this.lap - .5) * PI) * ss(.35, .8, t) * (1 - ss(3.2, 3.7, t)); }
  road(c) {
    const t = this.d.t - this.from, b = this.bend(), fast = ss(.3, 1, t) * (1 - ss(3.45, 4, t)), run = this.run = (this.run || 0) + min(.05, max(0, this.d.t - (this.was || 0))) * 5.2 * fast; this.was = this.d.t; const hy = 136, far = X + b * 92, at = (u, k) => { const v = u * u; return [mix(far, X + k * 236, v) + b * 34 * u * (1 - u), mix(hy, 330, v)]; };
    c.save(); c.beginPath(); c.roundRect(48, 30, 428, 292, 120); c.clip(); c.lineCap = 'round';
    c.strokeStyle = 'rgba(254,241,215,.42)'; c.lineWidth = 5; c.beginPath(); c.moveTo(40, hy + 2); c.quadraticCurveTo(120 - b * 26, hy - 44, 196 - b * 26, hy); c.quadraticCurveTo(290 - b * 26, hy - 66, 372 - b * 26, hy); c.quadraticCurveTo(430 - b * 26, hy - 32, 490, hy + 2); c.stroke(); // hills
    c.strokeStyle = CREAM; c.shadowColor = SHINE; c.shadowBlur = 20; for (const k of [-1, 1]) { c.lineWidth = 9; c.beginPath(); for (let i = 0; i <= 12; i++) { const q = at(.12 + i / 12 * .92, k); i ? c.lineTo(...q) : c.moveTo(...q); } c.stroke(); }
    c.shadowBlur = 0; c.fillStyle = WARM; for (let i = 0; i < 5; i++) { const z = ((i + run) % 5) / 5, u = .14 + z * .9, w = 3 + 13 * u * u, p = at(u, 0), q = at(min(1.06, u + .1), 0); path(c, [[p[0] - w * .6, p[1]], [p[0] + w * .6, p[1]], [q[0] + w, q[1]], [q[0] - w, q[1]]], 1); c.fill(); }
    c.fillStyle = 'rgba(254,241,215,.8)'; for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { const z = ((i + run * .6 + (k > 0 ? .5 : 0)) % 3) / 3, u = .16 + z * .92, p = at(u, k * 1.34), s = 5 + 40 * u * u; c.beginPath(); c.moveTo(p[0] - s * .42, p[1]); c.lineTo(p[0], p[1] - s * 1.5); c.lineTo(p[0] + s * .42, p[1]); c.fill(); } // little firs beside the road
    // his own car, seen from behind
    const cx = X + 66 + b * 34, cy = 268 - abs(sin((t + this.lap) * 11)) * 4 * fast + 5 * wave(t, 3.45, 4.1, .2); c.translate(cx, cy); c.rotate(b * .07); c.fillStyle = '#4A1F42'; for (const k of [-1, 1]) { c.beginPath(); c.roundRect(k * 42 - 11, 4, 22, 24, 7); c.fill(); } c.fillStyle = WARM; c.shadowColor = SHINE; c.shadowBlur = 22; c.beginPath(); c.moveTo(-60, 16); c.bezierCurveTo(-66, -18, -54, -24, -44, -26); c.bezierCurveTo(-38, -52, -34, -58, -22, -58); c.lineTo(22, -58); c.bezierCurveTo(34, -58, 38, -52, 44, -26); c.bezierCurveTo(54, -24, 66, -18, 60, 16); c.closePath(); c.fill(); c.shadowBlur = 0; c.fillStyle = '#3A1735'; c.beginPath(); c.roundRect(-31, -50, 62, 24, 9); c.fill(); const stop = ss(3.35, 3.5, t); for (const k of [-1, 1]) { c.fillStyle = '#7A2338'; c.beginPath(); c.arc(k * 45, -7, 10, 0, 7); c.fill(); c.fillStyle = stop ? '#FF6A58' : '#E8453C'; c.shadowColor = '#FF5442'; c.shadowBlur = 24 * stop; c.beginPath(); c.arc(k * 45, -7, 7 + 2.5 * stop, 0, 7); c.fill(); c.shadowBlur = 0; } c.fillStyle = CREAM; c.beginPath(); c.roundRect(-15, -4, 30, 11, 4); c.fill(); c.restore();
  }
  time(c) {
    const { min: m, late, to, ru } = this.q, t = this.d.t - this.turn, pop = this.d.calm ? 1 : 1 + .16 * sin(ss(0, .4, t) * PI) * (1 - ss(.3, .7, t)), long = m > 99, n = long ? floor(m / 60) + ':' + String(m % 60).padStart(2, '0') : String(m), unit = long ? ru ? 'ч' : 'h' : ru ? 'мин' : 'min'; let z = long ? 128 : 172, w, u; const big = () => { c.font = `700 ${z}px Onest, sans-serif`; return c.measureText(n).width; }, small = () => { c.font = `640 ${z * .37}px Onest, sans-serif`; return c.measureText(unit).width; };
    c.textAlign = 'left'; c.textBaseline = 'alphabetic'; for (w = big(), u = small(); w + u + 16 > 366; w = big(), u = small()) z -= 6; c.save(); c.translate(X, 142); c.scale(pop, pop); c.translate(-X, -142); const x0 = X - (w + 14 + u) / 2, y0 = 142 + z * .355; c.fillStyle = CREAM; c.shadowColor = SHINE; for (const b of [33, 0]) { c.shadowBlur = b; big(); c.fillText(n, x0, y0); small(); c.fillText(unit, x0 + w + 14, y0); } c.restore();
    // the way below it: from here to there, and how far the car has come; with much traffic it is not alone
    const a = 122, b = 402, y = 268, end = this.till - this.turn, k = this.d.calm ? .5 : late ? ss(0, end, t) * .34 + .06 : ss(.2, max(1.4, end - .7), t), x = mix(a + 52, b - 54, k), from = to === 'work' ? 'home' : to === 'home' ? 'work' : 'home'; c.shadowColor = SHINE; c.shadowBlur = 10; sign(c, from, a, y - 10); sign(c, to, b, y - 10, 1 + (k > .97 ? .22 * sin(clamp((t - end + .7) / .4) * PI) : 0)); c.shadowBlur = 0; c.strokeStyle = 'rgba(254,241,215,.6)'; c.lineWidth = 4.5; c.setLineDash([2, 13]); c.beginPath(); c.moveTo(a + 34, y + 6); c.lineTo(b - 34, y + 6); c.stroke(); c.setLineDash([]);
    if (late) for (let i = 2; i > 0; i--) car(c, min(b - 50, x + i * 58), y + 5, 50, '#E7D3BE', 1); const hop = this.d.calm ? 0 : abs(sin(t * 9)) * 2.4 * (k < .97 ? 1 : 0); car(c, x, y + 5 - hop, 56, WARM, late ? 1 : 0);
  }
}

// ---------- he drives there: a steering wheel, bends, "meep meep", and then his glass says how long it takes ----------
const wheel = d => (d.hob || (d.hob = {})).wheel || (d.hob.wheel = (() => {
  const g = new T.Group(), B = pot(), rim = hex('#5A2B4B'), warm = hex('#F0852E'), cream = hex('#F8ECDB'), R = .25; add(B, new T.TorusGeometry(R, .037, 16, 72), ([x, y]) => { const a = Math.atan2(y, x), top = abs(a - PI / 2) < .13; return top ? warm : rim; });
  for (const a of [PI * 1.5, PI * .04, PI * .96]) add(B, stickG(.03, .024, R - .05, 14), cream, [cos(a) * .045, sin(a) * .045, 0], [0, 0, a - PI / 2]);
  const hub = kit.rbox(.088, .07, .032, .03); add(B, hub, cream, [0, 0, .004]); // the horn, with a little house on it
  const S = new T.Shape(); S.moveTo(-.03, -.03); S.lineTo(.03, -.03); S.lineTo(.03, .008); S.lineTo(.043, .008); S.lineTo(0, .046); S.lineTo(-.043, .008); S.lineTo(-.03, .008); for (const k of [1, -1]) add(B, new T.ExtrudeGeometry(S, { depth: .004, bevelEnabled: true, bevelSize: .004, bevelThickness: .003, bevelSegments: 2 }), warm, [0, 0, k > 0 ? .035 : -.03], [0, k > 0 ? 0 : PI, 0]);
  done(B, d, g, { gloss: .3 }); g.visible = false; d.body.add(g); return g; })());
MOVES.road = {
  d: 9.2, long: .1, hobby: 1, start(d, o) { d.idle = null; d.dial?.show(o, 8.7, 4.05); }, end(d) { wheel(d).visible = false; d.dial?.end(); },
  f(p, k, d, a) {
    const g = wheel(d), o = a.opt, m = a.mem, D = d.dial, dt = d.t - (m.t || d.t); m.t = d.t; if (o.wait && k > 2.2) { a.t0 += dt; D?.hold(dt); k = d.t - a.t0; } // no answer yet: one more bend, and another one
    if (o.lost && !m.lost) { m.lost = 1; a.d = 6.9; if (D) D.till = D.turn; } // and none to come: he brakes, and his face is back
    const j = k + (D ? D.lap : 0), late = o.late, b = D ? D.bend(k) : 0, e = ss(.05, .35, k) * (1 - ss(4.05, 4.4, k)), run = ss(.35, .8, k) * (1 - ss(3.4, 3.8, k)), stop = wave(k, 3.4, 4.2, .28), horn = max(wave(k, 2.45, 2.66, .08), wave(k, 2.7, 2.98, .08)), out = o.lost ? 0 : ss(4.1, 4.5, k) * (1 - ss(8.3, 8.8, k)), z = .8 + d.front, y = .63, R = .25, turn = -b * .75, tilt = .5, l = b * (d.sky?.umb?.visible ? .5 : 1); // in the rain he drives carefully: the umbrella stands right beside his head
    face(p, k > 8.4 ? 'grin' : 'happy'); // behind the glass he smiles all the way
    p.bz -= l * .075; p.hz -= l * .085; p.px += l * .05; p.yaw += l * .1; p.by += abs(sin(j * 10.5)) * .022 * run; p.sq += sin(j * 21) * .008 * run - .045 * horn; p.bx += .13 * stop - .05 * wave(k, .4, 1.1, .3); p.hx += .1 * stop - .04 * wave(k, .4, 1.1, .3);
    const in_ = ss(0, .3, k), k1 = (in_ + .14 * sin(in_ * PI)) * (1 - ss(4.02, 4.3, k)); g.visible = k1 > .01; g.scale.setScalar(max(.001, k1)); g.position.set(0, y + .012 * sin(j * 21) * run, z); g.rotation.set(tilt, 0, turn, 'XYZ');
    const at = s => [R * cos(turn), y + s * R * sin(turn) * cos(tilt) - UP - .02, z + s * R * sin(turn) * sin(tilt) - .035]; hands(p, at(-1), horn > .1 ? [mix(R, .03, horn), y - UP + .02, z - .05] : at(1), e); p.palm = 0;
    if (out) { hands(p, [.74, .7, .34], [.74, .7, .34], out); p.hx += .05 * out; p.hz += (late ? .07 : .035) * sin((k - 4.2) * 2.4) * out; p.by += .05 * sin(ss(4.1, 4.6, k) * PI); }
    if (o.lost && k > 4.05) { const s = ss(4.1, 4.42, k) * (1 - ss(6.2, 6.7, k)), up = ss(4.1, 4.4, k) * (1 - ss(4.75, 5.15, k)); face(p, 'sorry', ss(4.05, 4.2, k)); hands(p, [.98, .66, .5], [.98, .66, .5], s); p.palm = .9 * s; p.by += .045 * up; p.sq -= .03 * up; p.hz += .13 * s; p.hx -= .05 * s; } // both palms up: who knows
    const n = floor((j - .55) / .7); if (n >= 0 && run > .5) once(d, 'puff' + n, () => d.puff(2, { size: .24, max: 1.5 })); if (k > 4.1) once(d, 'there', () => { d.v.sq += 1.5; if (!o.lost) d.shine(); d.onRoad?.(o); }); if (k > 8.5) once(d, 'nod', () => { d.v.hx += 1.4; });
  } };
