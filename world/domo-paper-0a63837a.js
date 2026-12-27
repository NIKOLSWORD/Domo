// "Domo News": the family's own newspaper. Warm cream pages, an orange head with his house and tick, and on the front page a picture in colour that moves.
// By day Domo reads it (his book is for the evening), and now and then the cat does, with its glasses on. What stands in it, and the page to read it on: paper.js.
import * as T from './three-1cf3b209.js';
import { Domo } from './domo-0a63837a.js';
import { clamp, mix, ss, hex, blend } from './domo-make-5bdda191.js';
import { stickG, tube, pot, add as blendIn, done } from './domo-place-0a63837a.js';
import { Kitty } from './domo-kitty-0a63837a.js';
import { POSE, skull } from './domo-cat-0a63837a.js';
const { face, hands, once, MOVES, UP, V, AIR } = Domo.kit, { sin, cos, abs, max, min, PI, random, floor } = Math;

/** One page: width, height, how finely it bends. The print of both outer pages: so many dots. Where the picture lies on the front page: from the fold to the edge, from below to the top. */
const W = .46, H = .62, NU = 14, NV = 8, ROW = NU + 1, PX = 512, PY = 690, PIC = [.075, .235, .925, .631], CELLS = 4, PAPER = '#F3E8D4', INK = '#3B2430', SOFT = '#8B7568', HEAD = '#E2711D';
const join = (B, g, c, ...o) => blendIn(B, g, Array.isArray(c) ? () => c : c, ...o), wave = (k, a, b, r = .3) => ss(a, a + r, k) * (1 - ss(b - r, b, k));

const VERT = 'varying vec2 vU; varying vec3 vN; void main() { vU = uv; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const LIT = 'float l = dot(n, vec3(-.319, .618, .718)); c *= uTint * mix(.7, 1.05, smoothstep(-.25, .95, l));';
/** Outside the print, inside only columns of fine lines: that side is for whoever holds it. */
const PRINT = `uniform sampler2D map; uniform vec3 uTint; varying vec2 vU; varying vec3 vN; void main() { vec3 c, n = normalize(vN); if (gl_FrontFacing) c = texture2D(map, vU).rgb; else { n = -n; vec2 q = vec2(abs(vU.x - .5) * 2., vU.y), k = vec2(fract(q.x * 3.), fract(q.y * 34.)); float a = step(.08, k.x) * step(k.x, .92) * step(.06, q.y) * step(q.y, .94) * smoothstep(0., .2, k.y) * smoothstep(.62, .42, k.y); c = mix(vec3(.94, .895, .81), vec3(.6, .53, .48), a * .5); } ${LIT} gl_FragColor = vec4(c, 1.); }`;
/** The picture: one cell of the film after the other, with round corners. */
const FILM = `uniform sampler2D map; uniform vec2 uCell; uniform vec3 uTint; varying vec2 vU; varying vec3 vN; void main() { vec3 n = normalize(vN); vec2 A = vec2(1.6, 1.), e = abs(vU - .5) * A - A * .5 + .1; float s = length(max(e, 0.)) + min(max(e.x, e.y), 0.) - .1, w = fwidth(s); vec2 q = clamp(vU, .006, .994); vec3 c = texture2D(map, vec2(uCell.x + q.x, ${CELLS}. - 1. - uCell.y + q.y) / ${CELLS}.).rgb; ${LIT} gl_FragColor = vec4(c, 1. - smoothstep(-w, w * .5, s)); }`;

