// What Domo and the cat do together: the snow that slips off his roof, a snack for two, and small hats to match his clothes.
import * as T from './three-1cf3b209.js';
import { Domo } from './domo-06ba6cf8.js';
import { skull } from './domo-cat-06ba6cf8.js';
import { clamp, mix, ss, smin, smax, hex, blend, stick, net, pack } from './domo-make-5bdda191.js';
const { sin, cos, abs, max, min, PI, hypot, sqrt, atan2, exp, random } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), rest = () => new Promise(f => setTimeout(f));
const { face, hands, once, MOVES, UP } = Domo.kit;
const way = (k, L) => { if (k <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (k < L[i][0]) return mix(L[i - 1][1], L[i][1], ss(L[i - 1][0], L[i][0], k)); return L.at(-1)[1]; };
/** One piece, sculpted in small steps between two pictures. */
export async function piece(d, to, { f, box, h, c = '#FFFFFF', o = {}, tone }) {
  const it = net(f, box[0], box[1], h); let q; while (!(q = it.next()).done) await rest(); const p = pack(q.value, tone || (() => [255, 255, 255])), g = new T.BufferGeometry(), put = (n, a, k, f) => g.setAttribute(n, new T.BufferAttribute(a, k, f)); put('position', p.pos, 3); put('normal', p.nor, 3, true); put('aAO', p.ao, 2, true); if (tone) put('aTone', p.tone, 4, true); g.setIndex(new T.BufferAttribute(p.idx, 1));
  if (o.fur) { g.isInstancedBufferGeometry = true; g.instanceCount = o.fur[2] || 9; } return d.mesh(g, d.clay(c, { lit: 1, haze: 1, ...(tone ? { hue: 1 } : {}), ...o }), to);
}

// ---------- hats: a hand's width across, so that they sit between his ears ----------
const WHITE = '#DEDBDE', WOOL = { fur: [.017, 120, 6] };
const chain = L => (x, y, z) => { let d = 9; for (let i = 1; i < L.length; i++) d = smin(d, stick(x, y, z, L[i - 1], L[i], L[i - 1][3], L[i][3]), .025); return smax(d, -.02 - y, .012); }, ring = (r, t, w = 1) => (x, y, z) => hypot(hypot(x, z) - r, y / w) * min(1, w) - t, orb = (x0, y0, z0, r) => (x, y, z) => hypot(x - x0, y - y0, z - z0) - r;
/** An egg-shaped crown, and a stiff peak in front that falls a little. */
const egg = (a, b, c) => (x, y, z) => (hypot(x / a, y / b, z / c) - 1) * min(a, b, c), brim = (a, z0, c, t) => (x, y, z) => smax(abs(y - .004 + .32 * max(0, z - .09)) - t, (hypot(x / a, (z - z0) / c) - 1) * min(a, c), .008);
/** How far along the cap a point lies. */
const run = L => (x, y, z) => { let best = 9, s = 0, at = 0; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], e = [0, 1, 2].map(j => b[j] - a[j]), l = hypot(...e), t = clamp(((x - a[0]) * e[0] + (y - a[1]) * e[1] + (z - a[2]) * e[2]) / l / l), k = hypot(x - a[0] - e[0] * t, y - a[1] - e[1] * t, z - a[2] - e[2] * t) - mix(a[3], b[3], t); if (k < best) { best = k; at = s + t * l; } s += l; } return at; };
const SANTA = [[0, 0, 0, .12], [.004, .085, -.012, .103], [.04, .158, -.018, .073], [.102, .182, -.012, .048], [.158, .146, 0, .034], [.188, .094, .012, .026]], NIGHT = [[0, 0, 0, .12], [.002, .08, -.012, .1], [.035, .152, -.02, .072], [.096, .178, -.015, .049], [.158, .148, 0, .037], [.203, .088, .012, .029], [.224, .022, .022, .022]], along = run(NIGHT);
const dome = (a, b, c, e) => (x, y, z) => ((abs(x / a) ** e + abs(y / b) ** e + abs(z / c) ** e) ** (1 / e) - 1) * min(a, b, c), straw = dome(.122, .108, .12, 2.7), crown = dome(.137, .128, .137, 2.1);
const TIERS = [[0, .158, .155], [.084, .128, .145], [.166, .096, .15]], edge = (a, i) => cos(a * 9 + i * 2.1), fir = (x, y, z) => { const r = hypot(x, z), a = atan2(x, z); let d = 9; TIERS.forEach(([y0, R, H], i) => { d = smin(d, smax((r - R * (1 + .05 * edge(a, i)) * (1 - (y - y0) / H) - .004) * H / hypot(H, R), y0 - .012 * edge(a, i) - y, .016), .008); }); return d; };
const HATS = {
  santa: [{ f: chain(SANTA), box: [[-.15, -.04, -.16], [.24, .25, .14]], h: .0165, c: '#A21A20', o: { velvet: 1 } }, { f: (x, y, z) => min(ring(.122, .034)(x, y, z), orb(.196, .058, .016, .047)(x, y, z)), box: [[-.18, -.05, -.18], [.27, .12, .18]], h: .0175, c: WHITE, o: WOOL }],
  night: [{ f: chain(NIGHT), box: [[-.15, -.04, -.16], [.27, .25, .14]], h: .0125, tone: ([x, y, z]) => { const q = along(x, y, z) / .062, f = q - Math.floor(q); return blend(hex('#7090BB'), hex('#C3CAD8'), ss(.42, .54, f) * ss(1, .9, f)); }, o: { felt: 1 } }, { f: ring(.122, .03, 1.15), box: [[-.17, -.05, -.17], [.17, .05, .17]], h: .0175, c: '#C3C5CF', o: { felt: 1 } }, { f: orb(.23, -.022, .026, .043), box: [[.17, -.08, -.03], [.29, .04, .085]], h: .0175, c: WHITE, o: WOOL }],
  rain: [{ f: (x, y, z) => { const r = hypot(x, z), back = .5 - .5 * z / max(r, .01), b = -.002 - .42 * max(0, r - .118); return smin(smin(smax(crown(x, y, z), -.012 - y, .01), smax(abs(y - b) - .0105, r - mix(.184, .246, back), .014), .022), orb(0, .128, 0, .016)(x, y, z), .012); }, box: [[-.26, -.1, -.27], [.26, .16, .21]], h: .0165, c: '#D9A62C', o: { vinyl: 1, gloss: 1 } }],
  chef: [{ f: (x, y, z) => { let d = orb(0, .168, 0, .1)(x, y, z); for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI + .3; d = smin(d, hypot(x - .086 * sin(a), y - .15 - .012 * sin(i * 2.4), z - .086 * cos(a)) - .062 - .006 * sin(i * 1.7), .016); } return smin(d, smax(hypot(x, z) - .105 - .05 * y, abs(y - .04) - .056, .01), .012); }, box: [[-.17, -.03, -.17], [.17, .3, .17]], h: .0165, c: '#CFCDCE' }],
  summer: [{ f: (x, y, z) => { const r = hypot(x, z), a = atan2(x, z), b = .004 + .012 * sin(2 * a + .6) * ss(.13, .23, r) - .1 * max(0, r - .13); return smin(smax(straw(x, y, z), -.004 - y, .008), smax(abs(y - b) - .0085, r - .232, .01), .014); }, box: [[-.25, -.05, -.25], [.25, .13, .25]], h: .0145, tone: ([x, y, z]) => { const r = hypot(x, z), s = .5 + .5 * sin((r < .128 && y > .02 ? y * 1.15 : r) * 300); return blend(hex('#D2B283'), hex('#A9854F'), s * .55); } }, { f: (x, y, z) => smax(straw(x, y, z) - .007, abs(y - .036) - .018, .007), box: [[-.15, 0, -.15], [.15, .07, .15]], h: .0145, c: '#CE5B4B' }],
  tree: [{ f: fir, box: [[-.18, -.04, -.18], [.18, .34, .18]], h: .0165, c: '#3C5A36', o: { gloss: .22, bump: .06 } }],
  shop: [{ f: (x, y, z) => smin(smax(egg(.168, .082, .16)(x, y - .052, z + .012), -.014 - y, .012), brim(.128, .1, .135, .009)(x, y, z), .012), box: [[-.2, -.07, -.2], [.2, .16, .26]], h: .0165, c: '#4F7350', o: { felt: 1 } }, { f: orb(0, .134, -.012, .015), box: [[-.03, .1, -.04], [.03, .16, .02]], h: .0125, c: '#33503A', o: { felt: 1 } }],
  bank: [{ f: ring(.126, .023, 1.4), box: [[-.17, -.05, -.17], [.17, .05, .17]], h: .0105, c: '#3A2C35', o: { felt: 1 } }, { f: brim(.15, .07, .185, .0105), box: [[-.19, -.1, .1], [.19, .05, .29]], h: .0085, c: '#2F8F5B', o: { vinyl: 1, gloss: 1, sheer: .55 } }],
  bell: [{ f: (x, y, z) => smax(hypot(x, z) - .108, abs(y - .042) - .048, .016), box: [[-.14, -.03, -.14], [.14, .12, .14]], h: .0145, c: '#A3261F', o: { felt: 1 } }, { f: (x, y, z) => min(hypot(hypot(x, z) - .108, y - .014) - .0095, hypot(hypot(x, z) - .1, y - .083) - .008, orb(0, .098, 0, .016)(x, y, z)), box: [[-.14, -.02, -.14], [.14, .13, .14]], h: .0105, c: '#C79A3E', o: { gloss: .5 } }],
  art: [{ f: (x, y, z) => smin(smin(ring(.108, .021)(x, y - .002, z), smax(egg(.186, .062, .172)(x + .022, y - .056 + .16 * x, z + .006), -.004 - y, .014), .022), stick(x, y, z, [-.02, .11, 0], [-.012, .138, .002], .0135, .0125), .008), box: [[-.25, -.05, -.21], [.2, .18, .2]], h: .0125, c: '#7A2138', o: { felt: 1 } }],
  frost: [{ f: (x, y, z) => smax(dome(.128, .15, .128, 2.1)(x, y, z) + .0035 * cos(atan2(x, z) * 20) * ss(.15, .1, y), -.004 - y, .01), box: [[-.16, -.03, -.16], [.16, .18, .16]], h: .0125, c: '#2E6A70', o: { felt: 1 } }, { f: ring(.126, .032, 1.15), box: [[-.18, -.05, -.18], [.18, .05, .18]], h: .0165, c: '#DAD2C4', o: { felt: 1 } }, { f: orb(0, .172, 0, .046), box: [[-.07, .1, -.07], [.07, .24, .07]], h: .0165, c: '#E6E0D6', o: WOOL }],
  party: [{ f: (x, y, z) => smax((hypot(x, z) - .108 * (1 - y / .262)) * .925, -.006 - y, .008), box: [[-.13, -.03, -.13], [.13, .27, .13]], h: .0125, tone: ([x, y, z]) => { const q = y * 11 + atan2(x, z) / 2 / PI, f = q - Math.floor(q); return blend(hex('#E09148'), hex('#9B78B4'), ss(.46, .54, f) * ss(1, .92, f)); } }, { f: ring(.106, .013), box: [[-.13, -.03, -.13], [.13, .03, .13]], h: .0125, c: '#6E3C4A', o: { felt: 1 } }, { f: orb(0, .262, 0, .034), box: [[-.05, .21, -.05], [.05, .31, .05]], h: .0145, c: '#EADCC3' }],
};
/** A small hat for the cat. It is made while nobody looks, and stays in his basket. */
export async function hat(d, n, to) {
  const g = new T.Group(); g.visible = false; g.position.set(0, .236, .004); g.rotation.set(-.07, 0, n === 'tree' ? -.06 : -.13); to.add(g); for (const p of HATS[n] || []) await piece(d, g, p);
  if (n === 'tree') { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI, r = i % 2 ? .028 : .062; i ? s.lineTo(r * sin(a), r * cos(a)) : s.moveTo(0, r); } const q = new T.ExtrudeGeometry(s, { depth: .014, bevelEnabled: true, bevelThickness: .01, bevelSize: .008, bevelSegments: 3, steps: 1, curveSegments: 2 }); q.translate(0, .345, -.007); d.mesh(q, d.clay('#E2AC54', { gloss: .4, haze: 1 }), g).material.uniforms.uGlow.value.set(.2, .13, .03); const ball = new T.SphereGeometry(.0185, 14, 10), hue = ['#A3141C', '#B98D36'].map(c => d.clay(c, { gloss: .6, haze: 1 })); [[.3, 0], [-.75, 0], [1.25, 0], [-.15, 1], [.9, 1], [.35, 2]].forEach(([a, i], j) => { const [y, R] = TIERS[i]; d.mesh(ball, hue[j % 2], g, [sin(a) * R * .93, y + .016, cos(a) * R * .93]); }); }
  g.visible = true; const k = d.ready(); g.visible = false; await k; return g;
}

