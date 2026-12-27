// The savings jar: a glass with an orange ribbon, a paper tag and as many coins in it as the family has saved. Domo holds it before his belly, drops coins in, or takes some out.
// How much is in it and when he does that: jar.js and the page "Savings".
import * as T from './three-1cf3b209.js'; import { Domo, AIR } from './domo-4d687d2b.js'; import { clamp, mix, ss, hex, blend } from './domo-make-5bdda191.js'; import { ball, tube, add as join, done } from './domo-place-4d687d2b.js';
const { face, hands, once, MOVES, UP, V } = Domo.kit, { sin, cos, abs, max, min, PI, round, floor, ceil } = Math, TAU = PI * 2;
const lathe = (L, n = 40) => new T.LatheGeometry(L.map(q => new T.Vector2(...q)), n), add = (B, g, c, ...o) => join(B, g, Array.isArray(c) ? () => c : c, ...o), rnd = (i, k) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - floor(x); };

/** A shape as plain lists, and the same shape turned. */
const plain = g => { const p = g.attributes.position, q = g.attributes.normal, L = a => Array.from({ length: a.count }, (_, i) => [a.getX(i), a.getY(i), a.getZ(i)]); return { P: L(p), N: L(q), I: Array.from(g.index.array) }; }, turned = (g, e) => { const q = new T.Quaternion().setFromEuler(e), f = L => L.map(a => V(...a).applyQuaternion(q).toArray()); return { P: f(g.P), N: f(g.N), I: g.I }; };

const R = .29, BIG = 1.18; // how wide the jar is, and how much larger he holds it than it is modelled
const COIN = .098, THICK = .03, RING = 5, PER = RING + 1, LAYER = .0385, FLOOR = .035, FULL = 11 * PER; // the coins lie in rounds of six: five leaning on each other and one in the middle
const GOLD = [hex('#F3B43A'), hex('#EFA52C'), hex('#F6C356')], RIBBON = hex('#6C9BD2'), RIBBON2 = hex('#4A79B4');
const HANG = -.66; // the tag hangs a little to the side, so that it can be read
const GLASSV = 'varying vec3 vN; varying float vY; void main() { vN = normalize(normalMatrix * normal); vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
/** Nearly nothing in the middle, bright at the rim, a tall window on the left and a thin one on the right. */
const GLASSF = `uniform vec3 uTint, uRim; varying vec3 vN; varying float vY; void main() { vec3 n = normalize(vN); float e = 1. - abs(n.z), r = smoothstep(.35, .97, e), h = smoothstep(.05, .11, vY) * (1. - smoothstep(.4, .46, vY)), w = h * (smoothstep(.15, .08, abs(n.x + .55)) + .6 * smoothstep(.045, .02, abs(n.x + .33)) + .5 * smoothstep(.06, .03, abs(n.x - .72)));
 float a = clamp(.06 + .58 * r * r + .55 * w, 0., 1.); gl_FragColor = vec4(mix(uRim, vec3(1.), w) * uTint * a, a); }`;

/** Where coin number i lies: its place and how it leans. */
function spot(i) {
  const l = floor(i / PER), j = i % PER, mid = j === RING, a = j / RING * TAU + l * .66 + (rnd(i, 1) - .5) * .2, r = mid ? .02 * rnd(i, 2) : .148 + .008 * rnd(i, 3), y = FLOOR + l * LAYER + (mid ? .012 : .004 * (j % 2)) + .003 * rnd(i, 4);
  return { at: V(sin(a) * r, y, cos(a) * r), rot: new T.Euler(mid ? (rnd(i, 5) - .5) * .22 : (rnd(i, 5) - .5) * .16, a, mid ? (rnd(i, 6) - .5) * .22 : .17 + .08 * rnd(i, 6), 'YXZ') };
}
/** How many coins show that share of the goal: one as soon as there is anything, all of them only when it is reached. */
const coinsFor = q => q <= 0 ? 0 : q >= 1 ? FULL : clamp(round(q * FULL), 1, FULL - 2);

