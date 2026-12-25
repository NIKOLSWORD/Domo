// What you can hear around Domo: his voice, his steps on snow or grass, the cat, the lamp, the fridge, the weather.
// Nothing here makes a move. It watches him and plays what belongs to it; the page owns the loudspeaker (SND in index.html).
// How the sounds were made, and who recorded the real ones: tools/sounds/README.md
const MAP = {treats:{hot:[0.2,1.1152],sour:[1.4052,0.7153],ow:[2.2104,0.8416],whoaoa:[3.142,1.344],hello:[4.576,0.7665],yummy:[5.4325,0.7741],blow:[6.2966,0.5793],crisp1:[6.9658,0.3196],crisp2:[7.3754,0.3442],nib:[7.8096,0.4751],rattle:[8.3747,0.5302],pour:[8.9949,1.2152],kettle:[10.3002,2.6143],flame:[13.0044,2.0973],ptoo:[15.1918,0.2529],seed:[15.5347,0.2985],pull:[15.9231,1.1793],snap:[17.1924,0.4298],ring:[17.7122,1.412],plink:[19.2142,0.2515],rub:[19.5557,0.4316],slurp:[20.0773,0.6613],peel:[20.8286,0.5559],ice:[21.4745,0.6844],steam:[22.2489,1.0791],squish:[23.418,0.4013],fallw:[23.9093,0.8583],whistle:[24.8576,1.7655]},hobby:{guitar:[0.2,12.7],page1:[12.99,1.22],page2:[14.3,1.14],book:[15.5299,1.2399]},domo:{domo:[0.2,0.667],hey:[0.958,0.507],mm1:[1.554,1.006],mm2:[2.65,0.858],mm3:[3.598,1.151],giggle1:[4.839,0.888],giggle2:[5.817,1.283],giggle3:[7.189,1.022],laugh:[8.302,1.505],ooh:[9.897,0.593],wow:[10.58,0.815],yay:[11.485,0.732],wee:[12.307,1.081],aww:[13.478,0.816],uhoh:[14.383,0.734],yum1:[15.208,0.839],yum2:[16.137,0.957],hm:[17.184,0.534],hmm:[17.808,1.107],mhm:[19.005,0.628],nuhuh:[19.723,0.685],tada:[20.498,0.828],oof:[21.416,0.472],whoa:[21.978,0.864],ah:[22.932,0.728],hup:[23.75,0.418],yawn:[24.259,1.524],choo:[25.873,0.874],b1:[26.837,0.357],b2:[27.284,0.33],b3:[27.704,0.344],b4:[28.138,0.366],b5:[28.594,0.342],b7:[29.026,0.344],la:[29.46,0.625],brr:[30.175,0.993],snore:[31.258,1.733],nom:[33.081,1.152],nyam:[34.323,1.337],snow1:[35.751,0.362],snow2:[36.202,0.362],snow3:[36.654,0.362],snow4:[37.106,0.362],grass1:[37.558,0.324],grass2:[37.972,0.343],land:[38.405,0.226],hop:[38.721,0.356],pat1:[39.167,0.186],pat2:[39.443,0.191],munch1:[39.724,1.4],munch2:[41.214,1.4],gulp:[42.704,0.396],lampon:[43.19,1.135],lampoff:[44.415,0.531],umb:[45.036,0.364],gust:[45.49,1.7],flump:[47.28,0.415],brush:[47.785,0.762],fall:[48.638,1.007],thud:[49.735,0.331],fopen:[50.156,0.843],fshut:[51.089,0.388],push:[51.567,1.056],ball1:[52.712,0.339],ball2:[53.142,0.329],meow1:[53.561,0.83],meow2:[54.481,0.714],purr:[55.285,4.889],coins:[60.264,0.402],bell:[60.756,1.131],pencil:[61.977,1.565],pot:[63.633,1.404],cloth:[65.127,0.946],twinkle:[66.162,1.015],popper:[67.268,0.665],pop1:[68.023,0.31],pop2:[68.423,0.307],splat:[68.82,0.254],throw:[69.164,0.392],clap:[69.646,0.361],grass3:[70.097,0.343],grass4:[70.53,0.343],snowball:[70.963,0.642],dance:[71.695,7.52]},party:{boom1:[0.2,3.0],boom2:[3.29,2.9],jingle:[6.28,8.979]},storm:{thunder:[0.2,4.444]},birds:{birds:[0.2,12.5]},night:{night:[0.2,10.5]},rain:{rain:[0.2,4.1]},wind:{wind:[0.2,9.0]},fire:{fire:[0.2,7.5]}}; // where every sound begins and how long it is, in seconds; written by tools/sounds/final.py
const { random, max, min, abs, hypot } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), one = L => L[random() * L.length | 0];
const LAUGH = 'giggle1|giggle2|giggle3', FEET = { snow: 'snow1|snow2|snow3|snow4', grass: 'grass1|grass2|grass3|grass4' }, BABBLE = ['b1', 'b2', 'b3', 'b4', 'b5', 'b7'];
/** The moves: at which second what is heard, how loud, how fast. ~ is his voice, ? his voice now and then. Names between | take turns. */
const SCORE = {
  wave: [[.12, '~hey|la']], write: [[.36, 'pencil', .55], [1.85, '?mhm|hm']], tick: [[.16, '?yay|wee|ooh|la|mhm']], pay: [[1.3, 'coins', .9], [1.56, 'coins', .5, 1.12], [1.85, '?ooh|mhm']], ring: [[.08, 'bell', .8], [1.05, 'bell', .55]],
  lamp: [[2.15, '~ooh|mhm|la']], warm: [[.2, '~brr', .8], [1.7, '~ah']], cook: [[.4, 'pot', .7], [.95, '~la|hm'], [1.95, 'pot', .5, 1.07], [3.2, '~yum1|yum2']], no: [[.08, '~nuhuh']], love: [[.12, '~aww|laugh|wee']],
  party: [[.2, '~ooh|wow'], [2.45, '~yay|wee']], shake: [[.04, '~brr']], giggle: [[.02, '~' + LAUGH]], fridge: [[.12, 'fall', .6], [.42, '~whoa|ooh|uhoh']], push: [[.1, '~hm|mhm']],
  point: [[.08, '~hey|ooh|wow']], unwrap: [[.3, '~ooh|hup', .8], [.9, 'cloth', .7], [1.2, 'cloth', .35, 1.3], [1.55, 'cloth', .35, 1.4], [1.62, '~hmm|hm', .7], [1.98, 'twinkle', .8], [2.04, 'cloth', .6, 1.2], [2.3, '~wow|tada|yay', .95]],
  juggle: [[.95, '~hup', .7]], sweep: [[3.4, '?la|hm', .6], [8.15, '~ah|mhm', .8]], read: [[.5, 'page2', .55], [4.1, 'page1', .8], [5.65, '~giggle1|giggle3', .8], [7.6, 'page2', .8], [9.05, '~ooh', .75], [11, 'book', .8]],
  tea: [[.35, '~mm2|hm', .7], [3.6, 'gulp', .45], [3.95, 'gulp', .4, 1.07], [4.66, '~ah', .8], [6.95, 'gulp', .45], [7.25, 'gulp', .4, 1.07], [8, '?mm1|mm2', .7]], five: [[.1, '~hey|ooh']], blow: [[.5, '?hm']], gaze: [[.55, '?ooh|wow']], slide: [[.95, 'brush', .5]], tumble: [[0, 'squish', .95], [.05, '~whoaoa'], [1, 'throw', .6], [1.02, 'fallw', .3, 1.5], [1.46, 'thud', 1], [1.5, 'flump', .6], [1.52, '~oof'], [2.5, '~oof', .5, 1.2], [3.15, 'snap', .45], [4.1, 'fallw', .45], [4.95, 'flump', .85, 1.3], [4.97, 'squish', .5], [5.5, '~hmm|uhoh', .9], [6.6, '~giggle1|giggle3'], [7.42, 'throw', .5, 1.2], [8.3, '~tada|yay'], [8.35, 'pot', .22, 1.25]], change: [[.12, '~ooh|hm|mhm']] };
