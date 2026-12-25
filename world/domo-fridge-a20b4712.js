// The family's fridge. When somebody leaves a note it drops out of the sky beside Domo, with the notes on its door, and after a while he pushes it away again.
import * as T from './three-1cf3b209.js'; import { Domo } from './domo-a20b4712.js'; import { clamp, mix, ss, hex } from './domo-make-2035624a.js'; import { pot, add, done, ball, stickG, tube, drape, snowAt } from './domo-place-a20b4712.js';
const { face, hands, once, MOVES, UP, V } = Domo.kit, { sin, cos, abs, max, min, exp, PI, random, tan } = Math;
export const W = 1.12, TOP = 2.4, LOW = .1, SPLIT = .957, SPOT = [1.28, -.95], FRONT = .475, SKY = 5.6;

/** A door or a cabinet: a block whose edges are rolled as wide as in the family's picture. rx, rt, rb: how far the sides, the top and the bottom are rolled, rz: how deep. */
function slab(w, h, dp, rx, rt, rb, rz, n = 5) {
  const P = [], N = [], I = [], A = [], a = w / 2, b = h / 2, c = dp / 2, line = (e, r0, r1) => { const L = []; for (let i = n; i >= 0; i--) L.push(-(e - r0) - r0 * tan(PI / 4 * i / n)); for (let i = 0; i <= n; i++) L.push(e - r1 + r1 * tan(PI / 4 * i / n)); return L; }, X = line(a, rx, rx), Y = line(b, rb, rt), Z = line(c, rz, rz);
  const put = (x, y, z) => { const ry = y > 0 ? rt : rb, q = V(clamp(x, rx - a, a - rx), clamp(y, rb - b, b - rt), clamp(z, rz - c, c - rz)), v = V((x - q.x) / rx, (y - q.y) / ry, (z - q.z) / rz).normalize(); P.push([q.x + v.x * rx, q.y + v.y * ry, q.z + v.z * rz]); const m = V(v.x / rx, v.y / ry, v.z / rz).normalize(); N.push([m.x, m.y, m.z]); A.push(1); };
  const side = (U, Q, f, turn) => { const o = P.length, k = U.length; for (const v of Q) for (const u of U) put(...f(u, v)); for (let j = 0; j < Q.length - 1; j++) for (let i = 0; i < k - 1; i++) { const p = o + j * k + i; turn ? I.push(p, p + k, p + 1, p + 1, p + k, p + k + 1) : I.push(p, p + 1, p + k, p + 1, p + k + 1, p + k); } };
  side(X, Y, (u, v) => [u, v, c]); side(X, Y, (u, v) => [u, v, -c], 1); side(Z, Y, (u, v) => [a, v, u], 1); side(Z, Y, (u, v) => [-a, v, u]); side(X, Z, (u, v) => [u, b, v], 1); side(X, Z, (u, v) => [u, -b, v]); return { P, N, I, A };
}
const MINT = '#A3B8A2', STEEL = '#C3B7A3';
/** Where the notes hang when there are one to six of them: across, up, leaning; and how large they are. */
const PLACE = { 1: [[0, 1.78, -.05]], 2: [[-.24, 1.92, .06], [.23, 1.6, -.07]], 3: [[-.24, 2.02, .06], [.25, 1.86, -.06], [-.17, 1.5, -.04]], 4: [[-.25, 2.04, .06], [.25, 2.0, -.05], [-.24, 1.55, -.05], [.26, 1.52, .07]], 6: [[-.26, 2.1, .06], [.25, 2.08, -.05], [-.25, 1.73, -.04], [.27, 1.69, .06], [-.2, 1.36, .05], [.26, 1.3, -.05]] }, SIZE = { 1: .62, 2: .5, 3: .44, 4: .42, 6: .35 };
export const PAPER = ['#FFE79A', '#FFD0B4', '#CFE6F5', '#FBC6CE', '#FFF4DC'], MAGNET = ['#D8483C', '#E8872B', '#2F7F8C', '#F0B429', '#C2457A'];