/** How the page on side `s` lies: `o` from folded to open, `t` moves it in the air. Near the fold it falls back towards whoever reads, at the edge it is held flat, and the top nods a little. */
function lay(P, s, o, t) {
  for (let j = 0; j <= NV; j++) { const v = j / NV; let x = 0, z = 0; for (let i = 0; i <= NU; i++) { const u = i / NU, k = (j * ROW + i) * 3; if (i) { const w = u - .5 / NU, a = mix(PI / 2 - .035, .36 - .46 * w + .1 * (v - .5), o) + .07 * o * sin(t * 2.1 + w * 2.2 + v * 2.7 + s) * (.35 + .65 * v); x += cos(a) * W / NU; z -= sin(a) * W / NU; } P[k] = s * x; P[k + 1] = (v - .5) * H - .012 * o * sin(u * PI) * v; P[k + 2] = z + o * (.05 * v * v * v * sin(u * 2.7 + .25) + .006 * sin(t * 3.1 + u * 4) * v); } } return P;
}
const at = (P, u, v) => { const x = clamp(u) * NU, y = clamp(v) * NV, i = min(NU - 1, floor(x)), j = min(NV - 1, floor(y)), a = x - i, b = y - j, k = (j * ROW + i) * 3, R = ROW * 3; return [0, 1, 2].map(c => (P[k + c] * (1 - a) + P[k + 3 + c] * a) * (1 - b) + (P[k + R + c] * (1 - a) + P[k + R + 3 + c] * a) * b); };

/** One copy of the paper in somebody's hands. */
class Copy {
  constructor(press, to, k) {
    this.press = press; const g = this.g = new T.Group(); g.visible = false; g.scale.setScalar(this.k = k); to.add(g); this.o = 1;
    this.pages = [-1, 1].map(s => { const G = new T.BufferGeometry(), P = new Float32Array(ROW * (NV + 1) * 3), uv = [], I = []; for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { uv.push(.5 + s * i / NU * .5, j / NV); if (i < NU && j < NV) { const a = j * ROW + i, b = a + 1, c = a + ROW, e = c + 1; s > 0 ? I.push(a, b, c, b, e, c) : I.push(a, c, b, b, c, e); } } G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(I); const m = new T.Mesh(G, press.print); m.frustumCulled = false; g.add(m); return { s, P, G }; });
    const nu = 12, nv = 6, G = new T.BufferGeometry(), uv = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { uv.push(i / nu, j / nv); if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1; I.push(a, b, c, b, c + 1, c); } } G.setAttribute('position', new T.BufferAttribute(new Float32Array((nu + 1) * (nv + 1) * 3), 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(I); this.pic = { G, nu, nv, m: new T.Mesh(G, press.moving) }; this.pic.m.frustumCulled = false; this.pic.m.renderOrder = 1; g.add(this.pic.m);
  }
  /** Bends it anew: `o` open, `t` the time. */
  bend(o, t) {
    this.o = o; for (const { s, P, G } of this.pages) { lay(P, s, o, t); G.attributes.position.needsUpdate = true; G.computeVertexNormals(); }
    const { G, nu, nv } = this.pic, Q = G.attributes.position.array, P = this.pages[1].P, [a, b, c, e] = PIC; for (let j = 0, k = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, k += 3) { const q = at(P, mix(a, c, i / nu), mix(b, e, j / nv)); Q[k] = q[0]; Q[k + 1] = q[1]; Q[k + 2] = q[2] + .003; } G.attributes.position.needsUpdate = true; G.computeVertexNormals(); this.pic.m.visible = o > .12; this.press.turn();
  }
  size(s) { this.g.visible = s > .02; this.g.scale.setScalar(max(.001, s * this.k)); }
  /** Puts it into two hands that meet around `C`: open, or folded (`fold` 1) with the front page to us. Gives back where each hand holds it: open at the outer edges, folded at the fold and the edge. */
  hold(C, fold = 0, turn = 0, tilt = 0, v = .48) {
    const g = this.g, k = g.scale.x; g.rotation.set(tilt, -1.36 * fold + turn, 0); const E = q => V(...q).multiplyScalar(k).applyEuler(g.rotation), B = E(at(this.pages[1].P, .97, v)), A = E(at(this.pages[0].P, .97, v)).lerp(E(at(this.pages[1].P, .02, v)), fold), m = A.clone().add(B).multiplyScalar(.5); g.position.copy(C).sub(m); return [A.add(g.position), B.add(g.position)];
  }
  hide() { this.g.visible = false; }
}

/** The copy of the morning, rolled up with an orange band around it. */
function rolled(d) {
  const g = new T.Group(), B = pot(), ink = hex('#BBA792'); g.visible = false; d.body.add(g); join(B, stickG(.066, .066, .54, 26, 10), ([x, y]) => abs((y * 23) % 1) < .3 && abs(y) < .24 ? blend(hex(PAPER), ink, .4) : hex(PAPER), [.27, 0, 0], [0, 0, PI / 2]);
  for (const s of [-1, 1]) join(B, tube(Array.from({ length: 34 }, (_, i) => { const a = i / 33 * 5 * PI, r = .012 + .047 * i / 33; return [s * .272, cos(a) * r, sin(a) * r]; }), .0036, 60, 5), ink); join(B, stickG(.0705, .0705, .085, 26, 2), hex(HEAD), [.0425, 0, 0], [0, 0, PI / 2]); done(B, d, g, {}); return g;
}
/** Round glasses on the cat's nose. */
function specs(d, head) {
  const g = new T.Group(), B = pot(), gold = hex('#8A5B2C'), R = .071, z = (x, y) => { let a = 0, b = .4; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; skull(x, y, m) < 0 ? a = m : b = m; } return a; }; g.visible = false; head.add(g); const X = .126, Y = .004, glass = d.kit.flat({ color: '#FFFFFF', opacity: .17 });
  for (const s of [-1, 1]) { const Z = max(z(s * X * .62, Y), z(s * X, Y)) + .022, ry = s * .3; join(B, new T.TorusGeometry(R, .0072, 8, 34), gold, [s * X, Y, Z], [0, ry, 0]); const m = d.mesh(new T.CircleGeometry(R - .004, 26), glass, g, [s * X, Y, Z]); m.rotation.y = ry; m.renderOrder = 4; join(B, tube([[s * (X + R * .96), Y + .012, Z - .022], [s * .222, Y + .02, Z - .1], [s * .248, Y + .012, Z - .19]], .0058, 14, 6), gold); }
  const Z = z(0, .02) + .03; join(B, tube([[-(X - R * .95), Y + .012, Z - .002], [0, Y + .032, Z + .008], [X - R * .95, Y + .012, Z - .002]], .0062, 12, 6), gold); done(B, d, g, { gloss: .5 }); return g;
}

