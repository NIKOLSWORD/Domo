// Games with Domo: lift him up and let him drop, high five, snowballs, soap bubbles, fireworks and the countdown to New Year.
// This file comes with the first visit, or when there is something to celebrate. It plays; the page (scene.js) counts and talks.
import * as T from './three-1cf3b209.js'; import { Domo } from './domo-4d687d2b.js'; import { clamp, mix, ss } from './domo-make-5bdda191.js'; import { AT, ball, snowAt, stickG } from './domo-place-4d687d2b.js';
const { face, hands, once, up, MOVES, UP, V, AIR, info } = Domo.kit, { sin, cos, abs, max, min, exp, PI, hypot, random, sqrt, round } = Math;
const G = 15, HOLD = .55, MID = 1.25; // how fast things fall; how far in front he hangs; the height he turns around in the air
const some = L => L[random() * L.length | 0];

export class Toys {
  constructor(d) { this.d = d; this.game = ''; this.t = 0; this.sparks = []; this.tails = []; this.shots = []; this.pats = []; this.foam = []; this.tips = {}; this.line = []; this.popAt = 0; this.fires = []; this.plan = []; this.glow = { k: 0, c: V() }; }
  /** The place under a finger, on a plane that stands z in front of his usual place. */
  under(px, py, z = 0) { const d = this.d, c = d.cam, o = c.position, D = V(px / d.w * 2 - 1, 1 - py / d.h * 2, .5).unproject(c).sub(o), q = (z - o.z) / D.z; return V(o.x + D.x * q, o.y + D.y * q, z); }
  /** A place in the world, in CSS pixels of the drawing, and how many of them one unit takes there. */
  page(p) { const d = this.d, q = V().copy(p).project(d.cam); return { x: (q.x + 1) / 2 * d.w, y: (1 - q.y) / 2 * d.h, k: d.h / 2 / Math.tan(12 * PI / 180) / max(.2, d.cam.position.z - p.z) }; }
  /** Where he fits between the lamp and the cat, or the fridge. */
  room() { const d = this.d, c = d.cam, half = Math.tan(12 * PI / 180) * c.position.z * c.aspect; let lo = max(c.position.x - half + 1.2, AT[0] + 1.24), hi = c.position.x + half - 1.2; if (d.sky?.sits || d.guest) hi = min(hi, .05); if (d.fridge?.on) hi = min(hi, d.fridge.x - 1.5); return [min(lo, hi), max(lo, hi)]; }

  /** Something moves that he does not carry himself: the picture must not slow down. */
  get busy() { return !!(this.game || this.shots.length || this.fires.length || this.plan.length || this.skies?.some(m => m.visible) || this.foam.some(b => b.m.visible)); }

