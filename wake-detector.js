// Speaker-enrolled wake phrase matching. This worker never sends audio over the network.
// v2 (2026-12-04): cepstra from the 100-4000 Hz speech band (robust to phone mics and distance), and the
// phrase may follow other words without a pause ("okay, hey Domo"). Profiles from v1 (11 coefficients)
// are not compatible; the app asks to retrain once. Tuned with work/wake-bench (81% vs 41% detected).
'use strict';
const RATE = 16000;
const FFT = 512;
const BANDS = 24;
const COEFFS = 13;
const PROFILE_STEPS = 20;
const MIN_FRAMES = 17;
const MAX_FRAMES = 110;
const TAU = Math.PI * 2;
const VERSION = 2, TOP = .75, SECOND = .70, LEAD_IN = 5; // .75/.70: 8 of 10 real phone tries (was 2), bench 93%
const taper = Float32Array.from({length: FFT}, (_, i) => .54 - .46 * Math.cos(TAU * i / (FFT - 1)));
const cosine = Float32Array.from({length: FFT / 2}, (_, i) => Math.cos(-TAU * i / FFT));
const sine = Float32Array.from({length: FFT / 2}, (_, i) => Math.sin(-TAU * i / FFT));
const reversed = Uint16Array.from({length: FFT}, (_, i) => {
  let out = 0;
  for (let n = FFT; n > 1; n >>= 1, i >>= 1) out = out * 2 + (i & 1);
  return out;
});
const mel = hz => 2595 * Math.log10(1 + hz / 700);
const bandMin = mel(100), bandMax = mel(4000);
const filters = Array.from({length: FFT / 2 + 1}, (_, i) => {
  const x = (mel(i * RATE / FFT) - bandMin) / (bandMax - bandMin) * (BANDS + 1) - 1;
  return [Math.floor(x), x - Math.floor(x)];
});
const dct = Array.from({length: COEFFS}, (_, k) =>
  Float32Array.from({length: BANDS}, (_, i) => Math.cos(Math.PI * (k + 1) * (i + .5) / BANDS)));
const squareSum = values => values.reduce((sum, value) => sum + value * value, 0);

function getFeatures(block, previous) {
  const real = new Float32Array(FFT);
  const imag = new Float32Array(FFT);
  const overlap = FFT - block.length;
  let last = previous?.[previous.length - overlap - 1] || 0;
  for (let i = 0; i < FFT; i++) {
    const sample = i < overlap ? previous?.[block.length - overlap + i] || 0 : block[i - overlap];
    real[reversed[i]] = (sample - .88 * last) * taper[i];
    last = sample;
  }
  for (let span = 2; span <= FFT; span *= 2) {
    const half = span / 2, step = FFT / span;
    for (let left = 0; left < FFT; left += span) {
      for (let i = 0; i < half; i++) {
        const a = left + i, b = a + half;
        const re = real[b] * cosine[i * step] - imag[b] * sine[i * step];
        const im = real[b] * sine[i * step] + imag[b] * cosine[i * step];
        real[b] = real[a] - re;
        imag[b] = imag[a] - im;
        real[a] += re;
        imag[a] += im;
      }
    }
  }
  const logBands = new Float32Array(BANDS);
  for (let i = 0; i <= FFT / 2; i++) {
    const [left, fraction] = filters[i];
    const power = real[i] * real[i] + imag[i] * imag[i];
    if (left >= 0 && left < BANDS) logBands[left] += power * (1 - fraction);
    if (left + 1 >= 0 && left + 1 < BANDS) logBands[left + 1] += power * fraction;
  }
  for (let j = 0; j < BANDS; j++) logBands[j] = Math.log(1e-6 + logBands[j]);
  return dct.map(weights => weights.reduce((sum, weight, i) => sum + weight * logBands[i], 0));
}

const unitVec = v => { const n = Math.sqrt(squareSum(v)) || 1; return v.map(x => x / n); };
function makeProfile(blocks) {
  if (blocks.length < MIN_FRAMES || blocks.length > MAX_FRAMES) return null;
  const raw = blocks.map((block, i) => getFeatures(block, blocks[i - 1]));
  const features = raw.map(unitVec);
  const profile = Array.from({length: PROFILE_STEPS}, (_, i) => Array.from(features[
    Math.round(i * (features.length - 1) / (PROFILE_STEPS - 1))
  ], value => Math.round(value * 1000) / 1000));
  return { version: VERSION, length: blocks.length, profile };
}