/** The paper tag, with the name of the goal in handwriting. */
function writing(name) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 160; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  t.write = name => {
    x.clearRect(0, 0, 256, 160); x.fillStyle = '#FBF1DE'; x.beginPath(); x.moveTo(34, 6); x.lineTo(238, 6); x.quadraticCurveTo(250, 6, 250, 18); x.lineTo(250, 142); x.quadraticCurveTo(250, 154, 238, 154); x.lineTo(34, 154); x.quadraticCurveTo(28, 154, 24, 148); x.lineTo(6, 92); x.quadraticCurveTo(2, 80, 6, 68); x.lineTo(24, 12); x.quadraticCurveTo(28, 6, 34, 6); x.fill();
    x.strokeStyle = 'rgba(74,121,180,.5)'; x.lineWidth = 3; x.stroke(); x.fillStyle = '#4A79B4'; x.beginPath(); x.arc(27, 80, 9, 0, TAU); x.fill(); x.fillStyle = '#5A3040'; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (!name) { x.fillStyle = '#EA7F33'; x.beginPath(); x.moveTo(144, 122); x.bezierCurveTo(74, 78, 100, 34, 144, 62); x.bezierCurveTo(188, 34, 214, 78, 144, 122); x.fill(); } else {
      const W = name.trim().split(/\s+/); let best = null; for (let k = 1; k <= W.length; k++) { const L = [W.slice(0, k).join(' '), W.slice(k).join(' ')].filter(Boolean); let s = L.length > 1 ? 62 : 84; for (; s > 22; s -= 2) { x.font = `700 ${s}px Caveat, cursive`; if (L.every(l => x.measureText(l).width < 194)) break; } if (!best || s > best.s) best = { L, s }; }
      x.font = `700 ${best.s}px Caveat, cursive`; best.L.forEach((l, i) => x.fillText(l, 146, 82 + (i - (best.L.length - 1) / 2) * best.s * .84, 206)); }
    t.needsUpdate = true; };
  t.write(name); return t;
}