  // ---------- small things that fly ----------
  /** Little drops that shoot away from a point, like a drawn "clap". */
  spark(at, color = '#FFD67A', n = 9, size = 1, spread = 1) {
    this.dot || (this.dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 40, 2, 32, 36, 24); g.addColorStop(0, '#fff'); g.addColorStop(.55, 'rgba(255,255,255,.96)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(32, 2); x.bezierCurveTo(40, 22, 48, 32, 48, 42); x.arc(32, 42, 16, 0, PI); x.bezierCurveTo(16, 32, 24, 22, 32, 2); x.fill(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })());
    for (let i = 0; i < n; i++) { let m = this.sparks.find(q => !q.visible); if (!m) { if (this.sparks.length > 47) return; m = new T.Sprite(new T.SpriteMaterial({ map: this.dot, transparent: true, depthWrite: false, depthTest: false })); m.v = V(); m.renderOrder = 9; this.d.scene.add(m); this.sparks.push(m); } const a = (i + random() * .5) / n * 2 * PI, v = (2.1 + random() * 1.3) * spread; m.visible = true; m.life = 0; m.max = .38 + random() * .16; m.size = (.11 + random() * .06) * size; m.material.color.set(color); m.material.rotation = a - PI / 2; m.v.set(cos(a) * v, sin(a) * v, 0); m.position.copy(at).add(V(cos(a) * .12 * spread, sin(a) * .12 * spread, .05)); m.scale.set(m.size, m.size * 1.5, 1); m.material.opacity = 1; /* its size from the first picture on: a new one would be huge for a moment */ }
  }
  /** Snow, or dust where there is no snow, thrown up at a place. */
  dust(at, n = 9, k = 1) { const d = this.d, snow = d.kind === 'snow'; this.earth || (this.earth = d.clay('#CFC3B4', { lit: 1 })); for (const b of d.bits) { if (n < 1) break; if (b.visible && b.life < .3) continue; b.material = snow ? d.white : this.earth; b.visible = true; b.life = random() * .15; const a = random() * 7; b.position.copy(at).add(V(cos(a) * .12, random() * .1, sin(a) * .12)); b.v.set(cos(a) * (.5 + random() * 1.3) * k, (.8 + random() * 1.7) * k, .2 + sin(a) * .8 * k); b.scale.setScalar((.35 + random() * .75) * min(1, .5 + k * .5)); n--; } }
  /** The cat jumps up where it sits. */
  startle() { const S = this.d.sky; if (!S?.sits || !S.cat?.g.visible || S.busy || S.leap) return false; S.leap = { k: 0, A: S.cat.at.clone() }; S.cat.quick = 1; S.cat.face('wide'); return true; }

  // ---------- up in the air ----------
  /** A finger takes him by the head. */
  grab(px, py) { const d = this.d, at = this.under(px, py, HOLD); if (!isFinite(at.x + at.y)) return false; d.look = null; d.petting = 0; d.do('lift', { at, y0: clamp(at.y - (d.s.uy || 0), .5, 2.6) }); return !!(d.act?.name === 'lift'); }
  carry(px, py) { const a = this.d.act; if (a?.name === 'lift' && a.mem.ph === 'held') { const at = this.under(px, py, HOLD); if (isFinite(at.x + at.y)) a.mem.to = at; } }
  let(px, py) { const a = this.d.act; if (a?.name === 'lift' && a.mem.ph === 'held') a.mem.drop = 1; }
  get held() { const a = this.d.act; return a?.name === 'lift' && a.mem.ph === 'held'; }

  // ---------- high five ----------
  /** Where his waiting hand is on the page; null when he is not waiting for one. */
  palm() { const d = this.d, a = d.act; if (a?.name !== 'five' || !/up|low/.test(a.mem.ph)) return null; return this.page(d.arms[1].hold.getWorldPosition(V())); }
  /** A soft ring around the hand that waits. */
  ring(on, k = 0) { if (!on) { if (this.halo) this.halo.visible = false; return; } this.halo || (this.halo = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.lineWidth = 9; x.strokeStyle = '#fff'; x.shadowColor = 'rgba(120,70,20,.45)'; x.shadowBlur = 7; x.beginPath(); x.arc(64, 64, 50, 0, 7); x.stroke(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false })); m.renderOrder = 8; this.d.scene.add(m); return m; })()); const m = this.halo, q = k % 1.15 / 1.15; m.visible = true; this.d.arms[1].hold.getWorldPosition(m.position); m.position.z += .2; m.scale.setScalar(.42 + .62 * q); m.material.opacity = ss(0, .15, q) * (1 - ss(.45, 1, q)) * on; }
  slap() { const a = this.d.act; if (a?.name !== 'five' || !/up|low/.test(a.mem.ph)) return false; a.mem.slap = 1; return true; }

  // ---------- starting and ending a game ----------
  start(n) { const d = this.d; this.end(); this.game = n; if (n === 'snow') { this.me = this.his = 0; this.next = this.t + 2.6; this.dodge = null; this.over = 0; d.mood = 'snow'; d.at = { x: 0, z: 0 }; d.stop(); d.frame('ball'); this.makeSnow(); } if (n === 'bubbles') { this.popped = 0; this.next = this.t + .2; this.line.length = 0; } }
  end() { const d = this.d; if (this.game === 'snow') { if (d.mood === 'snow') d.mood = 'idle'; if (d.framed === 'ball') d.frame('play'); for (const s of this.shots) s.m.visible = false; this.shots.length = 0; if (d.act?.name === 'throw') d.stop(); } if (d.act?.name === 'blow') d.stop(); this.game = ''; }
  /** A finger on the picture while a game is on. True: it belonged to the game. */
  tap(px, py, id) { return this.game === 'snow' ? this.toss(px, py) : this.game === 'bubbles' ? this.prick(px, py, id) : this.game === 'fire' ? (this.rocket(px, py), true) : false; }

  // ---------- snowballs ----------
  /** A few lumpy balls, and the flat patches of snow that stay on him. */
  makeSnow() {
    if (this.lump) return; const d = this.d, W = 44, H = 30, soft = f => {
      const g = new T.SphereGeometry(1, W, H), p = g.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { f(v.fromBufferAttribute(p, i)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals();
      const n = g.attributes.normal, one = L => { v.set(0, 0, 0); for (const i of L) v.add(V().fromBufferAttribute(n, i)); v.normalize(); for (const i of L) n.setXYZ(i, v.x, v.y, v.z); }; for (let j = 1; j < H; j++) one([j * (W + 1), j * (W + 1) + W]); for (const j of [0, H]) one(Array.from({ length: W + 1 }, (_, i) => j * (W + 1) + i)); return g; };
    const lumps = (x, y, z) => sin(x * 3.1 + 1.3 * sin(y * 2.3 + 1)) * sin(y * 2.7 + z * 1.9 + .6) + .55 * sin(x * 5.3 + y * 4.1 + 2) * sin(z * 6.1 - x * 2.2);
    this.lump = soft(v => v.multiplyScalar(1 + .055 * lumps(v.x, v.y, v.z)));
    // what stays on him: a low heap with a crumbly outline
    this.patch = soft(v => { const a = Math.atan2(v.y, v.x), l = hypot(v.x, v.y), o = 1 + l * (.09 * sin(a * 3 + 1) + .07 * sin(a * 5 + 2) + .045 * sin(a * 8 + .5)); v.set(v.x * o, v.y * o, v.z * (.4 + .07 * lumps(v.x * 1.5, v.y * 1.5, .4))); });
    this.snowSkin = d.clay('#FAF9F6', { pale: .7, lit: 1, bump: .2 });
  }
  shot(who, from, to, time, high, size) { let m = this.shots.pool?.pop(); if (!m) { m = this.d.mesh(this.lump, this.snowSkin, this.d.scene); m.renderOrder = 4; } m.visible = true; const s = { m, who, from, to, time, high, size, t: 0, spin: random() * 6 }; m.position.copy(from); m.scale.setScalar(size); this.shots.push(s); return s; }
  gone(s) { s.m.visible = false; (this.shots.pool || (this.shots.pool = [])).push(s.m); this.shots.splice(this.shots.indexOf(s), 1); }
  /** You throw: from below the screen to where the finger was. Or you hit his ball in the air. */
  toss(px, py) {
    const d = this.d, c = d.cam.position, his = this.shots.find(s => s.who === 'him' && s.t / s.time > .08); if (his) { const q = this.page(his.m.position); if (hypot(q.x - px, q.y - py) < max(52, q.k * his.size * 1.5)) { this.spark(his.m.position.clone(), '#FFFFFF', 12, 1.2, .5); this.gone(his); this.me++; d.onDuel?.('block', this.me, this.his); this.score(); return true; } }
    if (this.over || this.t < (this.cool || 0)) return true; this.cool = this.t + .26; const h = d.hit(px, py), on = h.on; let P, time = .44;
    if (/head|body/.test(on)) P = this.under(px, py, on === 'head' ? .8 : .6); else if (on === 'cat') P = this.under(px, py, .75); else if (on === 'lamp') { P = this.under(px, py, AT[2] + .1); time = .5; } else { const A = this.under(px, py, -.4), low = A.y < .3; P = low ? this.ground(px, py) : this.under(px, py, -7); time = low ? .55 : .95; }
    this.shot('me', V(c.x + (P.x - c.x) * .25 + .25, c.y - 1.75, c.z - 2.6), P, time, .3, .13).on = on; d.onDuel?.('throw', this.me, this.his);
    if (/head|body/.test(on) && !d.act && random() < clamp(.16 + .08 * (this.me - this.his), .1, .5)) this.dodge = { t: this.t + .1, dir: d.s.px > .15 ? -1 : d.s.px < -.15 ? 1 : random() < .5 ? -1 : 1, low: on === 'head' && random() < .45 };
    return true;
  }
  ground(px, py) { const d = this.d, o = d.cam.position, D = V(px / d.w * 2 - 1, 1 - py / d.h * 2, .5).unproject(d.cam).sub(o), q = (o.y - .14) / max(.05, -D.y); return V(o.x + D.x * q, .14, max(-2.6, o.z + D.z * q)); }
  /** Snow that sticks to him where he was hit. */
  pat(P, on) {
    const d = this.d; let m = this.pats.find(q => !q.visible); if (!m) { if (this.pats.length > 5) m = this.pats.shift(); else m = this.d.mesh(this.patch, this.snowSkin, d.head); this.pats.push(m); } const par = on === 'head' ? d.head : d.torso; par.add(m); d.root.updateMatrixWorld(true); let z = -9; const q = V(), w = V(), n = V(), up = V(0, 0, 1), top = P.clone(), dir = d.cam.position.clone().sub(P).normalize();
    // the point of his skin or his glass that lies nearest to the eye, on the line of sight through the finger
    for (const [g, o] of on === 'head' ? [[d.headG, d.head], [d.visor.geometry, d.visor]] : [[d.bodyG, d.torso]]) { const a = g.attributes.position; for (let i = 0; i < a.count; i++) { w.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).sub(P); const s = w.dot(dir); if (s > z && w.addScaledVector(dir, -s).lengthSq() < .0049) { z = s; q.fromBufferAttribute(a, i); n.copy(q).applyMatrix4(o.matrixWorld); top.copy(n); } } }
    if (z < -8) { m.visible = false; return; } par.worldToLocal(m.position.copy(top)); const L = m.position, side = on === 'head' ? V(L.x * .55, (L.y - .35) * .5, 1) : V(L.x * 1.1, (L.y - .3) * .3, 1); m.quaternion.setFromUnitVectors(up, side.normalize()); m.rotateZ(random() * 6); m.visible = true; m.life = 0; m.size = .17 + random() * .06; m.scale.setScalar(.01); m.on = on;
  }
  /** Everything that sticks to him flies off. */
  unpat() { for (const m of this.pats) if (m.visible) { this.dust(m.getWorldPosition(V()), 4, .8); m.visible = false; } }
  land(s) {
    const d = this.d, P = s.to; if (s.who === 'him') { const q = this.page(s.m.position); this.gone(s); this.his++; d.onDuel?.('splat', this.me, this.his, q); this.score(); return; }
    this.gone(s); const q = this.page(P), on = /head|body/.test(s.on) ? d.hit(q.x, q.y).on : s.on;
    if (/head|body/.test(on) && !(this.dodge?.low && s.on === 'head' && this.t - this.dodge.t < .5)) { this.dust(P, 10); this.pat(P, on); this.me++; d.v.hx -= on === 'head' ? 5.5 : 1; d.v.hz += (random() - .5) * 5; d.v.sq += 2.2; this.ouch = this.t; if (d.act?.name === 'throw' && !d.act.mem.gone) d.stop(); d.onDuel?.('hit', this.me, this.his); this.score(); if (!this.over && this.pats.filter(m => m.visible).length > 3) d.do('shake'); }
    else if (on === 'cat') { this.dust(P, 8); this.startle(); d.onDuel?.('cat', this.me, this.his); } else if (on === 'lamp') { this.dust(P, 8); if (d.post) d.post.v = (d.post.v || 0) + 1.6; d.onDuel?.('lamp', this.me, this.his); }
    else { if (P.z > -3) this.dust(P, 8, .8); if (/head|body/.test(s.on)) d.onDuel?.('miss', this.me, this.his); }
  }
  score() { const d = this.d; if (this.over || max(this.me, this.his) < 5) return; this.over = this.me > this.his ? 1 : 2; this.next = this.t + 5.2; for (const s of [...this.shots]) this.gone(s); setTimeout(() => { if (this.game !== 'snow') return; this.unpat(); d.do(this.over === 1 ? 'love' : 'dance', this.over === 1 ? {} : { long: 3.4 }); d.onDuel?.(this.over === 1 ? 'won' : 'lost', this.me, this.his); }, 650); }

  // ---------- soap bubbles ----------
  bubble(at, v, r) {
    let b = this.foam.find(q => !q.m.visible); if (!b) { if (this.foam.length > 17) return null; this.film || (this.film = new T.SphereGeometry(1, 40, 28)); const m = new T.Mesh(this.film, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uS: { value: 0 }, uA: { value: 1 }, uN: { value: 0 } },
      vertexShader: 'uniform float uT, uS; varying vec3 vN, vE; varying vec3 vP; void main() { vec3 p = position; float w = .035 * sin(uT * 3.1 + p.y * 4. + uS) + .025 * sin(uT * 4.3 + p.x * 5. + uS * 2.); p *= 1. + w; vec4 e = modelViewMatrix * vec4(p, 1.); vN = normalize(normalMatrix * normal); vE = normalize(-e.xyz); vP = position; gl_Position = projectionMatrix * e; }',
      // a thin skin: almost nothing in the middle, all colours at the rim, and the window of a room mirrored twice
      fragmentShader: `uniform float uT, uS, uA, uN; varying vec3 vN, vE; varying vec3 vP;
void main() { vec3 n = normalize(vN); float f = 1. - max(0., dot(n, normalize(vE))), k = pow(f, 1.7), swirl = .16 * sin(vP.x * 4. + uT * .9 + uS) + .12 * sin(vP.y * 6. - uT * .7 + uS * 2.); vec3 c = .6 + .4 * cos(6.283 * (vec3(0., .33, .67) + f * 1.25 + n.y * .34 + swirl + uT * .05 + uS)); c = mix(vec3(1.), c, .62 + .3 * k); c *= 1. + .12 * uN;
 float arc = smoothstep(.17, .11, abs(length(n.xy) - .74)) * smoothstep(.45, .95, dot(normalize(n.xy + 1e-4), vec2(-.64, .77))) * .85, dot2 = smoothstep(.1, .04, length(n.xy - vec2(.42, -.5))) * .7, rim = smoothstep(.7, .93, f) * (1. - smoothstep(.965, 1., f)), hi = min(1., arc + dot2); float a = (.13 + .5 * k + rim * .34) * mix(1., .8, uN); a = a + hi * (1. - a); gl_FragColor = vec4(mix(c, vec3(1.), max(hi, rim * .45)), a * uA); }` })); m.renderOrder = 7; this.d.scene.add(m); b = { m, v: V() }; this.foam.push(b); }
    b.m.visible = true; b.m.position.copy(at); b.v.copy(v); b.r = r; b.t = 0; b.max = 9 + random() * 6; b.s = random() * 9; b.m.material.uniforms.uS.value = b.s; if (b.in) { b.in.visible = false; b.in = null; } if (r > .2 && random() < .3) { const h = this.d.love.find(q => !q.visible && !this.foam.some(z => z.in === q)); if (h) { b.in = h; h.visible = false; } } return b;
  }
  /** The bubbles under a finger, the nearest first. */
  near(px, py) { const L = []; for (const b of this.foam) if (b.m.visible && b.t > .15) { const q = this.page(b.m.position), l = hypot(q.x - px, q.y - py) / max(30, q.k * b.r * 1.3); if (l < 1) L.push([l, b]); } return L.sort((a, b) => a[0] - b[0]).map(q => q[1]); }
  /** One touch bursts one bubble, the nearest, however many of them lie on top of each other there. */
  prick(px, py, id = 0) { const L = this.near(px, py), b = L.shift(); this.tips[id] = { x: px, y: py, on: L, go: false }; if (!b) return false; this.pop(b, true); this.popAt = this.t + .13; return true; }
  drop(id = 0) { delete this.tips[id]; }
  /** The finger is drawn across the picture: whatever it newly runs into bursts too, one after the other, so that each has its note. The trembling of a finger that only rests there does nothing. */
  drag(px, py, id = 0) {
    const F = this.tips[id]; if (!F || !F.go && hypot(px - F.x, py - F.y) < 26) return; F.go = true; const n = Math.ceil(hypot(px - F.x, py - F.y) / 16) || 1;
    for (let i = 1; i <= n; i++) { const L = this.near(mix(F.x, px, i / n), mix(F.y, py, i / n)); F.on = F.on.filter(b => L.includes(b)); for (const b of L) if (!F.on.includes(b) && !this.line.includes(b)) this.line.push(b); } F.x = px; F.y = py; }
  pop(b, mine) { const d = this.d; b.m.visible = false; this.spark(b.m.position, '#FFFFFF', 8, .55 + b.r, .35 + b.r * 1.6); if (b.in) { b.in = null; if (mine) { const n = d.love.filter(q => !q.visible).slice(0, 3); n.forEach((m, i) => { m.visible = true; m.life = -i * .1; m.max = 1.5; m.size = .16 + random() * .1; m.x0 = b.m.position.x + (i - 1) * .16; m.y0 = b.m.position.y; m.position.set(m.x0, m.y0, b.m.position.z + .1); m.w = random() * 6; m.material.opacity = 0; m.material.rotation = 0; }); } } if (mine) { this.popped++; d.onPop?.(this.popped, b.r, b.m.position.x); if (!d.act) d.v.sq += .7; } }

  // ---------- fireworks ----------
  /** One rocket to a place on the page. By day its stars are coloured paper, at night they are light. */
  rocket(px, py, { kind, color, soft } = {}) {
    if (this.fires.length > 7) return; const to = this.under(px, clamp(py, this.d.h * .06, this.d.h * .62), -5), from = V(to.x * .55 + this.d.cam.position.x * .45 + (random() - .5), .2, -5), C = some([['#FF5A4E', '#FFD27A'], ['#FFC24A', '#FFF3C4'], ['#46D08B', '#D8FFD0'], ['#58B4FF', '#E4F4FF'], ['#B884FF', '#FFD6F4'], ['#FF8A2B', '#FFE9B0'], ['#FF6FA8', '#FFE3EE']]);
    this.fires.push({ from, to, t: 0, rise: .62 + random() * .2, kind: kind || some(['ball', 'ball', 'ball', 'ring', 'willow', 'heart', 'tick', 'star']), C: color || C, soft }); this.d.onRocket?.((to.x - this.d.cam.position.x) / 4); if (!this.d.act || this.d.act.name === 'gaze') this.d.do('gaze', { x: to.x, y: to.y });
  }
  /** The places of the stars at the moment they stand still: all round, or a drawing. */
  shape(kind) {
    const S = this.shapes || (this.shapes = {}); if (S[kind]) return S[kind]; const line = (P, m, close) => { const Q = close ? [...P, P[0]] : P, len = Q.slice(1).map((p, i) => hypot(p[0] - Q[i][0], p[1] - Q[i][1])), all = len.reduce((a, b) => a + b, 0); return Array.from({ length: m }, (_, i) => { let s = i / (close ? m : m - 1) * all, j = 0; while (j < len.length - 1 && s > len[j]) s -= len[j++]; const u = s / len[j]; return [mix(Q[j][0], Q[j + 1][0], u), mix(Q[j][1], Q[j + 1][1], u), 0]; }); };
    const all = (n, k, c = 0) => Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + .5) / n, r = sqrt(1 - y * y), a = i * 2.39996, q = k * (.93 + random() * .1); return [cos(a) * r * q, y * q, sin(a) * r * q, c]; }), round = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * 2 * PI));
    const pts = kind === 'ball' ? [...all(96, 1), ...all(34, .5, 1)] : kind === 'willow' ? all(72, 1) : kind === 'ring' ? [...round(44, a => [cos(a), sin(a) * .4 + cos(a) * .28, sin(a) * .85, 1]), ...all(46, .46)]
      : kind === 'heart' ? round(46, a => [sin(a) ** 3 * .95, (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 17 + .1, 0]) : kind === 'tick' ? line([[-.8, .02], [-.28, -.55], [.86, .72]], 27) : line(round(10, a => { const r = Math.round(a / PI * 5) % 2 ? .44 : 1; return [cos(a + PI / 2) * r, sin(a + PI / 2) * r]; }), 50, true);
    // one flash in the middle (aL below zero), then ten points for every star: the head and its tail
    const D = [0, 0, 0], L = [-1], w = [0], c = [0]; for (const p of pts) { const q = random(), n = p.length < 4 ? .022 : 0, x = p[0] + (random() - .5) * n, y = p[1] + (random() - .5) * n; for (let j = 0; j < 10; j++) { D.push(x, y, p[2]); L.push(j / 9); w.push(q); c.push(p[3] || 0); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(D, 3)); g.setAttribute('aL', new T.Float32BufferAttribute(L, 1)); g.setAttribute('aW', new T.Float32BufferAttribute(w, 1)); g.setAttribute('aC', new T.Float32BufferAttribute(c, 1)); return S[kind] = g;
  }
  burst(f) {
    const d = this.d, dark = /night|evening/.test(d.time), will = f.kind === 'willow', sign = /heart|tick|star/.test(f.kind); let m = (this.skies || (this.skies = [])).find(q => !q.visible); if (!m) { m = new T.Points(this.shape('ball'), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uR: { value: 1 }, uLife: { value: 2 }, uFall: { value: 1 }, uTail: { value: .2 }, uPx: { value: 1 }, uC: { value: V() }, uD: { value: V() }, uDay: { value: 0 } },
      vertexShader: `attribute float aL, aW, aC; uniform float uT, uR, uLife, uFall, uPx, uDay, uTail; varying float vA, vL, vC, vH;
void main() { float u = uT / uLife, lag = max(0., aL) * uTail * smoothstep(0., .4, uT), t = max(0., uT - lag); vec3 p = position * uR * (1. - exp(-3.1 * t)) * (.96 + .08 * aW); p.y -= uFall * .42 * t * t; vec4 e = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * e; vL = aL; vC = aC; vH = exp(-3. * uT);
 vA = smoothstep(0., .16, uT) * (1. - smoothstep(.46 + .26 * aW, .78 + .22 * aW, u)) * (1. - .7 * smoothstep(.34, .6, u) * step(.5, fract(uT * (7. + 5. * aW) + aW * 9.))) * pow(1. - aL * .96, 1.7) * mix(1., .5, uDay * step(.01, aL)); float s = uPx * (.8 + .4 * aW) * (1. - .55 * aL);
 if (aL < 0.) { vA = (1. - uDay * .6) * exp(-8. * uT) * .85; s = uPx * 13.; } gl_PointSize = s / -e.z; }`,
      fragmentShader: 'uniform vec3 uC, uD; uniform float uDay; varying float vA, vL, vC, vH; void main() { vec2 q = gl_PointCoord - .5; float r = length(q) * 2.; if (r > 1.) discard; float head = step(0., vL) * (1. - vL), core = smoothstep(.5, .05, r) * head, k = mix(exp(-r * r * 4.2) * (1. - r * r), smoothstep(1., .35, r), uDay * step(0., vL)); vec3 c = mix(uC, uD, clamp(vC + vH * .35, 0., 1.)); c = mix(c, vec3(1.), core * (.62 + .3 * vH) * (1. - uDay * .35)); gl_FragColor = vec4(c, k * vA); }' })); m.frustumCulled = false; m.renderOrder = -1; d.scene.add(m); this.skies.push(m); }
    const u = m.material.uniforms, c = new T.Color(f.C[0]), e = new T.Color(f.C[1]); m.geometry = this.shape(f.kind); m.material.blending = dark ? T.AdditiveBlending : 1; m.visible = true; m.t = 0; m.life = will ? 3.2 : 2.3; m.position.copy(f.to); m.rotation.z = sign ? (random() - .5) * .3 : f.kind === 'ring' ? (random() - .5) * 1.2 : random() * 6; const R = (will ? 1.75 : sign ? 1.35 : 1.6) * (.85 + random() * .35); u.uR.value = R; u.uLife.value = m.life; u.uFall.value = will ? 1.5 : .8; u.uTail.value = will ? .62 : sign ? .16 : .3; u.uC.value.set(c.r, c.g, c.b).multiplyScalar(dark ? 1 : .8); u.uD.value.set(e.r, e.g, e.b); u.uDay.value = dark ? 0 : 1; u.uT.value = 0; u.uPx.value = d.r.getPixelRatio() * d.h * (sign ? .4 : .32);
    this.glow.k = dark ? 1 : .35; this.glow.c.set(c.r, c.g, c.b); const q = this.page(f.to); d.onBurst?.(q.x, q.y, f.C[0], f.soft); if (this.startled !== 1 && random() < .5) { this.startled = 1; this.startle(); }
  }
  /** A whole show: seconds, and whether it ends with everything at once. */
  show(sec = 8, end = true) { const t0 = this.t; this.plan = []; for (let t = .1; t < sec; t += .38 + random() * .6) this.plan.push({ t: t0 + t }); if (end) for (let i = 0; i < 7; i++) this.plan.push({ t: t0 + sec + i * .13, kind: some(['ball', 'willow', 'heart', 'tick']) }); }

  // ---------- from moment to moment ----------
  /** What a game asks of him on top of everything else. */
  pose(p) {
    const d = this.d; if (this.game !== 'snow' || d.act && d.act.name !== 'throw') return; const t = this.t, D = this.dodge; p.ry = 0; if (!d.act) { face(p, this.t - (this.ouch ?? -9) < .3 ? 'happy' : 'grin'); if (this.t - (this.ouch ?? -9) < .3) p.squint = 1; p.lx = -d.s.px * .4; p.ly = .1; hands(p, [.72, .62 + .03 * sin(t * 7), .42], [.72, .62 - .03 * sin(t * 7), .42]); }
    p.px = .34 * sin(t * .9) + .2 * sin(t * 2.3); if (D && t > D.t) { const q = t - D.t; if (q > .8) this.dodge = null; else if (D.low) { const e = ss(0, .1, q) * (1 - ss(.45, .7, q)); p.sq += .24 * e; p.hx += .2 * e; p.bx += .16 * e; hands(p, [.62, 1.0, .5], [.62, 1.0, .5], e); } else { const L = D.dir < 0 ? .72 : 1; once2(this, D, () => { d.v.px += D.dir * 5.2 * L; }); p.px = D.dir * .8 * L; p.bz -= D.dir * .16 * L * (1 - ss(.4, .8, q)); } } /* on his left stands the lamp */
    const v = d.v.px || 0, st = sin(t * 15) * min(1, abs(v) * 2.2); p.fl = max(p.fl, max(0, st) * .1); p.fr = max(p.fr, max(0, -st) * .1);
  }
  step(dt) {
    const d = this.d; this.t += dt; const t = this.t;
    for (const L of [this.sparks, this.tails]) for (const m of L) if (m.visible) { m.life += dt; const k = m.life / m.max; if (k > 1) { m.visible = false; continue; } m.position.addScaledVector(m.v, dt * (1 - k * .8)); m.scale.set(m.size * (1 - k * .6), m.size * (1.5 - k), 1); m.material.opacity = 1 - ss(.45, 1, k); }
    for (const m of this.pats) if (m.visible) { m.life += dt; const s = m.size * (m.life < .12 ? .5 + 4.2 * m.life : 1); m.scale.set(s, s * (1 + .12 * ss(1, 3, m.life)), s); if (m.life > 1.1) m.position.y -= dt * .13 * ss(1.1, 2, m.life); if (m.life > 3.6) { this.dust(m.getWorldPosition(V()), 3, .5); m.visible = false; } }
    for (const s of [...this.shots]) { s.t += dt; const u = min(1, s.t / s.time); s.m.position.lerpVectors(s.from, s.to, u); s.m.position.y += s.high * 4 * u * (1 - u); s.m.rotation.set(s.spin + s.t * 9, s.t * 7, 0); if (u >= 1) this.land(s); }
    if (this.game === 'snow') { if (t > this.next) { if (this.over) { this.me = this.his = this.over = 0; this.next = t + 1.4; d.onDuel?.('again', 0, 0); } else if (!d.act && d.mood === 'snow') { this.next = t + 3 + random() * 1.6; d.do('throw'); } } }
    if (this.game === 'bubbles' && t > this.next && !d.act) { this.next = t + 5.5 + random() * 2; d.do('blow'); }
    while (this.line.length && t >= this.popAt) { const b = this.line.shift(); if (b.m.visible && this.game === 'bubbles') { this.pop(b, true); this.popAt = t + .13; } }
    // two that touch push each other gently aside
    for (let i = 1; i < this.foam.length; i++) for (let j = 0; j < i; j++) { const a = this.foam[i], b = this.foam[j]; if (!a.m.visible || !b.m.visible || a.t < .4 || b.t < .4) continue; const x = a.m.position.x - b.m.position.x, y = a.m.position.y - b.m.position.y, l = hypot(x, y) || .01, o = (a.r + b.r) * 1.08 - l; if (o > 0) { const f = min(.5, o * 2) * 2.4 * dt / l; a.v.x += x * f; a.v.y += y * f; b.v.x -= x * f; b.v.y -= y * f; } }
    for (const b of this.foam) if (b.m.visible) { b.t += dt; const m = b.m, g = d.gust || 0, k = 1 - exp(-dt * 1.3), top = d.sky ? d.sky.ceiling(m.position.z) : 6; b.v.x = mix(b.v.x, .1 * sin(t * .8 + b.s) + g * 2.4, k); b.v.y = mix(b.v.y, .34 + .1 * sin(t * 1.1 + b.s * 2), k); b.v.z = mix(b.v.z, 0, k); m.position.addScaledVector(b.v, dt); m.scale.setScalar(b.r * (ss(0, .35, b.t) * .7 + .3)); const u = m.material.uniforms; u.uT.value = t; u.uN.value = d.night ? 1 : 0; u.uA.value = ss(0, .2, b.t); if (b.in) { b.in.visible = true; b.in.life = b.in.max * .4; b.in.x0 = m.position.x; b.in.y0 = m.position.y - .34; b.in.size = b.r * .62; b.in.position.z = m.position.z; b.in.w = 0; } if (b.t > b.max || m.position.y > top + .5) { if (m.position.y > top + b.r) { m.visible = false; if (b.in) { b.in.visible = false; b.in = null; } } else this.pop(b); } }
    for (const q of this.plan.filter(q => q.t <= t)) { this.plan.splice(this.plan.indexOf(q), 1); this.rocket(d.w * (.12 + random() * .76), d.h * (.1 + random() * .34), { kind: q.kind }); }
    for (const f of [...this.fires]) { f.t += dt; const u = min(1, f.t / f.rise), e = 1 - (1 - u) ** 2, P = f.from.clone().lerp(f.to, e); f.tail = (f.tail || 0) - dt; if (f.tail < 0 && u < .92) { f.tail = .02; this.trail(P); } if (u >= 1) { this.fires.splice(this.fires.indexOf(f), 1); this.burst(f); } }
    for (const m of this.skies || []) if (m.visible) { m.t += dt; m.material.uniforms.uT.value = m.t; if (m.t > m.life) m.visible = false; }
    // every burst lights the snow and him for a moment
    const L = this.glow; if (L.k > .004) { L.k *= exp(-dt * 2.6); d.air(); if (L.k > .02) { const a = V().copy(L.c).multiplyScalar(L.k); AIR.uRim.value.addScaledVector(a, .5); AIR.uTint.value.addScaledVector(a, .12); if (d.kind === 'snow') a.lerp(V().setScalar(.3 * a.x + .59 * a.y + .11 * a.z), .88); /* fireworks light the snow up, they do not dye it */ d.earth.value.addScaledVector(a, .16); } }
  }
  /** The thin golden line behind a rocket. */
  trail(P) { let m = this.tails.find(q => !q.visible); if (!m) { if (this.tails.length > 59) return; if (!this.dot) this.spark(P, '#fff', 0); m = new T.Sprite(new T.SpriteMaterial({ map: this.dot, transparent: true, depthWrite: false })); m.v = V(); m.renderOrder = -1; this.d.scene.add(m); this.tails.push(m); } m.visible = true; m.life = 0; m.max = .42 + random() * .25; m.size = .075; m.material.color.set(/night|evening/.test(this.d.time) ? '#FFE2A8' : '#E8A04A'); m.material.rotation = 0; m.v.set((random() - .5) * .35, -.5, 0); m.position.copy(P); m.scale.set(m.size, m.size * 1.5, 1); m.material.opacity = 1; }
}
const once2 = (o, D, f) => { if (!D.on) { D.on = 1; f(); } };