export class Fridge {
  constructor(d) {
    this.d = d; this.mode = 'gone'; this.x = SPOT[0]; this.z = SPOT[1]; this.t = 0; this.v = 0; this.hit = -9; this.flap = { value: 0 }; const g = this.g = new T.Group(), h = this.hull = new T.Group(); g.add(h); g.visible = false; d.scene.add(g);
    const B = pot(), shut = ([x, y, z]) => z > .3 ? 1 : .5 + .5 * ss(-.2, .26, .3 - z), low = p => .8 + .2 * ss(-1.15, -.75, p[1]);
    add(B, slab(W - .02, TOP - LOW, .735, .16, .17, .17, .12), MINT, [0, (TOP + LOW) / 2, -.1075], [0, 0, 0], 1, low);
    const up = TOP - SPLIT, down = SPLIT - .014 - LOW; add(B, slab(W, up, .19, .15, .17, .035, .085), MINT, [0, SPLIT + up / 2, .38]); add(B, slab(W, down, .19, .15, .035, .17, .085), MINT, [0, LOW + down / 2, .38], [0, 0, 0], 1, p => .86 + .14 * ss(-.42, -.1, p[1]));
    for (const y of [SPLIT + .15, SPLIT - .16]) { add(B, slab(.15, .125, .05, .045, .045, .045, .02, 3), STEEL, [-.34, y, .485]); add(B, tube([[-.345, y + .004, .5], [-.33, y + .006, .54], [-.27, y + .008, .555], [-.12, y + .014, .552], [.055, y + .02, .545]], .024, 20, 10), STEEL); add(B, ball(.024, 12, 8), STEEL, [.055, y + .02, .545]); }
    for (const y of [2.08, 1.06, .84, .34]) add(B, stickG(.017, .017, .12, 10), STEEL, [W / 2 + .004, y, .272]);
    for (const x of [-1, 1]) for (const z of [-.33, .3]) add(B, stickG(.05, .07, .13, 18), '#DDD0B6', [x * .4, 0, z]); // four short feet
    this.body = done(B, d, h, { gloss: .42, bump: .05 });
    const blob = d.kit.soft([[0, 'rgba(255,255,255,.66)'], [.45, 'rgba(255,255,255,.46)'], [.78, 'rgba(255,255,255,.1)'], [1, 'rgba(255,255,255,0)']], 128); this.shade = d.mesh(new T.PlaneGeometry(2.1, 1.75, 16, 10), d.kit.flat({ map: blob, opacity: 0 }), d.scene, [this.x, .013, this.z]); this.shade.rotation.x = -PI / 2; this.shade.renderOrder = 2; this.shade.visible = false; this.shade.material.color = d.shade.material.color; d.rays.heed(g, 'fridge', 1.2);
  }
  get on() { return this.mode !== 'gone'; }
  /** How far he stands aside while it is there. */
  get room() { return /fall|stand/.test(this.mode) ? 1 : 0; }
  ground() { return this.d.kind === 'snow' ? snowAt(this.x, this.z + .3) * .7 : 0; }
  /** Hangs the notes on the door, the newest first: [{ t: text, w: who, c: colour }]. */
  notes(L) {
    const d = this.d, key = JSON.stringify(L); if (key === this.key) return; this.key = key; for (const m of this.sheets || []) { m.geometry.dispose(); m.parent.remove(m); } this.sheets = []; L = L.slice(0, 6); if (!L.length) return;
    const n = L.length > 4 ? 6 : L.length, at = PLACE[n], s = SIZE[n], S = 160, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 3 * S; c.height = 2 * S; const pos = [], uv = [], how = [], idx = [], B = pot(), k = 5;
    const ink = () => L.forEach((q, i) => { const X = i % 3 * S, Y = (i / 3 | 0) * S, g = x.createLinearGradient(X, Y, X, Y + S); g.addColorStop(0, q.c || PAPER[i % 5]); g.addColorStop(1, q.c || PAPER[i % 5]); x.fillStyle = g; x.fillRect(X, Y, S, S); x.fillStyle = 'rgba(66,40,36,.07)'; x.fillRect(X, Y, S, 20); x.fillStyle = '#4A2C2A'; x.font = '700 27px Caveat, "Bad Script", cursive'; x.textBaseline = 'top'; const words = String(q.t).split(/\s+/); let line = '', y = Y + 30, end = 0; for (const w of words) { const next = line ? line + ' ' + w : w; if (x.measureText(next).width > S - 26 && line) { x.fillText(line, X + 13, y, S - 22); y += 25; line = w; if (++end > 2) break; } else line = next; } x.fillText(line, X + 13, y, S - 22); if (q.w) { x.globalAlpha = .6; x.font = '700 21px Caveat, "Bad Script", cursive'; x.fillText(q.w, X + 13, Y + S - 30, S - 22); x.globalAlpha = 1; } });
    ink(); const t = new T.CanvasTexture(c); document.fonts?.load('700 27px Caveat').then(() => { ink(); t.needsUpdate = true; d.dirty = true; });
    L.forEach((q, i) => { const [a, b, lean] = at[i], o = pos.length / 3, cs = cos(lean), sn = sin(lean); for (let j = 0; j <= k; j++) for (let e = 0; e <= 2; e++) { const u = (e / 2 - .5) * s, v = -j / k * s * .94; pos.push(a + u * cs - v * sn, b + s * .47 + u * sn + v * cs, FRONT + .008 + i * .0015); uv.push((i % 3 + e / 2) / 3, 1 - ((i / 3 | 0) + j / k) / 2); how.push(j / k, i * 1.9); if (j < k && e < 2) { const p = o + j * 3 + e; idx.push(p, p + 3, p + 1, p + 1, p + 3, p + 4); } } add(B, ball(s * .075, 14, 10), MAGNET[i % 5], [a + sn * .02, b + s * .47 - s * .075, FRONT + .03], [0, 0, 0], [1, 1, .75]); });
    const g = new T.BufferGeometry(); for (const [m, v, e] of [['position', pos, 3], ['uv', uv, 2], ['aHow', how, 2]]) g.setAttribute(m, new T.Float32BufferAttribute(v, e)); g.setIndex(idx);
    const m = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uPic: { value: t }, uFlap: this.flap, uT: d.place.U.uT, uLight: d.earth }, vertexShader: 'attribute vec2 aHow; uniform float uFlap, uT; varying vec2 vU; varying float vS; void main() { float c = aHow.x * aHow.x; vU = uv; vec3 p = position; p.z += c * (.03 + uFlap * (.09 + .07 * sin(uT * 27. + aHow.y))); vS = 1.02 - .1 * c + .1 * uFlap * c * sin(uT * 27. + aHow.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }', fragmentShader: 'uniform sampler2D uPic; uniform vec3 uLight; varying vec2 vU; varying float vS; void main() { gl_FragColor = vec4(texture2D(uPic, vU).rgb * mix(vec3(1.), uLight, .38) * vS, 1.); }' });
    this.sheets = [d.mesh(g, m, this.hull), done(B, d, this.hull, { gloss: .6, bump: .02 })]; d.dirty = true;
  }
  /** Out of the sky. */
  drop() { Object.assign(this, { mode: 'fall', t: 0, v: 0, x: SPOT[0], hit: -9, lean: 0 }); this.g.visible = false; this.shade.visible = true; this.lay(); this.d.reframe(); }
  /** Simply there, or simply gone: for people who asked for less movement, and when there is no time. */
  set(on) { Object.assign(this, { mode: on ? 'stand' : 'gone', t: 9, v: 0, x: SPOT[0], hit: -9, lean: 0, since: this.d.t }); this.g.visible = this.shade.visible = !!on; if (on) this.lay(); this.d.reframe(); this.d.dirty = true; }
  lay() { const s = this.shade; s.position.set(this.x, this.d.kind === 'snow' ? .112 : .013, this.z + .1); drape(s, this.d.kind === 'snow'); this.kind = this.d.kind; }
  /** What it does by itself, whatever Domo is busy with: it falls, rocks, stands, rolls out of the picture. */
  step(dt) {
    if (this.mode === 'gone') return; const d = this.d, g = this.g, h = this.hull; this.t += dt; if (this.kind !== d.kind) this.lay(); const lying = this.ground(), hide = this.tucked = mix(this.tucked ?? 0, d.framed === 'peek' ? 1 : 0, 1 - exp(-dt * 9)); let y = lying, near = 1;
    if (this.mode === 'fall') { const u = clamp((this.t - .62) / .52); g.visible = this.t > .62; y = lying + SKY * (1 - u * u); near = .25 + .75 * ss(0, 1.1, this.t); if (u >= 1) { this.mode = 'stand'; this.hit = this.t; this.since = d.t; this.thud(); } }
    if (this.mode === 'slide') { this.v = min(4.2, this.v + dt * 3.4); this.x += this.v * dt; this.lean = mix(this.lean, -.05, 1 - exp(-dt * 6)); if (this.x > d.edge() + .2) { this.set(false); return; } }
    const w = this.t - this.hit, ring = exp(-4.6 * w), q = w < 3 ? ring : 0; h.scale.set(1 + .06 * q * cos(24 * w), 1 - .11 * q * cos(24 * w), 1 + .06 * q * cos(24 * w)); const a = (this.lean || 0) + .055 * q * sin(17 * w) + .012 * (d.gust || 0) * sin(d.t * 7), e = a > 0 ? -.4 : .4; h.rotation.z = a; h.position.set(e * (1 - cos(a)), -e * sin(a), 0); // it rocks on its feet, not around its middle
    this.flap.value = min(1, max(q * 1.2, (d.gust || 0) * .8, abs(this.v) * .25)); g.position.set(this.x, y - 2.9 * hide * hide, this.z); g.rotation.y = -.12; if (this.mode !== 'fall') g.visible = hide < .98; this.shade.position.x = this.x; this.shade.material.opacity = near * (1 - hide); this.shade.scale.setScalar(.55 + .45 * near); if (this.mode !== 'stand' && d.kind === 'snow' && abs(this.x - (this.laid ?? 9)) > .02) { this.laid = this.x; drape(this.shade, true); }
  }
  /** The landing: everybody hops, dust flies, the lamp rocks. */
  thud() {
    const d = this.d, S = d.sky, snow = d.kind === 'snow'; if (d.act?.name === 'fridge' || !d.act) { d.v.by += 3.1; d.v.sq -= 1.2; } if (d.post) d.post.v = (d.post.v || 0) + 1.1; if (S?.sits && S.cat?.g.visible && !S.busy) { S.leap = { k: 0, A: S.cat.at.clone() }; S.cat.quick = 1; S.cat.face('wide'); }
    let n = 18; for (const b of d.bits) { if (n < 1) break; if (b.visible && b.life < .25) continue; const k = n % 2 ? 1 : -1, r = random(); b.material = snow ? d.white : (this.dust || (this.dust = d.clay({ spring: '#C9C7A0', summer: '#B9C48C', autumn: '#D2B988', winter: '#CFC3B4' }[d.kind] || '#CFC3B4', { lit: 1 }))); b.visible = true; b.life = random() * .2; b.position.set(this.x + k * (.5 + .15 * r), .1, this.z + .2 + .5 * random()); b.v.set(k * (.7 + 1.5 * r), .8 + 1.5 * random(), .2 + .8 * random()); b.scale.setScalar(.3 + random() * .6); n--; }
    if (d.snow > .5 && random() < .5) d.shed(); d.onFridge?.('thud');
  }
  /** Its front on the page, in CSS pixels of the drawing: the notes open from there. */
  rect() { const d = this.d, P = [[-W / 2, LOW], [W / 2, LOW], [-W / 2, TOP], [W / 2, TOP]].map(([x, y]) => this.hull.localToWorld(V(x, y, FRONT)).project(d.cam)), X = P.map(p => (p.x + 1) / 2 * d.w), Y = P.map(p => (1 - p.y) / 2 * d.h), x = min(...X), y = min(...Y); return { x, y, w: max(...X) - x, h: max(...Y) - y }; }
}