// ---------- snow: a clump that hangs over the edge of his roof, and what it becomes on the cat ----------
const SNOW = { c: '#F1EDE4', o: { pale: .8, bump: .45 } }, lump = (x, y, z) => smin(smin(hypot(x, y * 1.2, z) - .165, hypot(x - .11, (y + .02) * 1.2, z - .05) - .115, .08), hypot(x + .1, (y + .015) * 1.2, z + .06) - .12, .08) + .008 * sin(x * 23 + 1) * sin(z * 19 + y * 13);
const heap = (x, y, z) => { const low = .098 + .03 * sin(x * 13 + 1) + .02 * sin(z * 15 + x * 6) - .05 * ss(.14, .26, z); return smax(smin(skull(x, y, z) - .036, (hypot(x / .165, (y - .25) / .13, (z - .015) / .19) - 1) * .13, .06), low + .05 * ss(.17, .27, abs(x)) - y, .045); };
export async function snowfall(d, S) {
  S.lump = await piece(d, d.scene, { f: lump, box: [[-.28, -.2, -.26], [.28, .2, .26]], h: .034, ...SNOW }); S.heap = await piece(d, S.cat.P.head, { f: heap, box: [[-.42, 0, -.36], [.42, .44, .38]], h: .03, ...SNOW }); const k = d.ready(); S.lump.visible = S.heap.visible = false; await k;
}
const powder = (d, at, n, v = 1) => { for (const b of d.bits) { if (n < 1) break; if (b.visible && b.life < .25) continue; const a = random() * 2 * PI; b.material = d.white; b.visible = true; b.life = random() * .25; b.position.set(at.x + sin(a) * .22, at.y + random() * .14, at.z + cos(a) * .18); b.v.set(sin(a) * (.6 + random()) * v, (.7 + random() * 1.4) * v, (.3 + cos(a) * .6) * v); b.scale.setScalar(.3 + random() * .65); n--; } };

