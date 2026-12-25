// His shopping basket: what is ticked off on the list falls into it. It shows the same things as "In the basket" on the page.
import * as T from './three-1cf3b209.js'; import { Domo, kit, AIR } from './domo-442a325a.js'; import { clamp, mix, ss, hex, blend } from './domo-make-5bdda191.js'; import { tube, pot, add, done } from './domo-place-442a325a.js';
const { face, hands, once, up, MOVES, UP, V } = Domo.kit, { sin, cos, abs, max, min, PI, atan2, sqrt, floor, exp } = Math;

const H = .3, wide = y => .25 + .1 * (y / H) ** .8, FLAT = .78, TILE = 112, SLOTS = 8; // the height of the basket, its half width up there, and how much less deep than wide it is
/** Where the things stand, the back ones first: x, height of the middle, z, lean. */
const PLACE = [[-.14, .43, -.11, .16], [.12, .45, -.12, -.1], [-.005, .47, -.06, .04], [-.2, .36, .01, .24], [.2, .37, 0, -.22], [.015, .385, .06, -.05], [-.12, .345, .12, .13], [.13, .34, .13, -.14]];
const ORDER = [5, 3, 4, 6, 7, 2, 0, 1]; // the middle first, so that two things do not hide at the back
const HEAVY = /^(watermelon|pumpkin|potato|melon|cabbage|water|flour|petfood|logs|beans|coconut)$/, TASTY = /^(chocolate|cookies|icecream|icepop|candy|cake|strawberry|cheese|pizza|honey|khachapuri|chips|popcorn|fries|croissant|mango)$/, CATS = /^(fish|cheese|sausages|salami|chicken|milk|shrimp|petfood|tuna|bacon)$/;

/** Woven willow: every row of rods runs in front of one stake and behind the next. */
function weave() {
  const N = 132, R = 7, S = 5, M = R * S, g = new T.BufferGeometry(), P = [], C = [], I = [], at = (u, v) => { const y = v * H, q = v * R, j = min(R - 1, floor(q)), w = clamp(q - j), bulge = sqrt(max(0, 1 - (2 * w - 1) ** 2)), wave = cos(u * 24 * PI + (j % 2) * PI), r = wide(y) + .004 + bulge * (.01 + .01 * wave); return [sin(u * 2 * PI) * r, y, cos(u * 2 * PI) * r * FLAT, bulge, wave, j]; };
  for (let i = 0; i <= M; i++) for (let j = 0; j <= N; j++) { const p = at(j / N, i / M); P.push(p[0], p[1], p[2]); C.push(p[3], p[4], p[5]); }
  for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return { g, C };
}