/** He hears it coming, jumps aside, and shows what has arrived. */
MOVES.fridge = {
  d: 4.4, start: d => d.fridge.drop(), end: () => 0,
  f: (p, k, d) => {
    const F = d.fridge, w = F.mode === 'fall' ? -1 : F.t - F.hit, up = ss(.05, .25, k) * (w < 0 ? 1 : 1 - ss(0, .12, w)); face(p, w < 0 ? (k < .3 ? 'open' : 'wide') : w < .75 ? 'wide' : 'grin'); p.lx = .75; p.ly = mix(-.1, 1, up); p.hx -= .2 * up; p.hy += .26 + .1 * (1 - up); if (k > .42) once(d, 'aside', () => { d.v.by = 2.2; d.v.sq = -1; }); p.bz += .07 * ss(.42, .55, k) * (1 - ss(.75, 1, k));
    hands(p, [.8, .98, .28], [.8, .98, .28], ss(.55, .8, k) * (w < 0 ? 1 : 1 - ss(.45, .75, w))); if (w >= 0 && w < .22) p.squint = 1;
    if (w > .7) { const e = ss(.7, 1, w) * (1 - ss(2.7, 3.1, w)); hands(p, null, [1.0, .8 + .03 * sin(w * 9), .12], e); p.ry = mix(p.ry, .16, e); p.hy += .12 * e; p.blush = .5 * e; once(d, 'say', () => d.onSay?.('note')); } if (w > 1.7) once(d, 'look', () => d.onFridge?.('look')); if (w > 3.2) d.stop();
  },
};

