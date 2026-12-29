// The weather around Domo, and what he and the cat do in it: rain and the umbrella, storm, wind, fog, clouds, sun, snow.
import * as T from './three-1cf3b209.js';
import { Domo } from './domo-97795bb8.js';
import { Cat } from './domo-cat-97795bb8.js';
import { clamp, mix, ss, smin, hex, blend, stick, net, pack } from './domo-make-5bdda191.js';
const { sin, cos, abs, max, min, PI, hypot, sqrt, random } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), rest = () => new Promise(f => setTimeout(f));
const { face, hands, once, up, MOVES, AIR, AT, RISE } = Domo.kit;
/** A path through time: pairs of a moment and a value, with soft turns. */
const way = (k, L) => { if (k <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (k < L[i][0]) return mix(L[i - 1][1], L[i][1], ss(L[i - 1][0], L[i][0], k)); return L.at(-1)[1]; };

// ---------- drops, splashes and gusts: the graphics card moves them, nothing is counted here ----------
const RAIN = `uniform float uT, uN, uS, uG, uSpan; uniform vec4 uDry; varying vec2 vQ; varying float vA, vK;
float h(float n) { return fract(sin(n * 91.345) * 4753.5453); }
void main() { vQ = uv; vA = 1.; vK = 0.; vec3 p = position; float s = position.y;
#if KIND == 0
 float v = 6.4 + 2.4 * h(s * 7.), H = 7.4, y = H - .9 - H * fract(s + uT * v / H), l = .2 + .2 * h(s * 5.); p = vec3(position.x * uSpan + uS * (2. - y - uv.y * l), y + uv.y * l, position.z); vec2 d = (p.xz - uDry.xy) / uDry.z; if (dot(d, d) < 1. && y < uDry.w || h(s * 3.3) > uN) vA = 0.; vec4 q = modelViewMatrix * vec4(p, 1.); q.x += (uv.x - .5) * .021;
#elif KIND == 1
 float c = s * 10. + uT * (1.7 + h(s)), n = floor(c); vK = fract(c); float a = h(n * .37 + s); p = vec3((a - .5) * 10. * uSpan, uG, mix(-2., 1.15, h(n * .73 + s * 3.))); vec2 d = (p.xz - uDry.xy) / uDry.z; if (dot(d, d) < 1. || h(n + s * 9.) > uN) vA = 0.; vec4 q = modelViewMatrix * vec4(p, 1.); q.xy += (uv - vec2(.5, .18)) * vec2(.2, .17) * (.5 + .7 * vK);
#elif KIND == 2
 float c = s * 10. + uT * (2.1 + h(s)), n = floor(c); vK = fract(c); float a = h(n * .37 + s) * 6.28318, r = sqrt(h(n * .73 + s * 3.)) * .92; p = vec3(sin(a) * r * uDry.x, .03 - uDry.y * (1. - cos(r * 1.25)) / .6847, cos(a) * r * uDry.x); vA = step(h(n + s * 9.), uN); vec4 q = modelViewMatrix * vec4(p, 1.); q.xy += (uv - vec2(.5, .18)) * vec2(.17, .16) * (.5 + .7 * vK);
#elif KIND == 3
 float c = s * 10. + uT * (.8 + .5 * h(s)), n = floor(c), k = fract(c); p = vec3(position.x, uDry.y - .02 - 3.4 * k * k, position.z); vA = step(h(n + s * 9.), uN) * smoothstep(1., .75, k); vec4 q = modelViewMatrix * vec4(p, 1.); q.xy += (uv - .5) * vec2(.03, .05 + .2 * k);
#elif KIND == 5
 float v = .55 + .5 * h(s * 7.), H = 6.4, y = H - .8 - H * fract(s + uT * v / H), z = .035 + .05 * h(s * 3.); p = vec3(position.x * uSpan + uS * (2. - y) * 3. + .22 * sin(uT * (.7 + h(s * 9.)) + s * 60.), y, position.z); vA = step(h(s * 3.3), uN) * (.75 + .25 * h(s * 11.)); vec4 q = modelViewMatrix * vec4(p, 1.); q.xy += (uv - .5) * 2. * z;
#else
 float v = 6. + 5. * h(s * 7.), l = 1.1 + 1.5 * h(s * 5.), x = -7. + fract(s * 13. + uT * v / 17.) * 17. + uv.x * l, y = .35 + 3.4 * h(floor(s * 13. + uT * v / 17.) + s * 2.); p = vec3(x, y + sin(x * 1.25 + s * 40.) * .13, position.z); vA = uN * sin(uv.x * 3.14159); vec4 q = modelViewMatrix * vec4(p, 1.); q.y += (uv.y - .5) * .022 * sin(uv.x * 3.14159);
#endif
 gl_Position = projectionMatrix * q; }`, PAINT = `varying vec2 vQ; varying float vA, vK; uniform vec4 uC;
void main() { float a = vA * uC.a; vec2 q = vQ * 2. - 1.; if (a < .004) discard;
#if KIND == 0
 a *= smoothstep(1., .25, abs(q.x)) * smoothstep(0., .3, vQ.y) * (1. - .55 * vQ.y);
#elif KIND == 3 || KIND == 5
 a *= smoothstep(1., .35, length(q));
#elif KIND == 4
 a *= smoothstep(1., .1, abs(q.y));
#else
 { float k = vK, r = length(vec2(q.x, (q.y + .64) * 3.)), o = smoothstep(.17, .05, abs(r - .22 - .62 * k)) * (1. - k), y = -.62 + 5.2 * k * (1. - k); vec2 e = vec2(abs(q.x) - .2 - .5 * k, q.y - y); o = max(o, smoothstep(.17, .07, length(e)) * (1. - k * .7)); a *= o; }
#endif
 gl_FragColor = vec4(uC.rgb, a); }`;
const swarm = (kind, n, spot, uni, long = 1) => {
  const g = new T.BufferGeometry(), P = [], U = [], I = []; for (let i = 0; i < n; i++) { const s = (i + random()) / n, [x, z] = spot(i, n), o = P.length / 3; for (let j = 0; j <= long; j++) for (const y of [0, 1]) { P.push(x, s, z); U.push(long > 1 ? j / long : j, y); } for (let j = 0; j < long; j++) { const e = o + j * 2; I.push(e, e + 2, e + 1, e + 1, e + 2, e + 3); } }
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); const m = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: RAIN, fragmentShader: PAINT, defines: { KIND: kind }, transparent: true, depthWrite: false, uniforms: uni })); m.frustumCulled = false; m.renderOrder = 5; m.visible = false; return m;
};

// ---------- the umbrella: eight panels, warm yellow, with a scalloped edge ----------
const WIDE = 1.5, HIGH = .56, LONG = 2.42;
/** Where he holds it in each outfit: x, y, z, lean, tilt and the length of the stick. Measured on the outfits, so that the canopy stays a hand's breadth above every roof, chimney and hat, and the stick passes beside his head. */
const HOLD = { '': [1.02, .9, .5, .06, .14, 2.58], party: [1.04, .9, .5, .06, .04, 2.8], tree: [1.09, 1, .4, .06, .06, 2.7], santa: [1.02, .9, .5, .06, .2, 2.92], night: [.98, .9, .5, .06, .16, 2.87], rain: [1.02, .9, .5, .06, .14, 2.62], chef: [1.02, .9, .5, .06, .12, 2.88], summer: [.98, .9, .5, .06, .12, 2.62], shop: [1.02, .9, .5, .06, .14, 2.8], bank: [1.02, .9, .5, .06, .14, 2.58], bell: [1.02, .9, .5, .06, .14, 2.74], art: [1.02, .9, .5, .06, .14, 2.8], frost: [1.02, .9, .5, .06, .14, 2.8] };
function canopy() {
  const P = [], N = [], C = [], A = [], I = [], nu = 128, nv = 14, sheet = (u, v) => { const g = u * 2 * PI, w = abs(((u * 8) % 1) - .5) * 2, W = w * w, r = WIDE * v * (1 - .085 * (1 - W) * v ** 3), t = v * 1.25; return V(sin(g) * r, HIGH * ((cos(t) - 1) / (1 - cos(1.25))) - .035 * (1 - W) * sin(v * PI) - .035 * W ** 4 * v ** 8, cos(g) * r); };
  for (const side of [1, -1]) { const o = P.length; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = max(.004, j / nv), p = sheet(u, v), a = sheet(u + .002, v).sub(sheet(u - .002, v)), b = sheet(u, min(1, v + .01)).sub(sheet(u, v - .01 * (v > .02 ? 1 : .2))), n = b.cross(a).normalize(); if (n.y < 0) n.negate(); const w = abs(((u * 8) % 1) - .5) * 2, k = (u * 8 | 0) % 2; let c = blend(hex('#F3B840'), hex('#EDA92E'), k); c = blend(c, hex('#C98524'), ss(.93, .985, w) * .75); c = blend(c, hex('#D8932A'), ss(.955, .985, v)); if (side < 0) c = blend(blend(hex('#D99C33'), hex('#CF9029'), k), hex('#8A5A2B'), ss(.93, .97, w)); if (side < 0) p.addScaledVector(n, -.016); P.push([p.x, p.y, p.z]); N.push([n.x * side, n.y * side, n.z * side]); C.push(c); A.push(side > 0 ? 1 : mix(.62, .9, v)); if (i < nu && j < nv) { const e = o + j * (nu + 1) + i, f = e + nu + 1; side > 0 ? I.push(e, f, e + 1, e + 1, f, f + 1) : I.push(e, e + 1, f, e + 1, f + 1, f); } } }
  return pack({ P, N, I, A }, (_, i) => C[i]);
}
const solid = (d, p, to, o = {}) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(p.nor, 3, true)); g.setAttribute('aAO', new T.BufferAttribute(p.ao, 2, true)); g.setAttribute('aTone', new T.BufferAttribute(p.tone, 4, true)); g.setIndex(new T.BufferAttribute(p.idx, 1)); return d.mesh(g, d.clay('#FFFFFF', { lit: 1, hue: 1, ...o }), to); };
const tube = (L, r, n = 30, m = 12) => new T.TubeGeometry(new T.CatmullRomCurve3(L.map(p => V(...p))), n, r, m);

