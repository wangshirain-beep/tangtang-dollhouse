// Procedural Web Audio sound engine + Kids Jukebox (《小螺号》 + 4 classics) for 棠棠的娃娃屋 2代
// Zero external audio files — 100% offline & self-contained

const NOTE_HZ = {
  '0': 0,
  '5,': 392.00,
  '6,': 440.00,
  '7,': 493.88,
  '1': 523.25,
  '2': 587.33,
  '3': 659.25,
  '4': 698.46,
  '5': 783.99,
  '6': 880.00,
  '7': 987.77,
  "1'": 1046.50,
};

export const KIDS_SONGS2 = [
  {
    id: 'xiaoluohao',
    icon: '🐚',
    title: '小螺号',
    subtitle: '付林 词曲 · 棠棠最爱',
    bpm: 112,
    notes: [
      ['6,', 0.25, '🐚 前奏：海边吹起小螺号～', '6,'], ['6,', 0.25], ['6,', 0.25], ['6,', 0.25],
      ['6,', 0.5, null, '3'], ['3', 0.25], ['5', 0.25],
      ['6,', 0.25, null, '6,'], ['3', 0.25], ['3', 0.25], ['3', 0.25],
      ['3', 0.5, null, '3'], ['3', 0.25], ['2', 0.25],
      ['6,', 0.25, null, '5,'], ['2', 0.25], ['2', 0.25], ['2', 0.25],
      ['2', 0.5, null, '5,'], ['1', 0.25], ['6,', 0.25],
      ['1', 0.45, null, '1'], ['0', 0.55], ['1', 0.45, null, '1'], ['0', 0.55],

      ['6,', 0.5, '🐚 小螺号，嘀嘀嘀吹～', '6,'], ['3', 0.5], ['3', 1.0, null, '3'],
      ['6,', 0.5, null, '6,'], ['3', 0.25], ['3', 0.25], ['3', 1.0, null, '3'],
      ['6,', 0.25, '🕊️ 海鸥听了展翅飞～', '6,'], ['3', 0.25], ['3', 0.25], ['3', 0.25],
      ['3', 0.25, null, '3'], ['5', 0.25], ['3', 0.25], ['2', 0.25],
      ['3', 2.0, null, '6,'],

      ['6,', 0.5, '🐚 小螺号，嘀嘀嘀吹～', '5,'], ['2', 0.5], ['2', 1.0, null, '2'],
      ['6,', 0.5, null, '5,'], ['2', 0.25], ['2', 0.25], ['2', 1.0, null, '2'],
      ['6,', 0.25, '🌊 浪花听了笑微微～', '5,'], ['2', 0.25], ['2', 0.25], ['2', 0.25],
      ['2', 0.5, null, '5,'], ['1', 0.25], ['6,', 0.25],
      ['1', 2.0, null, '1'],

      ['6,', 0.5, '🐚 小螺号，嘀嘀嘀吹～', '6,'], ['3', 0.5], ['3', 1.0, null, '3'],
      ['6,', 0.5, null, '6,'], ['3', 0.25], ['3', 0.25], ['3', 1.0, null, '3'],
      ['6,', 0.5, '⛵ 声声唤船归啰～', '6,'], ['5', 0.5], ['5', 0.5, null, '3'], ['3', 0.25], ['5', 0.25],
      ['6', 0.75, null, '6,'], ['5', 0.25], ['6', 0.25], ['5', 0.25], ['3', 0.5],

      ['6,', 0.5, '🐚 小螺号，嘀嘀嘀吹～', '5,'], ['2', 0.5], ['2', 1.0, null, '2'],
      ['6,', 0.5, null, '5,'], ['2', 0.25], ['2', 0.25], ['2', 1.0, null, '2'],
      ['3', 0.25, '💛 阿爸听了快快回啰！', '5,'], ['3', 0.25], ['2', 0.25], ['3', 0.25],
      ['2', 0.5, null, '5,'], ['1', 0.25], ['6,', 0.25],
      ['1', 0.45, null, '1'], ['0', 0.55], ['1', 0.45, null, '1'], ['0', 0.55],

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
    id: 'xiaomaolv',
    icon: '🐴',
    title: '小毛驴',
    subtitle: '我有一只小毛驴从来也不骑',
    bpm: 128,
    notes: [
      ['1', 0.5, '🐴 我有一只小毛驴～', '1'], ['1', 0.5], ['1', 0.5], ['3', 0.5],
      ['5', 0.5, null, '1'], ['5', 0.5], ['5', 0.5], ['5', 0.5],
      ['6', 0.5, '😄 我从来也不骑～', '4'], ['6', 0.5], ['6', 0.5], ["1'", 0.5],
      ['5', 1.5, null, '1'], ['0', 0.5],
      ['4', 0.5, '🌞 有一天我心血来潮～', '4'], ['4', 0.5], ['4', 0.5], ['6', 0.5],
      ['3', 0.5, null, '1'], ['3', 0.5], ['3', 1.0],
      ['2', 0.5, '🛒 骑着去赶集～', '5,'], ['2', 0.5], ['2', 0.5], ['3', 0.5],
      ['1', 1.5, null, '1'], ['0', 0.5],
      ['1', 0.5, '🎉 我手里拿着小皮鞭～', '1'], ['1', 0.5], ['1', 0.5], ['3', 0.5],
      ['5', 0.5, null, '1'], ['5', 0.5], ['5', 0.5], ['5', 0.5],
      ['6', 0.5, '💖 我心里正得意～', '4'], ['6', 0.5], ['6', 0.5], ["1'", 0.5],
      ['5', 1.5, null, '1'], ['0', 0.5],
      ['4', 0.5, '😆 不知怎么哗啦啦啦～', '4'], ['4', 0.5], ['4', 0.5], ['6', 0.5],
      ['3', 0.5, null, '1'], ['3', 0.5], ['3', 1.0],
      ['2', 0.5, '泥巴摔一身哈哈！', '5,'], ['2', 0.5], ['3', 0.5], ['2', 0.5],
      ['1', 1.5, null, '1'], ['0', 0.5],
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
      ['1', 1, '💖 晚安宝贝小棠棠～', '1'], ['1', 1], ['5', 1, null, '1'], ['5', 1],
      ['6', 1, null, '4'], ['6', 1], ['5', 2, null, '1'],
      ['4', 1, null, '4'], ['4', 1], ['3', 1, null, '1'], ['3', 1],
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
    ],
  },
];

class SoundEngine2 {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.showerNode = null;
    this.showerGain = null;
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
    const song = KIDS_SONGS2[this.currentSongIdx];
    const st = {
      playing: this.musicPlaying,
      songIdx: this.currentSongIdx,
      song,
      lyric: this.currentLyric || `${song.icon} 《${song.title}》 · ${song.subtitle}`,
    };
    this.songListeners.forEach((fn) => fn(st));
  }

  getSongState() {
    const song = KIDS_SONGS2[this.currentSongIdx];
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
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  setMuted(m) {
    this.muted = m;
    if (m) {
      this.stopShower();
      this.stopMusicBox();
    }
  }

  playPop(pitch = 520, dur = 0.09, vol = 0.12) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.45, now + dur);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playSwitch(on = true) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(on ? 880 : 600, now);
    osc.frequency.exponentialRampToValueAtTime(on ? 1360 : 370, now + 0.04);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playChime(notes = [523.25, 659.25, 783.99, 1046.5], step = 0.075, vol = 0.12) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    notes.forEach((f, i) => {
      const t = now + i * step;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.45);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  playWindowOpen(open = true) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(open ? 320 : 520, now);
    osc.frequency.exponentialRampToValueAtTime(open ? 640 : 240, now + 0.14);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  // Realistic Toilet Flush swirl whoosh!
  playToiletFlush() {
    const ctx = this.ensure();
    if (!ctx) return;
    const dur = 1.65;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const w = Math.random() * 2 - 1;
      b0 = 0.98 * b0 + w * 0.08;
      b1 = 0.92 * b1 + w * 0.15;
      const env = t < 0.15 ? t / 0.15 : Math.pow(1 - (t - 0.15) / 0.85, 1.3);
      data[i] = (b0 + b1) * env * 0.9;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    const now = ctx.currentTime;
    filter.frequency.setValueAtTime(950, now);
    filter.frequency.exponentialRampToValueAtTime(280, now + dur);
    filter.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.value = 0.28;
    src.connect(filter).connect(g).connect(ctx.destination);
    src.start(now);
  }

  // Continuous warm Shower Rainfall water sound!
  startShower() {
    const ctx = this.ensure();
    if (!ctx || this.showerNode) return;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < data.length; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.996 * b0 + w * 0.035;
      b1 = 0.98 * b1 + w * 0.04;
      b2 = 0.94 * b2 + w * 0.055;
      data[i] = (b0 + b1 + b2 + w * 0.22) * 0.55;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1850;
    filter.Q.value = 0.7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.25);
    src.connect(filter).connect(g).connect(ctx.destination);
    src.start();
    this.showerNode = src;
    this.showerGain = g;
  }

  stopShower() {
    if (!this.showerNode || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      this.showerGain.gain.cancelScheduledValues(now);
      this.showerGain.gain.setValueAtTime(this.showerGain.gain.value, now);
      this.showerGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      const n = this.showerNode;
      setTimeout(() => { try { n.stop(); } catch {} }, 220);
    } catch {}
    this.showerNode = null;
    this.showerGain = null;
  }

  // Cute Rubber Ducky Squeak for Bubble Bath!
  playDuckSqueak() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.16].forEach((off) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1150, now + off);
      osc.frequency.exponentialRampToValueAtTime(1720, now + off + 0.06);
      osc.frequency.exponentialRampToValueAtTime(980, now + off + 0.11);
      g.gain.setValueAtTime(0.13, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.12);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + off);
      osc.stop(now + off + 0.13);
    });
  }

  // Elevator "Ding-Dong!"
  playElevatorDing() {
    this.playChime([880, 659.25], 0.18, 0.14);
  }

  // Piano bright cheerful arpeggio
  playPianoMelody() {
    this.playChime([523.25, 659.25, 783.99, 1046.5, 783.99, 880, 1046.5], 0.11, 0.13);
  }

  // Trampoline springy "Boing!"
  playBoing() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.28);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  // Playground Slide joyful downward glissando "Wheee!"
  playSlideWhee() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(390, now + 0.65);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.72);
  }

  // Oven / Bakery DING
  playDing() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [2093, 4186].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      g.gain.setValueAtTime(idx === 0 ? 0.2 : 0.08, now);
      g.gain.exponentialRampToValueAtTime(0.0006, now + 1.2);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.25);
    });
  }

  // Cute Puppy Bark ("汪汪!")
  playBark() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.19].forEach((off) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 950;
      osc.frequency.setValueAtTime(420, now + off);
      osc.frequency.exponentialRampToValueAtTime(720, now + off + 0.05);
      osc.frequency.exponentialRampToValueAtTime(310, now + off + 0.12);
      g.gain.setValueAtTime(0.13, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.14);
      osc.connect(filter).connect(g).connect(ctx.destination);
      osc.start(now + off);
      osc.stop(now + off + 0.15);
    });
  }

  // Kids Song Jukebox
  playSong(songIdx = this.currentSongIdx) {
    this.stopMusicBox(true);
    this.currentSongIdx = ((songIdx % KIDS_SONGS2.length) + KIDS_SONGS2.length) % KIDS_SONGS2.length;
    this.musicStep = 0;
    const song = KIDS_SONGS2[this.currentSongIdx];
    this.currentLyric = `${song.icon} 《${song.title}》 · ${song.subtitle}`;
    const ctx = this.ensure();
    if (!ctx) return;
    this.musicPlaying = true;
    this.emitSongState();
    const beatMs = (60 / song.bpm) * 1000;

    const tick = () => {
      if (!this.musicPlaying || this.muted) return;
      const c = this.ensure();
      if (!c) return;
      const active = KIDS_SONGS2[this.currentSongIdx];
      const [noteKey, beats, lyric, bassKey] = active.notes[this.musicStep % active.notes.length];
      this.musicStep++;
      const durSec = (beats * beatMs) / 1000;
      if (lyric) {
        this.currentLyric = lyric;
        this.emitSongState();
      }
      const freq = NOTE_HZ[noteKey] || 0;
      const now = c.currentTime;
      if (freq > 0) {
        const lead = c.createOscillator();
        const over = c.createOscillator();
        const lg = c.createGain();
        const og = c.createGain();
        lead.type = active.id === 'xiaoluohao' ? 'triangle' : 'sine';
        lead.frequency.value = freq;
        over.type = 'sine';
        over.frequency.value = freq * 2;
        og.gain.value = 0.22;
        const peak = active.id === 'xiaoluohao' ? 0.13 : 0.115;
        const rel = Math.max(0.16, Math.min(durSec * 1.18, 0.95));
        lg.gain.setValueAtTime(0.001, now);
        lg.gain.linearRampToValueAtTime(peak, now + 0.015);
        lg.gain.exponentialRampToValueAtTime(peak * 0.45, now + Math.max(0.05, durSec * 0.65));
        lg.gain.exponentialRampToValueAtTime(0.0008, now + rel);
        lead.connect(lg);
        over.connect(og).connect(lg);
        lg.connect(c.destination);
        lead.start(now);
        over.start(now);
        lead.stop(now + rel + 0.03);
        over.stop(now + rel + 0.03);
      }
      if (bassKey && NOTE_HZ[bassKey]) {
        const bass = c.createOscillator();
        const bg = c.createGain();
        bass.type = 'sine';
        bass.frequency.value = NOTE_HZ[bassKey] * 0.5;
        bg.gain.setValueAtTime(0.001, now);
        bg.gain.linearRampToValueAtTime(0.055, now + 0.02);
        bg.gain.exponentialRampToValueAtTime(0.0008, now + 0.4);
        bass.connect(bg).connect(c.destination);
        bass.start(now);
        bass.stop(now + 0.44);
      }
      this.musicTimer = setTimeout(tick, Math.max(60, beats * beatMs));
    };
    tick();
  }

  nextSong() {
    this.playSong((this.currentSongIdx + 1) % KIDS_SONGS2.length);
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

export const sound2 = new SoundEngine2();
