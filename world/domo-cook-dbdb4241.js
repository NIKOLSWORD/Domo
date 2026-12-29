// Domo's little kitchen: a stove on the ground before him, and what he does at it while somebody cooks with him (kitchen.js decides when).
// He does what the step says: he gets things ready, chops, stirs, beats the dough, watches the oven, waits, or lifts the lid from the dish. While a timer runs his glass shows the time that is left.
import * as T from './three-1cf3b209.js'; import { Domo, kit, AIR } from './domo-dbdb4241.js'; import { clamp, mix, ss, hex, blend } from './domo-make-5bdda191.js'; import { ball, stickG, tube, pot, add as join, done, drape } from './domo-place-dbdb4241.js';
const { face, hands, once, MOVES, UP, V } = Domo.kit, { sin, cos, abs, max, min, PI, floor, ceil, random, atan2, hypot } = Math;
const lathe = (L, n = 44) => new T.LatheGeometry(L.map(q => new T.Vector2(...q)), n), box = (...a) => kit.rbox(...a), add = (B, g, c, ...o) => join(B, g, Array.isArray(c) ? () => c : c, ...o);
const wave = (k, a, b, r = .3) => ss(a, a + r, k) * (1 - ss(b - r, b, k));
/** The hand exactly there (in the frame of his body), as far as `e` says. */
const put = (d, p, side, x, y, z, e = 1) => { [x, y, z].forEach((v, i) => { const q = side + 'xyz'[i]; p[q] = mix(p[q], v, e); d.s[q] = mix(d.s[q] ?? v, v, e); if (e > .9) d.v[q] = 0; }); };

const TOP = .52, FAR = .96, WIDE = .97; // how high the worktop is, how far in front of him its middle stands, half its width
const CREAM = hex('#F8ECDB'), LIGHT = hex('#E9BE86'), WOOD = hex('#D0935A'), DARK = hex('#8E5A34'), ORANGE = hex('#EE8236'), RED = hex('#D9582F'), PLUM = hex('#43203A'), LEAF = hex('#6FA246'), STEEL = hex('#DCD6D0');
/** Where he stands for what. */
const PLACE = { ready: 0, stir: 0, chop: -.5, beat: .5, bake: 0, wait: .1, serve: 0 };

/** A flat plate with round corners, `w` × `h`, standing upright. */
const plate = (w, h, R, thick = .012, soft = .006) => { const S = new T.Shape(), x = w / 2 - soft, y = h / 2 - soft, r = min(R, x, y); S.moveTo(-x + r, -y); S.lineTo(x - r, -y); S.quadraticCurveTo(x, -y, x, -y + r); S.lineTo(x, y - r); S.quadraticCurveTo(x, y, x - r, y); S.lineTo(-x + r, y); S.quadraticCurveTo(-x, y, -x, y - r); S.lineTo(-x, -y + r); S.quadraticCurveTo(-x, -y, -x + r, -y); return new T.ExtrudeGeometry(S, { depth: thick, bevelEnabled: true, bevelSize: soft, bevelThickness: soft, bevelSegments: 3, curveSegments: 7 }); };
/** Points a tool: its tip lies at `tip`, its handle goes to `grip`; `up` says which way its narrow side looks. */
const X = V(), Y = V(), Z = V(), M = new T.Matrix4();
const aim = (g, tip, grip, up) => { Y.copy(grip).sub(tip).normalize(); X.copy(up || V(1, 0, .2)); X.addScaledVector(Y, -X.dot(Y)).normalize(); Z.crossVectors(X, Y); M.makeBasis(X, Y, Z); g.position.copy(tip); g.quaternion.setFromRotationMatrix(M); };