// ---------- what the sky does to the light: tint, picture filter for the page, how many drops, clouds, fog, wind ----------
export const AIRS = {
  clear: { tint: [1, 1, 1], dull: 1 }, clouds: { tint: [.95, .96, .98], dull: .7, cloud: 1 }, rain: { tint: [.86, .89, .94], dull: .35, rain: .8, cloud: 1, slant: .07 }, storm: { tint: [.73, .77, .86], dull: .2, rain: 1, cloud: 1, slant: .34, wind: .3 },
  wind: { tint: [.97, .98, .99], dull: .8, wind: .34 }, fog: { tint: [.94, .96, .98], dull: .3, fog: 1 }, snow: { tint: [.96, .98, 1], dull: .6, cloud: 1, fall: 1, slant: .03 } };

export class Sky {
  constructor(d) {
    this.d = d; this.on = ''; this.t = 0; this.cat = null; this.tint = [1, 1, 1]; this.dull = 1; this.v = { rain: 0, cloud: 0, fog: 0, fall: 0, slant: 0 }; this.up = 0; this.flip = 0; this.held = 0; this.live = false; this.steady = this.free = true; this.hops = [];
    const U = this.U = { uT: { value: 0 }, uN: { value: 0 }, uS: { value: 0 }, uG: { value: .1 }, uSpan: { value: 1 }, uDry: { value: { x: 0, y: 0, z: .01, w: 0 } }, uC: { value: { x: .86, y: .91, z: .97, w: .6 } } }, G = this.W = { ...U, uN: { value: 0 }, uC: { value: { x: 1, y: 1, z: 1, w: .55 } } };
    this.drops = swarm(0, 230, () => [(random() - .5) * 10, mix(-2.6, 1.7, random())], U); this.rings = swarm(1, 46, () => [0, 0], U); this.fluff = swarm(5, 170, () => [(random() - .5) * 10, mix(-3.2, 1.9, random())], { ...U, uN: { value: 0 }, uC: { value: { x: 1, y: 1, z: 1, w: 1 } } }); this.gusts = swarm(4, 13, () => [0, mix(-1.8, 1.5, random())], G, 16); for (const m of [this.drops, this.rings, this.fluff, this.gusts]) d.scene.add(m);
  }
  /** Everything that a kind of weather needs, made in small steps when it is first wanted. */
  async need(kind) {
    const d = this.d, jobs = []; if (/rain|storm/.test(kind)) jobs.push(this.brolly || (this.brolly = this.sew())); if (/rain|storm|clouds|snow/.test(kind)) jobs.push(this.puffs || (this.puffs = this.cotton())); if (kind === 'fog') jobs.push(this.haze || (this.haze = this.mist())); if (kind) jobs.push(this.friend || (this.friend = Promise.all([Cat.make(d), import('./domo-kitty-97795bb8.js'), import('./domo-pal-97795bb8.js')]).then(([c, K]) => { this.cat = d.cat = c; d.rays.heed(c.g, 'cat', .3); c.at = V(9, .1, .6); c.ry = 0; c.go = null; this.hat(d.on); this.mind = d.kitty = new K.Kitty(d, this); this.watch = K.watch; return c; }))); if (d.kind === 'snow' && !d.calm) jobs.push(this.fallen || (this.fallen = Promise.all([this.friend, import('./domo-pal-97795bb8.js')]).then(([, m]) => m.snowfall(d, this)))); await Promise.all(jobs);
  }
  async sew() {
    const d = this.d, g = this.umb = new T.Group(); g.visible = false; d.scene.add(g); await rest(); const top = this.top = new T.Group(); top.position.y = LONG; g.add(top); solid(d, canopy(), top, { felt: 1 }); await rest(); const wood = d.clay('#C99561'), dark = d.clay('#8A5A2B');
    d.mesh(tube([[0, .1, 0], [0, -.1, 0], [0, -.2, 0], [0, -.3, 0], [-.032, -.385, 0], [-.105, -.418, 0], [-.174, -.376, 0], [-.188, -.3, 0]], .031, 40), wood, g); d.mesh(new T.SphereGeometry(.034, 14, 10), wood, g, [-.188, -.3, 0]); { const k = new T.CylinderGeometry(.031, .031, 1, 12, 1, true); k.translate(0, .5, 0); this.stem = d.mesh(k, wood, g); } const tip = this.tip = new T.Group(); g.add(tip); d.mesh(new T.SphereGeometry(.05, 16, 12), dark, tip, [0, .03, 0]); d.mesh(new T.ConeGeometry(.028, .13, 12), dark, tip, [0, .1, 0]);
    const n = { x: WIDE * .98, y: HIGH, z: 1, w: 0 }, U = this.U; this.hits = swarm(2, 26, () => [0, 0], { ...U, uDry: { value: n } }); top.add(this.hits); this.drip = swarm(3, 24, i => { const a = (i % 8 + .5) / 8 * 2 * PI - PI / 8; return [sin(a) * WIDE * .985, cos(a) * WIDE * .985]; }, { ...U, uDry: { value: { x: 0, y: -HIGH - .03, z: 1, w: 0 } } }); top.add(this.drip);
  }
  async cotton() {
    const d = this.d, make = async L => { const f = (x, y, z) => { let q = 9; for (const [a, b, c, r] of L) q = smin(q, hypot(x - a, y - b, z - c) - r, .16); return max(q, -(y + .2 + .03 * sin(x * 7))); }, it = net(f, [-1.05, -.28, -.55], [1.05, .72, .55], .072); let q; while (!(q = it.next()).done) await rest(); const g = new T.BufferGeometry(), m = pack(q.value, () => [255, 255, 255]); g.setAttribute('position', new T.BufferAttribute(m.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(m.nor, 3, true)); g.setAttribute('aAO', new T.BufferAttribute(m.ao, 2, true)); g.setIndex(new T.BufferAttribute(m.idx, 1)); g.isInstancedBufferGeometry = true; g.instanceCount = 7; return g; };
    const A = await make([[-.55, 0, 0, .34], [-.12, .2, .02, .43], [.38, .1, -.02, .38], [.72, -.03, .02, .25], [.12, -.02, .16, .34]]), B = await make([[-.4, 0, 0, .3], [.02, .14, 0, .36], [.42, .02, .02, .28]]); this.wool = d.clay('#FFFFFF', { lit: 1, fur: [.075, 27, 7, 1], bump: .25, haze: 0, pale: .8 }); this.wool.uniforms.uFire = { value: new T.Vector3() }; this.dye(); this.thread = d.kit.flat({ color: '#FFFFFF', opacity: .35 });
    this.sheep = [[A, .95, 3.32, -1.7, 1], [B, -1.75, 3.5, -2.4, .8], [B, 2.75, 3.0, -1.3, .9], [A, -4.1, 2.95, -2.2, .9], [B, 4.4, 3.4, -2, 1]].map(([g, x, y, z, k], i) => { const o = new T.Group(); d.scene.add(o); o.visible = false; const m = d.mesh(g, this.wool, o); m.frustumCulled = false; m.scale.setScalar(k); for (const q of [-.3, .35]) d.mesh(new T.CylinderGeometry(.005, .005, 4, 5), this.thread, o, [q * k, 2.3 * k, 0]); return { o, x, y, z, i }; });
    { const s = new T.Shape(); [[.02, .5], [-.2, .02], [-.04, .05], [-.1, -.42], [.2, .14], [.05, .11], [.2, .5]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const g = new T.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 4, steps: 1, curveSegments: 3 }); this.bolt = new T.Group(); this.bolt.visible = false; d.scene.add(this.bolt); this.zig = d.mesh(g, d.clay('#FFC83A'), this.bolt); d.mesh(new T.CylinderGeometry(.005, .005, 4, 5), this.thread, this.bolt, [.1, 2.5, .03]); }
  }
  async mist() { const d = this.d, map = d.kit.soft([[0, 'rgba(255,255,255,.95)'], [.35, 'rgba(255,255,255,.62)'], [.7, 'rgba(255,255,255,.18)'], [1, 'rgba(255,255,255,0)']], 128); this.fogs = Array.from({ length: 9 }, (_, i) => { const m = d.mesh(new T.PlaneGeometry(1, 1), d.kit.flat({ map, opacity: 0 }), d.scene); m.renderOrder = i < 5 ? 0 : 6; m.visible = false; return { m, x: (i / 9 - .5) * 11 + random(), y: i < 5 ? .5 + random() * 1.7 : .1 + random() * .5, z: i < 5 ? -2.6 + i * .35 : 1.2 + (i - 5) * .2, w: 3.4 + random() * 1.8, v: (.12 + random() * .14) * (i % 2 ? 1 : -1), a: i < 5 ? .62 : .5 }; }); }