export class Cart {
  constructor(d) {
    this.d = d; this.has = []; this.dip = 0; this.vip = 0; const g = this.g = new T.Group(); g.visible = false; d.body.add(g);
    const B = pot(), light = hex('#D9A062'), mid = hex('#B97B3E'), deep = hex('#7A4A20'), { g: w, C } = weave(); let n = 0;
    add(B, w, () => { const b = C[n], v = C[n + 1], j = C[n + 2]; n += 3; return blend(blend(deep, j % 3 ? light : blend(light, mid, .5), ss(.1, .85, b)), deep, .34 * ss(.2, -1, v)); });
    const inner = new T.LatheGeometry([[0, .014], [.18, .014], ...[0, .25, .5, .75, 1].map(q => [wide(q * H) - .012, .016 + q * (H - .012)])].map(q => new T.Vector2(...q)), 48); inner.scale(-1, 1, FLAT); inner.index.array.reverse(); inner.computeVertexNormals(); add(B, inner, (p, m) => blend(deep, mid, .25 + .5 * ss(.05, H, p[1])));
    // the rim and the handle: two rods twisted around each other
    const rope = (L, r, n, turns, close) => { const c = new T.CatmullRomCurve3(L.map(p => V(...p)), !!close), q = new T.TubeGeometry(c, n, r, 10, !!close), a = q.attributes.position, m = q.attributes.normal, K = []; for (let i = 0; i < a.count; i++) { const s = floor(i / 11) / n, f = (i % 11) / 10 * 2 * PI, w = cos(f - s * turns * 2 * PI), e = 1 + .22 * abs(w); a.setXYZ(i, a.getX(i) + m.getX(i) * r * (e - 1), a.getY(i) + m.getY(i) * r * (e - 1), a.getZ(i) + m.getZ(i) * r * (e - 1)); K.push(abs(w)); } let k = 0; add(B, q, () => blend(deep, light, .25 + .75 * ss(.05, .75, K[k++]))); };
    rope(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 2 * PI; return [sin(a) * (wide(H) + .004), H, cos(a) * (wide(H) + .004) * FLAT]; }), .025, 110, 26, true);
    rope(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * PI; return [-cos(a) * (wide(H) - .006), H - .03 + sin(a) ** .82 * .4, 0]; }), .0195, 70, 17);
    done(B, d, g, { gloss: .1 });
    // the things in it: small pictures out of the sheet of the list, all on one canvas
    const c = this.c = document.createElement('canvas'); c.width = 4 * 128; c.height = 2 * 128; const t = this.t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = this.m = new T.MeshBasicMaterial({ map: t, transparent: true, side: T.DoubleSide });
    this.L = PLACE.map((p, i) => { const q = new T.PlaneGeometry(.34, .34), u = q.attributes.uv; for (let k = 0; k < 4; k++) u.setXY(k, (i % 4 + (u.getX(k) * .98 + .01)) / 4, (1 - floor(i / 4) + (u.getY(k) * .98 + .01)) / 2); const s = new T.Mesh(q, m); s.renderOrder = 3 + i * .01; s.visible = false; s.h = 9; g.add(s); return s; });
  }
  /** The sheet with the pictures, the same one that the rows of the list use. */
  sheet() { return this.img || (this.img = new Promise((ok, no) => { const m = new Image(); m.onload = () => ok(m); m.onerror = () => { this.img = null; no(Error('no pictures of the list')); }; m.src = new URL('v1/list2.webp', import.meta.url).href; })); }
  paint(i, n, img) { const x = this.c.getContext('2d'); x.clearRect(i % 4 * 128, floor(i / 4) * 128, 128, 128); x.drawImage(img, n % 12 * TILE, floor(n / 12) * TILE, TILE, TILE, i % 4 * 128 + 3, floor(i / 4) * 128 + 3, 122, 122); this.t.needsUpdate = true; }
  /** What lies in it already, the newest first (as the page has it). */
  async fill(list) { const img = await this.sheet(); this.has = []; for (const s of this.L) s.visible = false; list.slice(0, SLOTS - 1).reverse().forEach((n, k) => { const i = ORDER[k]; this.put(i, n, img); this.L[i].h = this.L[i].v = 0; }); this.d.dirty = true; }
  put(i, n, img) { const s = this.L[i]; this.paint(i, n, img); s.n = n; s.visible = true; s.turn = 0; this.has = this.has.filter(q => q !== i).concat(i); }
  /** One more thing falls in and lies on top. What was there slips to the back; when the basket is full, the one that has been in it longest makes room. */
  async drop(n, name) {
    const img = await this.sheet(), i = [5, 3, 4][(this.turn = (this.turn ?? -1) + 1) % 3], o = this.L[i]; if (o.visible) { const j = [2, 0, 1, 6, 7, 3, 4, 5].find(q => q !== i && !this.L[q].visible) ?? this.has.find(q => q !== i); this.put(j, o.n, img); const m = this.L[j]; m.h = .07; m.v = .5; }
    this.put(i, n, img); const s = this.L[i]; s.h = .16; s.v = -.9; s.name = name; s.fall = 1; this.d.dirty = true; return s; }
  take(n) { const i = this.L.findIndex(s => s.visible && s.n === n); if (i >= 0) { this.L[i].visible = false; this.has = this.has.filter(q => q !== i); this.d.dirty = true; } }
  /** Where the mouth of the basket is on the page, and how large a thing is there. */
  spot() { const d = this.d, a = this.g.localToWorld(V(0, H + .23, 0)), b = this.g.localToWorld(V(.34, H + .23, 0)), p = q => { const u = q.project(d.cam); return [(u.x + 1) / 2 * d.w, (1 - u.y) / 2 * d.h]; }, [x, y] = p(a), [x2] = p(b); return { x, y, size: abs(x2 - x) }; }
  /** Something fell in: what it means to him. */
  landed(name) {
    const d = this.d, a = d.act; if (a?.name !== 'shop') return null; const k = d.t - a.t0; a.last = k; a.in = (a.in || 0) + 1; a.heavy = HEAVY.test(name); a.tasty = TASTY.test(name); d.v.sq += a.heavy ? 1.6 : .7; if (a.opt.full && a.in >= a.want && a.when === undefined) { a.when = k + .35; a.d = max(a.d, k + 3.2); }
    return { heavy: a.heavy, tasty: a.tasty, cat: CATS.test(name), full: a.when !== undefined };
  }
  step(dt) {
    const d = this.d; if (!this.g.visible) return; { const { x, y, z } = AIR.uTint.value; this.m.color.setRGB(x, y, z, T.SRGBColorSpace); }
    for (let k = max(1, Math.ceil(dt / .009)), e = dt / k; k > 0; k--) { this.vip += (-this.dip * 210 - this.vip * 13) * e; this.dip += this.vip * e; for (const s of this.L) if (s.visible && s.h > 0) { s.v -= 9.5 * e; s.h += s.v * e; if (s.h <= 0) { s.h = 0; if (s.fall) { s.fall = 0; this.vip -= HEAVY.test(s.name || '') ? 3.4 : 1.5; s.pop = 1; this.onIn?.(s.name || ''); } } } }
    this.L.forEach((s, i) => { const [x, y, z, r] = PLACE[i]; s.pop = max(0, (s.pop || 0) - dt * 3.2); const j = s.pop * sin(s.pop * 9) * .16; s.position.set(x, y + s.h + .012 * sin(d.t * 2 + i) * s.pop, z); s.rotation.set(-.12, 0, r * (1 - min(1, s.h * 4))); s.scale.set(1 + j, 1 - j, 1); });
  }
}