/** The shadow on the ground under the stove: dark where it touches, soft all around. */
const under = () => { const c = document.createElement('canvas'), x = c.getContext('2d'), W = 256, H = 116, a = .5; c.width = W; c.height = H; const I = x.createImageData(W, H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const u = (i / W - .5) * 2.5, v = (j / H - .5) * 1.12, dx = max(0, abs(u) - .84), dz = max(0, abs(v + .04) - .2), r = hypot(dx, dz * .9), k = (j * W + i) * 4; I.data[k] = 34; I.data[k + 1] = 20; I.data[k + 2] = 30; I.data[k + 3] = 255 * (a * Math.exp(-r * r / .009) + .3 * Math.exp(-r * r / .05)) * ss(0, .1, min(1.25 - abs(u), .56 - abs(v))); } x.putImageData(I, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };

export class Kitchen {
  constructor(d) {
    this.d = d; this.on = 0; this.k = 0; this.v = 0; this.want = 'ready'; this.time = null; this.swirl = 0; this.warm = 0; this.glow = 0; this.held = { spoon: 0, whisk: 0, knife: 0, lid: 0 }; this.hold = {}; this.ding = -9; this.nods = -9; this.dish = 0; this.pots = 1;
    const g = this.g = new T.Group(); g.visible = false; d.scene.add(g); this.stove(); this.wares(); this.food(); this.clock = new Clock(this);
    const q = this.shade = d.mesh(new T.PlaneGeometry(2.5, 1.12, 12, 8), new T.MeshBasicMaterial({ map: under(), transparent: true, depthWrite: false }), d.scene); q.rotation.x = -PI / 2; q.renderOrder = 2; q.visible = false;
    this.mist = Array.from({ length: 7 }, () => { const m = new T.Sprite(new T.SpriteMaterial({ map: d.smoke[0].material.map, transparent: true, depthWrite: false, opacity: 0 })); m.renderOrder = 6; m.visible = false; g.add(m); return m; });
  }

  // ---------- what stands there ----------
  stove() {
    const { d, g } = this, B = pot(), plank = p => { const z = (p[1] + .3) / .15, s = floor(z), t = .5 + .5 * sin(p[0] * 9 + s * 2.4 + 1.5 * sin(p[0] * 3.1 + s)); return blend(blend(LIGHT, WOOD, .35 + .4 * t + .12 * (s % 2)), DARK, abs(z - s - .5) > .44 ? .42 : 0); };
    add(B, box(WIDE, .034, .275, .03), blend(LIGHT, WOOD, .7), [0, TOP - .034, 0]); add(B, new T.PlaneGeometry(WIDE * 2 - .07, .48, 90, 30), plank, [0, TOP + .001, 0], [-PI / 2, 0, 0]);
    add(B, box(WIDE - .07, .2, .235, .045), CREAM, [0, .255, -.01], [0, 0, 0], 1, p => mix(.62, 1, ss(.2, .1, p[1])) * mix(.8, 1, ss(-.2, -.1, p[1]))); add(B, box(WIDE - .12, .035, .2, .02), blend(WOOD, DARK, .5), [0, .035, -.02]);
    // the oven in the middle, with its door, its handle and two knobs
    add(B, plate(.64, .33, .07, .016), ORANGE, [0, .25, .222]); add(B, plate(.52, .215, .05, .004, .004), PLUM, [0, .235, .243]); add(B, tube([[-.24, .392, .3], [-.12, .394, .306], [.12, .394, .306], [.24, .392, .3]], .0155), CREAM); for (const k of [-1, 1]) add(B, stickG(.012, .012, .06, 12), CREAM, [k * .215, .392, .243], [PI / 2, 0, 0]);
    for (const x of [.47, .59, .71]) { add(B, new T.CylinderGeometry(.036, .04, .034, 28), x === .59 ? CREAM : ORANGE, [x, .375, .24], [PI / 2, 0, 0]); add(B, box(.005, .014, .004, .003), PLUM, [x, .381, .259], [0, 0, x === .59 ? -.7 : 0]); }
    add(B, plate(.42, .17, .04, .01), blend(CREAM, LIGHT, .35), [.59, .2, .224]); add(B, ball(.02, 16, 12), ORANGE, [.59, .2, .258]);
    // the cloth over the rail
    add(B, tube([[-.76, .385, .27], [-.42, .385, .27]], .009), WOOD); for (const x of [-.74, -.44]) add(B, stickG(.008, .008, .05, 10), WOOD, [x, .385, .222], [PI / 2, 0, 0]); add(B, plate(.42, .17, .04, .01), blend(CREAM, LIGHT, .35), [-.59, .2, .224]);
    { const c = new T.PlaneGeometry(.2, .27, 26, 34), a = c.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), v = (.135 - y) / .27; a.setZ(i, .014 * sin(v * 16) * ss(.16, 0, v) + .013 * sin(x * 58 + v * 2) * ss(.02, .5, v)); a.setX(i, x * (1 + .1 * v)); } c.computeVertexNormals(); add(B, c, p => { const v = (.135 - p[1]) / .27; return abs(v - .74) < .035 || abs(v - .88) < .035 ? ORANGE : hex('#FFF9EF'); }, [-.59, .262, .288]); }
    // the hob
    add(B, lathe([[.216, 0], [.214, .006], [.2, .012], [0, .012]]), PLUM, [0, TOP + .001, .005]);
    done(B, d, g, { gloss: .25 }); const S = pot();
    // small things in the corners: a jar of spoons, a pot of basil
    add(S, lathe([[0, 0], [.052, 0], [.06, .02], [.056, .115], [.062, .13], [.05, .132], [.046, .02], [0, .015]], 30), p => abs(p[1] - .065) < .018 ? ORANGE : CREAM, [-.885, TOP, .13]); for (const [x, z, l, c] of [[-.014, .3, .25, WOOD], [.03, -.25, .27, LIGHT], [-.03, -.2, .22, WOOD]]) { const a = [x * 9, 0, -x * 6 - .02]; add(S, stickG(.009, .008, l, 10), c, [-.885 + x, TOP + .03, .13], [z * .5, 0, a[2]]); add(S, ball(.026, 14, 10), c, [-.885 + x + sin(-a[2]) * l, TOP + .03 + l * .98, .13 + z * .5 * l], [0, 0, a[2]], [1, 1.35, .5]); }
    add(S, lathe([[0, 0], [.044, 0], [.058, .075], [.066, .078], [.066, .1], [.05, .1], [0, .09]], 30), hex('#C8693C'), [.885, TOP, .1]); for (let i = 0; i < 15; i++) { const a = i * 2.4, r = .012 + .046 * ((i * .37) % 1), y = .12 + .06 * ((i * .61) % 1) - r * .5; add(S, ball(.032, 12, 9), blend(LEAF, hex('#3F7A34'), (i * .43) % 1), [.885 + cos(a) * r, TOP + y, .1 + sin(a) * r], [.7 * sin(a), a, .7 * cos(a)], [1, .42, .72]); }
    done(S, d, g, { gloss: .12 });
    // the fire under the pot, and what bakes behind the window
    const ring = this.ring = new T.Mesh(lathe([[.24, 0], [.15, 0]], 48), new T.MeshBasicMaterial({ color: '#FF7A2E', transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); ring.position.set(0, TOP + .0145, .005); g.add(ring);
    const c = this.pane = document.createElement('canvas'); c.width = 300; c.height = 124; const t = this.paneT = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const w = this.window = new T.Mesh(new T.PlaneGeometry(.48, .1984), new T.MeshBasicMaterial({ map: t, transparent: true })); w.position.set(0, .235, .2525); g.add(w); this.bakes(0, 0);
  }
  /** The window of the oven: dark, or glowing with a loaf that rises. */
  bakes(glow, up) {
    const x = this.pane.getContext('2d'), W = 300, H = 124; x.clearRect(0, 0, W, H); x.save(); x.beginPath(); x.moveTo(22, 2); x.lineTo(W - 22, 2); x.quadraticCurveTo(W - 2, 2, W - 2, 22); x.lineTo(W - 2, H - 22); x.quadraticCurveTo(W - 2, H - 2, W - 22, H - 2); x.lineTo(22, H - 2); x.quadraticCurveTo(2, H - 2, 2, H - 22); x.lineTo(2, 22); x.quadraticCurveTo(2, 2, 22, 2); x.clip();
    x.fillStyle = '#2A1424'; x.fillRect(0, 0, W, H); if (glow > .01) { const q = x.createRadialGradient(W / 2, H + 8, 6, W / 2, H * .7, W * .62); q.addColorStop(0, `rgba(255,196,96,${glow})`); q.addColorStop(.45, `rgba(250,122,44,${.88 * glow})`); q.addColorStop(1, `rgba(120,30,34,${.75 * glow})`); x.fillStyle = q; x.fillRect(0, 0, W, H);
      const h = 26 + 38 * up, y = H - 24; x.fillStyle = `rgba(74,28,30,${glow})`; x.fillRect(40, y, W - 80, 6); const b = x.createLinearGradient(0, y - h, 0, y); b.addColorStop(0, '#F6B45E'); b.addColorStop(.55, '#D67C33'); b.addColorStop(1, '#9A4A22'); x.globalAlpha = glow; x.fillStyle = b; x.beginPath(); x.moveTo(78, y); x.bezierCurveTo(58, y - h * .9, 100, y - h * 1.16, 150, y - h * 1.16); x.bezierCurveTo(200, y - h * 1.16, 242, y - h * .9, 222, y); x.closePath(); x.fill(); x.strokeStyle = 'rgba(255,224,164,.85)'; x.lineWidth = 6; x.lineCap = 'round'; for (const k of [-1, 0, 1]) { x.beginPath(); x.moveTo(150 + k * 38 - 8, y - h * .95 + abs(k) * 5); x.quadraticCurveTo(150 + k * 38 + 6, y - h * .8, 150 + k * 38 + 8, y - h * .55); x.stroke(); } x.globalAlpha = 1; }
    x.fillStyle = 'rgba(255,255,255,.13)'; x.beginPath(); x.moveTo(30, 0); x.lineTo(74, 0); x.lineTo(34, H); x.lineTo(-10, H); x.fill(); x.restore(); this.paneT.needsUpdate = true;
  }
  wares() {
    const { d, g } = this, set = (name, make, o, at) => { const q = this[name] = new T.Group(), B = pot(); make(B, q); if (B.pos.length) done(B, d, q, { gloss: .3, ...o }); if (at) q.position.set(...at); g.add(q); return q; };
    // the pot with its soup
    set('pot', B => { const dot = p => { const a = atan2(p[2], p[0]) / PI * 7, v = p[1]; return hypot(a - floor(a) - .5, (v - .125) * 11) < .27; }; add(B, lathe([[0, 0], [.185, 0], [.207, .02], [.213, .19], [.224, .2], [.224, .218], [.207, .22], [.199, .205], [.193, .05], [0, .04]], 84), (p, n) => n[0] * p[0] + n[2] * p[2] < -.02 && p[1] > .03 ? CREAM : p[1] > .188 ? CREAM : RED); for (const k of [-1, 1]) add(B, tube([[k * .205, .165, -.045], [k * .275, .172, -.04], [k * .29, .172, 0], [k * .275, .172, .04], [k * .205, .165, .045]], .0135, 26, 10), CREAM); }, { gloss: .5 }, [0, TOP + .013, .005]);
    this.soup = set('soup', B => { add(B, lathe([[.197, -.004], [.15, .003], [.1, .006], [0, .004]], 40), hex('#EDA24A')); for (let i = 0; i < 17; i++) { const a = i * 2.4, r = .03 + .14 * (((i * .618) % 1) ** .5); add(B, i % 3 ? new T.CylinderGeometry(.02, .02, .011, 14) : ball(.013, 10, 8), [hex('#E5642B'), LEAF, hex('#F7E3B5')][i % 3 ? (i % 2 ? 0 : 2) : 1], [cos(a) * r, .007, sin(a) * r], [.12 * sin(i), a, .12 * cos(i)]); } }, { gloss: .45 }); this.pot.add(this.soup); this.soup.position.set(0, .172, 0);
    // the board
    const turn = this.turn = new T.Group(); turn.position.set(-.55, TOP, .0); turn.rotation.y = -.5; g.add(turn); const bd = pot(); add(bd, box(.235, .013, .15, .012), p => blend(LIGHT, WOOD, .15 + .3 * (.5 + .5 * sin(p[2] * 70 + sin(p[0] * 8)))), [0, .013, 0]); add(bd, new T.TorusGeometry(.026, .008, 8, 22), WOOD, [.268, .014, 0], [PI / 2, 0, 0]); done(bd, d, turn, { gloss: .1 });
    // the bowl, its dough, the whisk
    set('bowl', B => add(B, lathe([[0, 0], [.085, 0], [.1, .012], [.165, .075], [.2, .17], [.209, .182], [.2, .19], [.187, .176], [.15, .085], [.085, .03], [0, .024]], 60), (p, n) => n[0] * p[0] + n[2] * p[2] < -.01 && p[1] > .02 && p[1] < .186 ? CREAM : p[1] > .163 ? CREAM : ORANGE), { gloss: .45 }, [.55, TOP, .0]);
    set('dough', B => add(B, lathe([[.176, -.018], [.15, -.004], [.12, .004], [.09, .009], [.06, .012], [.03, .013], [0, .012]], 90), p => blend(hex('#F9E2A6'), hex('#E7BE6E'), .5 + .5 * sin(2 * atan2(p[2], p[0]) + hypot(p[0], p[2]) * 46))), { gloss: .35 }); this.bowl.add(this.dough); this.dough.position.set(0, .14, 0);
    set('whisk', B => { for (let i = 0; i < 4; i++) { const a = i * PI / 4, L = [[.012, .235], [.03, .17], [.05, .085], [.036, .02], [0, 0], [-.036, .02], [-.05, .085], [-.03, .17], [-.012, .235]].map(([r, y]) => [cos(a) * r, y, sin(a) * r]); add(B, tube(L, .0042, 40, 7), STEEL); } add(B, stickG(.017, .014, .19, 16), ORANGE, [0, .225, 0]); add(B, ball(.018, 14, 10), CREAM, [0, .415, 0]); }, { gloss: .5 });
    // the wooden spoon and the knife
    set('spoon', B => { add(B, ball(.044, 20, 14), WOOD, [0, .045, 0], [0, 0, 0], [.92, 1.3, .42]); add(B, stickG(.0135, .0105, .36, 14), WOOD, [0, .08, 0]); add(B, ball(.017, 12, 9), DARK, [0, .44, 0]); }, { gloss: .1 });
    set('knife', B => { const S = new T.Shape(); S.moveTo(-.062, .25); S.lineTo(-.062, .05); S.quadraticCurveTo(-.055, .004, .008, 0); S.lineTo(.012, .25); add(B, new T.ExtrudeGeometry(S, { depth: .004, bevelEnabled: true, bevelSize: .0022, bevelThickness: .0022, bevelSegments: 2, curveSegments: 10 }), p => blend(STEEL, hex('#FFFFFF'), ss(-.03, -.062, p[0]) * .7), [0, 0, -.002]); add(B, box(.02, .072, .013, .012), PLUM, [-.012, .322, 0]); for (const y of [.29, .35]) add(B, ball(.006, 8, 6), CREAM, [-.012, y, .011]); }, { gloss: .55 });
    // the dish and the lid over it
    set('plate', B => { add(B, lathe([[0, 0], [.12, 0], [.2, .022], [.262, .034], [.266, .042], [.2, .034], [.13, .016], [0, .014]], 64), p => { const r = hypot(p[0], p[2]); return r > .225 && r < .243 && p[1] > .028 ? ORANGE : CREAM; }); add(B, lathe([[.165, .02], [.155, .036], [.11, .075], [.05, .096], [0, .1]], 48), p => blend(hex('#DB7A2F'), hex('#B4521F'), .5 + .5 * sin(p[0] * 60) * sin(p[2] * 55))); for (let i = 0; i < 15; i++) { const a = i * 2.4, r = .13 * (((i * .618) % 1) ** .5), y = .1 - r * r * 3.1; add(B, i % 3 === 1 ? ball(.021, 12, 9) : new T.CylinderGeometry(.024, .024, .014, 14), [hex('#F3C65B'), hex('#8DBB4F'), hex('#E8552F')][i % 3], [cos(a) * r, y, sin(a) * r], [.6 * sin(a), a, .6 * cos(a)]); } for (const k of [-1, 0, 1]) add(B, ball(.04, 14, 10), LEAF, [k * .028, .116 + (k ? 0 : .012), .01], [.2, k * .9, k * .8], [.42, .16, 1]); }, { gloss: .35 }, [0, TOP + .012, 0]);
    set('lid', B => { add(B, lathe([[0, .214], [.1, .2], [.18, .16], [.23, .1], [.246, .006], [.252, .004], [.258, .012], [.25, .03], [.236, .1], [.19, .168], [.11, .208], [.03, .222], [0, .223]], 64), (p, n) => n[1] < -.05 || n[0] * p[0] + n[2] * p[2] < -.01 ? hex('#D9C6B2') : p[1] < .026 ? ORANGE : CREAM); add(B, stickG(.013, .018, .026, 14), ORANGE, [0, .22, 0]); add(B, ball(.032, 18, 13), ORANGE, [0, .268, 0]); }, { gloss: .5 }); this.plate.visible = this.lid.visible = false;
  }
  /** The vegetable on the board, cut into nine slices from the start: it only looks whole. */
  food() {
    const { d } = this, N = 9, h = .0172, make = (skin, core, mark) => { const B = pot(), R = 30, q = new T.CylinderGeometry(1, 1, h * 2, R, 1, true); add(B, q, skin); { const D = [0, .3, .42, .55, .7, .85, .97, 1]; add(B, lathe(D.map(r => [r, -h]), R), p => core(hypot(p[0], p[2]))); add(B, lathe(D.map(r => [r, h]).reverse(), R), p => core(hypot(p[0], p[2]))); } return B; };
    const kinds = [[hex('#EF852B'), r => blend(hex('#F9B45E'), hex('#F08E36'), ss(.35, .5, r)), i => mix(.054, .03, i / 8)], [hex('#5F9B3E'), r => blend(hex('#E9F2C0'), hex('#A9CF77'), ss(.62, .98, r)), i => i > 7 ? .042 : .05], [hex('#C44A6C'), r => blend(hex('#FFF6F0'), hex('#EFB7C4'), ss(.8, .97, r)), i => .053 - .004 * abs(i - 4)]];
    this.kinds = kinds.map(([a, b, r]) => { const q = new T.Group(), m = done(make(a, b), d, q, { gloss: .18 }); return { g: m.geometry, m: m.material, r }; }); this.slices = Array.from({ length: N }, () => { const m = new T.Mesh(this.kinds[0].g, this.kinds[0].m); this.g.add(m); m.visible = false; return m; });
    const B = pot(), q = this.tuft = new T.Group(); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; add(B, stickG(.004, .009, .075 + .02 * (i % 3), 8), blend(LEAF, hex('#4C8036'), i % 2 * .6), [0, 0, 0], [.42 * sin(a), 0, .42 * cos(a)]); } done(B, d, q, {}); this.turn.add(q); q.visible = false;
    // the things from the recipe that are ready: the same small pictures as on the shopping list
    const c = this.sheet = document.createElement('canvas'); c.width = 512; c.height = 256; const t = this.sheetT = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = this.thingM = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .03 }), s = new T.MeshBasicMaterial({ map: kit.soft([[0, 'rgba(70,30,20,.5)'], [.55, 'rgba(70,30,20,.2)'], [1, 'rgba(70,30,20,0)']], 64), transparent: true, depthWrite: false });
    this.things = Array.from({ length: 8 }, (_, i) => { const q = new T.PlaneGeometry(.23, .23), u = q.attributes.uv; q.translate(0, .1, 0); for (let k = 0; k < 4; k++) u.setXY(k, (i % 4 + (u.getX(k) * .98 + .01)) / 4, (1 - floor(i / 4) + (u.getY(k) * .98 + .01)) / 2); const e = new T.Mesh(q, m), f = new T.Mesh(new T.PlaneGeometry(.25, .12), s); f.rotation.x = -PI / 2; f.renderOrder = 2; e.renderOrder = 4; e.visible = f.visible = false; this.g.add(e, f); return { e, f, n: -1, k: 0, v: 0, off: 0 }; });
  }
  /** One of the things is ready (its number in the sheet of the list), or not after all. */
  async thing(n, on) {
    const L = this.things, was = L.findIndex(q => q.n === n && !q.off); if (!on) { if (was >= 0) L[was].off = 1; return; } if (was >= 0) return; const i = [3, 4, 2, 5, 1, 6, 0, 7].find(i => L[i].n < 0); this.nods = this.d.t; if (i === undefined) return; L[i].n = n;
    const img = await (this.img || (this.img = new Promise((ok, no) => { const m = new Image(); m.onload = () => ok(m); m.onerror = () => { this.img = null; no(Error('no pictures of the list')); }; m.src = new URL('v1/list2.webp', import.meta.url).href; }))).catch(() => null); if (!img || L[i].n !== n) return void (L[i].n = -1);
    const x = this.sheet.getContext('2d'); x.clearRect(i % 4 * 128, floor(i / 4) * 128, 128, 128); x.drawImage(img, n % 12 * 112, floor(n / 12) * 112, 112, 112, i % 4 * 128 + 3, floor(i / 4) * 128 + 3, 122, 122); this.sheetT.needsUpdate = true; const px = x.getImageData(i % 4 * 128, floor(i / 4) * 128, 128, 128).data; let low = 127; /* where the thing ends in its picture: there it stands on the wood */ find: for (; low > 60; low--) for (let k = 0; k < 128; k++) if (px[(low * 128 + k) * 4 + 3] > 110) break find; Object.assign(L[i], { k: 0, v: 0, off: 0, y: .42, vy: 0, show: 1, low: (127 - low) / 128 * .23 + .015 });
  }
  /** Everything into the pot, one after the other. */
  tip() { this.things.forEach((q, i) => { if (q.n >= 0 && !q.off) { q.off = 2; q.k = -(i * .09); } }); }

  // ---------- it comes and goes ----------
  come(now) { this.on = 1; if (now) { this.k = 1; this.v = 0; } const d = this.d; this.was = d.dial === this.clock ? this.was : d.dial; d.dial = this.clock; this.g.visible = true; this.place(); }
  leave(now) { this.on = 0; this.time = null; const d = this.d; if (d.dial === this.clock) { d.dial = this.was || null; d.dirty = true; } for (const q of this.things) if (q.n >= 0) q.off = 1; if (now) { this.k = 0; this.g.visible = this.shade.visible = false; } }
  place() { const d = this.d; this.g.position.set(d.at.x, d.kind === 'snow' ? .045 : -.012, d.at.z + FAR); this.shade.position.set(d.at.x, .014, d.at.z + FAR + .03); if (d.kind === 'snow') drape(this.shade, true); }
  /** A point on the stove, in the world. */
  w(x, y, z) { return V(this.g.position.x + x, this.g.position.y + y, this.g.position.z + z); }
  bell() { this.ding = this.d.t; this.d.dirty = true; }
  steam(at, much, wide = .05) { this.mist.forEach((m, i) => { const q = (this.d.t * .36 + i / 7) % 1; m.visible = much > .01; m.position.set(at[0] + sin(this.d.t * 1.4 + i * 2.1) * wide * (1 + q) + sin(i * 4.4) * wide, at[1] + q * .55, at[2]); m.scale.setScalar(.1 + .27 * q); m.material.opacity = much * .5 * ss(0, .16, q) * (1 - ss(.35, 1, q)); }); }
  step(dt) {
    if (!this.on && !this.k) return; const { d, g } = this; { const to = this.on ? 1 : 0; if (to) { this.v += ((to - this.k) * 150 - this.v * 15) * dt; this.k = max(0, this.k + this.v * dt); } else { this.k = max(0, this.k - dt / .24); this.v = 0; } } const k = this.k; g.visible = k > .02; g.scale.set(max(.01, mix(.7, 1, min(1, k)) * (1 + .18 * (k > 1 ? 1 - k : 0))), max(.01, k), max(.01, mix(.7, 1, min(1, k)))); this.shade.visible = k > .05; this.shade.scale.set(min(1, k), min(1, k), 1); this.shade.material.opacity = d.night ? .8 : 1; { const U = d.place.U.uGap.value; U.x = g.position.x - WIDE - .04; U.y = g.position.x + WIDE + .04; U.z = .5; U.w = clamp(k * 1.6); } if (!g.visible) { d.dirty = true; return; }
    const at = d.act?.name === 'kitchen' ? this.want : '', H = this.held; for (const n in H) H[n] = clamp(H[n] + (at && this.hold[n] ? dt : -dt) / .22);
    this.thingM.color.setRGB(min(1, AIR.uTint.value.x), min(1, AIR.uTint.value.y), min(1, AIR.uTint.value.z));
    // tools that nobody holds lie where they belong
    const rest = (g, tip, grip, h, up, now) => { const q = ss(0, 1, h), a = tip.clone(), b = grip.clone(); if (now && q > 0) { a.lerp(now[0], q); b.lerp(now[1], q); } aim(g, a, b, up); }, N = this.now || {}, bx = .55;
    rest(this.spoon, V(.09, TOP + .05, .03), V(-.05, TOP + .46, -.14), H.spoon, null, N.spoon); rest(this.whisk, V(bx + .06, TOP + .07, .06), V(bx - .12, TOP + .42, -.12), H.whisk, null, N.whisk);
    { const c = cos(.5), s = sin(.5), L = (x, y, z) => V(-.55 + x * c - z * s, TOP + y, x * s + z * c); this.L = L; const q = ss(0, 1, H.knife), a = L(.17, .034, .12), b = L(.19, .034, -.24), up = V(-.3, .2, 0).normalize(); if (N.knife && q > 0) { a.lerp(N.knife[0], q); b.lerp(N.knife[1], q); up.lerp(V(0, 1, 0), q); } aim(this.knife, a, b, up); }
    // the dish takes the place of the pot
    { const want = /serve/.test(this.want) && this.on ? 1 : 0; this.dish = clamp(this.dish + (want ? dt : -dt) / .3); const a = ss(.5, 1, this.dish), b = 1 - ss(0, .5, this.dish), w = q => max(.01, q + .16 * sin(q * PI)); this.pot.scale.setScalar(w(b)); this.pot.visible = this.spoon.visible = b > .02; this.spoon.scale.setScalar(w(b)); this.plate.scale.setScalar(w(a)); this.lid.scale.setScalar(w(a)); this.plate.visible = this.lid.visible = a > .02; const q = ss(0, 1, H.lid); this.lid.position.set(0, TOP + .03, 0); this.lid.rotation.set(0, 0, 0); if (N.lid && q > 0) { this.lid.position.lerp(N.lid[0], q); this.lid.rotation.z = N.lid[1] * q; } }
    // heat
    const cooks = at === 'stir' || at === 'bake' && 0; this.warm = clamp(this.warm + (cooks || this.on && this.want === 'stir' ? dt : -dt) / .8); this.ring.material.opacity = .85 * this.warm * (.88 + .12 * sin(d.t * 9)); this.soup.rotation.y = -this.swirl; this.dough.rotation.y = -(this.beaten || 0);
    this.glow = clamp(this.glow + (this.on && this.want === 'bake' ? dt : -dt) / .9); if (this.glow > 0 || this.lit) { const T0 = this.time, up = T0 ? clamp(1 - (T0.end - Date.now()) / T0.total) : ss(0, 40, d.t - (this.since || d.t)), q = (this.glow * (.93 + .07 * sin(d.t * 5))).toFixed(2) + (up * 40 | 0); if (q !== this.lit && d.t - (this.drew || 0) > .11) { this.drew = d.t; this.lit = this.glow ? q : ''; this.bakes(this.glow * (.93 + .07 * sin(d.t * 5)), up); } }
    const hot = this.want === 'serve' ? ss(.5, 1, H.lid) : 0; this.steam(hot ? [0, TOP + .14, .02] : this.glow > .3 ? [0, .44, .34] : [0, TOP + .22, .02], hot ? .95 : this.glow > .3 ? .55 * this.glow : this.warm * (1 - ss(0, .4, this.dish)), hot ? .09 : this.glow > .3 ? .16 : .06);
    // what is ready hops onto the stove, and from there into the pot
    this.things.forEach((q, i) => { if (q.n < 0 || !q.show) return; const x0 = (i - 3.5) * .222, z0 = .19 + (i % 2) * .03; if (q.off === 2) { q.k += dt * 2.1; const u = clamp(q.k), s = 1 - .45 * u; q.e.position.set(mix(x0, 0, u), TOP + .56 * sin(u * PI) + .16 * u, mix(z0, .02, u)); q.e.rotation.z = u * 2.4 * (x0 > 0 ? 1 : -1); q.e.scale.setScalar(s); q.f.visible = u < .05; if (q.k >= 1) { q.n = -1; q.show = 0; q.e.visible = false; q.e.rotation.z = 0; this.plop = d.t; d.onCook?.('plop'); } return; }
      if (q.off) { q.k -= dt * 6; if (q.k <= 0) { q.n = -1; q.show = 0; q.e.visible = q.f.visible = false; return; } } else q.k = min(1, q.k + dt * 7); if (q.y > 0 || q.vy) { q.vy -= 9 * dt; q.y += q.vy * dt; if (q.y <= 0) { q.y = 0; if (q.vy < -1) { q.vy *= -.32; q.v = 1; d.onCook?.('put'); } else q.vy = 0; } } q.v *= Math.exp(-dt * 7); q.e.visible = q.f.visible = true; q.e.position.set(x0, TOP + q.y - q.low * q.k * (1 - .2 * q.v) + .004, z0); q.e.scale.set(q.k * (1 + .16 * q.v), q.k * (1 - .2 * q.v), 1); q.f.position.set(x0, TOP + .003, z0 + .01); q.f.scale.setScalar(max(.01, q.k * (1 - .6 * q.y))); });
    if (at !== 'chop') { const u = this.cutK = max(0, (this.cutK || 0) - dt * 5); for (const m of this.slices) { if (m.visible) { m.scale.multiplyScalar(max(.01, 1 - dt * 9)); if (u <= 0) m.visible = false; } } if (u <= 0) this.tuft.visible = false; }
  }

  // ---------- what he does there ----------
  pose(p, k, a) {
    const { d } = this, m = a.mem; if (m.kind !== this.want) { m.kind = this.want; m.from = k; this.since = d.t; this.hold = {}; this.now = this.now || {}; } const t = k - m.from, e = ss(.12, .5, t) * ss(0, .3, k), x = (PLACE[this.want] || 0) * (d.cut.wide > .1 ? .45 : 1) /* the tree costume needs room: the cat sits right there */; p.palm = 0; p.px += x; this.eyes = 0;
    { const go = clamp(abs(x - (d.s.px || 0)) * 5); if (go > .05) { p.rz += .06 * sin(d.t * 15) * go; p.by += .03 * abs(sin(d.t * 15)) * go; p.zl = .05 * max(0, sin(d.t * 15)) * go; p.zr = .05 * max(0, -sin(d.t * 15)) * go; } }
    DO[this.want]?.(this, p, t, e, d, m);
    { const q = d.t - this.nods; if (q < .7) { p.hx += .16 * sin(q / .7 * PI) * (q < .7 ? 1 : 0); face(p, 'grin', wave(q, 0, .7, .15)); } }
    { const q = d.t - this.ding, u = wave(q, 0, 2.6, .22); if (u > 0) { this.hold = {}; face(p, 'wide', u * (1 - ss(1, 1.4, q))); face(p, 'grin', u * ss(1, 1.4, q)); p.uy = (p.uy || 0) + .17 * abs(sin(q * 6.4)) * u * (1 - ss(1.4, 2.4, q)); p.hz += .1 * sin(q * 12.8) * u; p.ly = mix(p.ly, 0, u); hands(p, [.78, 1.02 + .08 * sin(q * 19), .3], [.78, 1.02 - .08 * sin(q * 19), .3], u); this.eyes = 1; } }
  }
  /** Both ends of the tool that a hand holds, and the hand at its handle. */
  use(name, p, side, tip, grip, e, off = .92) { this.hold[name] = 1; const g = this.g.position; (this.now || (this.now = {}))[name] = [tip.clone().sub(g), grip.clone().sub(g)]; const h = ss(.35, 1, this.held[name]) * e; this.grab(p, side, tip.clone().lerp(grip, off), h); }
  grab(p, side, at, e) { const q = this.d.body.worldToLocal(at.clone()); put(this.d, p, side, side === 'R' ? q.x : -q.x, q.y, q.z, e); }
}

