// Keep capture and resampling off the UI thread. The graph's output remains silent.
class DomoMicrophone extends AudioWorkletProcessor {
  constructor() {
    super();
    this.block = new Float32Array(320);
    this.offset = 0;
    this.phase = 0;
    this.sum = 0;
    this.count = 0;
  }

  process(inputs) {
    const mono = inputs[0]?.[0];
    if (!mono) return true;
    for (const sample of mono) {
      this.phase += 16000;
      this.sum += sample;
      this.count++;
      if (this.phase < sampleRate) continue;
      this.phase -= sampleRate;
      this.block[this.offset++] = this.sum / this.count;
      this.sum = this.count = 0;
      if (this.offset !== this.block.length) continue;
      this.port.postMessage(this.block, [this.block.buffer]);
      this.block = new Float32Array(320);
      this.offset = 0;
    }
    return true;
  }
}

registerProcessor('domo-microphone', DomoMicrophone);