// ---------- the print ----------
const house = (x, X, Y, k, c, tick) => { x.save(); x.translate(X, Y); x.scale(k, k); x.fillStyle = c; x.strokeStyle = c; x.lineJoin = 'round'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, -22); x.lineTo(24, -2); x.lineTo(18, -2); x.lineTo(18, 20); x.lineTo(-18, 20); x.lineTo(-18, -2); x.lineTo(-24, -2); x.closePath(); x.fill(); x.stroke(); x.fillRect(9, -24, 8, 14); x.strokeStyle = tick; x.lineWidth = 6.5; x.lineCap = 'round'; x.beginPath(); x.moveTo(-9, 4); x.lineTo(-2, 11); x.lineTo(11, -5); x.stroke(); x.restore(); };
/** Breaks a line into rows and takes the largest size at which it fits. */
function fit(x, text, font, w, rows, from, to) { for (let s = from; ; s -= 2) { x.font = font(s); const R = []; let q = '', wide = false; for (const word of text.split(/\s+/)) { const n = q ? q + ' ' + word : word; if (x.measureText(n).width <= w) q = n; else { if (q) R.push(q); q = word; } if (x.measureText(word).width > w) wide = true; } R.push(q); if (s <= to || R.length <= rows && !wide) return { R: R.slice(0, rows), s }; } }
const bars = (x, X, Y, w, n, step = 11, seed = 1) => { x.fillStyle = 'rgba(92,72,64,.42)'; for (let i = 0; i < n; i++) { const e = i === n - 1 ? .55 : .9 + .1 * abs(sin(seed * 7 + i * 3.7)); x.fillRect(X, Y + i * step, w * e, 4.2); } };
function press(c, news) {
  const x = c.getContext('2d'), sans = s => `640 ${s}px Onest, system-ui, sans-serif`, hand = s => `700 ${s}px Caveat, cursive`, bold = (t, X, Y, w = 1.6) => { x.lineWidth = w; x.strokeStyle = x.fillStyle; x.lineJoin = 'round'; x.strokeText(t, X, Y); x.fillText(t, X, Y); }, rule = (X, Y, w, h = 2) => { x.fillStyle = INK; x.fillRect(X, Y, w, h); }; x.textBaseline = 'alphabetic'; x.fillStyle = PAPER; x.fillRect(0, 0, c.width, c.height);
  { const q = x.createLinearGradient(0, 0, c.width, 0); for (const [p, a] of [[0, .1], [.03, 0], [.44, 0], [.5, .16], [.56, 0], [.97, 0], [1, .1]]) q.addColorStop(p, `rgba(120,84,52,${a})`); x.fillStyle = q; x.fillRect(0, 0, c.width, c.height); }
  // the front page, right of the fold
  const F = PX + 36, w = PX - 72; const round = (X, Y, a, b, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + a, Y, X + a, Y + b, r); x.arcTo(X + a, Y + b, X, Y + b, r); x.arcTo(X, Y + b, X, Y, r); x.arcTo(X, Y, X + a, Y, r); x.fill(); }; x.fillStyle = HEAD; round(F - 4, 24, w + 8, 78, 16); house(x, F + 40, 64, 1.12, '#FFF3DF', HEAD); x.fillStyle = '#FFF6E6'; x.textAlign = 'left'; { let s = 60; do x.font = sans(s -= 2); while (x.measureText(news.name).width > w - 92); bold(news.name, F + 78, 64 + s * .355, 2.4); }
  x.fillStyle = SOFT; x.font = sans(18); x.fillText(news.date, F, 126); x.textAlign = 'right'; x.fillText(news.no, F + w, 126); x.textAlign = 'left'; rule(F, 134, w); x.fillStyle = INK; { const { R, s } = fit(x, news.title, sans, w, 2, 52, 30), y = R.length > 1 ? 180 : 206; R.forEach((t, i) => bold(t, F, y + i * s * 1.04, 1.8)); }
  x.fillStyle = '#D9C6A8'; round(PX + PIC[0] * PX + 1.5, (1 - PIC[3]) * PY + 1.5, (PIC[2] - PIC[0]) * PX - 3, (PIC[3] - PIC[1]) * PY - 3, 27); x.fillStyle = SOFT; x.font = hand(27); x.fillText(news.under, F, 554, w); rule(F, 566, w, 1.5); const col = (w - 36) / 3; for (let i = 0; i < 3; i++) { const X = F + i * (col + 18); x.fillStyle = INK; x.font = sans(17); x.fillText(news.short[i] || '', X, 590, col); bars(x, X, 602, col, 6, 11, i + 2); if (i) { x.fillStyle = 'rgba(92,72,64,.3)'; x.fillRect(X - 9.5, 576, 1, 90); } }
  // the back page: the weather, a crossword, and something lost
  const B = 36; x.fillStyle = INK; x.font = sans(30); bold(news.back[0], B, 60, 1.2); rule(B, 72, w); x.save(); x.translate(B + 76, 158); x.fillStyle = '#F0A93A'; for (let i = 0; i < 12; i++) { x.rotate(PI / 6); x.fillRect(44, -4, 17, 8); } x.beginPath(); x.arc(0, 0, 36, 0, 7); x.fill(); x.restore(); x.fillStyle = INK; x.font = sans(54); x.fillText(news.warm || '', B + 164, 176); bars(x, B + 164, 194, w - 180, 3, 13, 4); rule(B, 252, w, 1.5);
  { const n = 8, s = 28, X = B, Y = 276, no = '3,0 6,1 1,2 4,3 0,4 6,4 2,5 7,6 4,7 1,7'.split(' '); x.lineWidth = 1.6; x.strokeStyle = INK; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { if (no.includes(i + ',' + j)) { x.fillStyle = INK; x.fillRect(X + i * s, Y + j * s, s, s); } else x.strokeRect(X + i * s, Y + j * s, s, s); } x.fillStyle = HEAD; x.font = hand(27); [...news.word].forEach((l, i) => x.fillText(l, X + s * (2 + i) + 7, Y + s * 5 - 6)); }
  x.fillStyle = INK; x.font = sans(24); bold(news.back[1], B + 252, 300, .8); bars(x, B + 252, 314, w - 252, 14, 13, 5); x.strokeStyle = INK; x.lineWidth = 2; x.strokeRect(B, 534, w, 122); x.font = sans(24); x.fillStyle = INK; bold(news.back[2], B + 18, 570, .8); x.font = hand(34); x.fillStyle = '#7A3B1C'; fit(x, news.back[3], hand, w - 40, 2, 34, 24).R.forEach((t, i) => x.fillText(t, B + 18, 606 + i * 34));
}