const lip = (d, p) => d.visor.localToWorld(V((p.mx || 0) * .003 + .012, -.2, .17));
const DO = {
  /** Everything gets ready: he rubs his hands and looks along the row. */
  ready(K, p, t, e, d) { const c = t % 7, w = wave(c, 3.4, 6.2, .4); face(p, w > .5 ? 'grin' : 'happy'); p.ly = -.85 * e * (1 - w); p.lx = .75 * sin(t * 1.1) * e * (1 - w); p.hx += .13 * e * (1 - w); p.hz += .05 * sin(t * 1.1) * e; const r = .035 * sin(t * 15) * (1 - w); hands(p, [.075, .62 + r, .72], [.075, .62 - r, .72], e * (1 - w)); hands(p, [.5, .56, .66], [.5, .56, .66], e * w); p.sq += .012 * sin(t * 15) * (1 - w) * e; },
  /** The spoon goes round in the pot; now and then he tastes. */
  stir(K, p, t, e, d, m) {
    const c = t % 12.5, q1 = wave(c, 7.2, 10.6, .45), q2 = wave(c, 7.75, 10.05, .5), a = K.swirl, up = wave(c, 3.4, 5.2, .35); K.swirl += (d.dt || 1 / 60) * 4.6 * e * (1 - q1);
    const dir = V(.3, .72, -.42).normalize(), tip = K.w(.0 + .1 * cos(a), TOP + .1 + .2 * q1 * (1 - q2), .01 + .075 * sin(a)), L = lip(d, p).add(V(.02, -.035, .03)); tip.lerp(L, q2); const dir2 = V(.62, -.46, .3).normalize(), way = dir.clone().add(V(.035 * cos(a), 0, .03 * sin(a))).normalize().lerp(dir2, q2).normalize(), grip = tip.clone().addScaledVector(way, .45); K.use('spoon', p, 'R', tip, grip, e, .84);
    K.grab(p, 'L', K.w(-.29, TOP + .2, -.03), e * (1 - q2 * .85)); if (q2 > .1) hands(p, [.42, .56, .62], null, q2 * .8);
    face(p, 'focus'); if (up > .5) face(p, 'grin'); if (q1 > .3) face(p, 'open', wave(c, 7.6, 8.4, .2)); if (c > 8.35 && c < 9.9) face(p, 'bliss'); if (c >= 9.9 && c < 11.4) face(p, 'grin'); p.ly = -.8 * e * (1 - up) * (1 - q1); p.lx = .3 * sin(a) * e * (1 - up) * (1 - q1); p.hx += (.13 * (1 - up) * (1 - q1) + .05 * wave(c, 8.35, 9.9, .2)) * e; p.bz += -.022 * sin(a) * e * (1 - q1); p.blush = max(p.blush || 0, .7 * wave(c, 8.3, 11, .4)); if (c > 8.5 && c < 9.7) p.hz += .06 * sin(c * 5);
    if (c > 8.35) once(d, 'taste' + floor(t / 12.5), () => { d.onCook?.('taste'); d.v.sq += 1; }); if (c > 9.95) once(d, 'good' + floor(t / 12.5), () => { d.v.hx += 1.6; d.hearts(2, .5); }); if (c > 10.75) once(d, 'tink' + floor(t / 12.5), () => d.onCook?.('tink'));
  },
  /** Slice after slice; then all of them go into the pot, and the next one comes. */
  chop(K, p, t, e, d, m) {
    const C = 6, n = floor(t / C), c = t - n * C, U = K.kinds[n % 3], N = 9, S = .0355, first = .95, beat = .36, cuts = 8, j = clamp((c - first) / beat, -1, cuts - 1), cut = c < first ? -1 : floor(j + 1e-6), glide = clamp((c - first) / beat + .5, 0, cuts) - .5, sweep = ss(4.05, 4.6, c), gone = ss(4.35, 5.1, c), x0 = -.16, end = i => x0 + i * S, L = K.L; if (!L) return; K.cutK = 1;
    const lift = .012 + .1 * abs(sin(clamp(j, -1, cuts - 1) * PI)) * (c < first + beat * (cuts - 1) ? 1 : 0) + .1 * ss(0, .5, clamp(first - c, 0, 1)) + .06 * ss(first + beat * 7, first + beat * 7.4, c), at = end(N - 1 - clamp(glide + .5, 0, cuts - 1)) - S * .0 + (sweep > 0 ? .0 : 0);
    // the knife: its tip points away from him, its edge down
    const kx = mix(at, .02, sweep) + .2 * gone, y = .03 + lift, tip = L(kx, y, .13), grip = L(kx, y + .05 + .25 * lift, -.2), g = K.g.position; K.use('knife', p, 'R', tip.add(g), grip.add(g), e * (1 - .0), .93);
    K.slices.forEach((q, i) => { if (q.geometry !== U.g) { q.geometry = U.g; q.material = U.m; } const r = U.r(i), born = ss(.02, .34, c), k = N - 1 - i, off = cut >= k, at = first + k * beat, u = off ? clamp((c - at) / .16) : 0, fly = clamp((c - 4.3 - (8 - i) * .06) / .55), b = born + .18 * sin(born * PI); q.visible = b > .02 && fly < 1; if (!q.visible) return;
      const x = end(i) + S / 2 + .03 * u + (off ? (.012 + .017 * ((i * 7) % 3)) * u : 0) + .06 * sweep * (1 - fly), y1 = mix(.027 + r, .027 + .018 + (i % 2) * .008, u), P = L(x, y1, off ? (((i * 5) % 4) - 1.5) * .02 * u : 0); if (fly > 0) { P.lerp(V(0, TOP + .2, .01), fly); P.y += .26 * sin(fly * PI); } q.position.copy(P); q.rotation.set(0, -.5, -PI / 2 + (off ? 1.32 * u : 0) + fly * 5, 'YXZ'); q.scale.set(r * b, b, r * b); if (fly > .97) once(d, 'in' + n + i, () => { if (i % 3 === 0) d.onCook?.('plop'); }); });
    { const q = K.tuft, b = ss(.02, .34, c) * (1 - ss(4.3, 4.6, c)); q.visible = b > .02 && n % 3 === 0; q.position.set(x0 - .004, .027 + .05, 0); q.rotation.z = PI / 2; q.scale.setScalar(max(.01, b)); }
    const hl = L(x0 + .035, .1 + .012 * abs(sin(j * PI)), -.02).add(g); K.grab(p, 'L', hl, e * (1 - ss(4.1, 4.5, c) * .9) * ss(0, .3, c)); if (cut >= 0 && cut < cuts) once(d, 'cut' + n + '.' + cut, () => { d.onCook?.('cut'); d.v.sq -= .22; });
    const smile = wave(c, 4.7, 6, .3); face(p, smile > .4 ? 'grin' : 'focus'); p.ly = -.85 * e * (1 - smile); p.lx = -.25 * e * (1 - smile); p.hx += .15 * e * (1 - smile); p.by -= .014 * (1 - abs(sin(clamp(j, 0, cuts - 1) * PI))) * e * (c > first && c < first + beat * 7 ? 1 : 0); p.hz += .03 * sin(t * 1.7) * e;
  },
  /** The whisk flies round in the bowl. */
  beat(K, p, t, e, d) {
    const c = t % 9, look = wave(c, 6, 8.3, .35), a = K.beaten = (K.beaten || 0) + (d.dt || 1 / 60) * 10.5 * e * (1 - look), g = K.g.position, by = .55, round = floor(a / PI / 2), tip = V(by + .062 * cos(a), TOP + .055 + .2 * look, .05 * sin(a)), grip = tip.clone().add(V(.06 + .03 * cos(a), .37, -.17 + .02 * sin(a)).multiplyScalar(1)); K.bowl.rotation.set(-.1 * e + .012 * sin(a), 0, .012 * cos(a)); K.use('whisk', p, 'R', tip.add(g), grip.add(g), e, .86); K.grab(p, 'L', K.w(by - .2, TOP + .165, -.05), e);
    if (round !== K.round) { K.round = round; if (look < .1 && e > .6) d.onCook?.('whisk'); }
    face(p, look > .5 ? 'proud' : 'focus'); if (c > 8) face(p, 'grin'); p.ly = -.85 * e * (1 - look * .3); p.lx = (.12 * sin(a)) * e * (1 - look); p.hx += .14 * e; p.bz += .012 * sin(a) * e * (1 - look); p.sq += .008 * sin(a * 2) * (1 - look) * e; p.hz += .02 * sin(a) * (1 - look) * e;
  },
  /** Something bakes: he bends down to the window, smells it, and straightens up again. */
  bake(K, p, t, e, d) {
    const c = t % 13, down = max(wave(c, .5, 4.4, .6), wave(c, 9.2, 11.6, .5)) * e, sniff = wave(c, 4.6, 7.4, .4) * e; K.grab(p, 'L', K.w(-.44, TOP + .035, -.2), e); K.grab(p, 'R', K.w(.44, TOP + .035, -.2), e); p.bx += .17 * down - .04 * sniff; p.hx += .2 * down - .1 * sniff; p.ly = -1 * down + .2 * sniff; p.lx = .35 * sin(t * .9) * down; p.hz += .09 * sin(t * .7) * down + .05 * sin(t * 2.4) * sniff; p.by += .02 * sin(t * 3) * down; face(p, sniff > .4 ? 'bliss' : down > .4 ? 'ponder' : 'happy'); p.blush = max(p.blush || 0, .8 * sniff); this.busy = 0; K.eyes = down > .3 || sniff > .3 ? 1 : 0; },
  /** Nothing to do but wait: chin in his hands, then his fingers drum on the wood. */
  wait(K, p, t, e, d) {
    const c = t % 14, chin = wave(c, .3, 7, .5) * e, drum = wave(c, 7.6, 12.6, .4) * e, r = i => max(0, sin(c * 11 + i * PI)) * .05 * drum; hands(p, [.24, .83, .62], [.24, .83, .62], chin); p.bx += .1 * chin; p.hx += .05 * chin; p.hz += .085 * sin(t * 1.15) * max(chin, .5 * drum); if (drum > .02) { K.grab(p, 'L', K.w(-.32, TOP + .04 + r(0), -.17), drum); K.grab(p, 'R', K.w(.36, TOP + .04 + r(1), -.17), drum); if (drum > .9) { const b = floor(c * 11 / PI); if (b !== K.drum) { K.drum = b; d.onCook?.('drum'); } } } face(p, c > 12.4 ? 'grin' : 'happy'); p.lx = .8 * sin(t * .8) * e; p.ly = -.1 * e; K.eyes = c > 12.4 ? 1 : 0; },
  /** The dish is ready: up with the lid. */
  serve(K, p, t, e, d) {
    const u = ss(.75, 1.35, t), g = K.g.position, wob = .012 * sin(t * 2.2), y = mix(TOP + .03, TOP + .5, u) + wob, at = V(mix(0, .5, u), y, mix(0, -.12, u)), lean = -.5 * u; if (t > .35) { K.hold.lid = 1; K.now.lid = [at, lean]; } const knob = at.clone().add(V(-sin(lean) * .285, cos(lean) * .285, -.03)).add(g); K.grab(p, 'R', knob, ss(.3, .7, t) * e); hands(p, [.8, .8 + .03 * sin(t * 3), .34], null, u);
    face(p, t < .8 ? 'happy' : t < 1.6 ? 'wide' : 'grin'); if (t > 3 && t % 8 < 2.2) face(p, 'bliss'); p.ly = t < .9 ? -.6 : -.15; p.hz += .05 * sin(t * 2) * u; p.by += .03 * abs(sin(t * 4)) * wave(t, 1.3, 3, .3); p.blush = max(p.blush || 0, .8 * u); K.eyes = 1;
    if (t > .74) once(d, 'lid', () => d.onCook?.('lid')); if (t > .95) once(d, 'tada', () => { d.onCook?.('tada'); d.shine?.(); d.v.sq += 2; }); if (t > 1.6) once(d, 'heart', () => d.hearts(4, .8));
  } };

