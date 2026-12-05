/* Single-stream wake capture. Only the activated command reaches DOMO's existing voice endpoint. */
class DomoLocalWake {
  constructor({state, level, command, error, diag}) {
    this.callbacks = {state, level, command, error, diag};
    this.mode = 'off';
    this.session = null;
  }

  static supported() {
    if (window.DomoAndroid) return true;
    return Boolean(navigator.mediaDevices?.getUserMedia && window.AudioWorkletNode && window.Worker &&
      (window.AudioContext || window.webkitAudioContext));
  }

  setMode(mode) {
    this.mode = mode;
    this.callbacks.state(mode);
  }

  async start(profiles, target = 'standby') {
    this.stop();
    if (!DomoLocalWake.supported()) throw new Error('Local audio unavailable');
    const Audio = window.AudioContext || window.webkitAudioContext;
    const ctx = new Audio();
    const session = {ctx, stream:null, node:null, source:null, worker:null, block:0, ring:[], target, ready:false};
    this.session = session;
    this.setMode('starting');
    try {
      void ctx.resume().catch(() => {});
      if (window.DomoAndroid) {
        const worker = session.worker = new Worker('wake-detector.js');
        worker.onmessage = event => this.onDetector(session, event.data);
        worker.onerror = () => this.fail(session);
        worker.postMessage({type:'profiles', profiles});
        session.stopNative = attachAndroidAudio(block => this.onAudio(session, block), () => this.fail(session));
        session.timeout = setTimeout(() => { if (!session.ready) this.fail(session); }, 45000);
        return true;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {echoCancellation:true, noiseSuppression:true, channelCount:1}
      });
      if (this.session !== session) {
        stream.getTracks().forEach(track => track.stop());
        return false;
      }
      session.stream = stream;
      const worker = session.worker = new Worker('wake-detector.js');
      worker.onmessage = event => this.onDetector(session, event.data);
      worker.onerror = () => this.fail(session);
      worker.postMessage({type:'profiles', profiles});
      await ctx.audioWorklet.addModule('wake-microphone.js');
      if (this.session !== session) return false;
      session.node = new AudioWorkletNode(ctx, 'domo-microphone', {numberOfInputs:1, numberOfOutputs:1, outputChannelCount:[1]});
      session.source = ctx.createMediaStreamSource(stream);
      session.node.port.onmessage = event => this.onAudio(session, event.data);
      session.node.onprocessorerror = () => this.fail(session);
      session.source.connect(session.node);
      session.node.connect(ctx.destination);
      for (const track of stream.getAudioTracks()) {
        track.onended = () => this.fail(session);
      }
      ctx.onstatechange = () => {
        if (this.session !== session || !session.ready || ctx.state === 'running') return;
        this.fail(session);
      };
      // Confirm activity from actual PCM frames, even when the browser resolves resume early.
      session.timeout = setTimeout(() => { if (!session.ready) this.fail(session); }, 3000);
      return true;
    } catch (error) {
      if (this.session === session) this.stop();
      else return false;
      throw error;
    }
  }

  stop() {
    const session = this.session;
    if (!session) return;
    this.session = null;
    clearTimeout(session.timeout);
    clearTimeout(session.enrollment?.timer);
    session.enrollment?.resolve(null);
    session.stopNative?.();
    session.node?.port.close();
    session.node?.disconnect();
    session.source?.disconnect();
    session.stream?.getTracks().forEach(track => track.stop());
    session.worker?.terminate();
    session.ctx.close().catch(() => {});
    this.setMode('off');
  }

  fail(session) {
    if (this.session !== session) return;
    this.stop();
    this.callbacks.error();
  }

  train() {
    const session = this.session;
    if (!session?.ready || this.mode !== 'training' || session.enrollment) return Promise.resolve(null);
    return new Promise(resolve => {
      const enrollment = {id: session.block, blocks:[], spoken:0, quiet:0, resolve, done:false};
      const timer = setTimeout(() => this.finishEnrollment(session, enrollment), 4600);
      session.enrollment = {...enrollment, timer};
    });
  }

  finishEnrollment(session, expected) {
    const enrollment = session.enrollment;
    if (this.session !== session || !enrollment || enrollment.id !== expected.id || enrollment.done) return;
    const blocks = enrollment.blocks.slice(0, enrollment.spoken);
    enrollment.done = true;
    clearTimeout(enrollment.timer);
    if (blocks.length < 17 || blocks.length > 110) {
      session.enrollment = null;
      enrollment.resolve(null);
      return;
    }
    session.worker.postMessage({type:'enroll', id:enrollment.id, blocks});
  }

  capture(manual = false, frame = this.session?.block, floor = .003, triggered = !manual) {
    const session = this.session;
    if (!session?.ready || this.mode !== 'standby') return false;
    const command = {from:frame, blocks:[], speech:0, lastSpeech:frame, manual, floor};
    session.command = command;
    this.setMode('recording');
    // Keep the end of the wake phrase and any command frames that arrived before the detector responded.
    if (triggered) session.ring.filter(item => item.index > frame - 12).forEach(item => this.saveCommandFrame(command, item));
    session.ring = [];
    return true;
  }

  finishCommand(send = true) {
    const session = this.session, command = session?.command;
    if (!command) return false;
    session.command = null;
    const hasCommand = command.manual ? command.blocks.length >= 25 : command.speech >= 5;
    if (!send || !hasCommand) {
      this.rearm(session);
      return false;
    }
    this.setMode('processing');
    Promise.resolve().then(() => {
      if (this.session === session) return this.callbacks.command(command.blocks);
    }).catch(() => {}).finally(() => {
      if (this.session === session) this.rearm(session);
    });
    return true;
  }

  rearm(session) {
    if (session.target === 'manual' || session.target === 'handsfree') { this.stop(); return; }
    session.ring = [];
    session.firstWakeFrame = session.block + 5;
    session.worker.postMessage({type:'reset'});
    this.setMode('standby');
  }

  onDetector(session, msg) {
    if (this.session !== session) return;
    if (msg.type === 'wake' && this.mode === 'standby' && msg.frame >= Math.max(session.block - 65, session.firstWakeFrame || 0)) {
      this.capture(false, msg.frame, msg.floor);
    } else if (msg.type === 'diag' && msg.ready) {
      session.modelReady = true;
      this.callbacks.state(this.mode);
    } else if (msg.type === 'diag') {
      this.callbacks.diag?.(msg);
    } else if (msg.type === 'profile' && session.enrollment?.id === msg.id) {
      const {resolve} = session.enrollment;
      session.enrollment = null;
      resolve(msg.profile);
    }
  }

  saveCommandFrame(command, item) {
    command.blocks.push(item.block);
    if (item.rms < Math.max(.008, command.floor * 2.9)) return;
    const after = item.index - command.from;
    // Still talking as DOMO wakes ("Hello Domo turn on..."): that is the command. Otherwise the next 0.8 s
    // is our own wake chime coming back through the mic (heard at +5..+38 frames on a phone), not speech.
    if (after > 0 && after <= 4) command.flowing = true;
    if (after <= 7 || (!command.flowing && !command.manual && after <= 40)) return;
    command.lastSpeech = item.index;
    command.speech++;
  }

  onAudio(session, block) {
    if (this.session !== session) return;
    if (!session.ready) {
      session.ready = true;
      clearTimeout(session.timeout);
      if (session.target === 'manual' || session.target === 'handsfree') {
        this.mode = 'standby';
        this.capture(session.target === 'manual', session.block, .003, false);
      } else this.setMode(session.target);
    }
    const index = ++session.block;
    const rms = Math.sqrt(block.reduce((total, sample) => total + sample * sample, 0) / block.length);
    const item = {index, block, rms};
    if (this.mode === 'standby') {
      session.ring.push(item);
      if (session.ring.length > 110) session.ring.shift();
      session.worker.postMessage({type:'frame', frame:index, block});
    } else if (this.mode === 'training') {
      const enrollment = session.enrollment;
      if (!enrollment || enrollment.done) return;
      const loud = rms >= .009;
      if (!enrollment.blocks.length && !loud) return;
      enrollment.blocks.push(block);
      if (loud) {
        enrollment.quiet = 0;
        enrollment.spoken = enrollment.blocks.length;
      } else if (++enrollment.quiet >= 19) {
        if (enrollment.spoken >= 17) this.finishEnrollment(session, enrollment);
        else { enrollment.blocks = []; enrollment.spoken = 0; }
      }
      if (enrollment.blocks.length > 130) this.finishEnrollment(session, enrollment);
    } else if (this.mode === 'recording') {
      const command = session.command;
      this.saveCommandFrame(command, item);
      const elapsed = index - command.from;
      if (elapsed % 5 === 0) this.callbacks.level(rms, elapsed * .02);
      if (command.manual) {
        if (elapsed >= 4500) this.finishCommand();
      } else if ((command.speech >= 5 && index - command.lastSpeech >= 52) || elapsed >= 1100) {
        this.finishCommand();
      } else if (command.speech < 5 && elapsed >= 235) {
        this.finishCommand(false);
      }
    }
  }
}
window.DomoLocalWake = DomoLocalWake;
