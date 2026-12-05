// "Hello Domo" wake word: a small neural model trained on synthetic voices (openWakeWord), run on the phone.
// v3 (2026-12-05): replaces per-user voice samples, so nobody has to train it. Audio never leaves this worker.
// Streaming port of openwakeword.Model.predict: 80 ms chunks -> mel frames -> 96-d embeddings -> 16-step head.
'use strict';
const HOSTED = 'https://nikolsword.github.io/Domo/wake/';
// The Android app serves its own files from appassets; the big model files stay on the website (and in its cache).
const BASE = /appassets\.androidplatform\.net$/.test(self.location.hostname) ? HOSTED : new URL('wake/', self.location.href).href;
const CHUNK = 1280, CONTEXT = 480, MEL_KEEP = 970, EMB_FRAMES = 76, STEPS = 16;
const THRESHOLD = .7, COOLDOWN = 25, WARMUP = 16; // 25 x 80 ms = 2 s; the head needs 16 real steps first

let rt = null, mel = null, emb = null, head = null, ready = false, failed = false, debug = false;
let raw = new Float32Array(0), pending = [], pendingLen = 0, chunks = 0, quietUntil = 0, ambient = .003;
let melRows = [], feats = [], busy = Promise.resolve(), lastFrame = 0;

function reset(quiet = WARMUP) {
  quietUntil = chunks + quiet;
}

async function load() {
  try {
    importScripts(BASE + 'ort.wasm.min.js');
    rt = self.ort;
    rt.env.wasm.wasmPaths = BASE;
    rt.env.wasm.numThreads = 1; // no cross-origin isolation on GitHub Pages or in the app's WebView
    const opts = {executionProviders: ['wasm'], graphOptimizationLevel: 'all'};
    [mel, emb, head] = await Promise.all(['melspectrogram', 'embedding_model', 'hello_domo']
      .map(name => rt.InferenceSession.create(BASE + name + '.onnx', opts)));
    melRows = Array.from({length: EMB_FRAMES}, () => new Float32Array(32).fill(1));
    ready = true;
    self.postMessage({type: 'diag', ready: true});
  } catch (error) {
    failed = true;
    // Surface as a worker error so the app shows "Wake mic paused" and retries once.
    setTimeout(() => { throw error; });
  }
}

async function step(frame) {
  // 1. Mel frames for this chunk, with 480 samples of left context, as openWakeWord does.
  const take = raw.subarray(Math.max(0, raw.length - CHUNK - CONTEXT));
  const melOut = await mel.run({[mel.inputNames[0]]: new rt.Tensor('float32', Float32Array.from(take), [1, take.length])});
  const spec = melOut[mel.outputNames[0]].data, rows = spec.length / 32;
  for (let r = 0; r < rows; r++) melRows.push(spec.slice(r * 32, r * 32 + 32).map(v => v / 10 + 2));
  if (melRows.length > MEL_KEEP) melRows = melRows.slice(-MEL_KEEP);
  // 2. One embedding from the last 76 mel frames.
  const window = new Float32Array(EMB_FRAMES * 32);
  melRows.slice(-EMB_FRAMES).forEach((row, i) => window.set(row, i * 32));
  const embOut = await emb.run({[emb.inputNames[0]]: new rt.Tensor('float32', window, [1, EMB_FRAMES, 32, 1])});
  feats.push(Float32Array.from(embOut[emb.outputNames[0]].data));
  if (feats.length > STEPS) feats.shift();
  if (feats.length < STEPS) return;
  // 3. The wake-word head over the last 16 embeddings (1.28 s).
  const input = new Float32Array(STEPS * 96);
  feats.forEach((f, i) => input.set(f, i * 96));
  const out = await head.run({[head.inputNames[0]]: new rt.Tensor('float32', input, [1, STEPS, 96])});
  const score = out[head.outputNames[0]].data[0];
  if (debug) self.postMessage({type: 'score', frame, chunk: chunks, score});
  if (chunks < quietUntil || score < THRESHOLD) return;
  reset(COOLDOWN);
  self.postMessage({type: 'wake', frame, floor: ambient, confidence: score});
}

function onFrame(block, frame) {
  lastFrame = frame;
  let energy = 0;
  for (let i = 0; i < block.length; i++) energy += block[i] * block[i];
  const rms = Math.sqrt(energy / block.length);
  // A slow estimate of the room's noise floor; the app uses it to tell the command from silence.
  ambient = rms < ambient ? ambient * .9 + rms * .1 : ambient * .995 + Math.min(rms, ambient * 3) * .005;
  if (!ready) return;
  const scaled = new Float32Array(block.length);
  for (let i = 0; i < block.length; i++) scaled[i] = Math.max(-32768, Math.min(32767, block[i] * 32767));
  pending.push(scaled);
  pendingLen += scaled.length;
  while (pendingLen >= CHUNK) {
    const all = new Float32Array(pendingLen);
    let at = 0;
    for (const part of pending) { all.set(part, at); at += part.length; }
    const chunk = all.subarray(0, CHUNK);
    pending = [all.slice(CHUNK)]; pendingLen -= CHUNK;
    const next = new Float32Array(Math.min(raw.length + CHUNK, CHUNK + CONTEXT));
    next.set(raw.subarray(raw.length - (next.length - CHUNK)));
    next.set(chunk, next.length - CHUNK);
    raw = next;
    chunks++;
    const at80 = frame;
    busy = busy.then(() => step(at80)).catch(error => { if (!failed) { failed = true; setTimeout(() => { throw error; }); } });
  }
}

self.onmessage = ({data}) => {
  if (data.type === 'frame') onFrame(data.block, data.frame);
  else if (data.type === 'reset') reset();
  else if (data.type === 'debug') debug = !!data.on;
  else if (data.type === 'clear') { raw = new Float32Array(0); pending = []; pendingLen = 0; feats = []; melRows = melRows.slice(0, 0).concat(Array.from({length: EMB_FRAMES}, () => new Float32Array(32).fill(1))); chunks = 0; reset(0); }
  else if (data.type === 'enroll') self.postMessage({type: 'profile', id: data.id, profile: null}); // no training needed
  // 'profiles' from older pages: ignored
};

reset(24);
load();
