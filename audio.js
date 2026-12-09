/**
 * AURA 4 — Web Audio API 渐进式环境声场与 30 秒同步演出音效引擎
 * 1. 日常滚动：温柔助眠雨声（粉红噪声）+ 暖音泛音 -> 低频房间嗡鸣与微弱失谐
 * 2. 30 秒同步演出：克制的同步故障信号/磁带抖动 -> 骤停死寂
 * 3. 晚安模式新界面：极其空灵温柔的纯白疗愈长音（反差感拉满）
 * 全程音量严格控制，无任何刺耳突脸音效。
 */
class AuraSoundscape {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.mode = "idle"; // idle | scroll | glitch | silence | goodnight
    this.dread = 0;

    this.masterGain = null;
    this.rainGain = null;
    this.rainFilter = null;
    this.padGain = null;
    this.padOsc1 = null;
    this.padOsc2 = null;
    this.humGain = null;
    this.humOsc = null;
    this.subOsc = null;

    // 30 秒故障同步演出节点
    this.glitchGain = null;
    this.glitchNodes = [];
    this.glitchTimer = null;

    // 晚安模式空灵疗愈长音节点
    this.gnGain = null;
    this.gnNodes = [];
    this.gnBreathTimer = null;
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0001;
    this.masterGain.connect(this.ctx.destination);