export class Jar {
  constructor(d) {
    this.d = d; const g = this.g = new T.Group(), soft = this.body = new T.Group(); g.name = 'jar'; g.visible = false; g.add(soft); d.scene.add(g); this.n = 0; this.k = 0; this.hop = this.vh = 0; this.lean = 0; this.at = V();
    // the coins: all of them in one piece, drawn as far as they are there
    const one = plain(lathe([[0, 0], [COIN * .95, 0], [COIN, .004], [COIN, THICK - .004], [COIN * .95, THICK], [COIN * .82, THICK], [COIN * .78, THICK - .007], [0, THICK - .007]], 26)), P = { pos: [], nor: [], tone: [], ao: [], idx: [] }; this.spots = Array.from({ length: FULL }, (_, i) => spot(i));
    this.spots.forEach((s, i) => { const c = GOLD[i * 7 % 3], deep = 1 - .1 * rnd(i, 8); add(P, turned(one, s.rot), c.map(v => v * deep), s.at.toArray()); }); this.per = P.idx.length / FULL; this.pile = done(P, d, soft, { gloss: .6, bump: 0, vinyl: 1 }); this.pile.geometry.setDrawRange(0, 0);
    // the coins on their way
    this.fly = Array.from({ length: 10 }, (_, i) => { const B = { pos: [], nor: [], tone: [], ao: [], idx: [] }; add(B, one, GOLD[i % 3], [0, -THICK / 2, 0]); const m = done(B, d, d.scene, { gloss: .6, bump: 0, vinyl: 1 }); m.visible = false; m.name = 'jar'; m.rotation.order = 'YXZ'; return m; });
    // ribbon, bow and tag
    const B = { pos: [], nor: [], tone: [], ao: [], idx: [] }, neck = .2235, rib = p => blend(RIBBON2, RIBBON, clamp(.5 + p[1] * 14)); add(B, lathe([[neck, -.02], [neck + .013, -.014], [neck + .016, 0], [neck + .013, .014], [neck, .02]], 40), rib, [0, .5, 0]);
    const loop = s => tube([[0, 0, 0], [s * .05, .036, .012], [s * .098, .03, .016], [s * .102, -.012, .012], [s * .05, -.016, .008], [0, 0, 0]], .0125, 22, 8), end = s => tube([[0, 0, 0], [s * .024, -.045, .012], [s * .05, -.092, .004]], .0115, 10, 8); for (const s of [-1, 1]) { add(B, loop(s), rib, [-.1, .5, neck * .93], [0, -.42, 0], [1, 1, .8]); add(B, end(s), rib, [-.1, .5, neck * .93], [0, -.42, 0], [1, 1, .6]); } add(B, ball(.02, 14, 10), RIBBON2, [-.1, .5, neck * .93 + .012], [0, 0, 0], [1, 1.05, .8]);
    add(B, tube([[.06, .49, neck * .98], [.085, .455, neck + .055], [.1, .43, neck + .066]], .0045, 8, 6), RIBBON2); this.dress = done(B, d, soft, { gloss: .25, bump: 0 });
    this.tag = new T.Mesh(new T.PlaneGeometry(.232, .145), new T.MeshBasicMaterial({ map: writing(''), transparent: true, side: T.DoubleSide, alphaTest: .4 })); this.tag.geometry.translate(.105, 0, 0); const hang = this.hang = new T.Group(); hang.position.set(.1, .43, neck + .069); hang.rotation.set(-.16, .3, HANG); hang.add(this.tag); soft.add(hang);
    // the glass comes last, so that everything in it shines through
    const prof = [[0, .012], [R * .8, .012], [R * .93, .02], [R, .06], [R, .12], [R, .2], [R, .28], [R, .36], [R * .985, .405], [R * .93, .445], [R * .83, .475], [.222, .492], [.216, .51], [.216, .545], [.236, .553], [.241, .565], [.236, .577], [.218, .58], [.204, .572], [.2, .55]];
    this.glass = new T.Mesh(lathe(prof, 48), new T.ShaderMaterial({ vertexShader: GLASSV, fragmentShader: GLASSF, transparent: true, depthWrite: false, premultipliedAlpha: true, uniforms: { uTint: AIR.uTint, uRim: { value: V(.93, .97, 1) } /* darker for the pictures on the page, because its paper is light */ } })); this.glass.renderOrder = 5; soft.add(this.glass); this.name = '';
  }
  coins(q) { return coinsFor(q); }
  /** Whose jar it is, and how many coins lie in it. */
  set(name, n) { if (name !== this.name) { this.name = name; this.tag.material.map.write(name); } this.fill(n); }
  fill(n) { this.n = clamp(round(n), 0, FULL); this.pile.geometry.setDrawRange(0, this.n * this.per); }
  /** A coin has landed, or he sets it down: the whole jar gives a little. */
  knock(v) { this.vh += v; }
  /** Where the coins end at the moment, in the world. */
  spot(i, out = V()) { const s = this.spots[clamp(i, 0, FULL - 1)]; this.body.updateMatrixWorld(true); return this.body.localToWorld(out.copy(s.at)); }
  /** After his body has moved. */
  step(dt) {
    const { g, d } = this; g.visible = this.k > .01; if (!g.visible) return; this.hop += this.vh * dt; this.vh += (-420 * this.hop - 17 * this.vh) * dt; const q = clamp(this.hop, -.16, .16); g.position.copy(this.at); g.rotation.set(0, this.turn || 0, this.lean); g.scale.setScalar(max(.001, this.k) * BIG); this.body.scale.set(1 + q * .5, 1 - q, 1 + q * .5);
    this.hang.rotation.z = HANG + .1 * sin(d.t * 2.3) - 1.6 * this.lean + q; this.tag.material.color.copy(AIR.uTint.value ? new T.Color(AIR.uTint.value.x, AIR.uTint.value.y, AIR.uTint.value.z) : this.tag.material.color); }
  hide() { this.k = 0; this.g.visible = false; for (const m of this.fly) m.visible = false; }
}