/** The ten later snacks, each with a story of its own (domo-snack.js). The first bite is heard through `crumble`. */
const TREAT = {
  ice: [[2.98, 'ice', .75], [3.14, '~ow'], [3.95, '~brr', .85], [5.36, '~ah', .8], [5.42, 'steam', .22, 1.2], [6.44, 'crisp1', .9], [7.25, '~yummy|yum1']],
  chili: [[1.35, '~mm1|mm2', .75], [2.2, '~hm', .7], [2.78, '~hot'], [2.9, 'kettle', .42], [3.2, 'flame', .55], [4.1, '~hot', .95], [5.5, 'steam', .5], [5.62, 'flump', .3, 1.35], [5.75, '~oof', .8], [6.4, '~laugh|yay']],
  lemon: [[1.66, '~sour'], [2.9, '~brr', .6], [3.45, '~hmm', .7], [4.98, '~sour', .95], [6.2, '~laugh|giggle1|giggle3']],
  melon: [[3.55, 'ptoo', .8], [3.95, 'ptoo', .75, 1.12], [4.3, 'ptoo', .8, .96], [4.6, 'ptoo', .75, 1.18], [4.85, 'ptoo', .85, .9], [4.5, 'seed', .5], [4.95, 'seed', .4, 1.1], [5.4, 'seed', .5, .95], [5.75, 'seed', .4, 1.05], [5.25, '~giggle1|giggle2|laugh']],
  corn: [[.98, 'rattle', .55], [1.44, 'throw', .22, 1.7], [2.32, '~nom', .8], [2.53, 'rattle', .5, 1.06], [2.99, 'throw', .22, 1.7], [3.87, '~nyam|nom', .8], [4.08, 'rattle', .55, .95], [4.54, 'throw', .22, 1.7], [5.4, 'plink', .8], [5.52, '~uhoh'], [6.18, 'pour', .85], [6.9, 'pour', .5, 1.15], [7.55, '~yum1|yummy']],
  pizza: [[1.42, 'pull', .42], [2.42, 'snap', .95], [2.56, '~wow|whoa', .85], [5.3, '~yummy|yum2']],
  donut: [[.95, '~ooh', .9], [1.95, '~hm', .75], [6, '~yummy|yum1']],
  banana: [[.36, 'ring', .7], [1.4, '~hello'], [3.55, '~giggle3|giggle1'], [5.3, 'peel', .75], [8.45, '~yum1|yummy']], toss: [[1.75, '~hm|mhm', .7], [1.95, 'throw', .5, 1.15], [2.93, 'flump', .35, 1.5], [2.98, 'squish', .4, 1.2], [2.35, 'whistle', .42]],
  carrot: [[1.08, 'nib', .8], [1.5, 'nib', .75, 1.05], [1.92, 'nib', .8, .97], [2.34, 'nib', .75, 1.08], [2.76, 'nib', .8, 1], [3.32, 'crisp2', .55, 1.15], [4.06, 'slurp', .75], [5.35, '~giggle1|giggle2']],
  cocoa: [[.72, '~blow', .7], [1.24, '~blow', .7], [2.24, 'gulp', .6, .95], [2.6, 'gulp', .6], [2.9, 'gulp', .6, 1.05], [3.3, '~ah'], [3.95, '~uhoh', .9]] };