/** Time to tidy up: hands on its side, three heavy heaves, and then it rolls. */
MOVES.push = {
  d: 30, long: .6, start: d => { d.fridge.mode = 'push'; d.fridge.v = 0; }, end: d => { const F = d.fridge; if (F.mode === 'push') { F.mode = 'slide'; F.v = max(F.v, 1.4); } d.grips.forEach(G => { if (G) G.on = 0; }); },
  f: (p, k, d, a) => {
    const F = d.fridge, m = a.mem, dt = max(0, k - (m.k ?? k)); m.k = k; const behind = () => F.x - W / 2 - .6 - .5 * d.front, edge = d.edge() - 1.25, w = ss(.1, .85, k); m.x0 ?? (m.x0 = d.s.px); p.alone = 1;
    if (F.mode === 'push') {
      const go = k - .95, st = sin(k * (go < 0 ? 17 : go < 1.9 ? 9 : 19)); if (go > 0) { const beat = go / .62 % 1, heave = go < 1.86 ? ss(.12, .3, beat) * (1 - ss(.55, .8, beat)) * 1.25 : min(3.4, 1.2 + (go - 1.86) * 2.4); F.v = mix(F.v, heave, 1 - exp(-dt * 14)); F.x += F.v * dt; F.lean = mix(F.lean || 0, -.035 * min(1, heave), 1 - exp(-dt * 10)); m.e = min(1, heave); }
      if (F.x > edge + .1) { F.mode = 'slide'; F.v = max(F.v, 2.6); m.out = k; d.v.sq += 1; }
      p.px = mix(m.x0, behind(), w); p.pz = mix(0, F.z + .22, w); p.ry = mix(-.16, 1.12, ss(.05, .5, k)); p.bx = .1 * w + .17 * (m.e || 0); p.fl = max(0, st) * .13; p.fr = max(0, -st) * .13; p.by = abs(st) * .02; p.sq += .05 * (m.e || 0); face(p, go < 0 ? 'open' : 'focus'); if (go > 0 && m.e > .5) { p.squint = 1; p.blush = .7; } p.hx += .1 * (m.e || 0); p.hz += .03 * st;
      const on = k > .62 ? 1 : 0; [-1, 1].forEach((s, i) => { const G = d.grips[i] || (d.grips[i] = { k: 0 }); G.fast = 22; G.on = on; G.at = V(F.x - W / 2 + .02, .98 + .1 * i, F.z + .1 - .3 * s); }); m.px = behind();
    } else { // it is out: he wipes his brow and trots home
      const q = k - (m.out || (m.out = k)), back = ss(.75, 1.75, q), st = sin(q * 18), run = back > 0 && back < 1 ? 1 : 0; d.grips.forEach(G => { if (G) G.on = 0; }); p.px = mix(m.px ?? 0, 0, back); p.pz = mix(F.z + .22, 0, back); p.ry = mix(1.12, q < .75 ? .3 : back < .9 ? -1 : -.16, ss(.1, .5, q) * (q < .75 ? 1 : ss(.7, .95, q))); p.fl = max(0, st) * .13 * run; p.fr = max(0, -st) * .13 * run; face(p, q < .8 ? 'bliss' : 'grin'); p.blush = .5; hands(p, null, [.42, 1.16, .74], ss(.1, .3, q) * (1 - ss(.62, .85, q))); p.hz += .1 * sin(q * 9) * ss(.1, .3, q) * (1 - ss(.6, .8, q)); if (q > 1.95) once(d, 'l', () => d.hearts(2, .6)); if (q > 2.3) d.stop();
    }
  },
};