/** It has grown thick up there. He tilts his head to listen, and that is enough: one side slips, hangs over the edge, and lands on the cat. */
MOVES.slide = {
  d: 9, start: d => { d.sky.busy = 1; }, end: d => { if (d.slip > .2) d.snowR = 0; d.slip = 0; d.sky.calmed(); },
  f: (p, k, d, a) => {
    const S = d.sky, c = S.cat, m = a.mem, L = S.lump, H = S.heap, e = ss(.1, .5, k), w = m.hit ? k - m.hit : -1; d.slip = way(k, [[.6, 0], [.85, .13], [1.25, .16], [2.1, 1.34]]);
    if (w < 0) {
      face(p, k < .75 ? 'open' : k < 2.15 ? 'ponder' : 'wide'); const q = ss(2.05, 2.3, k); p.ly = mix(.95, -.5, q) * e; p.lx = mix(.35, .85, q) * e; p.hz -= .13 * ss(.35, .85, k) * (1 - .5 * q); p.hx -= .07 * e * (1 - q); p.hy += .26 * q; c.eye = mix(0, -.45, ss(1.1, 1.4, k)); c.up = ss(1.35, 1.7, k); c.tip = 0; c.face('happy');
      if (k > 1.5) { L.visible = true; if (k < 2.08) { const u = ss(1.5, 2.05, k); L.position.copy(d.head.localToWorld(V(1.0 + .05 * u, .5 - .07 * u, .17))); L.scale.set(.35 + .72 * u, .35 + .75 * u, .35 + .72 * u); L.rotation.set(0, 0, -.5); m.P = null; }
        else { const at = c.P.head.localToWorld(V(0, .25, .01)); if (!m.P) { m.P = L.position.clone(); m.t = k; m.T = sqrt(max(.1, m.P.y - at.y - .08) / 3.3); } const u = min(k - m.t, m.T), r = u / m.T; L.position.set(mix(m.P.x, at.x, r), m.P.y - 3.3 * u * u, mix(m.P.z, at.z, r)); L.rotation.set(1.1 * u, 0, -.5 - 2 * u); if (k - m.t >= m.T) { m.hit = k; L.visible = false; H.visible = true; c.up = 0; c.quick = 1; c.sunk = 1; c.face('wide'); d.v.sq += 1.2; powder(d, at, 12); } } }
      return;
    }
    // on the cat's side: stunned, a long look at him, then one good shake
    const sh = w > 1.75 && w < 2.6, z = sin(w * 47); c.sunk = w < .14 ? 1 : w < 1.75 ? .32 : 0; H.scale.set(1 + .2 * exp(-7 * w) * cos(19 * w), 1 - .42 * exp(-7 * w) * cos(19 * w), 1 + .2 * exp(-7 * w) * cos(19 * w)); if (w > .3) c.quick = sh ? 1 : 0;
    if (w < 1.75) { c.eye = way(w, [[.75, 0], [1.1, -1.05]]); c.tip = 0; c.face(w < .5 || w > .62 && w < 1.15 ? 'wide' : 'sleep'); } else if (sh) { c.eye = .42 * z; c.tip = .34 * cos(w * 47); c.face('strain'); if (w > 1.9) once(d, 'off', () => { H.visible = false; powder(d, c.P.head.getWorldPosition(V()).add(V(0, .22, .1)), 24, 1.5); d.v.bz += .5; }); } else { c.eye = -.3; c.tip = .1; c.face(w < 3 ? 'happy' : 'sleep'); }
    // on his: oops, both hands before his mouth, and then he cannot help it
    const g = ss(2.75, 3, w) * (1 - ss(4.1, 4.5, w)), o = ss(.05, .3, w) * (1 - ss(2.5, 2.8, w)); p.lx = .8; p.ly = -.45; p.hy += .3; p.hz -= .03; hands(p, [.27, .74 - UP, .66], [.27, .74 - UP, .66], o); face(p, w < .45 ? 'wide' : w < 1.1 ? 'bliss' : w < 1.75 ? 'sorry' : w < 2.5 ? 'wide' : 'grin'); if (w > .5 && w < 1.1) { p.sq += .02 * sin(w * 34); p.blush = .8; } if (sh) { p.squint = 1; p.bz += .06; p.hx -= .05; }
    if (g > 0) { p.by = abs(sin(w * 12)) * .06 * g; p.hz += sin(w * 12) * .06 * g; p.blush = g; } if (w > 3) once(d, 'l', () => { d.hearts(4, .8); S.purr(); }); if (w > .3) once(d, 'o', () => d.onSay?.('oops')); if (w > 4.5) d.stop();
  },
};