/** He holds the basket under what comes flying. opt: {full} everything has been bought. While more comes, the page makes the move longer. */
MOVES.shop = {
  d: 3.4, long: .8, start: (d, o) => { d.idle = null; if (d.cart) { d.cart.g.visible = true; d.cart.g.scale.setScalar(.001); d.cart.dip = d.cart.vip = 0; } }, end: d => { if (d.cart) d.cart.g.visible = false; },
  f(p, k, d, a) {
    const c = d.cart; if (!c) return; const g = c.g, end = a.d, e = ss(0, .24, k) * (1 - ss(end - .32, end, k)), q = ss(0, .26, k), out = 1 - ss(end - .24, end, k), late = ss(end - 1.75, end - 1.35, k) * (1 - ss(end - .5, end - .3, k)), from = a.when ?? 99, beat = a.when === undefined ? 0 : (k - from) * 7.4, hop = ss(from, from + .1, k) * (1 - ss(end - .8, end - .5, k)); // everything is bought: he hops with it
    g.scale.setScalar(max(.001, (q + .13 * sin(q * PI)) * out)); g.visible = q * out > .01;
    const sway = sin(k * 2.1) * .012, jump = hop * abs(sin(beat)), y = .33 + c.dip * .11 + .012 * sin(k * 2.4) + .05 * jump, z = .84 + d.front; g.position.set(sway, y, z); g.rotation.set(.1 + .05 * late, 0, sway * 1.6 + .05 * sin(beat) * hop);
    hands(p, [.4, y + .17 - UP, z - .06], [.4, y + .17 - UP, z - .06], e);
    const fly = a.fly; // something is on its way: he looks at it
    if (fly && d.t < fly.till) { face(p, 'open'); p.lx = mix(p.lx || 0, fly.x, e); p.ly = mix(p.ly || 0, fly.y, e); p.hy = fly.x * .16 * e; p.hx = -.05 * fly.y * e; p.hz = -.03 * fly.x * e; }
    else if (a.last !== undefined && k - a.last < .9) { face(p, a.heavy ? 'wide' : 'grin'); const j = 1 - ss(.45, .9, k - a.last); p.sq += (a.heavy ? .1 : .045) * j; p.bx += (a.heavy ? .07 : .02) * j; p.ly = -.5; if (a.tasty) p.blush = max(p.blush || 0, j); }
    else face(p, late > .3 || hop ? 'grin' : 'happy');
    if (late && !hop) { p.hx = .15 * late; p.ly = -.8 * late; p.by += .02 * abs(sin((k - end) * 6)) * late; }
    if (hop) { p.by += .17 * jump; p.sq += .05 * (1 - jump) * hop; p.rz = .05 * sin(beat) * hop; }
  } };