/** The weather shows. */
const SHOW = {
  wind: [[.35, '~ooh|hm'], [1.45, 'meow2'], [2.45, 'gust', .7], [3.1, '~hup'], [4.35, 'gust', .9], [4.78, 'meow1', 1, 1.12], [4.95, '~uhoh'], [6.25, '~hup'], [6.95, 'gust', 1], [7.2, '~whoa'], [8.9, '~wee'], [11.72, '~oof'], [12.7, '~ah'], [15.2, '~aww']],
  rain: [[.35, '~ooh'], [2.85, '~yay|mhm'], [4.95, 'meow2'], [5.9, '~aww|laugh']], storm: [[.8, '~whoa'], [2.75, '~oof'], [5.05, '~yay'], [6.2, '~uhoh'], [8, '~aww']],
  fog: [[.45, '~hmm'], [3.95, '~ooh'], [5.3, 'meow1'], [7.7, '~aww']], clouds: [[.5, '~ooh'], [2.4, 'gust', .7], [4.25, '~yay']], sun: [[.4, '~yawn'], [3.6, '~la'], [5.4, '~aww']],
  stars: [[1.95, 'twinkle', .7], [2.2, '~wow'], [3.95, '~aww']], snow: [[.4, '~ooh'], [1.85, '~wow'], [3.4, '~aww|laugh']] };