  /** A new forecast. With `show` he and the cat act it out once; without, it is simply there. */
  async set(kind, show = true) {
    const d = this.d, was = this.on, mine = this.ask = {}; if (kind === 'clear' && !show) kind = ''; this.on = kind; const A = AIRS[kind] || AIRS.clear; this.aim = A; this.here = false; this.dressed(); if (d.act?.name === 'wx') d.stop(); d.guest = kind || this.stay ? 1 : 0; d.over = this.wet() ? 1.27 : 0; if (this.wet() && d.fridge?.mode === 'stand') { d.fridge.mode = 'slide'; d.fridge.v = .5; } /* nobody leaves a fridge out in the rain, and the umbrella needs its place */ d.reframe(); if (!kind) return this.stay ? this.quiet() : this.leave(); await this.need(kind); if (this.ask !== mine) return; this.here = true;
    if (show && !d.calm && !(d.away > .3)) { d.idle = null; d.do('wx', { kind: kind === 'clear' ? (d.time === 'night' ? 'stars' : 'sun') : kind }); } else this.quiet();
  }
  /** Without a show: the umbrella is open and the cat sits beside him. */
  quiet() { const c = this.cat; if (c && !this.mind?.on && !(c.g.visible && !c.go && this.sits)) this.come(this.d.calm); }
  /** The hour, the season and the weather belong together. */
  dressed() { const d = this.d, A = this.aim || AIRS.clear, wet = (A.rain || 0) > 0; this.tint = A.tint; this.dull = A.dull; d.air(); d.flakes.visible = (d.kind === 'snow' && !wet || this.on === 'snow') && !d.calm; const L = d.leaves, wind = this.on === 'wind' || this.on === 'storm'; L.visible = !d.calm && d.kind !== 'snow' && (wind || !wet && (d.kind === 'spring' || d.kind === 'autumn')); const c = { spring: ['#F9C9D6', '#FCE4EA', '#F2AFC2'], autumn: ['#D9702B', '#B8461F', '#E5A435'], summer: ['#7E9C4B', '#A2B45C', '#5F8145'], winter: ['#A98A5C', '#8C6E48', '#C2A878'] }[d.kind]; if (c) { const q = AIR.uTint.value; for (let i = 0; i < 22; i++) { const k = new T.Color(c[i % 3]); k.r *= q.x; k.g *= q.y; k.b *= q.z; L.setColorAt(i, k); } if (L.instanceColor) L.instanceColor.needsUpdate = true; } this.wool && this.dye(); }
  dye() { const n = this.on, d = this.d, c = { clouds: '#E9EAEC', rain: '#797F84', storm: '#62686D', snow: '#E1E3E8' }[n] || '#D6D8DC'; this.wool.uniforms.uMul.value.copy(d.kit.mulOf(c)); if (d.night) this.wool.uniforms.uMul.value.multiply(new T.Vector3(.6, .6, .56)); }

