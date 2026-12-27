// A card for New Year: Domo stands between the Christmas tree and the cat and holds up a banner with somebody's words on it.
// He is photographed with a camera of his own, all in one go: nobody sees him pose, and afterwards everything is as it was.
import * as T from './three-1cf3b209.js';
import { Domo, kit } from './domo-602c8e7b.js';
import { mix, ss, hex, blend } from './domo-make-5bdda191.js';
import { stickG, pot, add as join, done } from './domo-place-602c8e7b.js';
import { star, sheet } from './domo-yule-602c8e7b.js';
const { face, hands, MOVES, UP, V } = Domo.kit, { sin, abs, max, min, PI, tan } = Math;

/** One of the two poles: from below his hand up to the star on its tip, leaning outwards past his ears. */
const LOW = [.88, .42, .56], TOP = [1.5, 4.84, .06], HOLD = .98, WIDE = 3.16, HIGH = 1.36;
const on = (k, y) => { const e = (y - LOW[1]) / (TOP[1] - LOW[1]); return [k * mix(LOW[0], TOP[0], e), y, mix(LOW[2], TOP[2], e)]; };
/** The cloth between the poles: it sags a little in the middle and lies in soft folds. */
const cloth = (u, v) => { const y = TOP[1] - .14 - HIGH * v, L = on(-1, y), R = on(1, y), s = 4 * u * (1 - u); return [mix(L[0], R[0], u), y - s * (.06 + .08 * v), L[2] + .05 + .05 * s + .032 * sin(u * 15 + v * 2.4) * (.3 + .7 * v) * min(1, s * 2.4)]; };