/** The cat at play (domo-kitty.js): what is heard, how loud, how fast. */
const CAT = { bump: [['wool1|wool2', .5]], hop: [['hop', .3, 1.35]], land: [['@', .4, 1.2]], got: [['pat1', .45, 1.2], ['?mrrp1|mrrp2', .7]], bat: [['pat2', .5, 1.3], ['wool1', .45, 1.1]], purr: [['purr', .7, 1, 2.2]], belly: [['mrrp1', .8], ['purr', .6, 1, 2.6]], gotcha: [['mrrp2', .85], ['pat1', .5, 1.2]], mew: [['meow1|meow2', 1]], paw: [['mrrp1', .75]], boop: [['pop1', .3, 1.5]], sneeze: [['kchoo', .8]], yawn: [['kyawn', .5]], nap: [['purr', .3, .92, 3]], dizzy: [['mrrp2', .6, .85]], bowl: [['bowl', .6]], lap: [['lap1|lap2|lap3', .55]], milk: [['mrrp1', .8]], crunch: [['crisp1|crisp2', .4, 1.35]], gone: [['twinkle', .32, 1.5]], oof: [['pat1', .7], ['~oof', .9]], hum: [['~mm1|mm2|la', .7]], hug: [['~aww', .8], ['cloth', .3, 1.2]], offer: [['~hey|ooh', .8]] };