  // ---------- the cat ----------
  left(z = 0) { const c = this.d.cam, k = Math.tan(12 * PI / 180) * (c.position.z - z) * c.aspect; return this.d.view.x + (this.d.tilt || 0) * .5 - k; }
  /** The upper edge of the picture, at a depth. */
  ceiling(z = 0) { const p = this.d.cam.position; return p.y + (p.z - z) * Math.tan(12 * PI / 180 - Math.atan(.55 / p.z)); }
  right(z = 0) { return 2 * this.d.view.x - this.left(z); }
  /** The cat's place; when he runs about after a ball or a snowball it watches from further back, out of his way. */
  seat() { return /ball|snow/.test(this.d.mood) ? V(1.5, this.floor(), -1.06) : V(this.wet() ? 1.48 : 1.38, this.floor(), .56); }
  floor() { return this.d.kind === 'snow' ? .12 : 0; }
  /** The cat comes to stay, whatever the weather. */
  visit() { const d = this.d, c = this.cat; this.stay = 1; if (!d.guest) { d.guest = 1; d.reframe(); } if (c && !this.sits && !c.go && !this.arms && !this.leap && !this.mind?.on) this.come(d.calm); }
  /** A small hat to match what Domo wears; with `wait` it is only made ready. */
  async hat(n, wait) { if (!wait) this.hatNow = n; const c = this.cat; if (!c) return; const L = c.hats || (c.hats = {}); if (n) await (L[n] || (L[n] = import('./domo-pal-97795bb8.js').then(m => m.hat(this.d, n, c.P.head)).then(g => L[n].g = g))); for (const k in L) if (L[k].g) L[k].g.visible = k === this.hatNow; this.d.dirty = true; }
  /** Into his arms: its back against his belly, the legs dangling. */
  take(now) { this.mind?.end(1); const c = this.cat, s = this.floor(); c.go = this.leap = null; this.sits = false; this.busy = 0; this.calmed(); c.k = 1; c.grip = null; c.rx = c.rz = 0; c.puff = 1; c.floor = s; c.want = undefined; this.from = now ? null : { at: c.at.clone(), ry: c.ry }; this.arms = now ? 1 : .01; if (!c.g.visible) { c.g.visible = true; c.s = {}; c.v = {}; } }
  /** Out of his arms and onto its place, in one leap. */
  hop() { this.mind?.end(1); const c = this.cat; this.arms = 0; this.leap = { k: 0, A: c.at.clone() }; c.quick = 1; }
  /** Nothing holds the cat's face or head any longer. */
  calmed() { const c = this.cat; this.busy = 0; if (this.lump) this.lump.visible = this.heap.visible = false; if (c) { c.sunk = c.up = c.near = c.chew = c.quick = 0; if (this.sits) c.want = -.35; } }
  /** Around Domo, not through him: where to go first on the way from a to b. */
  detour(a, b) { const s = this.d.s, X = s.px, Z = s.pz || 0, G = .92 + .9 * (this.d.cut.wide || 0) + .5 * (this.d.cut.front || 0), x = b.x - a.x, z = b.z - a.z, l = x * x + z * z; if (l < .01 || s.uy > .5) return b; const k = ((X - a.x) * x + (Z - a.z) * z) / l; if (k < .03 || k > .97) return b; const u = a.x + x * k - X, w = a.z + z * k - Z, D = hypot(u, w); if (D > G || w < -.3) return b; return V(X + clamp(u, -.5, .5) + .3 * Math.sign(x), b.y, Z + G + .08); }
  walk(x, z, v, then) { this.cat.go = { x, z, v, then }; this.sits = false; }
  /** He trots in from the right and sits down beside Domo. */
  come(now) { const c = this.cat, s = this.seat(); if (!c) return; this.mind?.end(1); if (this.arms || this.leap) { this.arms = 0; this.leap = null; c.g.visible = false; } c.sunk = c.up = c.near = c.chew = 0; c.k = 1; c.grip = null; c.rx = c.rz = 0; c.floor = s.y; c.quick = 0; c.puff = 1; c.face('happy'); if (!c.g.visible || now) { c.at.set(now ? s.x : this.right(s.z) + .6, s.y, s.z); c.ry = now ? -.35 : -1.5; c.g.visible = true; c.fresh = 1; } c.at.y = s.y; if (now) { c.go = null; c.to = 'sit'; c.want = -.35; this.sits = true; } else this.walk(s.x, s.z, 1.7, () => { c.want = -.35; this.sits = true; this.d.onCat?.('here'); }); }
  leave() { const c = this.cat; if (!c?.g.visible || this.arms) return; this.mind?.end(1); this.leap = null; this.walk(this.right(.62) + .9, .62, 2, () => { c.g.visible = false; }); }
  /** Someone strokes him. */
  purr() { const c = this.cat, d = this.d; if (!c?.g.visible) return; c.glad = this.t + 2.2; const h = V().copy(c.at).add(V(0, .75, .1)); for (let i = 0; i < 4; i++) { const m = d.love.find(q => !q.visible); if (!m) break; const k = i % 2 ? 1 : -1; m.visible = true; m.life = -random() * .5; m.max = 1.5 + random() * .6; m.size = .1 + random() * .12; m.x0 = h.x + k * (.3 + random() * .2); m.y0 = h.y + random() * .2; m.position.set(m.x0, m.y0, h.z + .4); m.w = random() * 6; m.material.opacity = 0; m.material.rotation = 0; } d.look = null; }
  friendly(dt) {
    const c = this.cat, d = this.d, M = this.mind; M?.step(dt); if (!c?.g.visible) return; const t = this.t, turn = (a, b, k) => { let q = (b - a) % (2 * PI); if (q > PI) q -= 2 * PI; if (q < -PI) q += 2 * PI; return a + q * (1 - Math.exp(-dt * k)); };
    if (this.arms) { const r = d.root, a = r.rotation.y, f = .66 + .9 * d.front, e = this.arms = min(1, this.arms + dt * 5.5), w = ss(0, 1, e), F = this.from; c.to = 'held'; c.swing = clamp(abs(d.v.px || 0) / 3); c.at.set(r.position.x + sin(a) * f, r.position.y + d.body.position.y + .05 + .03 * w, r.position.z + cos(a) * f); c.ry = a; if (F && w < 1) { c.at.lerpVectors(F.at, V().copy(c.at), w); c.ry = turn(F.ry, a, 1e3 * w); } c.eye = mix(c.eye || 0, 0, .1); c.tip = this.doze ? .13 : 0; c.face(this.doze ? 'sleep' : c.swing > .5 ? 'wide' : 'happy'); return; }
    if (this.leap) { const L = this.leap, s = this.seat(), u = L.k = min(1, L.k + dt / .5); c.at.lerpVectors(L.A, s, u); c.at.y += 1.5 * u * (1 - u); c.to = u < .8 ? 'leap' : 'sit'; c.want = u < .55 ? .95 : -.35; c.face('happy'); if (u >= 1) { this.leap = null; c.quick = 0; c.at.copy(s); c.floor = s.y; this.sits = true; this.dust(s.x, 3, s.z); } }
    if (c.go) { const g = c.go, w = this.detour(c.at, g), dx = w.x - c.at.x, dz = w.z - c.at.z, D = hypot(dx, dz), m = g.v * dt; c.eye = 0; if (D <= m && w === g) { c.at.x = g.x; c.at.z = g.z; c.go = null; c.to = 'sit'; g.then?.(); } else { c.at.x += dx / (D || 1) * m; c.at.z += dz / (D || 1) * m; c.to = 'walk'; c.pace = 5 + g.v * 4.2; c.want = Math.atan2(dx, dz); } }
    if (this.sits && !this.busy && !M?.on && !d.act && c.to === 'sit') { const s = this.seat(); if (hypot(s.x - c.at.x, s.z - c.at.z) > .06) { if (d.calm) c.at.copy(s); else this.walk(s.x, s.z, 1.5, () => { c.want = -.35; this.sits = true; }); } } /* its place has moved */
    if (c.want !== undefined) c.ry = turn(c.ry, c.want, 7);
    if (this.sits && c.to === 'sit' && !this.busy && !M?.on) { if (t > (c.next || 0)) { c.next = t + 1.6 + random() * 3; c.wish = [-.75, -.5, 0, .3, .55][random() * 5 | 0]; c.nod = random() < .2 ? 1 : 0; } c.eye = mix(c.eye || 0, c.glad > t ? -.2 : c.wish || 0, 1 - Math.exp(-dt * 4)); c.tip = mix(c.tip || 0, c.glad > t ? .22 + .05 * sin(t * 5) : 0, 1 - Math.exp(-dt * 6)); c.face(c.glad > t || c.nod ? 'sleep' : 'happy'); }
  }