/** As long as somebody cooks with him. What he does changes with the step. */
MOVES.kitchen = { long: .5, start(d) { d.idle = null; d.kitchen?.come(); }, end(d) { const K = d.kitchen; if (K) { K.hold = {}; } }, f(p, k, d, a) { d.kitchen?.pose(p, k, a); } };

// ---------- the time that is left, on his glass ----------
const WARM = '#FA8427', LETTER = '#FEF1D7', SHINE = 'rgba(255,145,90,.72)', CX = 262;
class Clock {
  constructor(K) { this.K = K; this.a = 0; this.at = 0; this.calm = K.d.calm; }
  /** It shows for nine seconds, then he smiles for six; the last ten seconds nobody should miss. */
  get wants() { const { K } = this, q = K.time, d = K.d; if (!q || !K.on || K.eyes && !(q.end - Date.now() < 10500)) return false; const left = q.end - Date.now(); return left > 0 && d.t - K.ding > 2.6 && (left < 10500 || this.calm || (d.t - (q.t0 ?? (q.t0 = d.t))) % 15 > 5.6); }
  get on() { return this.a > 0 || this.wants; }
  show() {} end() {}
  key() { const t = this.K.d.t, dt = clamp(t - this.at, 0, .1); this.at = t; this.a = clamp(this.a + (this.wants ? dt : -dt) / .34); if (this.calm) this.a = this.wants ? 1 : 0; const q = this.K.time; if (!this.a || !q) { this.a = 0; return ''; } this.left = max(0, ceil((q.end - Date.now()) / 1000)); return 'k' + this.left + (this.a < 1 ? '/' + this.a.toFixed(2) : '') + (this.left < 11 && !this.calm ? '.' + ((q.end - Date.now()) % 1000 / 60 | 0) : ''); }
  draw(c) {
    const s = this.left, h = floor(s / 3600), n = h ? h + ':' + String(floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') : floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), q = this.K.time, k = clamp(1 - (q.end - Date.now()) / q.total), last = s < 11 && !this.calm ? .1 * ss(.45, 1, ((q.end - Date.now()) % 1000) / 1000) : 0; let z = 168; const f = () => { c.font = `700 ${z}px Onest, sans-serif`; return c.measureText(n).width; }; while (f() > 376) z -= 6; c.save(); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.translate(CX, 160); c.scale(1 + last, 1 + last); c.fillStyle = LETTER; c.shadowColor = SHINE; for (const b of [33, 0]) { c.shadowBlur = b; c.fillText(n, 0, z * .355); } c.restore();
    const w = 250, y = 262, r = 9, bar = (a, b) => { c.beginPath(); c.moveTo(a + r, y - r); c.lineTo(b - r, y - r); c.arc(b - r, y, r, -PI / 2, PI / 2); c.lineTo(a + r, y + r); c.arc(a + r, y, r, PI / 2, PI * 1.5); c.fill(); }; c.fillStyle = 'rgba(254,241,215,.22)'; bar(CX - w / 2, CX + w / 2); c.fillStyle = WARM; c.shadowColor = SHINE; c.shadowBlur = 14; bar(CX - w / 2, CX - w / 2 + max(r * 2, w * k)); c.shadowBlur = 0; }
}