    // 1. 粉红噪声缓冲（助眠雨声 / 后期变闷沉底噪）
    const bufferSize = this.ctx.sampleRate * 4;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
      b6 = white * 0.115926;
    }

    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    this.rainFilter = this.ctx.createBiquadFilter();
    this.rainFilter.type = "lowpass";
    this.rainFilter.frequency.value = 1100;
    this.rainFilter.Q.value = 0.7;

    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.55;

    noiseSource.connect(this.rainFilter);
    this.rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.masterGain);
    noiseSource.start();

    // 2. 温暖助眠正弦泛音
    this.padGain = this.ctx.createGain();
    this.padGain.gain.value = 0.06;
    this.padGain.connect(this.masterGain);

    this.padOsc1 = this.ctx.createOscillator();
    this.padOsc1.type = "sine";
    this.padOsc1.frequency.value = 174.61;

    this.padOsc2 = this.ctx.createOscillator();
    this.padOsc2.type = "sine";
    this.padOsc2.frequency.value = 261.63;

    this.padOsc1.connect(this.padGain);
    this.padOsc2.connect(this.padGain);
    this.padOsc1.start();
    this.padOsc2.start();

    // 3. 深夜低频房间嗡鸣
    this.humGain = this.ctx.createGain();
    this.humGain.gain.value = 0.0001;
    this.humGain.connect(this.masterGain);

    this.humOsc = this.ctx.createOscillator();
    this.humOsc.type = "sine";
    this.humOsc.frequency.value = 55;

    this.subOsc = this.ctx.createOscillator();
    this.subOsc.type = "triangle";
    this.subOsc.frequency.value = 55.55;

    const humFilter = this.ctx.createBiquadFilter();
    humFilter.type = "lowpass";
    humFilter.frequency.value = 120;

    this.humOsc.connect(humFilter);
    this.subOsc.connect(humFilter);
    humFilter.connect(this.humGain);
    this.humOsc.start();
    this.subOsc.start();
  }

  ensureReady() {
    if (!this.ctx) this.init();
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  toggle() {
    this.ensureReady();
    const now = this.ctx.currentTime;
    if (this.isPlaying && this.mode === "scroll") {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.35);
      this.isPlaying = false;
      this.mode = "idle";
    } else {
      this.stopSpecialModes();
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.32, now, 0.5);
      this.isPlaying = true;
      this.mode = "scroll";
      this.setDread(this.dread);
    }
    return this.isPlaying;
  }

  setDread(level) {
    this.dread = Math.max(0, Math.min(1, level));
    if (!this.ctx || this.mode !== "scroll") return;

    const now = this.ctx.currentTime;
    const d = this.dread;
    this.rainFilter.frequency.setTargetAtTime(1100 - d * 760, now, 0.4);
    this.rainGain.gain.setTargetAtTime(0.55 - d * 0.2, now, 0.4);

    const detuneAmount = d > 0.35 ? (d - 0.35) * -38 : 0;
    this.padOsc2.detune.setTargetAtTime(detuneAmount, now, 0.5);
    this.padGain.gain.setTargetAtTime(0.06 - d * 0.025, now, 0.5);

    const targetHum = d > 0.4 ? ((d - 0.4) / 0.6) * 0.22 : 0.0001;
    this.humGain.gain.setTargetAtTime(targetHum, now, 0.6);
  }

  stopSpecialModes() {
    if (this.glitchTimer) {
      clearInterval(this.glitchTimer);
      this.glitchTimer = null;
    }
    if (this.gnBreathTimer) {
      clearInterval(this.gnBreathTimer);
      this.gnBreathTimer = null;
    }
    this.glitchNodes.forEach((n) => {
      try { n.stop(); } catch (_) {}
      try { n.disconnect(); } catch (_) {}
    });
    this.glitchNodes = [];

    this.gnNodes.forEach((n) => {
      try { n.stop(); } catch (_) {}
      try { n.disconnect(); } catch (_) {}
    });
    this.gnNodes = [];
  }

  /**
   * 拒绝协议时的窒息级低频压迫演出音效（重门落锁撞击 + 2.6 秒失谐低频共振 + 轻微电流过载）
   */
  playRefusalPulse() {
    this.ensureReady();
    const now = this.ctx.currentTime;

    // 1. 重门落锁式次低频重击
    const slam = this.ctx.createOscillator();
    const slamGain = this.ctx.createGain();
    slam.type = "sine";
    slam.frequency.setValueAtTime(105, now);
    slam.frequency.exponentialRampToValueAtTime(26, now + 0.55);
    slamGain.gain.setValueAtTime(0.0001, now);
    slamGain.gain.linearRampToValueAtTime(0.36, now + 0.025);
    slamGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    slam.connect(slamGain);
    slamGain.connect(this.ctx.destination);
    slam.start(now);
    slam.stop(now + 0.95);

    // 2. 持续 2.6 秒的强烈失谐低频共振（46Hz + 48.8Hz 窒息拍频）
    const droneFilter = this.ctx.createBiquadFilter();
    droneFilter.type = "lowpass";
    droneFilter.frequency.setValueAtTime(260, now);
    droneFilter.frequency.exponentialRampToValueAtTime(95, now + 2.6);

    const droneGain = this.ctx.createGain();
    droneGain.gain.setValueAtTime(0.0001, now);
    droneGain.gain.linearRampToValueAtTime(0.18, now + 0.14);
    droneGain.gain.setValueAtTime(0.16, now + 1.8);
    droneGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

    const d1 = this.ctx.createOscillator();
    const d2 = this.ctx.createOscillator();
    d1.type = "sawtooth";
    d2.type = "sawtooth";
    d1.frequency.value = 46;
    d2.frequency.value = 48.8;

    d1.connect(droneFilter);
    d2.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(this.ctx.destination);
    d1.start(now);
    d2.start(now);
    d1.stop(now + 2.85);
    d2.stop(now + 2.85);

    // 3. 短促模拟电流撕裂噪声
    const len = Math.floor(this.ctx.sampleRate * 0.45);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.45)) * 0.25;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 420;
    bp.Q.value = 1.6;
    const nGain = this.ctx.createGain();
    nGain.gain.value = 0.24;
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.ctx.destination);
    noise.start(now + 0.03);
  }

  /**
   * 30 秒同步故障演出声场（克制低频电流 + 轻微磁带抖动，无突脸刺耳声）
   */
  startGlitchSequence() {
    this.ensureReady();
    this.stopSpecialModes();
    this.mode = "glitch";
    this.isPlaying = true;

    const now = this.ctx.currentTime;
    // 压低原滚动声场，保留极微弱闷底噪
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.14, now, 0.3);
    this.rainFilter.frequency.setTargetAtTime(280, now, 0.3);
    this.humGain.gain.setTargetAtTime(0.28, now, 0.3);

    this.glitchGain = this.ctx.createGain();
    this.glitchGain.gain.value = 0.0001;
    this.glitchGain.connect(this.ctx.destination);
    this.glitchGain.gain.setTargetAtTime(0.12, now, 0.6);

    // 模拟低沉同步载波（轻微失谐双锯齿经强低通滤波）
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 340;
    filter.Q.value = 3.2;
    filter.connect(this.glitchGain);

    const oscA = this.ctx.createOscillator();
    oscA.type = "sawtooth";
    oscA.frequency.value = 64;

    const oscB = this.ctx.createOscillator();
    oscB.type = "triangle";
    oscB.frequency.value = 65.8;

    oscA.connect(filter);
    oscB.connect(filter);
    oscA.start();
    oscB.start();
    this.glitchNodes.push(oscA, oscB, filter, this.glitchGain);

    // 间歇极轻微的数据脉冲滴答声（模拟信号校准）
    this.glitchTimer = setInterval(() => {
      if (!this.ctx || this.mode !== "glitch") return;
      const t = this.ctx.currentTime;
      const ping = this.ctx.createOscillator();
      const pingGain = this.ctx.createGain();
      ping.type = "sine";
      const freqs = [440, 520, 392, 290, 610];
      ping.frequency.value = freqs[Math.floor(Math.random() * freqs.length)];
      pingGain.gain.setValueAtTime(0.0001, t);
      pingGain.gain.linearRampToValueAtTime(0.028, t + 0.015);
      pingGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      ping.connect(pingGain);
      pingGain.connect(this.ctx.destination);
      ping.start(t);
      ping.stop(t + 0.16);

      // 轻微抖动滤波器频率
      filter.frequency.setTargetAtTime(220 + Math.random() * 480, t, 0.15);
    }, 650);
  }

  /**
   * 骤停归于死寂（第 25s 左右的震撼留白）
   */
  silenceAll() {
    if (!this.ctx) return;
    this.mode = "silence";
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.0001, now, 0.08);
    if (this.glitchGain) {
      this.glitchGain.gain.cancelScheduledValues(now);
      this.glitchGain.gain.setTargetAtTime(0.0001, now, 0.08);
    }
    setTimeout(() => {
      if (this.mode === "silence") this.stopSpecialModes();
    }, 350);
  }

  /**
   * 晚安模式：极其空灵温柔的纯白疗愈长音（大调和弦缓慢呼吸）
   */
  startGoodnightAmbient() {
    this.ensureReady();
    this.stopSpecialModes();
    this.mode = "goodnight";
    this.isPlaying = true;

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.0001, now, 0.4);

    this.gnGain = this.ctx.createGain();
    this.gnGain.gain.setValueAtTime(0.0001, now);
    this.gnGain.gain.linearRampToValueAtTime(0.09, now + 2.8);
    this.gnGain.connect(this.ctx.destination);

    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 920;
    lowpass.connect(this.gnGain);

    // 温柔空灵的 Cmaj9 泛音长音（C4, G4, B4, D5）
    const notes = [261.63, 392.0, 493.88, 587.33];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      noteGain.gain.value = idx === 0 ? 0.35 : 0.16;
      osc.connect(noteGain);
      noteGain.connect(lowpass);
      osc.start();
      this.gnNodes.push(osc, noteGain);
    });
    this.gnNodes.push(lowpass, this.gnGain);

    // 与呼吸圆环同频的极轻柔音量起伏（每 8 秒一呼吸）
    let phase = 0;
    this.gnBreathTimer = setInterval(() => {
      if (!this.ctx || this.mode !== "goodnight") return;
      phase = (phase + 1) % 2;
      const t = this.ctx.currentTime;
      const target = phase === 0 ? 0.105 : 0.055;
      this.gnGain.gain.setTargetAtTime(target, t, 1.8);
    }, 4000);
  }
}

window.auraSoundscape = new AuraSoundscape();