  /** The place under the umbrella, and the hand or paws that hold it. */
  shelter(dt) {
    const d = this.d, g = this.umb; if (!g || !this.drip) return; if (d.act?.name !== 'wx' || !this.wet()) { this.flip = this.lost = 0; if (this.wet() && this.here && d.mood !== 'ball' && !/^(change|which)$/.test(d.act?.name)) { this.up = min(1, this.up + dt * 2.6); if (this.up > .8) this.open = 1; } else { this.open = max(0, (this.open || 0) - dt * 4.5); if (this.open < .02) this.up = max(0, this.up - dt * 3.6); } }
    const u = this.up, o = this.open || 0; g.visible = u > .01; if (!g.visible) { this.held = 0; this.U.uDry.value.z = .01; if (d.grips[1]?.umb) d.grips[1].on = 0; return; }
    const fly = d.act?.name === 'lift', act = d.act && d.act.name !== 'wx' && !fly, t = this.t, e = ss(0, 1, u), sway = sin(t * 1.25) * .014 - this.gust() * (.05 + .035 * sin(t * 6.3)), P = this.hold || (this.hold = V()), at = this.way || (this.way = [...(HOLD[d.on] || HOLD[''])]), to = HOLD[d.on] || HOLD['']; for (let i = 0; i < 6; i++) at[i] += (to[i] - at[i]) * (1 - Math.exp(-dt * 9));
    P.set(mix(.7, at[0] + .15 * (this.paws || 0), e), mix(.3, at[1], e) + max(0, d.s.by) * (1 - (this.paws || 0)), mix(-.75, at[2], ss(.35, 1, u))); let roll = mix(-1.15, at[4] - .085 * (this.paws || 0) /* held by the cat it leaves him room to lean and to turn */, e) + sway; if (fly) { const s = d.s, c = cos(s.rz), n = sin(s.rz), X = P.x, Y = P.y - max(0, s.by); P.set(s.px + X * c - Y * n, s.uy + X * n + Y * c, P.z + s.pz); roll += s.rz * .7; } /* lifted up, he takes it along */ g.position.copy(P); g.rotation.set(mix(-.3, at[3], e), 0, roll); const tall = at[5] + .13 * (this.paws || 0) /* and she holds it a little higher: he hops and stretches under it */; this.stem.scale.y = tall; this.top.position.y = this.tip.position.y = tall; this.pop || (this.pop = { x: 0, v: 0 }); const q = this.pop; q.v += ((o - q.x) * 260 - q.v * 17) * dt; q.x += q.v * dt; const w = max(.09, mix(.12, 1, q.x)), f = this.flipNow = mix(this.flipNow || 0, this.flip, 1 - Math.exp(-dt * 26)); this.top.scale.set(w * (1 - .12 * f), mix(mix(2.5, 1, clamp(q.x)), -.85, f), w * (1 - .12 * f));
    const free = act || this.lost, G = d.grips[1]; if (!free && u > .25) { const H = !G || !G.umb ? d.grips[1] = { umb: 1, k: G?.k || 0, fast: 12 } : G; H.on = 1; H.at = (this.at1 || (this.at1 = V())).set(0, 0, 0).applyEuler(g.rotation).add(P).add(V(-.03, .02, .02)); } else if (G?.umb) G.on = 0;
    this.paws = mix(this.paws || 0, free && this.sits ? 1 : 0, 1 - Math.exp(-dt * 8)); const c = this.cat; if (c) c.hug = this.paws;
    const k = clamp(q.x) * (1 - f), D = this.U.uDry.value, C = V(0, tall, 0).applyEuler(g.rotation).add(P); D.x = C.x; D.y = C.z; D.z = max(.01, WIDE * k); D.w = C.y - .2; this.hits.visible = this.drip.visible = k > .6 && this.v.rain > .1;
  }
  gust() { return this.d.gust || 0; }
  /** His hand on the post, at a height. */
  clasp(y) { const d = this.d, G = d.grips[0] || (d.grips[0] = { k: 0 }); G.fast = 26; G.on = 1; G.at = d.along(y, this.on2 || (this.on2 = V())); }
  wet() { return this.on === 'rain' || this.on === 'storm'; }
  /** Between the shows he simply lives in it: leans against the wind, looks up at the drops, over to the cat. */
  pose(p) {
    const d = this.d, t = this.t, g = this.gust(), u = (t % 11) / 11, e = ss(.62, .68, u) * (1 - ss(.86, .92, u)); if (d.act || d.mood !== 'idle' || d.look || d.petting > 0) return; if (this.mind && this.watch(p, d, this)) return; if (g > .08) { p.bz += .11 * g + .03 * g * sin(t * 6.1); p.hz -= .05 * g; p.ry -= .12 * g; }
    if (this.wet() && !d.idle) { const w = ss(.1, .16, u) * (1 - ss(.34, .4, u)); p.ly += .8 * w; p.hx -= .1 * w; if (w > .5) face(p, 'open'); } if (this.sits && !d.idle) { p.lx += .8 * e; p.ly -= .45 * e; p.hy += .24 * e; }
  }
  flash() { const d = this.d; this.spark = 1; d.onFlash?.(); }
  /** The last thing one sees of him, far away. */
  twinkle(at) { const d = this.d; if (!this.star) { const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); for (const a of [0, PI / 2]) { x.save(); x.translate(48, 48); x.rotate(a); const g = x.createRadialGradient(0, 0, 0, 0, 0, 46); g.addColorStop(0, 'rgba(255,252,240,1)'); g.addColorStop(1, 'rgba(255,240,200,0)'); x.fillStyle = g; x.scale(1, .13); x.beginPath(); x.arc(0, 0, 46, 0, 7); x.fill(); x.restore(); } this.star = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, depthTest: false })); this.star.renderOrder = 9; d.scene.add(this.star); } this.star.position.copy(at); this.starAt = this.t; }
  dust(x, n = 5, z = .45) { const d = this.d; for (let i = 0; i < n; i++) { const m = d.smoke.find(s => s.life === 9); if (!m) return; const k = i % 2 ? 1 : -1; m.position.set(x + k * (.35 + random() * .3), .2, z + random() * .3); m.life = -i * .015; m.max = .75; m.size = .26; m.a = .5; m.dx = k * (.7 + random() * .5); m.material.color.set(d.night ? '#8A93A8' : d.kind === 'snow' ? '#FFFFFF' : '#E6DCC6'); } }

  step(dt) {
    const d = this.d, t = this.t += dt, A = this.aim || AIRS.clear, v = this.v, ease = k => 1 - Math.exp(-dt * k); for (const k of ['rain', 'cloud', 'fog', 'fall', 'slant']) v[k] += ((A[k] || 0) - v[k]) * ease(k === 'rain' ? 1.6 : 1.9); const wx = d.act?.name === 'wx' ? d.act : null; if (!wx) d.wind = (A.wind || 0) * (.75 + .5 * sin(t * .7) + .25 * sin(t * 1.9)); const calm = d.calm;
    this.U.uT.value = t; this.W.uT.value = t; this.U.uN.value = v.rain; this.U.uS.value = v.slant; this.U.uG.value = this.floor() + .03; this.U.uC.value.w = d.night ? .42 : .62; this.U.uSpan.value = max(1, (this.right() - this.left()) / 8); this.drops.visible = this.rings.visible = v.rain > .02 && !calm; this.fluff.visible = v.fall > .02 && !calm; this.fluff.material.uniforms.uN.value = v.fall; this.W.uN.value = clamp(this.gust() * 1.1 - .1); this.W.uC.value.w = d.night ? .3 : .55; this.gusts.visible = this.W.uN.value > .02 && !calm;
    if (this.sheep) for (const c of this.sheep) { const w = v.cloud, wide = this.right(-2) - this.left(-2); c.o.visible = w > .02 && (c.i < 3 || abs(c.x) < wide / 2 + 1.4); c.dx = (c.dx || 0) + (c.push || 0) * dt; c.push = (c.push || 0) * (1 - dt * .9); c.o.position.set(c.x + (c.dx || 0) + .22 * sin(t * .23 + c.i * 2) + this.gust() * .3, c.y + max(0, this.ceiling(c.z) - 4.45) * .85 + (1 - ss(0, 1, w)) * 2.6 + .035 * sin(t * .8 + c.i), c.z); c.o.rotation.z = .03 * sin(t * .7 + c.i * 1.7) + this.gust() * .12; }
    if (this.fogs) for (const f of this.fogs) { f.x += f.v * dt; if (abs(f.x) > 6) f.x = -Math.sign(f.v) * 6; const m = f.m; m.visible = v.fog > .02; m.position.set(f.x, f.y + .06 * sin(t * .4 + f.w), f.z); m.scale.set(f.w, f.w * .62, 1); m.material.opacity = f.a * v.fog * (d.night ? .5 : 1); const q = AIR.uTint.value; m.material.color.setRGB(.93 * q.x, .95 * q.y, .97 * q.z); }
    if (this.bolt) { const b = this.fall || 0; this.fall = max(0, b - dt * .55); this.bolt.visible = b > 0; const e = b > .8 ? ss(1, .84, b) : b < .25 ? ss(0, .25, b) : 1; this.bolt.position.set(this.boltAt ?? -1.45, 2.05 + max(0, this.ceiling(-.7) - 4.3) * .5 + (1 - e) * 2.4, -.7); this.bolt.rotation.z = -.12 + .16 * sin(t * 6) * b; this.zig.material.uniforms.uGlow.value.set(.35, .26, .08).multiplyScalar(ss(.5, 1, b)); }
    if (this.star) { const k = (t - (this.starAt ?? -9)) / .8; this.star.visible = k < 1; if (k < 1) { this.star.scale.setScalar(max(.001, .95 * ss(0, .25, k) * (1 - ss(.45, 1, k)))); this.star.material.rotation = k * 1.2; } }
    this.spark = max(0, (this.spark || 0) - dt * 3.2); if (this.spark > 0 || this.lit) { const q = 1 + .75 * this.spark ** 2; AIR.uTint.value.set(...this.tint); d.air(); AIR.uTint.value.multiplyScalar(q); this.lit = this.spark > 0; }
    this.shelter(dt); this.friendly(dt); this.cat?.step(dt); this.free = !wx && !this.cat?.go && !this.leap && !(this.up > 0 && this.up < 1); this.steady = this.free && !(this.gust() > .25); /* rain or snow just goes on falling: he can do something else */ this.live = !this.steady || v.rain > .02 || v.fall > .02;
  }
  /** The end of a show, or an interruption: everything finds its place. */
  over(a) { const c = this.cat, d = this.d; if (c && (this.on || this.stay)) { if (c.to === 'cling' || c.to === 'fly' || c.to === 'sun' || !c.g.visible || !this.sits && !c.go) { if (c.to === 'cling' || c.to === 'fly') c.g.visible = false; c.grip = null; d.haze.value.w = 0; this.come(); } } }
}