export class Press {
  constructor(d) {
    this.d = d; const c = this.c = document.createElement('canvas'); c.width = PX * 2; c.height = PY; this.map = new T.CanvasTexture(c); this.map.anisotropy = 8; const f = this.f = document.createElement('canvas'); f.width = 1024; f.height = 640; this.reel = new T.CanvasTexture(f); this.reel.anisotropy = 4; this.cell = { value: new T.Vector2() };
    this.print = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: PRINT, side: T.DoubleSide, uniforms: { map: { value: this.map }, uTint: AIR.uTint } }); this.moving = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FILM, transparent: true, depthWrite: false, uniforms: { map: { value: this.reel }, uTint: AIR.uTint, uCell: this.cell } });
    this.mine = new Copy(this, d.body, 1.36); this.roll = rolled(d); this.key = '';
  }
  /** The cat's own copy, half as big, and its glasses. */
  hers(c) { if (!this.cats) { this.cats = new Copy(this, c.g, .54); this.cats.specs = specs(this.d, c.P.head); } return this.cats; }
  /** Prints today's paper: words and film. */
  async set(news) {
    const key = JSON.stringify(news); if (key === this.key) return; const i = new Image(), film = new Promise((ok, no) => { i.onload = ok; i.onerror = no; }); i.decoding = 'async'; i.src = news.film; await Promise.all([film, ...['640 40px Onest', '700 40px Caveat'].map(f => document.fonts?.load(f, news.name + news.title + 'Aa').catch(() => 0))]); this.key = key; press(this.c, news); this.map.needsUpdate = true; const x = this.f.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, this.f.width, this.f.height); this.reel.needsUpdate = true; this.d.dirty = true;
  }
  /** Eight pictures in a second. */
  turn() { const n = CELLS * CELLS, i = this.d.calm ? 0 : floor(this.d.t * 8) % n; this.cell.value.set(i % CELLS, floor(i / CELLS)); }
  /** Whose paper lies under the finger? */
  hit(px, py) {
    const d = this.d; for (const [who, c] of [['mine', this.mine], ['hers', this.cats]]) { if (!c?.g.visible || c.o < .5) continue; let x0 = 9e9, x1 = -9e9, y0 = 9e9, y1 = -9e9; for (const { P } of c.pages) for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const q = c.g.localToWorld(V(...at(P, u, v))).project(d.cam), X = (q.x + 1) / 2 * d.w, Y = (1 - q.y) / 2 * d.h; x0 = min(x0, X); x1 = max(x1, X); y0 = min(y0, Y); y1 = max(y1, Y); } if (px > x0 - 6 && px < x1 + 6 && py > y0 - 6 && py < y1 + 6) return who; } return '';
  }
  hide() { this.mine.hide(); this.roll.visible = false; }
}