/** He hangs from a finger: he swings behind it, wriggles, and is let go. */
MOVES.lift = {
  start: (d, o) => { const m = d.act.mem, s = d.s; m.ph = 'held'; m.dry = d.sky?.wet() && d.sky.up > .7 ? 1 : 0; m.H = max(1.75, o.y0); m.to = o.at; m.oy = m.H - o.y0; m.ox = (s.px || 0) - o.at.x; m.x = s.px || 0; m.y = m.H + (s.uy || 0); m.vx = m.vy = m.a = m.w = m.ax = 0; m.z0 = s.pz || 0; m.ry = s.ry; },
  end: (d, a) => { const [lo, hi] = d.playbox.room(), m = a.mem; d.at = { x: m.dry ? 0 : clamp(m.x1 ?? d.s.px, lo, hi), z: 0 }; if (abs(d.at.x) < .06) d.at.x = 0; d.s.rz = m.ph === 'land' ? 0 : ((d.s.rz + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; },
  f: (p, k, d, a) => {
    const m = a.mem, B = d.playbox, dt = clamp(k - (m.k ?? k), 0, .05); m.k = k; p.alone = 1; const set = (q, v, w = 0) => { p[q] = d.s[q] = v; d.v[q] = w; }, [lo, hi] = B.room();
    if (m.ph === 'held') {
      const melt = exp(-k * 5), wx = m.to.x + m.ox * melt, tx = clamp(wx, lo - .3 - .1 * min(4, max(0, lo - wx)), hi + .3 + .1 * min(4, max(0, wx - hi))), ty = max(m.H, m.to.y + m.oy), w = 17, n = max(1, Math.ceil(dt / .011)), h = dt / n; let free = 0;
      for (let i = 0; i < n; i++) { const x0 = m.vx; m.vx += ((tx - m.x) * w * w - 2 * w * m.vx) * h; m.vy += ((ty - m.y) * w * w - 2 * w * m.vy) * h; m.x += m.vx * h; m.y += m.vy * h; if (h) m.ax = mix(m.ax, (m.vx - x0) / h, 1 - exp(-h * 20)); free = ss(.02, .4, m.y - m.H); m.w += (-(G / 1.3) * sin(m.a) - 1.9 * m.w - m.ax / 1.3 * cos(m.a) * .8) * h * free; m.a = clamp(m.a + m.w * h, -1.05, 1.05); } if (free < .02) m.a *= .8; // small steps, so that a slow phone does not make him shake
      m.free = max(m.free || 0, free);
      set('px', m.x + sin(m.a) * m.H, m.vx); set('uy', max(0, m.y - cos(m.a) * m.H), m.vy); set('rz', m.a, m.w); set('pz', mix(m.z0, HOLD, ss(0, .3, k))); p.ry = mix(m.ry, -.04, ss(0, .3, k)); const wild = ss(1.6, 3.4, abs(m.w)), kick = free * (1 - .5 * ss(2, 4, k)); p.kick = .5 * kick; p.sq -= (.05 + clamp(m.vy * .012, -.04, .08)) * free; p.hz = -m.a * .3; p.hx -= .1 * free; p.ly = .7 * free;
      const b = sin(k * 10); hands(p, [1.02 + .05 * b, .86 + .16 * b, .2], [1.02 - .05 * b, .86 - .16 * b, .2], free); face(p, k < .55 ? 'wide' : 'grin'); if (wild > .5) p.squint = 1; if (free < .5) face(p, 'open', 1 - free * 2);
      if (m.drop) { m.drop = 0; if (m.free < .3 && m.y - m.H < .12) { m.ph = 'land'; m.t = k; m.hard = 0; return; } const c = [d.s.px - sin(m.a) * MID, d.s.uy + cos(m.a) * MID - MID], vy = clamp(m.vy, -2, m.dry ? 2.2 : 8.6), top = max(0, c[1]) + max(0, vy) ** 2 / 2 / G; m.c = c; m.v0 = vy; m.T = (vy + sqrt(vy * vy + 2 * G * max(0, c[1]))) / G; m.x1 = clamp(c[0] + clamp(m.vx, -2.5, 2.5) * m.T * .5, lo, hi); m.a0 = m.a; m.turn = -(Math.sign(m.vx || -m.a) || 1) * 2 * PI * (d.calm ? 0 : vy > 6.9 ? 2 : vy > 4.6 ? 1 : 0); m.hard = sqrt(2 * G * top); m.ph = 'fly'; m.t = k; if (m.dry) { m.x1 = 0; m.turn = 0; m.hard = 2.2; } else if (vy > 3.4) d.v.sq -= 2; }
    }
    // in the rain he has his umbrella open, and sails down on it
    if (m.ph === 'fly' && m.dry) { const q = k - m.t, y = max(0, m.c[1] + m.v0 * (1 - exp(-2.6 * q)) / 2.6 - 1.25 * (q - (1 - exp(-3 * q)) / 3)), low = ss(1.1, .1, y), r = (.17 * sin(q * 2.5) + m.a0 * exp(-q * 3)) * (1 - low), x = mix(m.c[0], 0, 1 - exp(-q * 1.1)) * (1 - low) + .34 * sin(q * 2.5 + .4) * ss(0, .8, q) * (1 - low); set('px', x + sin(r) * MID); set('uy', max(0, y + MID - cos(r) * MID)); set('rz', r); set('pz', mix(HOLD, 0, ss(.2, 1.6, q))); face(p, q < .4 ? 'open' : 'grin'); p.ry = -.04; p.kick = .3 * (1 - low); p.ly = -.6; p.hx += .08; hands(p, [1.0, .86 + .12 * sin(k * 4), .2], null); if (y <= 0 && q > .2) { m.ph = 'land'; m.t = k; set('rz', 0); set('uy', 0); d.v.sq += 2.2; d.v.hx += 2; d.onLand?.(1.4); } }
    else if (m.ph === 'fly') { const q = k - m.t, u = clamp(q / max(.05, m.T)), y = max(0, m.c[1] + m.v0 * q - G * q * q / 2), x = mix(m.c[0], m.x1, u), r = mix(m.a0, m.turn, m.turn ? u * u * (3 - 2 * u) : ss(0, .85, u)); set('px', x + sin(r) * MID); set('uy', max(0, y + MID - cos(r) * MID)); set('rz', r); set('pz', mix(HOLD, 0, ss(.2, 1, u))); face(p, 'wide'); if (m.turn) p.squint = u > .12 && u < .8 ? 1 : 0; p.ry = -.04; p.kick = .25; const b = sin(k * 19) * .1; hands(p, [1.06, 1.12 + b, .1], [1.06, 1.12 - b, .1]); p.sq -= .06;
      if (u >= 1) { m.ph = 'land'; m.t = k; set('rz', 0); set('uy', 0); set('px', m.x1); d.v.sq += min(3.9, 1.5 + m.hard * .36); d.v.hx += 1.5 + m.hard * .3; if (m.hard > 3) B.dust(V(m.x1, .12, .35), round(min(18, m.hard * 2)), min(1.25, .4 + m.hard * .09)); if (m.hard > 5.5) B.startle(); if (m.hard > 6.6) d.shed(); if (d.post) d.post.v = (d.post.v || 0) + .06 * m.hard; d.onLand?.(m.hard); } }
    if (m.ph === 'land') { const q = k - m.t, big = m.hard > 5.2; p.px = m.x1 ?? p.px; if (m.x1 === undefined) p.alone = 1; const o = big ? .95 : .3, e = ss(o, o + .2, q) * (1 - ss(o + .85, o + 1.15, q)); if (big && q < o) { const w = 1 - ss(.3, o, q); face(p, q < .22 ? 'wide' : 'ponder'); if (q < .22) p.squint = 1; p.hz = sin(q * 11) * .17 * w; p.bz = -sin(q * 11) * .06 * w; hands(p, [1.0, .55 + .1 * sin(q * 11), .2], [1.0, .55 - .1 * sin(q * 11), .2], w); p.sq += .05 * w; } if (m.hard > 1.2) { if (q > o) { face(p, 'grin'); once(d, 'again', () => { d.v.by = big ? 3 : 1.8; d.v.sq = -1.8; if (big) d.hearts(4, .8); d.onDone?.('lift', m.hard); }); } hands(p, [1.05, .95, .16], [1.05, .95, .16], e * (big ? 1 : .6)); p.tick = e * (big ? 1 : 0); } if (q > (m.hard > 1.2 ? o + 1.15 : .25)) d.stop(); }
  } };

/** Up high, down low - and sometimes he is quicker. */
MOVES.five = {
  long: .7, far: 4, start: d => { d.act.mem.ph = 'up'; d.act.mem.t = 0; }, end: d => d.playbox.ring(0),
  f: (p, k, d, a) => {
    const m = a.mem, B = d.playbox, q = k - m.t, next = n => { m.ph = n; m.t = k; m.slap = 0; }, clap = low => { const at = d.arms[1].hold.getWorldPosition(V()); at.z += .15; B.spark(at, '#FFD67A', 10, 1.35, 1.1); d.v.sq += 2; d.v.Rz -= 7; d.v.palm = -14; d.v.hx -= 1.5; B.ring(0); d.shine(); d.onFive?.(low ? 'low' : 'high'); }; p.ry = mix(-.16, .04, ss(0, .25, k));
    if (m.ph === 'up') { const e = ss(0, .24, q) * (1 - ss(5.2, 5.6, q)), b = sin(q * 5.2); p.palm = e * (1 + .12 * b); B.ring(e * ss(.3, .5, q), q); p.px -= .16 * e; face(p, 'grin'); p.lx = .1; hands(p, [.7, .55, .3], [.9 + .04 * b, 1.22 + .03 * b, 1.06], e); p.hz += .08 * e; p.bz += .05 * e; p.by = .03 * abs(b) * ss(1.6, 2.4, q) * e; if (m.slap && q > .12) { clap(); next('hit'); } else if (q > 5.6) d.stop(); }
    else if (m.ph === 'hit') { const e = 1 - ss(.45, .7, q); face(p, 'grin'); p.blush = .6; if (q > .06) once(d, 'j', () => { d.v.by = 2.6; d.v.sq = -1.8; }); p.palm = .7 * e; p.px -= .16 * e; hands(p, [.9, .8, .25], [1.02, 1.3, .3], e); if (q > .62) { if (a.opt.once) { d.hearts(5); next('done'); } else next('low'); } }
    else if (m.ph === 'low') { const e = ss(0, .2, q), w = a.opt.win || 1.5; face(p, 'ponder', ss(.05, .25, q)); p.lx = .35; p.ly = -.35; p.palm = e; B.ring(e * ss(.1, .25, q), q); p.px -= .16 * e; hands(p, [.7, .55, .3], [.8, .42, 1.12], e); p.bz -= .09 * e; p.bx = .1 * e; p.hz += .1 * e; p.hx += .06 * e; once(d, 'low', () => d.onFive?.('ask')); if (m.slap && q > .1) { clap(1); d.hearts(8, 1.1); next('win'); } else if (q > w) { d.onFive?.('slow'); B.ring(0); next('slow'); } }
    else if (m.ph === 'win') { const e = up(q, .14, 1.7); face(p, 'grin'); p.blush = .8 * e; p.tick = e; once(d, 'w', () => { d.v.by = 3.2; d.v.sq = -2.2; }); p.hz = sin(q * 7) * .07 * e; hands(p, [1.06, .98, .16], [1.06, .98, .16], e); if (q > 1.8) d.stop(); }
    else if (m.ph === 'slow') { const e = up(q, .07, 1.5); face(p, 'grin'); p.by = abs(sin(q * 12)) * .05 * e; p.hz = sin(q * 12) * .06 * e; p.hx = -.06 * e; hands(p, [.34, .52, .56], [1.12, 1.0, -.12], q < .5 ? e : 0); hands(p, [.34, .52, .56], [.34, .54, .57], q < .5 ? 0 : e); if (q > 1.6) d.stop(); }
    else { const e = up(q, .14, 1.2); face(p, 'grin'); hands(p, [1.06, .98, .16], [1.06, .98, .16], e); p.tick = e; if (q > 1.2) d.stop(); }
  } };

/** He scoops up snow, presses it into a ball, winds up and throws it at you. */
MOVES.throw = {
  d: 1.95, long: .5, start: d => { const B = d.playbox; B.makeSnow(); const m = B.fist || (B.fist = d.mesh(B.lump, B.snowSkin, d.scene)); m.visible = false; }, end: d => { d.playbox.fist.visible = false; },
  f: (p, k, d, a) => {
    const B = d.playbox, b = B.fist, low = ss(0, .22, k) * (1 - ss(.36, .56, k)), press = ss(.4, .58, k) * (1 - ss(.98, 1.1, k)), wind = ss(1.0, 1.24, k) * (1 - ss(1.32, 1.4, k)), fling = ss(1.32, 1.42, k) * (1 - ss(1.6, 1.95, k)); face(p, k < 1 ? 'focus' : 'grin'); p.lx = -d.s.px * .3; p.ly = low ? -.7 : .1;
    p.bx = .3 * low - .13 * wind + .2 * fling; p.sq += .1 * low; p.hx += .15 * low; hands(p, [.36, .2, .7], [.36, .2, .7], low); const r = sin(k * 26) * .035; hands(p, [.2, .6 + r, .68], [.2, .6 - r, .68], press); hands(p, [.42, .86, .66], [1.16, 1.1, -.3], wind); hands(p, [.86, .5, .1], [.42, .84, .9], fling); p.yaw += .34 * wind - .26 * fling;
    if (k > .16) once(d, 's', () => { B.dust(V(d.s.px, .14, .85), 6, .7); d.onDuel?.('make', B.me, B.his); }); const h = d.arms[1].hold.getWorldPosition(V()), l = d.arms[0].hold.getWorldPosition(V()); if (k > .42 && k < 1.36) { b.visible = true; const w = ss(.98, 1.12, k); b.position.copy(l).add(h).multiplyScalar(.5).add(V(0, .05, .12)).lerp(h.clone().add(V(0, .16, .06)), w); b.scale.setScalar(.15 * ss(.4, .85, k)); b.rotation.set(k * 5, k * 3, 0); }
    if (k >= 1.36) once(d, 'go', () => { b.visible = false; a.mem.gone = 1; const c = d.cam, F = V(0, 0, -1).applyQuaternion(c.quaternion), R = V(1, 0, 0).applyQuaternion(c.quaternion), y = V(0, 1, 0).applyQuaternion(c.quaternion), D = 1.15, u = Math.tan(12 * PI / 180) * D; B.shot('him', h.clone(), c.position.clone().addScaledVector(F, D).addScaledVector(R, (random() - .5) * 1.1 * u * c.aspect).addScaledVector(y, (random() * .8 - .25) * u), .62, .5, .15); d.onDuel?.('his', B.me, B.his); });
  } };

/** A ring on a stick, a deep breath, and a row of bubbles. */
MOVES.blow = {
  d: 4.2, long: .5, start: d => { const B = d.playbox; if (!B.wand) { const g = B.wand = new T.Group(), m = d.clay('#E8872B', { gloss: .5 }); d.scene.add(g); B.hoop = d.mesh(new T.TorusGeometry(.125, .017, 12, 40), m, g); d.mesh(stickG(.016, .02, 1, 12), m, g, [0, -1.12, 0]); B.stick = g.children[1]; } B.wand.visible = true; d.act.mem.n = 0; }, end: d => { d.playbox.wand.visible = false; },
  f: (p, k, d, a) => {
    const B = d.playbox, m = a.mem, e = ss(.05, .4, k) * (1 - ss(3.7, 4.1, k)), blow = ss(.75, .95, k) * (1 - ss(2.95, 3.2, k)), lung = ss(.4, .7, k) * (1 - ss(.75, .95, k)); face(p, k < 3.2 ? 'happy' : 'grin'); p.mw = mix(p.mw, 8, blow); p.mt = mix(p.mt, -8, blow); p.mb = mix(p.mb, 8, blow); p.puff = blow; p.sq -= .05 * lung; p.hx = -.09 * lung + .03 * blow; p.hy = .12 * e; p.lx = .2 * e; p.ly = k > 3.1 ? .8 : .2 * blow; hands(p, [.62, .5, .42], [.4, .6, .66], e);
    const mouth = d.visor.localToWorld(V(.05, -.19, .15)), H = d.arms[1].hold.getWorldPosition(V()), R = mouth.clone().add(V(.1, -.02 + .012 * sin(k * 7), .36)), low = H.clone().add(V(0, 0, .1)), w = B.wand; w.position.copy(low).lerp(R, ss(.05, .5, k)); w.scale.setScalar(max(.01, e)); const L = max(.12, R.distanceTo(low)); w.quaternion.setFromUnitVectors(V(0, 1, 0), R.clone().sub(low).normalize()); B.stick.scale.y = L - .1; B.stick.position.y = -L;
    if (blow > .6 && k > (m.at || .85) && m.n < 11) { m.at = k + .12 + random() * .16; m.n++; const r = random() < .3 ? .32 + random() * .14 : .15 + random() * .15; B.bubble(R.clone().add(V(.02, 0, .06)), V(.5 + random() * 1.1 - (random() < .62 ? 2.4 : 0), .5 + random() * 1.1, .35 + random() * .4), r); if (m.n % 3 === 1) d.onBlow?.(); }
  } };

/** Head back, mouth open: something bright goes up into the sky. */
MOVES.gaze = { d: 2.3, f: (p, k, d, a) => { const e = up(k, .15, 2.3), x = clamp((a.opt.x - d.s.px) * .35, -1, 1); face(p, k < 1.15 ? 'wide' : 'grin'); p.lx = x * e; p.ly = .95 * e; p.hx = -.2 * e; p.hy = x * .3 * e; hands(p, [1.0, .92, .16], [1.0, .92, .16], ss(.75, .95, k) * (1 - ss(1.7, 2.1, k))); if (k > .8) once(d, 'j', () => { d.v.by = 2.4; d.v.sq = -1.6; }); } };

/** The last seconds of the year: he shows them on his glass, one jump for each, and then the new year itself. */
MOVES.count = {
  start: (d, o) => { d.act.mem.n = null; }, end: d => { d.sign = ''; },
  f: (p, k, d, a) => {
    const m = a.mem, left = (a.opt.at - Date.now()) / 1000, n = Math.ceil(left), now = left <= 0; if (!now) { d.sign = String(n); if (n !== m.n) { m.n = n; m.t = k; d.v.by = 2.1; d.v.sq = -1.6; d.onCount?.(n); } } else if (!m.done) { m.done = 1; m.t = k; d.sign = String(a.opt.year); d.v.by = 3.6; d.v.sq = -2.4; d.confetti(); d.hearts(10); d.playbox.show(a.opt.long || 24); d.onCount?.(0); }
    const q = k - m.t; if (!now) { const s = m.n % 2 ? 1 : -1, e = ss(0, .12, q) * (1 - ss(.6, .95, q)); hands(p, [1.05, mix(.5, 1.05, s > 0 ? e : 0), .16], [1.05, mix(.5, 1.05, s < 0 ? e : 0), .16]); p.hz = -s * .06 * e; } else { const b = q * PI / .42, x = sin(b); p.by = abs(x) * .09; p.hz = -x * .08; p.bz = x * .06; hands(p, [1.06, .98, .16], [1.06, .98, .16]); p.tick = .5 + .5 * x; if (q > 6.5) d.stop(); }
  } };