function score(features, first, length, template) {
  let total = 0, weakest = 1, section = 0;
  for (let i = 0; i < PROFILE_STEPS; i++) {
    const current = features[first + Math.round(i * (length - 1) / (PROFILE_STEPS - 1))];
    const model = template.profile[i];
    let similarity = 0;
    for (let j = 0; j < COEFFS; j++) similarity += current[j] * model[j];
    total += similarity;
    section += similarity;
    if ((i + 1) % 5 === 0) {
      weakest = Math.min(weakest, section / 5);
      section = 0;
    }
  }
  return .79 * total / PROFILE_STEPS + .21 * weakest;
}

function similarLengths(profiles) {
  return [...new Set(profiles.flatMap(({length}) => [.87, 1, 1.13].map(scale => Math.round(length * scale))))];
}

let previous, profileList = [], lengths = [], frames = [], heard = [], ambient = .003;
let match = null, cooldown = 0;
// diagnostics (off unless the app asks): what the detector thought of each thing that was said
let debug = false, diag = null, quietRun = 0, levelPeak = 0;
function reset() {
  previous = undefined;
  frames = [];
  heard = [];
  match = null;
  cooldown = 0;
  ambient = .003;
}

function analyze(block, frame) {
  const rms = Math.sqrt(squareSum(block) / block.length);
  const gate = Math.max(.008, ambient * 2.8);
  if (rms < gate) ambient += .027 * (rms - ambient);
  heard.push(rms >= gate);
  frames.push(unitVec(getFeatures(block, previous)));
  previous = block;
  if (frames.length > 139) {
    heard.shift();
    frames.shift();
  }
  if (debug) {
    levelPeak = Math.max(levelPeak, rms);
    if (frame % 100 === 0 && !diag) { self.postMessage({ type: 'diag', level: true, peak: levelPeak, ambient, gate }); levelPeak = 0; }
    if (heard[heard.length - 1]) {
      diag = diag || { type: 'diag', peak: 0, top: 0, second: 0, gate, why: '-' };
      diag.peak = Math.max(diag.peak, rms); diag.gate = gate; quietRun = 0;
    } else if (diag && ++quietRun >= 12) { self.postMessage(diag); diag = null; }
  }
  if (!profileList.length || frame < cooldown || frame % 2) return;
  let best = null;
  for (const length of lengths) {
    const first = frames.length - length;
    if (first < 3) continue;
    const blocked = !heard.slice(first, first + 5).some(Boolean) || !heard.slice(-7).some(Boolean) ? 'edges' :
      heard.slice(first - 5 < 0 ? 0 : first - 5, first - 1).filter(Boolean).length > LEAD_IN ? 'lead' :
      heard.slice(first).filter(Boolean).length < length * .48 ? 'quiet' : '';
    if (diag) { // the best-looking window, and why it did not count
      const raw = profileList.map(profile => score(frames, first, length, profile)).sort((a,b) => b - a);
      if (raw[0] * .7 + raw[1] * .3 > diag.top * .7 + diag.second * .3) {
        diag.top = raw[0]; diag.second = raw[1];
        diag.why = blocked || (raw[0] < TOP || raw[1] < SECOND ? 'score' : 'ok');
      }
    }
    if (blocked) continue;
    const scores = profileList.map(profile => score(frames, first, length, profile)).sort((a,b) => b - a);
    if (scores[0] < TOP || scores[1] < SECOND) continue;
    const rank = scores[0] * .7 + scores[1] * .3;
    if (!best || rank > best.rank) best = { frame, rank };
  }
  if (best && (!match || best.rank > match.rank)) match = best;
  if (match && frame >= match.frame + 4) {
    self.postMessage({ type: 'wake', frame: match.frame, floor: ambient, confidence: match.rank });
    cooldown = frame + 75;
    match = null;
  }
}

self.onmessage = ({data}) => {
  if (data.type === 'enroll') self.postMessage({ type:'profile', id: data.id, profile: makeProfile(data.blocks) });
  else if (data.type === 'profiles') {
    profileList = (data.profiles || []).filter(p => p?.version === VERSION);
    lengths = similarLengths(profileList);
    reset();
  } else if (data.type === 'reset') reset();
  else if (data.type === 'debug') { debug = !!data.on; diag = null; }
  else if (data.type === 'frame') analyze(data.block, data.frame);
};