/** One bite for him, the rest for the cat: he holds it out, the cat leans over and nibbles it up, and gets stroked. */
MOVES.eat.two = (p, k, d, a) => {
  const m = a.mem, S = d.sky, c = S.cat, o = d.F[a.opt.food], F = o.is, f = d.P.food, s = 1.12, u = k - (m.u || (m.u = k)), r = d.root.position; a.d = 99; if (!m.from) { m.from = f.position.clone(); m.turn = f.quaternion.clone(); }
  if (!m.near) { if (S.sits) { m.near = k; S.busy = 1; } else if (u > 4.5) { m.two = 0; m.from = m.u = null; a.t0 += u; a.d = 5.2; return; } }
  const w = m.near ? k - m.near : -1, give = ss(0, .55, w), done = w > 2.02, back = ss(3.55, 4, w), stay = V(r.x, r.y + .7 + UP, r.z + .86 + d.front), rot = m.q || (m.q = new T.Quaternion()), e = m.e || (m.e = new T.Euler()), nib = way(w, [[.75, 0], [.98, 1], [1.2, .15], [1.6, .15], [1.86, 1], [2.1, 0]]);
  c.want = w > 3.4 ? -.35 : w > .1 ? -1.2 : c.want; if (w > .1) { c.near = (1 - ss(2.2, 2.7, w)) * (.72 + .28 * nib); c.eye = -.12; c.tip = w > 2.3 ? .14 * (1 - back) + .04 * sin(w * 5) : 0; c.chew = w > 1.02 && w < 1.65 || w > 1.9 && w < 2.9 ? 1 : 0; c.face(c.chew || w > 2.2 && w < 3.8 ? 'sleep' : 'happy'); }
  // the snack: before his belly while he waits, then at the cat's mouth with the bitten side towards it
  const at = c.P.head.localToWorld(V(0, -.105, .285)), aim = V(at.x - F.top * s * .8, at.y - .035, at.z - .02); f.visible = o.g.visible = !done || w < 2.16; f.position.lerpVectors(m.from, stay, ss(0, .45, u)); if (give) f.position.lerp(aim, give); rot.setFromEuler(e.set(F.turn[0] * (1 - .7 * give), F.turn[1] * (1 - give), F.turn[2] - 1.5 * give)); f.quaternion.copy(m.turn).slerp(rot, ss(0, .45, u)); f.scale.setScalar(s * (1 - ss(2.02, 2.15, w))); const n = w > 1.02 ? 2 : 1; o.stage.forEach((g, i) => g.visible = i === min(n, o.stage.length - 1)); if (w > 1.02) once(d, 'b1', () => d.crumble(F.bits, 6)); if (w > 2.02) once(d, 'b2', () => d.crumble(F.bits, 9));
  // his side of it
  a.long = .75; p.alone = 1; p.ry = -.16; p.px = .14 * give * (1 - back); p.hy += mix(.3, .4, give) * ss(0, .4, u); p.hx += .06; p.lx = .85 * ss(0, .4, u); p.ly = -.35; p.bz -= .05 * give * (1 - back); face(p, w < 0 ? 'open' : w < .9 ? 'happy' : 'grin'); p.blush = .6 * ss(.9, 1.5, w);
  if (!m.near) { const q = d.body.worldToLocal(V().copy(f.position)), W = F.hold * s + .085; hands(p, [W - q.x, q.y - .05 - UP, q.z - .02], [W + q.x, q.y - .05 - UP, q.z - .02], 1); }
  else { if (!done) { const q = d.body.worldToLocal(V(f.position.x - .16, f.position.y - .14, f.position.z + .02)); hands(p, null, [q.x, q.y - UP, q.z], 1); } else { const h = c.P.head.localToWorld(V(-.03 + .05 * sin(w * 6.5), .33, .04)), q = d.body.worldToLocal(h); hands(p, null, [q.x, q.y - UP, q.z], ss(2.2, 2.6, w) * (1 - ss(3.4, 3.8, w))); } }
  if (w > 2.35) once(d, 'l', () => { S.purr(); d.hearts(3, .7); }); if (w > .6) once(d, 's', () => d.onSay?.('share')); if (w > 4.1) d.stop();
};
MOVES.eat.end = (d, a) => { if (a.mem.near) d.sky?.calmed(); };