// ---------- the shows ----------
/** The free stretch of every post below its lantern, where he can hold on. */
const CLASP = { snow: 1.36, winter: 1.36, spring: 1.42, summer: 1.4, autumn: 1.22 };
/** How he swings up to the post and down again without his roof meeting the lantern or his feet the ground: how far out, how high, how much longer his arms are, how much a hat raises the arc, and how much further it keeps him off (measured with tools/clip.js). */
const ARC = { yule: [2.8, 2.15, .24, .5], snow: [2.6, 2.1, .16, .5], winter: [2.9, 1.8, .1, .5], autumn: [2.9, 1.8, .06, .5, 1.1], other: [2.7, 1.95, .06, .2] };
const SHOW = {
  /** The cat holds on to the edge of the screen, slips, catches the lamp and bends it like a fishing rod, until the wind carries it off, smaller and smaller. He struggles to the lamp with his hands before his face, holds on, and the next gust lifts him off his feet: he flies from the post like a flag until it is over. */
  wind(p, k, d, a, S) {
    const m = a.mem, c = S.cat, fl = sin(k * 12.6), sl = sin(k * 4.7); d.wind = way(k, [[0, .1], [.7, .5], [1.3, 1], [2.1, .75], [2.7, 1.05], [3.6, .9], [4.6, 1.45], [5.3, 1], [6.6, .8], [7.2, 1.6], [10.7, 1.6], [11.5, .3], [17, .25]]);
    const UPTO = 6.55, OFF = 7.15, CALM = 10.75, DOWN = 11.85, HOME = 13.1, at = CLASP[d.kind] || 1.3, low = d.kind === 'snow' ? .84 : 1.04, from = 1.02 + 1.2 * (d.cut.wide || 0) + (d.cut.post || 0) + (d.yule ? .14 : 0), near = AT[0] + from, far = -.52, corner = d.wear.party || d.cut.corner /* a hat on the left corner of his roof, right where the cat's tail flutters */, shy = corner ? .09 : 0; once(d, 'guest', () => { const w = d.wild?.(); if (w && !d.calm) d.guests().then(h => h.blow(a, w)).catch(() => 0); });
    // the post feels the cat's weight first, then his
    d.tugs = k > 2.95 && k < 4.72 ? way(k, [[2.95, 0], [3.35, .4], [3.7, .28], [4.2, .56], [4.72, .6]]) + .035 * fl : k > UPTO && k < DOWN ? way(k, [[UPTO, 0], [OFF, .14], [OFF + .5, .85], [8.3, .6], [8.9, .86], [9.5, .62], [10.1, .84], [CALM, .6], [DOWN - .1, .12]]) + .04 * fl * (k > OFF ? 1 : 0) : 0;
    // the camera steps back while he is in the air
    { if (m.ref !== d.goal) { m.ref = d.goal; m.G = { ...d.goal }; } const q = ss(5.9, 7.4, k) * (1 - ss(DOWN - .1, HOME, k)), A = d.cam.aspect, w = max(m.G.w, 5.6), half = max(w, m.G.h * A) / 2; d.goal.w = mix(m.G.w, w, q); d.goal.x = mix(m.G.x, min(m.G.x + .2, half - 3.3), q); }
    if (k < 1.1) { const e = ss(.1, .45, k); face(p, 'open'); p.lx = -.95 * e; p.ly = .3 * e; p.hy -= .42 * e; p.hx -= .05 * e; p.bz += .03 * sl; }
    else if (k < UPTO) {
      const x = way(k, [[1.1, 0], [1.8, .74], [2.15, .72], [2.7, .42], [3, .4], [3.35, .76], [3.9, .6], [4.3, .53 + shy], [4.55, .52 + shy], [4.95, .5 + shy], [5.4, -.1], [5.9, -.66], [6.05, -.7], [UPTO, near]]), back = x > (m.x ?? 0) + .0008, u = ss(1.9, 2.4, k), st = sin(k * 9.5), peek = ss(4.55, 4.75, k) * (1 - ss(5.25, 5.5, k)), grab = ss(6.05, 6.35, k); m.x = x; p.px = x; p.pz = way(k, corner ? [[1.9, 0], [2.9, -.42], [UPTO - .1, far]] : [[3, 0], [UPTO - .1, far]]); /* so with such a hat he keeps behind her */ a.long = 1.5 * u;
      // leaning into it, one heavy step after the other; every gust pushes him back a little
      m.back = mix(m.back || 0, back ? 1 : 0, .1); p.ry = mix(-.3, -.4, u) + .16 * grab; p.bz = mix(-.16, .1 - .16 * m.back, u) + .02 * fl; p.bx = u * (.26 - .16 * m.back) * (1 - grab); p.hx += .2 * u * (1 - peek) * (1 - grab); p.hz = .03 * fl; p.hy -= .1 * u; p.fl = max(0, st) * (back ? .04 : .15); p.fr = max(0, -st) * (back ? .04 : .15); p.sq += .025 * abs(st) * (back ? 0 : 1);
      if (u < .5) { face(p, 'wide'); p.lx = -.6; hands(p, [.95, .98 + .08 * fl, .25], [.95, .98 - .08 * fl, .25]); } else { const w = .03 * fl; p.squint = 1 - peek; if (peek > .4) { face(p, 'wide'); p.lx = mix(-.6, .9, ss(4.7, 5.1, k)); p.ly = .8; p.hy += .5 * ss(4.7, 5.1, k); p.hx -= .1; } p.mw = 15; p.mb = 15; p.mt = -3; p.elbow = .12 * (1 - peek) * (1 - grab); hands(p, [mix(.42, .7, peek), mix(1.38, .94, peek) + w, mix(.86, .6, peek)], [mix(.42, .7, peek), mix(1.33, .93, peek) - w, mix(.86, .6, peek)]); if (grab > 0) { p.squint = 1 - grab; if (grab > .5) face(p, 'open'); p.lx = -.8; hands(p, [.98, .96, .7], [.7, .66, .5], grab); } }
      if (back) once(d, 's' + (k > 2.5) + (k > 4), () => S.dust(d.s.px, 3)); if (k > 6.3) S.clasp(low);
    } else if (k < DOWN) {
      // both hands on the post; the gust takes his feet away, and he streams out behind it
      // his elbows slide out as far as they go, every gust pulls them longer, and between two gusts he draws himself in again
      const q = ss(OFF, OFF + .8, k) * (1 - ss(CALM, DOWN - .1, k)), air = q > .02, pull = way(k, [[OFF, .2], [OFF + .7, 1], [8.45, .3], [8.95, 1], [9.6, .2], [10.15, .95], [CALM, .3], [DOWN, 0]]); a.long = 1.5; a.far = air ? 9 : 0; p.px = near; p.pz = far; p.ry = mix(-.2, 0, ss(UPTO, OFF, k)) * (1 - q); p.rz = q * (1.7 + .1 * sin(k * 5.3) + .05 * sin(k * 9.1)) + (k < OFF ? .05 * fl * ss(UPTO, OFF, k) : 0); p.sq = -.07 * q; p.hz = -.1 * q + .05 * fl * q; p.hy = -.08; p.kick = q * 1.1;
      const e = ss(OFF - .1, OFF + .06, k), y = mix(low, at, q), i = 1 - q, to = (x, y, z) => i * i * x + 2 * i * q * y + q * q * z, hat = d.cut.tall || 0, [ax, ay, ao, ah, al = 0] = ARC[d.yule ? 'yule' : d.kind] || ARC.other, over = 2.72 + .7 * pull + ao + hat * (1 + al); if (air) { d.s.rz = p.rz; d.v.rz = 0; } d.hung = e > 0 ? { e, h: [to(from, ax + 2 * hat + (d.cut.wide || 0), .14), to(low * .9 - .02, ay + ah * hat, over), to(.76, .3, -.34)], at: d.along(y, m.T || (m.T = V())) } : null; S.clasp(y); { /* his other hand takes hold as well and lets go first: it swings wide around his head and behind it, never across his face */ const T1 = OFF + .5, u = k < CALM ? ss(T1, T1 + .42, k) : 1 - ss(CALM, CALM + .55, k), r = 1 - u; if (u > 0) { const G = d.grips[1] || (d.grips[1] = {}), A = d.body.worldToLocal(d.along(y - .17, m.T2 || (m.T2 = V()))); G.k = G.on = 1; G.at = d.body.localToWorld((m.T3 || (m.T3 = V())).set(r * r * 1.05 + 2 * r * u * 2.35 + u * u * A.x, r * r * .93 + 2 * r * u * (2.95 + hat) + u * u * A.y, r * r * .1 - 2 * r * u * .6 + u * u * A.z)); } else if (d.grips[1]) d.grips[1].on = 0; } hands(p, null, [1.02, .84 + .16 * sin(k * 15), .16 + .06 * sl], q);
      if (k < OFF) { face(p, k < 6.9 ? 'happy' : 'open'); p.lx = -.7; p.ly = .2; } else if (k < OFF + .5 || k > 8.8 && k < 9.4 || k > CALM + .2) { face(p, 'wide'); p.ly = .3; } else { p.squint = 1; p.mw = 17 + 4 * fl; p.mt = -7; p.mb = 24 + 5 * sl; }
      if (k > OFF + .05) once(d, 'lift', () => { S.dust(d.s.px, 4); d.shed(); }); if (k > DOWN - .22) once(d, 'plop', () => { d.v.sq = 3.4; S.dust(d.s.px, 8); });
    } else if (k < HOME) { d.hung = null; for (const G of d.grips) if (G && !G.umb) G.on = 0; a.long = 0; const u = k - DOWN; p.px = near; p.pz = far; p.hz = sin(u * 9) * .13 * (1 - ss(.6, 1.1, u)); p.hy = cos(u * 9) * .1 * (1 - ss(.6, 1.1, u)); face(p, u < .3 ? 'wide' : u < .85 ? 'sorry' : 'open'); if (u > .8) { p.lx = .8; p.hy += .3 * ss(.8, 1.1, u); } hands(p, [.95, .56, .22], [.95, .56, .22], 1 - ss(.7, 1.05, u)); }
    else { const u = k - HOME, w = 1 - ss(.05, 1.15, u), g = u > .05 && u < 1.15 ? 1 : 0, s2 = sin(k * 15), e = up(u - 1.3, .25, 1.6), b = sin(u * 11); p.px = near * w; p.pz = far * w; p.fl = max(0, s2) * .12 * g; p.fr = max(0, -s2) * .12 * g; p.bz = s2 * .04 * g; p.ry = mix(-.16, .3, up(u, .15, 1.2)); face(p, u > 1 ? 'grin' : 'happy'); const q = ss(1, 1.3, u) * (1 - ss(3.2, 3.6, u)); p.lx = .7 * q; p.ly = -.35 * q; p.hy += .26 * q; hands(p, null, [1.02 + .05 * b, 1.08 - .1 * b, .2], e); if (u > 2.1) once(d, 'love', () => d.hearts(4, .8)); if (u > 3.8) return d.stop(); }
    if (!c) return; const hold = m.g || (m.g = V());
    if (k < 1.3) { if (k < .1) { c.g.visible = false; c.go = null; } }
    else if (k < 4.72) {
      const e = ss(1.3, 1.7, k), u = ss(2.62, 3, k), y = 2.72 - .16 * ss(2, 2.1, k) - .2 * ss(2.4, 2.5, k) + .04 * sin(k * 6.1); hold.set(mix(S.left(.7) + .05 - 2.6 * (1 - e), d.tip.x, u), mix(y, d.tip.y, u) + .32 * sin(PI * u), mix(.7, d.tip.z, u)); c.grip = u < 1 ? hold : d.tip;
      c.g.visible = true; c.go = null; S.sits = false; c.to = 'cling'; c.want = undefined; c.ry = -PI / 2 + mix(.12, -.5, ss(3, 4.1, k)); c.rz = .05 * sl - .16 * ss(3, 4.6, k); c.rx = 0; c.k = 1; c.quick = 1; c.gale = clamp(d.gust, .4, 1.35); c.floor = -9; c.eye = mix(1, 1.3, ss(3, 4.1, k)); c.puff = 1.25; c.face(u > 0 && u < 1 || k > 4.35 ? 'wide' : 'strain', 1); }
    else if (k < 6.95) { if (c.grip) { m.A = c.at.clone(); c.grip = null; } const u = (k - 4.72) / 2.2, i = 1 - u, A = m.A || (m.A = c.at.clone()), B = [.3, 4.1 + (corner ? .4 : 0) + 1.6 * (d.cut.tall || 0), 1.7], C = [S.right(-4) - 1.1, 3.05, -4]; c.to = 'fly'; c.gale = 1; c.at.set(...[0, 1, 2].map(j => i * i * A.getComponent(j) + 2 * i * u * B[j] + u * u * C[j])); c.k = max(.02, 1.02 * (1 - ss(.1, 1, u) * .96)); c.rz = -.16 - 11 * u * u; c.ry = -PI / 2 + mix(-.5, .3, ss(0, .3, u)); c.eye = .9; c.face('wide', 1); d.haze.value.w = .8 * ss(.45, 1, u); if (u > .975) once(d, 'gone', () => { c.g.visible = false; S.twinkle(c.at); }); }
    else if (k > 12.6) once(d, 'cat', () => { c.g.visible = false; d.haze.value.w = 0; S.come(); });
  },
  /** The first drops; the umbrella comes out from behind his back and pops open; the cat comes running to share it. */
  rain(p, k, d, a, S) {
    const c = S.cat, m = a.mem; if (k < .05) { m.dry = S.up > .5; if (!m.dry) { S.up = S.open = 0; } } if (m.dry) k += 4.2; const e = ss(.15, .5, k);
    if (k < 1.5) { face(p, 'open'); p.ly = .9 * e; p.lx = .3 * e; p.hx -= .15 * e; hands(p, null, [.86, .8, .52], ss(.3, .7, k)); if (k > .95) { face(p, 'wide'); p.hx += .06; } }
    else if (k < 2.6) { const u = ss(1.5, 1.85, k); face(p, k < 2.1 ? 'focus' : 'open'); p.ry = mix(-.16, .28, u * (1 - ss(2.2, 2.6, k))); hands(p, null, [.78, .5, -.32], u * (1 - ss(2, 2.2, k))); S.up = ss(2, 2.55, k); S.lost = S.up < .3 ? 1 : 0; }
    else if (k < 4.3) { S.up = 1; S.lost = 0; if (k > 2.75) once(d, 'pop', () => { S.open = 1; d.v.sq = 2.6; S.spray(); }); face(p, k > 2.8 ? 'grin' : 'open'); p.ly = .5 * (1 - ss(3, 3.4, k)); p.hx -= .05; once(d, 'cat', () => { if (c && !S.sits) { S.come(); c.go && (c.go.v = 2.5); } }); }
    else if (k < 7.6) { S.up = S.open = 1; const u = k - 4.3; face(p, u > .8 && u < 2 ? 'grin' : 'happy'); p.lx = .75 * ss(0, .4, u); p.ly = -.5 * ss(0, .4, u); p.hy += .24 * ss(0, .4, u); p.hz -= .05 * ss(0, .4, u); if (c && S.sits) { if (u > .5 && u < 1.35) { c.quick = 1; c.tip = sin(u * 46) * .3; c.ry = -.35 + sin(u * 46) * .28; once(d, 'wet', () => S.spray(1.32, .7, 10)); } else c.quick = 0; if (u > 1.5) once(d, 'l', () => { d.hearts(3, .7); }); } }
    else return d.stop();
  },
  /** Lightning on a thread. The gust turns the umbrella inside out, the cat hides behind him. */
  storm(p, k, d, a, S) {
    const c = S.cat, z = sin(k * 17); if (k < .05) { S.up = S.open = 1; d.wind = .3; if (c && !S.sits) S.come(true); } d.wind = way(k, [[0, .3], [1.6, .4], [2.4, 1.2], [5.2, 1.1], [5.8, .4], [9, .3]]); const boom = t0 => k > t0 && k < t0 + 1.1;
    for (const t0 of [.7, 6.1]) if (k > t0) once(d, 'z' + t0, () => { S.fall = 1; S.flash(); d.v.by = 2.2; d.v.sq = -1.6; });
    if (k < .7) { face(p, 'open'); p.ly = .8; p.lx = -.5; }
    else if (k < 2.4) { face(p, 'wide'); p.ear = .5; p.hz += .02 * z; hands(p, [.42, .74, .52], null); p.lx = -.6; p.ly = .5; if (c) once(d, 'hide', () => S.walk(.95, -.95, 3.4, () => { c.want = .2; })); }
    else if (k < 5.4) { const u = k - 2.4; S.flip = u > .25 && u < 2.55 ? 1 : 0; if (u > .25) once(d, 'inside', () => { d.v.sq = 2; S.spray(); }); p.bz = .1 + .03 * z; p.ry = -.4; p.px = .12 + .05 * sin(k * 5); face(p, u < .3 ? 'focus' : u < 1.3 ? 'wide' : 'sorry'); p.ly = .95; p.lx = .45; p.hx -= .12; if (u > 1.5 && u < 2.55) { p.by = abs(sin(k * 13)) * .06; p.hz += .05 * sin(k * 26); } if (u > 2.55) { face(p, 'grin'); once(d, 'back', () => { d.v.sq = -2; S.spray(); }); } hands(p, [.6, .95, .5], null, .9); }
    else if (k < 7.4) { S.flip = 0; face(p, k < 6.1 ? 'happy' : k < 6.9 ? 'wide' : 'open'); if (k > 6.1) hands(p, [.42, .74, .52], null, 1 - ss(6.9, 7.3, k)); }
    else if (k < 9.4) { once(d, 'cat', () => { if (c) S.come(); }); face(p, 'happy'); p.lx = .7; p.ly = -.4; p.hy += .22; if (S.sits) { once(d, 'l', () => d.hearts(3, .7)); face(p, 'grin'); } }
    else return d.stop();
  },
  /** He cannot see a thing, feels his way to the lamp and turns it up. Two bright eyes appear: the cat. */
  fog(p, k, d, a, S) {
    const c = S.cat, st = sin(k * 11), go = ss(1.9, 3.1, k) * (1 - ss(6.2, 7.3, k)), w = k > 1.9 && k < 3.1 || k > 6.2 && k < 7.3 ? 1 : 0; if (k < .05) { a.mem.off = d.off; d.off = true; if (c) { c.g.visible = false; S.sits = false; } }
    p.px = (AT[0] + (d.post?.bead || [.1])[0] + 1.06 + .12 * ss(4.6, 5.3, k)) * go; if (w) { p.fl = max(0, st) * .1; p.fr = max(0, -st) * .1; p.bz = st * .04; }
    if (k < 1.9) { const e = ss(.2, .6, k); face(p, 'focus'); p.er = 8; hands(p, null, [.62, 1.16, .55], e); p.bx = .08 * e; p.hy = sin(k * 2.7) * .42 * e; p.lx = sin(k * 2.7) * .8; }
    else if (k < 3.2) { face(p, 'focus'); hands(p, [.7 + .1 * st, .92, .62], [.62 - .1 * st, .86, .66]); p.ry = -.6; }
    else if (k < 5) { p.ry = -.6; const L = d.post, b = L?.bead || [.1, 1.2, .2], tug = ss(3.75, 3.9, k) * (1 - ss(4, 4.25, k)); if (k < 4.4) { const G = d.grips[0] || (d.grips[0] = { k: 0 }); G.on = 1; G.at = V(AT[0] + b[0], b[1] - .1 * tug, AT[2] + b[2]); if (L) L.tug = tug; d.tugs = .07 * tug; } else if (d.grips[0]) d.grips[0].on = 0; if (k > 3.9) once(d, 'on', () => { d.off = false; d.v.sq = 1.5; }); face(p, k < 3.9 ? 'open' : 'grin'); p.lx = -.6; p.ly = .4; }
    else { if (c) once(d, 'cat', () => { S.come(); if (c.go) c.go.v = .95; }); face(p, k < 5.9 ? 'open' : 'happy'); p.lx = .9 * ss(5, 5.4, k); p.hy += .32 * ss(5, 5.4, k) * (1 - ss(8.4, 9, k)); if (k > 7.6) { face(p, 'grin'); once(d, 'l', () => d.hearts(4, .8)); } if (k > 9.2) return d.stop(); }
  },
  /** He blows a cloud away. */
  clouds(p, k, d, a, S) {
    const c = S.cat, b = ss(2.35, 2.6, k) * (1 - ss(3.7, 4, k)), e = ss(.4, .9, k) * (1 - ss(4.4, 5, k)); if (c) once(d, 'cat', () => { if (!S.sits) S.come(); }); face(p, k < 1.5 ? 'open' : 'ponder'); p.ly = .95 * e; p.lx = -.55 * e; p.hx -= .16 * e; p.hy -= .2 * e; if (k > 1.6 && k < 2.4) { p.sq -= .07 * ss(1.6, 2.3, k); p.puff = ss(1.7, 2.2, k); p.mw = 9; } if (k > 2.4 && k < 4) { p.puff = b * .7; p.mw = 8; p.mt = -9; p.mb = 10; p.squint = b * .0; p.bx = .06 * b; p.hz += .015 * sin(k * 40) * b; if (S.sheep) for (const q of S.sheep) q.push = max(q.push || 0, (q.i === 1 ? 1.7 : q.i === 0 ? .9 : .5) * b); d.wind = .5 * b; } if (k > 4.2) { face(p, 'grin'); once(d, 'j', () => { d.v.by = 2.2; d.hearts(3, .7); }); } if (k > 6) return d.stop();
  },
  /** A warm day: a long stretch, and the cat rolls over in the grass. */
  sun(p, k, d, a, S) {
    const c = S.cat, e = up(k - .3, .5, 2.6); face(p, 'bliss'); hands(p, [1.06, 1.12, .05], [1.06, 1.12, .05], e); p.hx -= .12 * e; p.sq -= .06 * e; p.mw = mix(p.mw, 20, e); p.mt = mix(p.mt, -10, e); p.mb = mix(p.mb, 24, e); p.blush = .5; if (c) { once(d, 'cat', () => { if (!S.sits) S.come(); }); if (S.sits && k > 3.2 && !a.mem.roll) { a.mem.roll = k; c.to = 'sun'; c.quick = 0; c.want = -.75; c.at.y = S.floor() - .02; c.eye = .1; c.face('sleep'); } if (a.mem.roll) { const u = ss(0, .5, k - a.mem.roll) * (1 - ss(5.1, 5.6, k - a.mem.roll)), q = S.seat(); c.at.x = q.x - .2 * u; c.at.z = q.z + .26 * u; if (k > a.mem.roll + 5.2) { c.to = 'sit'; c.want = -.35; } } } if (k > 2.7) { face(p, 'happy'); const u = ss(3, 3.6, k) * (1 - ss(8.4, 9, k)); p.lx = .75 * u; p.ly = -.7 * u; p.hy += .24 * u; p.hx += .05 * u; p.hz += .05 * sin(k * 2) * u; if (k > 5) { face(p, 'grin'); once(d, 'l', () => d.hearts(4, .8)); } } if (k > 9.6) return d.stop();
  },
  /** A clear night: a shooting star. */
  stars(p, k, d, a, S) { const c = S.cat, e = ss(.3, .9, k) * (1 - ss(5.4, 6, k)); if (c) once(d, 'cat', () => { if (!S.sits) S.come(); }); face(p, k < 2.2 ? 'happy' : k < 3.6 ? 'wide' : 'bliss'); p.ly = .95 * e; p.hx -= .17 * e; const q = ss(2, 3.1, k); p.lx = mix(-.7, .7, q) * e; p.hy += mix(-.3, .25, q) * e; if (k > 1.9) once(d, 's', () => d.onStar?.()); hands(p, [.62, .95, .55], null, ss(2.1, 2.5, k) * (1 - ss(3.4, 3.8, k))); hands(p, [.4, .62, .6], [.4, .62, .6], ss(3.8, 4.2, k) * (1 - ss(5.4, 6, k))); if (k > 3.9) once(d, 'l', () => d.hearts(5, .8)); if (k > 6.4) return d.stop(); },
  /** Big soft flakes: he catches one in his hands and shows it to the cat. */
  snow(p, k, d, a, S) { const c = S.cat, e = up(k - .3, .4, 4.6); if (c) once(d, 'cat', () => { if (!S.sits) S.come(); }); face(p, k < 1.8 ? 'open' : k < 2.6 ? 'wide' : 'grin'); p.ly = (k < 1.8 ? .95 : -.4) * e; p.lx = (k < 2.8 ? .1 : .7) * e; p.hx += (k < 1.8 ? -.16 : .1) * e; p.hy += (k < 2.8 ? 0 : .25) * e; hands(p, [.42, .72, .62], [.42, .72, .62], e * (k < 2.8 ? 1 : 0)); hands(p, [.42, .66, .6], [.86, .64, .58], e * (k < 2.8 ? 0 : 1)); if (k > 3.4) once(d, 'l', () => d.hearts(4, .8)); if (k > 5.6) return d.stop(); },
};
Sky.prototype.spray = function (x, y, n = 16) { const d = this.d, C = V(0, this.way?.[5] || LONG, 0).applyEuler(this.umb.rotation).add(this.umb.position); let i = 0; this.wetM || (this.wetM = d.kit.flat({ color: '#DDE8F2', opacity: .85 })); for (const b of d.bits) { if (i >= n) break; b.material = this.wetM; b.visible = true; b.life = random() * .2; const a = random() * 6.28; if (x === undefined) { b.position.set(C.x + sin(a) * WIDE, C.y - HIGH, C.z + cos(a) * WIDE); b.v.set(sin(a) * 1.6, .8 + random(), cos(a) * 1.4); } else { b.position.set(x + sin(a) * .25, y + random() * .2, .8); b.v.set(sin(a) * 2, 1 + random() * 1.4, .4); } b.scale.setScalar(.35 + random() * .4); i++; } this.dryAt = this.t + 1.5; };
MOVES.wx = { f: (p, k, d, a) => SHOW[a.opt.kind]?.(p, k, d, a, d.sky), end: (d, a) => { d.wind = 0; d.reframe(); d.sky.over(a); if (a.opt.kind === 'fog' && d.off) d.off = false; } };