// ---------- how Domo reads it ----------
const LONG = 16.6, CATCH = .82;
MOVES.paper = {
  d: LONG, long: .2, hobby: 1, start: d => { d.idle = null; }, end: d => { d.press?.hide(); },
  f(p, k, d, a) {
    const q = d.press; if (!q) return; const S = q.mine, fresh = a.opt?.fresh ? 1 : 0, T0 = fresh ? 1.25 : .3, e = ss(0, .3, k) * (1 - ss(LONG - .4, LONG, k)), z0 = .66 + max(d.front, d.cut.cuff || 0); /* thick cuffs stay behind the page */
    // it opens and folds with a flick; for a new page the hands come together and part again
    const turns = [T0 + 4.1, T0 + 9.4], turn = (t, l = .95) => k > t && k < t + l ? sin(clamp((k - t) / l) * PI) : 0, flip = turn(turns[0]) + turn(turns[1]), wide = ss(T0 + .12, T0 + .62, k) * (1 - ss(LONG - 1.35, LONG - .85, k)), o = wide * (1 - .74 * flip);
    const funny = wave(k, T0 + 5.9, T0 + 7.5, .25), peek = wave(k, T0 + 7.8, T0 + 9.3, .32), show = wave(k, T0 + 11.2, LONG - 1.3, .4), read = wide * (1 - max(funny, peek, show)) * (1 - min(1, flip * 1.4)), line = (k * .56) % 1, rd = line < .84 ? mix(.5, -.5, line / .84) : mix(-.5, .5, (line - .84) / .16);
    face(p, funny > .4 ? 'grin' : show > .4 ? 'happy' : peek > .4 ? 'open' : wide > .5 ? 'focus' : 'happy'); p.lx = rd * read; p.ly = -.8 * read; p.hx = .12 * read + .02; p.hy = rd * .08 * read; p.ry = -.04 * wide; if (funny) { p.hz = sin(k * 15) * .045 * funny; p.by = abs(sin(k * 13)) * .03 * funny; p.sq += .02 * funny; } if (peek) { p.hx = -.02; p.hy = .1 * sin(k * 3) * peek; } if (show) { p.hz = .07 * show; p.wink = wave(k, T0 + 12.1, T0 + 12.6, .1); p.blush = .4 * show; }
    // up to his nose when he peeks over it, lower and a little to us when we may look
    const y = mix(mix(.55, 1.0, peek), .57, show) + .012 * sin(k * 2.1) + .05 * flip + .018 * sin(k * 27) * funny, z = z0 + .05 * show + .03 * peek;
    if (fresh && k < T0 + .12) { // the paper boy has a strong arm
      const u = clamp(k / CATCH), R = q.roll, X = mix(-2.6, 0, u), Y = mix(2.35, .66, u) + 1.1 * u * (1 - u), c = ss(CATCH, CATCH + .2, k); R.visible = true; R.position.set(X, Y + .02 * sin(k * 9) * c, z0 + .04 + .5 * (1 - u)); R.rotation.set(0, .5 * (1 - u), (1 - u) * 7.5); R.scale.setScalar(1 - ss(T0 - .06, T0 + .12, k)); if (!R.scale.x) R.visible = false;
      face(p, u < 1 ? 'wide' : 'grin'); p.lx = -.8 * (1 - u); p.ly = .7 * (1 - u); p.hy = -.3 * (1 - u); p.hx = -.1 * (1 - u); const h = .21 + .1 * (1 - ss(.6, 1, u)); hands(p, [h, mix(1.0, .66, ss(.3, 1, u)) - UP, z0], [h, mix(1.0, .66, ss(.3, 1, u)) - UP, z0], ss(.05, .35, k)); if (k > CATCH) once(d, 'catch', () => { d.v.sq += 2.2; d.v.by -= .8; d.onPaper?.('catch', 1); }); if (k < T0 - .08) { S.hide(); return; } }
    else q.roll.visible = false;
    const s = fresh ? ss(T0 - .1, T0 + .15, k) : ss(0, .26, k), out = 1 - ss(LONG - .5, LONG - .28, k), w = fresh ? 1 : e; S.size((s + .12 * sin(s * PI)) * out); S.bend(o, d.calm ? 0 : k); const [L, Q] = S.hold(V(0, y, z), 1 - wide, .22 * (turn(turns[0]) - turn(turns[1])), mix(.04, .17, wide) - .15 * peek - .13 * show);
    hands(p, [-L.x + .012, L.y - UP, L.z - .035], [Q.x + .012, Q.y - UP, Q.z - .035], min(w, 1 - ss(LONG - .4, LONG, k)));
    if (k > T0 + .1) once(d, 'open', () => { d.v.sq -= .8; d.onPaper?.('open', fresh); }); if (show > .5) once(d, 'show', () => d.onPaper?.('show', fresh));
  } };