/** `to` answers for the page: may there be sound, is somebody with him right now, are they visiting, does the page listen for its name, is it late? */
export function ears(d, snd, to) {
  Object.assign(snd.at, MAP); const PACK = {}; for (const p in MAP) for (const n in MAP[p]) PACK[n] = p;
  let act = null, heard = false, k0 = 0, done = new Set(), voice = null, said = '', sky = null, cat = -9, pat = 0, hum = 0, vy = 0, umb = 0, flip = 0, slept = 0, breath = 0, airAt = 0, was = {}, idle = null, spoke = -9;
  const up = { fl: 0, fr: 0, by: 0 }, now = () => snd.now(), soft = () => to.late() ? .6 : 1, side = (x = d.s.px || 0) => clamp(x / 4, -.8, .8), open = () => to.on() && (heard || to.near());
  /** Something in the world. */
  const fx = (names, { v = 1, rate = 1, wait = 0, pan = side(), ...o } = {}) => { if (!open()) return null; const n = one(names.split('|')); return snd.play(PACK[n], n, { v: .8 * v * soft(), rate, wait, pan, ...o }); };
  /** His voice: one thing at a time. */
  const say = (names, { v = 1, wait = 0, over = true } = {}) => {
    if (!open() || !over && voice?.till > now()) return null; voice?.stop(.05); const L = names.split('|').filter(n => n !== said && !(n === 'hey' && to.waiting())); said = L.length ? one(L) : 'ooh'; spoke = d.t;
    return voice = snd.play(PACK[said] || 'domo', said, { v: .95 * v * soft(), rate: .97 + random() * .06, wait, pan: side() });
  };
  const mew = (n, v = 1, wait = 0) => { if (d.t - cat < 1.2) return; cat = d.t; fx(n, { v: 1.1 * v, wait, pan: side(d.sky?.cat?.at.x), rate: .96 + random() * .08 }); };
  const cat3 = (what, x, k = 1) => { for (const [name, v = 1, rate = 1, long] of CAT[what] || []) { const c = name[0], n = c === '?' ? name.slice(1) : c === '@' ? FEET[d.kind === 'snow' ? 'snow' : 'grass'] : name; if (c === '?' && random() < .55) continue; if (c === '~') say(n.slice(1), { v, over: false }); else if (/^meow/.test(n)) mew(n, v); else fx(n, { v: v * k, rate: rate * (.96 + random() * .08), pan: side(x), ...long ? { long, rise: .2 } : {} }); } };
  const cue = ([, name, v = 1, rate = 1]) => { const c = name[0]; if (c === '~') say(name.slice(1), { v }); else if (c === '?') { if (random() < .4 && d.t - spoke > 6) say(name.slice(1), { v }); } else if (/^meow/.test(name)) mew(name, v); else fx(name, { v, rate }); };
  /** Moves whose sounds follow what happens and not the clock. */
  const LIVE = {
    lift(a) { const m = a.mem, w = Math.abs(m.w || 0); if (m.ph === 'held') { at('w', .12, () => say('whoa|ooh|wee')); if (w > 2.4 && d.t - (was.w || -9) > 2.2 && a.mem.k > 1) { was.w = d.t; say('wee|laugh|giggle1', { over: false }); fx('gust', { v: .22, rate: 1.6, long: .6 }); } } else if (m.ph === 'fly' && !was.f) { was.f = 1; if (m.dry) say('wee|ooh|wow', { wait: .25 }); else if (m.turn || m.v0 > 3) { say('wee|whoa'); fx('gust', { v: .4, rate: 1.5, long: .8 }); } } },
    eat(a) { const n = a.opt.food, F = d.F[n]?.is; if (TREAT[n]) { play(TREAT[n], d.t - act.t0, 't'); if (n === 'banana') { at('tel', 2.2, () => babble(6, .02)); if (a.mem.lazy) play(TREAT.toss, d.t - act.t0 - 7.73, 'l'); } if (n === 'cocoa' && a.mem.end) { at('clr', a.mem.end + .15, () => say('tada|yay')); at('yum', a.mem.end + 1.3, () => say('yummy|yum1')); } return; } if (F?.drink) { for (const [i, t] of [1.12, 1.72, 2.3, 2.86].entries()) at('g' + i, t, () => fx('gulp', { v: .75, rate: .95 + .05 * i })); at('a', 3.3, () => say('ah')); } else if (!a.mem.two) at('y', 3.98, () => say('yum1|yum2')); },
    push() { const F = d.fridge, v = F?.v || 0; if (F?.mode === 'push') { if (v > .75 && !was.h) { was.h = 1; fx('push', { v: .6, long: .6 }); say('hup|oof', { v: .8, over: false }); } if (v < .45) was.h = 0; } else if (F?.mode === 'slide' && !was.s) { was.s = 1; fx('push', { v: .8, rate: 1.1 }); say('wee', { wait: .3 }); at('o', 0, () => say('ah', { wait: 1.6 })); } },
    slide(a) { const w = a.mem.hit; if (!w) return; at('f', w, () => { fx('flump'); mew('meow2', 1, .18); }); at('o', w + .32, () => say('uhoh')); at('s', w + 1.8, () => fx('brush', { v: .8, rate: 1.15 })); at('l', w + 2.8, () => say(LAUGH + '|laugh')); },
    change(a) { const p = a.mem.ph; if (p === was.p) return; was.p = p; if (p === .5) mew('meow1', .7, .5); else if (p === 1) say('wee|hup|la', { wait: .2 }); else if (p === 2) { fx('cloth', { v: .6, pan: .8 }); fx('cloth', { v: .5, pan: .8, wait: .5, rate: 1.15 }); } else if (p === 4) say('tada'); },
    dance(a) { at('m', 0, () => { was.m = snd.play(PACK[a.opt.tune || 'dance'], a.opt.tune || 'dance', { v: open() ? .8 * soft() : 0 }); }); at('w', .9, () => say('la|wee', { v: .7 })); },
    tend() { const P = -.4; if (d.garden?.is?.snow) { at('d', .3, () => { fx('snow2', { v: .8 }); fx('snow3', { v: .6, wait: .16 }); }); at('h', .8, () => say('hup', { v: .7 })); at('t', .9, () => fx('throw', { v: .55, rate: 1.1 })); at('f', 1.33, () => fx('flump', { v: .55, rate: 1.15, pan: P })); } else { at('l', 0, () => snd.load('rain')); at('p', .2, () => fx('pot', { v: .2, rate: 1.7 })); at('w', .84, () => fx('rain', { v: .5, rate: 1.7, long: .75, pan: P })); at('h', .4, () => say('?la|hm', { v: .6 })); } at('y', 1.72, () => say('yay|wee|aww|tada|ooh', { v: .85 })); },
    tea() { for (const t of [1.18, 2.06]) at('b' + t, t, () => fx('gust', { v: .17, rate: 1.95, long: .5 })); },
    strum() { at('m', .6, () => { was.m = snd.play('hobby', 'guitar', { v: open() ? .75 * soft() : 0 }); }); at('y', 12.25, () => say('la|mm1|tada', { v: .8 })); },
    wx(a) { const S = d.sky, f = S?.flip ? 1 : 0; if (f !== flip) { flip = f; fx('umb', { v: 1, rate: f ? .9 : 1.1 }); } } };
  const play = (L, k, id) => { for (let i = 0; i < L.length; i++) if (k >= L[i][0] && !done.has(id + i)) { done.add(id + i); if (k - L[i][0] < .4) cue(L[i]); } };
  const at = (id, t, f) => { if (done.has(id) || d.t - act.t0 + (act.late || 0) < t) return; done.add(id); f(); };
  const begin = a => { was.m?.stop(.35); was = {}; done = new Set(); act = a; k0 = -.01; heard = !!a && to.near(); if (a?.name === 'wx') a.late = a.opt.kind === 'rain' && d.sky?.up > .5 ? 4.2 : 0; };
  /** What sounds by itself around him: rain on the umbrella, wind, birds by day, crickets on a warm night. */
  const air = () => {
    const w = {}, S = d.sky, rain = S?.v?.rain || 0, gust = d.gust || 0; if (to.on() && (to.visit() || act?.name === 'wx' && heard)) { if (rain > .08) w.rain = .34 * min(1, rain); if (gust > .22) w.wind = .3 * min(1.2, gust); if (rain < .08 && gust < .7) { if (/spring|summer/.test(d.kind)) w[d.night ? 'night' : 'birds'] = d.night ? .13 : .2; else if (gust <= .22) w.wind = .045; } }
    for (const n in w) w[n] *= soft(); snd.air(w);
  };
  // what he does through his own functions
  const after = (o, name, f) => { const g = o[name]; o[name] = function (...x) { const r = g.apply(this, x); try { f(r, ...x); } catch (e) { console.warn('No sound:', e.message); } return r; }; };
  after(d, 'crumble', () => { if (act?.name !== 'eat' && d.act?.name !== 'eat') return; const c = d.act?.mem.near, n = d.act?.opt.food; if (n === 'carrot' || n === 'ice' && d.act.mem.b > 2) return; if (snd.bag.treats?.buf && /^(chili|apple|cookie)$/.test(n) && !c) fx('crisp1|crisp2', { v: .7 }); fx('munch1|munch2', { v: c ? .5 : /^(chili|apple|cookie)$/.test(n) ? .45 : .7, rate: c ? 1.3 : 1, long: .85, pan: c ? side(d.sky?.cat?.at.x) : side() }); if (!c && d.act.mem.b < 3 && !/^(chili|lemon|corn)$/.test(n)) say('nom|nyam', { v: .75, wait: .12, over: false }); });
  after(d, 'shed', off => { if (off) { fx('flump', { v: .9 }); fx('brush', { v: .5, wait: .12 }); } }); after(d, 'confetti', () => fx('popper')); after(d, 'shine', () => fx('twinkle', { v: .45 })); after(d, 'play', on => { if (d.mood === 'ball') fx('throw', { v: .7 }); });

  const babble = (n, from = 0, ask) => { let w = from || (voice?.till > now() ? min(1.2, voice.till - now()) + .1 : .12); const a = w; for (let i = 0; i < n; i++) { snd.play('domo', one(BABBLE), { v: .62 * soft(), rate: (i === n - 1 ? ask ? 1.16 : .9 : 1) * (.95 + random() * .12), wait: w, pan: side() }); w += .13 + random() * .05; } E.babbling = 1; d.chat = { a: d.t + a, b: d.t + w + .1 }; };
  const E = {
    cat: cat3,
    say, fx, babbling: 0,
    /** Words on the screen are spoken in his own tongue, one syllable after the other. */
    talk(text) { if (!text || !to.visit() || !open()) return; babble(clamp(Math.round(text.trim().split(/\s+/).length * .8), 2, 6), 0, /\?\s*$/.test(text)); },
    lamp(on) { fx(on ? 'lampon' : 'lampoff', { v: .8, pan: -.4 }); }, flash() { snd.load('storm').then(() => fx('thunder', { v: .9, wait: .25, pan: -.2 })); },
    thud() { fx('thud', { v: .9, pan: .3 }); }, score(n) { if (n % 5 === 0) say('yay|wee|wow'); }, drop(n) { if (n) say('uhoh|aww'); },
    /** He goes quiet at once, for instance because somebody begins to speak to him. */
    hush() { voice = null; heard = false; snd.hush(); },
    /** Everything he may need soon, fetched while nothing else is going on. */
    ready() { snd.load('domo'); if (to.visit()) { snd.load('party'); snd.load('hobby'); snd.load('treats'); snd.load('pets'); if (d.sky?.wet()) snd.load('rain'); else if (/spring|summer/.test(d.kind)) snd.load(d.night ? 'night' : 'birds'); snd.load('wind'); } },
    step() {
      const t = d.t, a = d.act, s = d.s; if (a !== act) begin(a);
      if (act) { const k = t - act.t0 + (act.late || 0), L = act.name === 'wx' ? SHOW[act.opt.kind] : SCORE[act.name]; if (L) play(L, k, ''); LIVE[act.name]?.(act); k0 = k; }
      // a foot touches the ground, and so does all of him after a jump
      for (const f of ['fl', 'fr']) { const h = s[f] || 0; if (h > up[f]) up[f] = h; else if (up[f] > .035 && h < .012) { if (!d.hung) fx(FEET[d.kind === 'snow' ? 'snow' : 'grass'], { v: clamp(up[f] * 4.5, .25, .8) * (act?.name === 'dance' ? .5 : 1), rate: .94 + random() * .14 }); up[f] = 0; } else if (h < .012) up[f] = 0; }
      const by = s.by || 0; if (by > .06) { if (up.by <= 0 && d.v.by > 1.5 && !/dance|change|walk/.test(act?.name || '')) fx('hop', { v: .4, rate: .95 + random() * .1 }); up.by = max(up.by, by); } else if (up.by > 0 && by < .015) { if (up.by > .1 && !/dance|change|walk/.test(act?.name || '')) fx('land', { v: clamp(up.by * 1.6, .15, .6) }); up.by = 0; }
      // stroked, tickled
      if (d.petting > 0 && to.on()) { if (t > pat) { fx('pat1|pat2', { v: .3 + random() * .15, rate: .85 + random() * .25 }); pat = t + .3 + random() * .18; } if (t > hum) { const tickled = d.tickle > t; if (say(tickled ? LAUGH : 'mm1|mm2|mm3', { over: false, v: .9 })) hum = t + (tickled ? 1.25 : 1.75) + random() * .9; } } else if (hum && t > hum) hum = 0;
      if (d.mood === 'ball') { const w = d.bv.y; if (w > .5 && vy < -.15) fx('ball1|ball2', { v: clamp(abs(vy) / 5, .35, .85), pan: side(d.bp.x) }); vy = w; }
      // asleep: a yawn, and then he breathes with a tiny snore
      if (d.mood === 'sleep') { if (!slept) { slept = t; say('yawn', { v: .8 }); breath = t + 5; } else if (t > breath) { say('snore', { v: .42 }); breath = t + 5.46; } } else if (slept) { slept = 0; say('hm|ooh'); }
      if (d.idle !== idle) { idle = d.idle; if (idle && to.visit() && random() < .5) say(one(['la', 'hm', 'mm2', 'ooh']), { v: .7, wait: .5, over: false }); }
      const S = d.sky; if (S && S !== sky) { sky = S; after(S, 'purr', () => { if (d.t - cat > 5) mew('meow1|meow2', .9); fx('purr', { v: .8, long: 2.6, rise: .25, pan: side(S.cat?.at.x) }); }); after(S, 'come', (r, quick) => { if (!quick && random() < .5) mew('meow1|meow2', .8, .7); }); }
      if (S) { const o = S.open > .5 ? 1 : 0; if (o !== umb) { umb = o; if (S.up > .3) fx('umb', { v: o ? 1 : .6, rate: o ? 1 : .85, pan: .2 }); } }
      if (t > airAt || t < airAt - 2) { airAt = t + .6; air(); }
    } };
  after(d, 'step', () => E.step()); return E;
}
