// Procedural Web Audio sound effects & Chinese Children's Song Jukebox for 棠棠的娃娃屋
// 100% self-contained — zero external audio file dependencies

// Pitch frequency lookup table (Hz) — bright clear octave for kids' songs (C4 .. A5)
const NOTE_HZ = {
  '0': 0,
  '5,': 392.00, // G4
  '6,': 440.00, // A4
  '7,': 493.88, // B4
  '1': 523.25,  // C5
  '2': 587.33,  // D5
  '3': 659.25,  // E5
  '4': 698.46,  // F5
  '5': 783.99,  // G5
  '6': 880.00,  // A5
  '7': 987.77,  // B5
  "1'": 1046.50, // C6
};

// Authentic Chinese Children's Song Library (duration in beats)
// Format: [noteKey, beats, optionalLyricLine, optionalBassNote]
export const KIDS_SONGS = [
  {
    id: 'xiaoluohao',
    icon: '🐚',
    title: '小螺号',
    subtitle: '付林 词曲 · 棠棠最爱',
    bpm: 112,
    notes: [
      // 前奏 (Intro: authentic score Bars 1–4)
      ['6,', 0.25, '🐚 前奏：海边吹起小螺号～', '6,'], ['6,', 0.25], ['6,', 0.25], ['6,', 0.25],
      ['6,', 0.5, null, '3'], ['3', 0.25], ['5', 0.25],
      ['6,', 0.25, null, '6,'], ['3', 0.25], ['3', 0.25], ['3', 0.25],
      ['3', 0.5, null, '3'], ['3', 0.25], ['2', 0.25],
      ['6,', 0.25, null, '5,'], ['2', 0.25], ['2', 0.25], ['2', 0.25],
      ['2', 0.5, null, '5,'], ['1', 0.25], ['6,', 0.25],
      ['1', 0.45, null, '1'], ['0', 0.55], ['1', 0.45, null, '1'], ['0', 0.55],

      // 小螺号，嘀嘀嘀吹，海鸥听了展翅飞 (Bars 5–8)
      ['6,', 0.5, '🐚 小螺号，嘀嘀嘀吹～', '6,'], ['3', 0.5], ['3', 1.0, null, '3'],
      ['6,', 0.5, null, '6,'], ['3', 0.25], ['3', 0.25], ['3', 1.0, null, '3'],
      ['6,', 0.25, '🕊️ 海鸥听了展翅飞～', '6,'], ['3', 0.25], ['3', 0.25], ['3', 0.25],
      ['3', 0.25, null, '3'], ['5', 0.25], ['3', 0.25], ['2', 0.25],
      ['3', 2.0, null, '6,'],

      // 小螺号，嘀嘀嘀吹，浪花听了笑微微 (Bars 9–12)
      ['6,', 0.5, '🐚 小螺号，嘀嘀嘀吹～', '5,'], ['2', 0.5], ['2', 1.0, null, '2'],
      ['6,', 0.5, null, '5,'], ['2', 0.25], ['2', 0.25], ['2', 1.0, null, '2'],
      ['6,', 0.25, '🌊 浪花听了笑微微～', '5,'], ['2', 0.25], ['2', 0.25], ['2', 0.25],
      ['2', 0.5, null, '5,'], ['1', 0.25], ['6,', 0.25],
      ['1', 2.0, null, '1'],

      // 小螺号，嘀嘀嘀吹，声声唤船归啰 (Bars 13–16)
      ['6,', 0.5, '🐚 小螺号，嘀嘀嘀吹～', '6,'], ['3', 0.5], ['3', 1.0, null, '3'],
      ['6,', 0.5, null, '6,'], ['3', 0.25], ['3', 0.25], ['3', 1.0, null, '3'],
      ['6,', 0.5, '⛵ 声声唤船归啰～', '6,'], ['5', 0.5], ['5', 0.5, null, '3'], ['3', 0.25], ['5', 0.25],
      ['6', 0.75, null, '6,'], ['5', 0.25], ['6', 0.25], ['5', 0.25], ['3', 0.5],

      // 小螺号，嘀嘀嘀吹，阿爸听了快快回啰 (Bars 17–20)
      ['6,', 0.5, '🐚 小螺号，嘀嘀嘀吹～', '5,'], ['2', 0.5], ['2', 1.0, null, '2'],
      ['6,', 0.5, null, '5,'], ['2', 0.25], ['2', 0.25], ['2', 1.0, null, '2'],
      ['3', 0.25, '💛 阿爸听了快快回啰！', '5,'], ['3', 0.25], ['2', 0.25], ['3', 0.25],
      ['2', 0.5, null, '5,'], ['1', 0.25], ['6,', 0.25],
      ['1', 0.45, null, '1'], ['0', 0.55], ['1', 0.45, null, '1'], ['0', 0.55],

      // 茫茫的海滩，蓝蓝的海水，吹起了螺号，心里美吔！(Bars 21–32)
      ['6', 1.0, '🏖️ 茫茫的海滩～', '6,'], ['6', 0.75, null, '3'], ['5', 0.25],
      ['3', 0.25, null, '6,'], ['2', 0.25], ['6', 3.5, null, '3'],

      ['6', 1.0, '🌊 蓝蓝的海水～', '1'], ['6', 0.75, null, '5,'], ['5', 0.25],
      ['3', 0.25, null, '1'], ['2', 0.25], ['5', 3.5, null, '5,'],

      ['5', 1.0, '🐚 吹起了螺号～', '6,'], ['5', 0.25], ['6', 0.25], ['5', 0.5, null, '3'],
      ['3', 0.25, null, '6,'], ['2', 0.25], ['3', 3.5, null, '3'],

      ['2', 1.0, '✨ 心里美吔——！', '5,'], ['2', 0.5], ['3', 0.25], ['1', 0.25],
      ['1', 0.25, null, '1'], ['6,', 0.25], ['1', 3.0, null, '1'], ['0', 0.5],
    ],
  },
  {
    id: 'twinkle',
    icon: '⭐',
    title: '小星星',
    subtitle: '一闪一闪亮晶晶',
    bpm: 112,
    notes: [
      ['1', 1, '⭐ 一闪一闪亮晶晶～', '1'], ['1', 1], ['5', 1, null, '1'], ['5', 1],
      ['6', 1, '✨ 满天都是小星星～', '4'], ['6', 1], ['5', 2, null, '1'],
      ['4', 1, '🌙 挂在天空放光明～', '4'], ['4', 1], ['3', 1, null, '1'], ['3', 1],
      ['2', 1, '🌟 好像许多小眼睛～', '5,'], ['2', 1], ['1', 2, null, '1'],
      ['5', 1, '⭐ 一闪一闪亮晶晶～', '1'], ['5', 1], ['4', 1, null, '4'], ['4', 1],
      ['3', 1, '✨ 满天都是小星星～', '1'], ['3', 1], ['2', 2, null, '5,'],
      ['5', 1, '🌙 挂在天空放光明～', '1'], ['5', 1], ['4', 1, null, '4'], ['4', 1],
      ['3', 1, '🌟 好像许多小眼睛～', '1'], ['3', 1], ['2', 2, null, '5,'],
      ['1', 1, '⭐ 一闪一闪亮晶晶～', '1'], ['1', 1], ['5', 1, null, '1'], ['5', 1],
      ['6', 1, '✨ 满天都是小星星～', '4'], ['6', 1], ['5', 2, null, '1'],
      ['4', 1, '💖 晚安宝贝小棠棠～', '4'], ['4', 1], ['3', 1, null, '1'], ['3', 1],
      ['2', 1, null, '5,'], ['2', 1], ['1', 2, null, '1'],
    ],
  },
  {
    id: 'twotigers',
    icon: '🐯',
    title: '两只老虎',
    subtitle: '跑得快 跑得快',
    bpm: 124,
    notes: [
      ['1', 1, '🐯 两只老虎，两只老虎～', '1'], ['2', 1], ['3', 1, null, '5,'], ['1', 1],
      ['1', 1, null, '1'], ['2', 1], ['3', 1, null, '5,'], ['1', 1],
      ['3', 1, '🏃 跑得快，跑得快～', '1'], ['4', 1], ['5', 2, null, '5,'],
      ['3', 1, null, '1'], ['4', 1], ['5', 2, null, '5,'],
      ['5', 0.5, '👂 一只没有耳朵～', '1'], ['6', 0.5], ['5', 0.5], ['4', 0.5], ['3', 1, null, '5,'], ['1', 1],
      ['5', 0.5, '🐾 一只没有尾巴～', '1'], ['6', 0.5], ['5', 0.5], ['4', 0.5], ['3', 1, null, '5,'], ['1', 1],
      ['2', 1, '😆 真奇怪！真奇怪！', '5,'], ['5,', 1], ['1', 2, null, '1'],
      ['2', 1, null, '5,'], ['5,', 1], ['1', 2, null, '1'],
    ],
  },
  {
    id: 'ducks',
    icon: '🦆',
    title: '数鸭子',
    subtitle: '门前大桥下游过一群鸭',
    bpm: 120,
    notes: [
      ['3', 0.5, '🦆 门前大桥下～', '1'], ['5', 0.5], ['5', 0.5], ['3', 0.5], ['5', 1.0, null, '5,'], ['0', 1.0],
      ['6', 0.5, '🌊 游过一群鸭～', '4'], ['5', 0.5], ['3', 0.5], ['2', 0.5], ['1', 1.0, null, '1'], ['0', 1.0],
      ['1', 0.5, '🔢 快来快来数一数～', '1'], ['2', 0.5], ['3', 0.5], ['5', 0.5], ['3', 0.5, null, '5,'], ['2', 0.5], ['1', 1.0],
      ['2', 0.5, '🎉 二四六七八！', '5,'], ['3', 0.5], ['2', 0.5], ['1', 0.5], ['6,', 1.0, null, '5,'], ['5,', 1.0],
      ['3', 0.5, '🦆 嘎嘎嘎嘎～真呀真多呀！', '1'], ['5', 0.5], ['5', 0.5], ['3', 0.5], ['5', 0.5, null, '5,'], ['6', 0.5], ['5', 1.0],
      ['3', 0.5, '✨ 数不清到底多少鸭～', '1'], ['2', 0.5], ['1', 0.5], ['2', 0.5], ['3', 0.5, null, '5,'], ['2', 0.5], ['1', 1.5], ['0', 0.5],
    ],
  },
];

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.waterNode = null;
    this.waterGain = null;
    this.mwHumOsc = null;
    this.mwHumGain = null;

    // Jukebox state
    this.musicTimer = null;
    this.musicPlaying = false;
    this.currentSongIdx = 0;
    this.musicStep = 0;
    this.currentLyric = '';
    this.songListeners = new Set();
  }

  onSongChange(fn) {
    this.songListeners.add(fn);
  }

  emitSongState() {
    const song = KIDS_SONGS[this.currentSongIdx];
    const state = {
      playing: this.musicPlaying,
      songIdx: this.currentSongIdx,
      song,
      lyric: this.currentLyric || `${song.icon} 《${song.title}》 · ${song.subtitle}`,
    };
    this.songListeners.forEach((fn) => fn(state));
  }

  getSongState() {
    const song = KIDS_SONGS[this.currentSongIdx];
    return {
      playing: this.musicPlaying,
      songIdx: this.currentSongIdx,
      song,
      lyric: this.currentLyric || `${song.icon} 《${song.title}》 · ${song.subtitle}`,
    };
  }

  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(m) {
    this.muted = m;
    if (m) {
      this.stopWater();
      this.stopMicrowaveHum();
      this.stopMusicBox();
    }
  }

  playPop(pitch = 520, dur = 0.08, vol = 0.12) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.45, now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  playSwitch(on = true) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(on ? 900 : 620, now);
    osc.frequency.exponentialRampToValueAtTime(on ? 1400 : 380, now + 0.035);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  playChime(notes = [523.25, 659.25, 783.99, 1046.5], step = 0.075, vol = 0.12) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    notes.forEach((freq, i) => {
      const t = now + i * step;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.45);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  playDoor(open = true) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(open ? 180 : 240, now);
    osc.frequency.exponentialRampToValueAtTime(open ? 320 : 110, now + 0.11);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playTvChannel(channel) {
    const ctx = this.ensure();
    if (!ctx) return;
    this.playSwitch(channel > 0);
    if (channel === 1) this.playChime([523, 659, 784], 0.06, 0.09);
    else if (channel === 2) this.playChime([440, 554, 659], 0.06, 0.09);
    else if (channel === 3) this.playChime([587, 740, 880], 0.06, 0.09);
  }

  startWater() {
    const ctx = this.ensure();
    if (!ctx || this.waterNode) return;
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.18) * 0.6;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1450;
    filter.Q.value = 0.85;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.11, ctx.currentTime + 0.25);

    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
    this.waterNode = src;
    this.waterGain = gain;
  }

  stopWater() {
    if (!this.waterNode || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      this.waterGain.gain.cancelScheduledValues(now);
      this.waterGain.gain.setValueAtTime(this.waterGain.gain.value, now);
      this.waterGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      const node = this.waterNode;
      setTimeout(() => { try { node.stop(); } catch {} }, 220);
    } catch {}
    this.waterNode = null;
    this.waterGain = null;
  }

  playMicrowaveBeep() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 1760;
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  startMicrowaveHum() {
    const ctx = this.ensure();
    if (!ctx || this.mwHumOsc) return;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 115;
    osc2.type = 'sine';
    osc2.frequency.value = 230;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;

    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 0.2);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain).connect(ctx.destination);
    osc.start();
    osc2.start();
    this.mwHumOsc = [osc, osc2];
    this.mwHumGain = gain;
  }

  stopMicrowaveHum() {
    if (!this.mwHumOsc || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      this.mwHumGain.gain.cancelScheduledValues(now);
      this.mwHumGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      const oscs = this.mwHumOsc;
      setTimeout(() => { oscs.forEach((o) => { try { o.stop(); } catch {} }); }, 150);
    } catch {}
    this.mwHumOsc = null;
    this.mwHumGain = null;
  }

  playMicrowaveDing() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [2093, 4186, 6279].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const amp = idx === 0 ? 0.22 : idx === 1 ? 0.09 : 0.035;
      gain.gain.setValueAtTime(amp, now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + (idx === 0 ? 1.4 : 0.7));
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.45);
    });
  }

  playToasterPop() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.09);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  playFireWhoosh() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.35), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.sin((i / d.length) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 520;
    const gain = ctx.createGain();
    gain.gain.value = 0.16;
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(now);
  }

  playCuckoo() {
    const ctx = this.ensure();
    if (!ctx) return;
    const notes = [
      { f: 784, t: 0, d: 0.14 },
      { f: 622, t: 0.18, d: 0.22 },
      { f: 784, t: 0.5, d: 0.14 },
      { f: 622, t: 0.68, d: 0.26 },
    ];
    const now = ctx.currentTime;
    notes.forEach((n) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      g.gain.setValueAtTime(0.001, now + n.t);
      g.gain.linearRampToValueAtTime(0.14, now + n.t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.02);
    });
  }

  playAlarmRing() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 8; i++) {
      const t = now + i * 0.075;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = i % 2 === 0 ? 1568 : 1975;
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.07);
    }
  }

  playTrainWhistle() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.24].forEach((offset, idx) => {
      [587.33, 739.99].forEach((f) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = f;
        const dur = idx === 0 ? 0.16 : 0.3;
        g.gain.setValueAtTime(0.001, now + offset);
        g.gain.linearRampToValueAtTime(0.08, now + offset + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
        osc.connect(g).connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + dur + 0.02);
      });
    });
  }

  playMeow() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(540, now);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(490, now + 0.36);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.linearRampToValueAtTime(1750, now + 0.14);
    filter.frequency.linearRampToValueAtTime(900, now + 0.36);
    filter.Q.value = 3.2;

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    osc.connect(filter).connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  playWaterSparkle() {
    this.playChime([523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1318.5], 0.065, 0.09);
  }

  // ==================================================================
  // KIDS SONG JUKEBOX (《小螺号》 + 《小星星》 + 《两只老虎》 + 《数鸭子》)
  // Warm cheerful celesta/flute-bell lead + gentle plucked bass harmony!
  // ==================================================================
  playSong(songIdx = this.currentSongIdx) {
    this.stopMusicBox(true);
    this.currentSongIdx = ((songIdx % KIDS_SONGS.length) + KIDS_SONGS.length) % KIDS_SONGS.length;
    this.musicStep = 0;
    const song = KIDS_SONGS[this.currentSongIdx];
    this.currentLyric = `${song.icon} 《${song.title}》 · ${song.subtitle}`;
    const ctx = this.ensure();
    if (!ctx) return;

    this.musicPlaying = true;
    this.emitSongState();

    const beatMs = (60 / song.bpm) * 1000;

    const scheduleNext = () => {
      if (!this.musicPlaying || this.muted) return;
      const c = this.ensure();
      if (!c) return;
      const activeSong = KIDS_SONGS[this.currentSongIdx];
      const entry = activeSong.notes[this.musicStep % activeSong.notes.length];
      this.musicStep++;

      const [noteKey, beats, lyric, bassKey] = entry;
      const durSec = (beats * beatMs) / 1000;

      if (lyric) {
        this.currentLyric = lyric;
        this.emitSongState();
      }

      const freq = NOTE_HZ[noteKey] || 0;
      const now = c.currentTime;

      if (freq > 0) {
        // Warm bright children's music-box / flute-celesta lead
        const lead = c.createOscillator();
        const harmonic = c.createOscillator();
        const leadGain = c.createGain();
        const harmGain = c.createGain();

        lead.type = activeSong.id === 'xiaoluohao' ? 'triangle' : 'sine';
        lead.frequency.setValueAtTime(freq, now);
        harmonic.type = 'sine';
        harmonic.frequency.setValueAtTime(freq * 2, now);
        harmGain.gain.value = 0.22;

        const peak = activeSong.id === 'xiaoluohao' ? 0.13 : 0.115;
        const release = Math.max(0.16, Math.min(durSec * 1.18, 0.95));
        leadGain.gain.setValueAtTime(0.001, now);
        leadGain.gain.linearRampToValueAtTime(peak, now + 0.015);
        leadGain.gain.exponentialRampToValueAtTime(peak * 0.45, now + Math.max(0.05, durSec * 0.65));
        leadGain.gain.exponentialRampToValueAtTime(0.0008, now + release);

        lead.connect(leadGain);
        harmonic.connect(harmGain).connect(leadGain);
        leadGain.connect(c.destination);
        lead.start(now);
        harmonic.start(now);
        lead.stop(now + release + 0.03);
        harmonic.stop(now + release + 0.03);
      }

      // Soft warm plucked bass / chord root accompaniment
      if (bassKey && NOTE_HZ[bassKey]) {
        const bFreq = NOTE_HZ[bassKey] * 0.5;
        const bass = c.createOscillator();
        const bGain = c.createGain();
        bass.type = 'sine';
        bass.frequency.setValueAtTime(bFreq, now);
        bGain.gain.setValueAtTime(0.001, now);
        bGain.gain.linearRampToValueAtTime(0.055, now + 0.02);
        bGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.42);
        bass.connect(bGain).connect(c.destination);
        bass.start(now);
        bass.stop(now + 0.45);
      }

      this.musicTimer = setTimeout(scheduleNext, Math.max(60, beats * beatMs));
    };

    scheduleNext();
  }

  startMusicBox() {
    if (this.musicPlaying) return;
    this.playSong(this.currentSongIdx);
  }

  nextSong() {
    this.playSong((this.currentSongIdx + 1) % KIDS_SONGS.length);
  }

  stopMusicBox(silentEmit = false) {
    this.musicPlaying = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    if (!silentEmit) this.emitSongState();
  }

  playCelebration() {
    this.playChime([523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98], 0.09, 0.14);
  }
}

export const sound = new SoundEngine();