// ---------- and how the cat does ----------
/** Upright, both front paws ahead of it. `c.apart`: how far they are from each other, `c.low`: how low the paper is held. */
POSE.read = (c, t) => { const w = c.apart ?? 1, l = c.low || 0; return { ...POSE.sit(c, t), by: .187 + .003 * sin(t * 2), bz: -.13, lean: .02, hu: .035, hx: .1 * (1 - l) - .08 * l + .012 * sin(t * .9), hz: .03 * sin(t * .6) + (c.tip || 0), fl: -1.12 + .2 * l, fr: -1.12 + .2 * l, fs: mix(.02, .5, w), fx: .108, fd: .01, fz: .035, reach: .94, ts: .55, tq: 2.1 }; };
Kitty.prototype.news = function* () {
  const { c, d } = this, q = d.press; if (!q?.key) return; const S = this.paper = q.hers(c), way = c.want; let o = 0, k = 0; c.want = -.12; c.apart = c.low = c.wide = 0; c.face('happy'); c.to = 'read'; S.specs.visible = true; this.tell('news', c.at.x);
  /* the paper is where its paws are */
  const hold = dt => { k += dt; const [a, b] = c.P.front, m = V(); for (const l of [a, b]) m.add(V(0, -.27, .05).multiply(l.scale).applyQuaternion(l.quaternion).add(l.position)); m.multiplyScalar(.5); S.bend(o, d.calm ? 0 : k * 1.2); S.hold(m.add(V(0, 0, .012)), 1 - c.wide, 0, .1 - .1 * (c.low || 0), .72); }, size = s => S.size(s);
  const during = f => (u, t, dt) => { f?.(u, t); hold(dt ?? .016); }, specsOn = u => S.specs.scale.setScalar(max(.001, u + .25 * sin(u * PI)));
  yield* this.wait(.45, during(u => { specsOn(ss(0, .8, u)); size(ss(.3, 1, u)); })); this.tell('open', c.at.x); yield* this.wait(.5, during(u => { o = c.wide = c.apart = ss(0, 1, u); }));
  const page = (long, over) => this.wait(long, during((u, t) => { const l = (t * .5) % 1; c.eye = .24 * (l < .84 ? 1 - 2 * l / .84 : 2 * (l - .84) / .16 - 1) * (1 - (over || 0)); }));
  for (let n = 0; n < 3; n++) { yield* page(3 + random() * 1.6); if (n === 1) { c.eye = 0; c.face('wide'); yield* this.wait(1.7, during(u => { c.low = wave(u, 0, 1, .22); c.eye = -.5 * wave(u, .1, .95, .2); })); c.low = 0; c.face('happy'); } if (n < 2) { this.tell('page', c.at.x); yield* this.wait(.85, during(u => { o = 1 - .7 * sin(u * PI); c.apart = o; })); o = c.apart = 1; } }
  this.tell('page', c.at.x); yield* this.wait(.5, during(u => { o = c.wide = c.apart = 1 - ss(0, 1, u); })); yield* this.wait(.35, during(u => { size(1 - u); specsOn(1 - ss(.2, 1, u)); })); S.hide(); S.specs.visible = false; this.paper = null; c.eye = 0; c.apart = c.wide = undefined; c.to = 'sit'; c.want = way;
};
/** Somebody needs the cat at once: paper and glasses are gone. */
const over = Kitty.prototype.end; Kitty.prototype.end = function (quick) { if (this.paper) { this.paper.hide(); this.paper.specs.visible = false; this.paper = null; this.c.apart = undefined; this.c.low = 0; } return over.call(this, quick); };