/** One after the other: a few slowly, many quickly. */
const gap = n => n < 4 ? .56 : .24;
const FIRST = 1.72, TAKE = 1.0; // the first coin falls, or comes out, after so many seconds
/** The jar before his belly, held with one hand or with both. `up`: how high he lifts it to show it. */
function carry(p, k, d, J, upto) {
  const e = ss(.04, .34, k), z = d.at.z + .88 + .85 * d.front; J.k = (e + .22 * sin(e * PI) * (1 - e)) * (1 - ss(upto - .3, upto - .04, k)); J.at.set(d.at.x + (d.s.px || 0) * .9 - .04 + (d.on === 'summer' ? .2 : 0) /* the duck of his swimming ring needs its place */, d.root.position.y + .2 + max(0, d.s.by) + (J.lift || 0), z);
}
/** The hand (Domo's own frame) at a place in the world. */
const reachTo = (d, v) => { const q = d.body.worldToLocal(v.clone()); return [q.x, q.y - UP, q.z]; };

/** opt: from, to (how many coins lie in it before and after), name, full (the goal is reached), out (something is taken out). */
MOVES.save = {
  long: .8, start(d, o) { const J = d.jar, n = abs(o.to - o.from); d.act.n = clamp(n, 1, o.out ? 4 : 9); J.hide(); J.lift = 0; J.turn = 0; J.lean = 0; J.set(o.name || '', o.out ? max(o.from, d.act.n) : min(o.from, max(0, o.to - 1))); d.act.d = o.out ? TAKE + (d.act.n - 1) * .62 + 2.5 : FIRST + (d.act.n - 1) * gap(d.act.n) + (o.full ? 4.2 : 2.9); },
  end(d) { d.jar.hide(); d.onJar?.('end'); },
  f(p, k, d, a) {
    const J = d.jar, o = a.opt, m = a.mem, n = a.n, last = o.out ? TAKE + (n - 1) * .62 : FIRST + (n - 1) * gap(n), end = a.d; p.alone = 1; carry(p, k, d, J, end); m.t = k; const e = ss(.06, .36, k) * (1 - ss(end - .28, end - .02, k)), J0 = reachTo(d, J.at), side = R * BIG + .075;
    // the hand that always holds it: under his right side, where we see it
    const hold = [-(J0[0] - side), J0[1] + .27, J0[2] + .02], other = [J0[0] + side, J0[1] + .27, J0[2] + .02]; if (k > .1) once(d, 'in', () => { d.onJar?.('jar'); });
    if (o.out) {
      const t = k - TAKE, i = clamp(floor(t / .62), 0, n - 1), u = clamp((t - i * .62) / .62), busy = ss(TAKE - .5, TAKE - .15, k) * (1 - ss(last + .5, last + .8, k)), dip = 1 - ss(.0, .45, u) * (1 - ss(.75, 1, u)) * (t > 0 ? 1 : 0); face(p, k < TAKE + .2 ? 'open' : k < last + .5 ? 'happy' : 'grin');
      hands(p, hold, other, e); hands(p, null, [J0[0] + mix(.42, .1, dip), J0[1] + mix(.86, .77, dip), J0[2] + mix(.12, .04, dip)], busy); p.hx += .1 * busy * dip; p.ly = -.45 * busy * dip; p.lx = .25 * busy;
      if (t > .02) for (let q = 0; q <= i; q++) if (t > q * .62 + .02) once(d, 'o' + q, () => { J.fill(max(o.to, J.n - max(1, ceil((o.from - o.to) / n)))); if (q === n - 1) J.fill(o.to); J.knock(-1.4); d.onJar?.('take', q); });
      J.fly.forEach((c, q) => { const w = t - q * .62; if (q >= n || w < .02 || w > 1.25) { c.visible = false; return; } if (!c.visible) c.at0 = J.at.clone().add(V(.1, .78, .04)); c.visible = true; const r = ss(.02, .3, w), f = max(0, w - .34); c.position.set(mix(c.at0.x, c.at0.x + .3, r) + f * .35, c.at0.y + .1 * r + 3.4 * f - 1.1 * f * f, c.at0.z + .1 * r + f * .5); c.rotation.set(.5 + f * 13, .4, .2); c.scale.setScalar(BIG * ss(0, .12, w) * (1 - ss(1.0, 1.25, w))); });
      if (k > last + .6) once(d, 'has', () => d.onJar?.('out')); J.lift = .06 * sin(clamp((k - last - .6) / 1.2) * PI); p.hz += .06 * sin(k * 5) * ss(last + .5, last + .8, k) * (1 - ss(end - .5, end - .2, k)); p.blush = max(p.blush || 0, .6 * ss(last + .5, last + .9, k)); return; }
    const show = ss(.52, .8, k) * (1 - ss(1.12, 1.4, k)), over = ss(1.12, 1.45, k) * (1 - ss(last + .1, last + .42, k)), proud = ss(last + .72, last + 1.02, k) * (1 - ss(end - .42, end - .12, k)), since = k - last;
    J.lift = .2 * proud + (o.full ? .1 * proud : 0); const rattle = proud * sin(since * 26) * (since < 1.75 ? 1 : 0); J.lean = .11 * rattle; if (proud > .4 && abs(rattle) > .9) J.vh += .12 * (rattle > 0 ? 1 : -1);
    hands(p, hold, other, e); const sway = .02 * sin(max(0, k - FIRST) / gap(n) * TAU) * (n > 1 ? 1 : 0); hands(p, null, [.78, .98, .5], show); hands(p, null, [J0[0] + .06, J0[1] + .97 + sway, J0[2] + .05], over);
    face(p, k < .5 ? 'open' : k < 1.2 ? 'grin' : since < .5 ? 'happy' : 'grin'); p.lx = .6 * show + .1 * over; p.ly = .35 * show - .5 * over * (1 - ss(last + .3, last + .6, k)); p.hx += .1 * over - .05 * proud; p.hz += -.06 * show + .05 * sin(since * 8) * proud; p.hy += .16 * show; p.blush = max(p.blush || 0, .8 * proud);
    // the coin he shows us, then one after the other
    const palm = d.arms[1].hold.getWorldPosition(V()), left = o.to - J.n;
    J.fly.forEach((c, q) => {
      const w = k - FIRST - q * gap(n), here = q ? w > -.13 : k > .62; if (q >= n || !here || c.done === a) { c.visible = false; return; }
      c.visible = true; if (w < 0) { const s = q ? 1 : ss(.62, .8, k); c.position.set(palm.x + (q ? 0 : .02), palm.y + (q ? -.03 : mix(.135, -.03, over)), palm.z + mix(.1, .03, over)); c.rotation.set(PI / 2 * (1 - over) + .1, q ? .5 * q : .5 * sin(k * 3) * show + 0, mix(0, .5, over)); c.scale.setScalar((q ? ss(-.13, -.03, w) : s + .3 * sin(s * PI)) * mix(BIG, 1.5, q ? 0 : show)); c.from = null; return; }
      const goal = clamp(round(o.to - (n - 1 - q) * max(1, (o.to - min(o.from, max(0, o.to - 1))) / n)) - 1, 0, FULL - 1), s = J.spots[goal]; if (!c.from) c.from = c.position.clone(); const to = J.spot(goal), h = max(.02, c.from.y - to.y), T1 = Math.sqrt(2 * h / 8.5), u = clamp(w / T1);
      c.scale.setScalar(BIG); c.position.set(mix(c.from.x, to.x, min(1, u * 1.5)), c.from.y - h * u * u, mix(c.from.z, to.z, min(1, u * 1.5))); c.rotation.set(mix(6 + q, s.rot.x, u), mix(q, s.rot.y, u), mix(2, s.rot.z, u));
      if (u >= 1) { c.done = a; c.visible = false; J.fill(max(J.n, goal + 1)); J.knock(1.5); d.v.sq += .5; d.onJar?.('coin', q, J.n); } });
    if (k > last + .55) once(d, 'all', () => { J.fill(o.to); });
    if (since > .74) once(d, 'up', () => { d.v.by = o.full ? 3.2 : 1.5; d.onJar?.(o.full ? 'full' : 'proud'); if (o.full) d.confetti(); else d.hearts(2, .4); });
  } };