function banner(d) {
  const g = new T.Group(), B = pot(), wood = ([, y], n) => blend(hex('#B98A5A'), hex('#9A6B40'), .5 + .5 * sin(Math.atan2(n[0], n[2]) * 3 + y * 5)); g.visible = false; d.root.add(g); g.userData = {};
  for (const k of [-1, 1]) { const a = V(...LOW), b = V(...TOP), l = a.distanceTo(b), q = b.clone().sub(a).normalize(); a.x *= k; join(B, stickG(.036, .046, l, 18, 24), wood, [a.x, a.y, a.z], [Math.asin(q.z), 0, -k * Math.asin(q.x)]); }
  done(B, d, g, { sides: 1 }); const S = pot(); for (const k of [-1, 1]) join(S, star(.2, .108, .08), '#F2B233', [k * TOP[0], TOP[1] + .1, TOP[2] + .02], [0, 0, -k * .14]); done(S, d, g, { gloss: .3 });
  const C = pot(); join(C, sheet(90, 24, cloth), '#E6DACA'); const m = done(C, d, g, { felt: 1 }); m.material.side = T.DoubleSide;
  // the words lie on the cloth and follow its folds
  const c = document.createElement('canvas'); c.width = 1488; c.height = Math.round(1488 * HIGH / WIDE); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  const P = sheet(90, 24, (u, v) => { const p = cloth(u, v); p[2] += .008; return p; }), G = new T.BufferGeometry(), y0 = TOP[1] - .14, uv = P.P.flatMap(([x, y]) => [x / WIDE + .5, 1 - (y0 - y + .02) / HIGH]); G.setAttribute('position', new T.Float32BufferAttribute(P.P.flat(), 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(P.I);
  const ink = new T.Mesh(G, new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); ink.renderOrder = 3; g.add(ink); return { g, c, t, ink };
}
/** Breaks the words into lines and finds the largest writing that still fits. */
function lines(x, text, font, w, h) {
  const L = text.split('\n').map(s => s.trim()).filter(Boolean), wrap = w => { const R = []; let fits = true; for (const row of L) { let s = ''; for (const word of row.split(/[ \t]+/)) { const q = s ? s + ' ' + word : word; if (x.measureText(q).width <= w) s = q; else { if (s) R.push(s); s = word; if (x.measureText(word).width > w) fits = false; } } R.push(s); } return fits && R; }; for (let size = 330; size > 40; size -= 6) { x.font = font(size); let R = wrap(w); if (!R || R.length * size * .86 > h) continue; for (let q = w * .96; q > w * .3; q *= .96) { const b = wrap(q); if (!b || b.length > R.length) break; R = b; } return { R, size }; } x.font = font(40); return { R: [L.join(' ').slice(0, 60)], size: 40 }; }
function write(f, words, from) {
  const c = f.c, x = c.getContext('2d'), W = c.width, H = c.height, font = s => `700 ${s}px Caveat, "Segoe Print", cursive`, small = s => `600 ${s}px Caveat, "Segoe Print", cursive`; x.clearRect(0, 0, W, H); x.lineJoin = 'round';
  // a stitched red edge that stays inside the slanting sides
  const e = 34, k = (TOP[0] - on(1, TOP[1] - .14 - HIGH)[0]) / WIDE * W, o = (WIDE / 2 - TOP[0]) / WIDE * W + 12; x.strokeStyle = '#B4332A'; x.lineWidth = 9; x.setLineDash([26, 15]); x.beginPath(); x.moveTo(o + e, e); x.quadraticCurveTo(W / 2, e + 34, W - o - e, e); x.lineTo(W - o - e - k, H - e - 26); x.quadraticCurveTo(W / 2, H - e + 42, o + e + k, H - e - 26); x.closePath(); x.stroke(); x.setLineDash([]);
  x.textAlign = 'center'; x.textBaseline = 'middle'; const sign = from.trim(), room = H - 150 - (sign ? 78 : 0), { R, size } = lines(x, words, font, W - 2 * o - 2 * k - 150, room), step = size * .86, mid = 88 + room / 2; x.font = font(size); x.fillStyle = '#A8261E'; R.forEach((s, i) => x.fillText(s, W / 2, mid + (i - (R.length - 1) / 2) * step));
  if (sign) { let s = 84; do x.font = small(s -= 4); while (x.measureText(sign).width > W * .7 && s > 40); x.fillStyle = '#6B3A22'; x.fillText(sign, W / 2, H - 84); } f.t.needsUpdate = true;
}
MOVES.card = { f: (p, k, d, a) => { const t = d.t; face(p, 'grin'); p.ry = -.05; p.hz = a.opt.lean ?? .06; p.hy = -.04; p.lx = 0; p.ly = 0; p.tick = .3; p.blush = .5; const q = on(1, HOLD); hands(p, [q[0], HOLD - UP, q[2] - .05], [q[0], HOLD - UP, q[2] - .05], 1); p.palm = .3; } };

const picture = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
/** The finished card as a canvas. words: up to four short lines. from: the names below. wear: what he has on. time: the light. */
Domo.prototype.portrait = async function ({ words, from = '', wear = 'tree', time = 'evening', w = 1080, h = 1350 }) {
  const d = this; await d.pal(); const S = d.sky; await S.need(''); await Promise.all([d.sewn(wear), S.hat(wear, true), document.fonts?.load('700 90px Caveat', words + from)]); const back = await picture(`world/v1/v-snow-${time}.webp`), f = d.flag || (d.flag = banner(d)); write(f, words, from); await d.ready?.(); if (d.solo || !d.w) return null;
  // ---------- what he was doing ----------
  if (d.mood === 'sleep') d.wake(); d.stop(); d.idle = d.look = d.later = null; d.petting = 0; const c = S.cat, was = { s: { ...d.s }, at: { ...d.at }, wear: { ...d.wear }, snow: [d.snow, d.snowR], time: [d.kind, d.time, d.yule], near: d.near, cy: d.cy, mood: d.mood, sky: [S.tint, S.dull, S.sits, S.on, S.hatNow], cat: c && { on: c.g.visible, at: c.at.clone(), ry: c.ry, to: c.to, want: c.want, go: c.go }, seen: [] }, out = document.createElement('canvas'); out.width = w; out.height = h;
  try {
    d.at = { x: -.3, z: 0 }; d.s.px = -.3; d.s.pz = 0; d.snowR = d.snow = .5; d.dress({ party: 0, suit: wear, hat: undefined }); S.tint = [1, 1, 1]; S.dull = 1; if (d.kind !== 'snow' || d.time !== time || !d.yule) d.season('snow', time, true); else d.air();
    if (c) { c.go = null; S.arms = 0; S.leap = null; S.come(true); for (const k in c.hats || {}) if (c.hats[k].g) c.hats[k].g.visible = k === wear; } f.g.visible = true; const calm = d.calm; d.calm = false; d.do('card'); for (let i = 0; i < 80; i++) d.step(1 / 60); d.calm = calm; if (c) { c.eye = -.1; c.face('happy'); }
    const L = d.lamps?.yule, G = d.garden, keep = new Set([d.root, d.shade, d.place.floor, d.drift, d.rays.net, d.flame, d.halo, d.aura, d.foot, d.flakes, ...d.smoke, L?.g, G?.g, G?.halo, G?.shade, c?.g, c?.shade]); for (const o of d.scene.children) if (o.visible && !o.isLight && !keep.has(o)) { o.visible = false; was.seen.push(o); }
    // ---------- the camera ----------
    const cam = d.cam, wide = 5.06, H = wide * h / w, far = H / 2 / tan(12 * PI / 180), x0 = -.41, y0 = H / 2 - .34; { const q = d.kit && f.ink.material.color, U = d.lightNow?.() || null; if (U) q.setRGB(...U, T.SRGBColorSpace); }
    d.aim = () => { cam.aspect = w / h; cam.near = 3; cam.position.set(x0, y0 + .35, far); cam.lookAt(x0, y0, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); }; d.r.setPixelRatio(1); d.r.setSize(w, h, false); d.draw();
    const x = out.getContext('2d'), s = max(w / back.width, h * .78 / back.height) * 1.06, bw = back.width * s, bh = back.height * s, bx = (w - bw) * .3, by = h * .985 - bh; x.drawImage(back, bx, by, bw, bh); if (by > 0) { const t = document.createElement('canvas'); t.width = 24; t.height = 1; t.getContext('2d').drawImage(back, 0, 0, back.width, 10, 0, 0, 24, 1); x.imageSmoothingQuality = 'high'; x.drawImage(t, .5, 0, 23, 1, bx, 0, bw, by + 1); const soft = x.createLinearGradient(0, 0, 0, by); soft.addColorStop(0, time === 'night' ? 'rgba(2,6,22,.3)' : 'rgba(40,40,90,.12)'); soft.addColorStop(1, 'rgba(40,40,90,0)'); x.fillStyle = soft; x.fillRect(0, 0, w, by); } x.drawImage(d.canvas, 0, 0, w, h);
    // a few big flakes close to the camera
    let n = 7; const rnd = () => (n = n * 16807 % 2147483647) / 2147483647; x.fillStyle = '#fff'; for (let i = 0; i < 74; i++) { const r = w * (.0016 + .0052 * rnd() ** 3), X = rnd() * w, Y = rnd() * h * .96, q = x.createRadialGradient(X, Y, 0, X, Y, r * 1.6), a = .4 + .5 * rnd(); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(.5, `rgba(255,255,255,${a * .8})`); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(X - r * 2, Y - r * 2, r * 4, r * 4); }
  } finally {
    // ---------- and back ----------
    delete d.aim; f.g.visible = false; for (const o of was.seen) o.visible = true; d.act = null; d.at = was.at; Object.assign(d.s, was.s); for (const k in d.v) d.v[k] = 0; d.dress({ hat: undefined, ...was.wear }); [d.snow, d.snowR] = was.snow; [S.tint, S.dull] = was.sky; S.hat(was.sky[4] || ''); if (c) { const q = was.cat; c.g.visible = q.on; c.at.copy(q.at); c.ry = q.ry; c.to = q.to; c.want = q.want; c.go = q.go; S.sits = was.sky[2]; } if (d.kind !== was.time[0] || d.time !== was.time[1] || d.yule !== was.time[2]) d.season(...was.time); else d.air(); d.near = was.near; d.cy = was.cy; d.w = 0; if (d.size()) { d.step(.001); d.draw(); } }
  return out;
};
