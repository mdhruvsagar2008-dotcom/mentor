// Procedural Web Audio API Ferrari Engine Synthesizer (V6 / V8 / V12 profiles)

class FerrariEngineAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.osc1 = null;
    this.osc2 = null;
    this.osc3 = null;
    this.subOsc = null;
    this.filter = null;
    this.isRunning = false;
    this.currentRpm = 1100;
    this.engineNote = 'V8';
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0;

    // Warm exhaust lowpass + resonant growl
    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 320;
    this.filter.Q.value = 3.2;

    // Soft wave shaper for harmonic richness
    const shaper = this.ctx.createWaveShaper();
    shaper.curve = this.makeDistortionCurve(18);
    shaper.oversample = '2x';

    this.osc1 = this.ctx.createOscillator();
    this.osc2 = this.ctx.createOscillator();
    this.osc3 = this.ctx.createOscillator();
    this.subOsc = this.ctx.createOscillator();

    this.osc1.type = 'sawtooth';
    this.osc2.type = 'triangle';
    this.osc3.type = 'sawtooth';
    this.subOsc.type = 'sine';

    const g1 = this.ctx.createGain();
    const g2 = this.ctx.createGain();
    const g3 = this.ctx.createGain();
    const gSub = this.ctx.createGain();

    g1.gain.value = 0.42;
    g2.gain.value = 0.35;
    g3.gain.value = 0.25;
    gSub.gain.value = 0.45;

    this.osc1.connect(g1);
    this.osc2.connect(g2);
    this.osc3.connect(g3);
    this.subOsc.connect(gSub);

    g1.connect(shaper);
    g2.connect(shaper);
    g3.connect(shaper);
    gSub.connect(this.filter);

    shaper.connect(this.filter);
    this.filter.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this.osc1.start();
    this.osc2.start();
    this.osc3.start();
    this.subOsc.start();
  }

  makeDistortionCurve(amount) {
    const samples = 256;
    const curve = new Float32Array(samples);
    const deg = Math.PI / 180;
    for (let i = 0; i < samples; ++i) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  start(engineNote = 'V8', idleRpm = 1150) {
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.engineNote = engineNote;
    this.isRunning = true;

    const now = this.ctx.currentTime;
    // Ignition bark spike
    this.setRpm(idleRpm * 2.4);
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(0.01, now);
    this.masterGain.gain.linearRampToValueAtTime(0.18, now + 0.08);
    this.masterGain.gain.exponentialRampToValueAtTime(0.09, now + 0.55);

    setTimeout(() => {
      if (this.isRunning) {
        this.setRpm(idleRpm);
      }
    }, 280);
  }

  stop() {
    if (!this.ctx || !this.masterGain) return;
    this.isRunning = false;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    setTimeout(() => {
      if (!this.isRunning && this.masterGain) {
        this.masterGain.gain.value = 0;
      }
    }, 380);
  }

  setProfile(engineNote) {
    this.engineNote = engineNote;
    if (this.isRunning) {
      this.setRpm(this.currentRpm);
    }
  }

  setRpm(rpm) {
    this.currentRpm = rpm;
    if (!this.ctx || !this.isRunning) return;

    const now = this.ctx.currentTime;
    // Firing frequency multiplier based on cylinder layout
    // V12 screams higher harmonically, V8 has flat-plane crispness, V6 has deep 120° bark
    const harmonicMult =
      this.engineNote === 'V12' ? 6 / 60 : this.engineNote === 'V8' ? 4 / 60 : 3 / 60;
    const baseFreq = Math.max(24, rpm * harmonicMult);

    this.osc1.frequency.setTargetAtTime(baseFreq, now, 0.045);
    this.osc2.frequency.setTargetAtTime(baseFreq * 1.5, now, 0.045);
    this.osc3.frequency.setTargetAtTime(baseFreq * (this.engineNote === 'V12' ? 2.0 : 1.98), now, 0.045);
    this.subOsc.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.045);

    const filterFreq = Math.min(2600, 180 + (rpm / 9000) * 2100);
    this.filter.frequency.setTargetAtTime(filterFreq, now, 0.05);

    const vol = Math.min(0.24, 0.075 + (rpm / 9500) * 0.14);
    this.masterGain.gain.setTargetAtTime(vol, now, 0.05);
  }
}

export const engineAudio = new FerrariEngineAudio();
