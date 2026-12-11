let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    ctx = new Ctor();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

interface ToneOpts {
  freq: number;
  duration: number;
  type?: OscillatorType;
  gain?: number;
  attack?: number;
  release?: number;
  detune?: number;
  delay?: number;
}

function tone({
  freq,
  duration,
  type = 'sine',
  gain = 0.25,
  attack = 0.005,
  release = 0.08,
  detune = 0,
  delay = 0,
}: ToneOpts): void {
  const ac = getCtx();
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  osc.detune.setValueAtTime(detune, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + attack);
  g.gain.linearRampToValueAtTime(0, t0 + duration + release);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + duration + release + 0.05);
}

function noiseBurst(duration: number, gain = 0.2, filterFreq = 2000): void {
  const ac = getCtx();
  const t0 = ac.currentTime;
  const frames = Math.floor(ac.sampleRate * duration);
  const buffer = ac.createBuffer(1, frames, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterFreq, t0);
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.linearRampToValueAtTime(0, t0 + duration);
  src.connect(filter);
  filter.connect(g);
  g.connect(ac.destination);
  src.start(t0);
}

/** A bright brass-ish note: two detuned saws through a filter that opens on the attack. */
function brass(freq: number, delay: number, duration: number, gain = 0.12): void {
  const ac = getCtx();
  const t0 = ac.currentTime + delay;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.value = 2;
  filter.frequency.setValueAtTime(500, t0);
  filter.frequency.linearRampToValueAtTime(3200, t0 + 0.06);
  filter.frequency.exponentialRampToValueAtTime(1400, t0 + duration);
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.03);
  g.gain.setValueAtTime(gain * 0.8, t0 + duration * 0.7);
  g.gain.linearRampToValueAtTime(0, t0 + duration + 0.12);
  filter.connect(g);
  g.connect(ac.destination);
  for (const det of [-7, 7]) {
    const o = ac.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(freq, t0);
    o.detune.setValueAtTime(det, t0);
    // a little vibrato on long notes
    if (duration > 0.4) {
      const lfo = ac.createOscillator();
      const depth = ac.createGain();
      lfo.frequency.value = 5.5;
      depth.gain.value = 9;
      lfo.connect(depth);
      depth.connect(o.detune);
      lfo.start(t0 + 0.25);
      lfo.stop(t0 + duration + 0.2);
    }
    o.connect(filter);
    o.start(t0);
    o.stop(t0 + duration + 0.2);
  }
}

/** A tone that glides from one pitch to another. */
function sweep(from: number, to: number, duration: number, type: OscillatorType, gain: number, delay = 0): void {
  const ac = getCtx();
  const t0 = ac.currentTime + delay;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t0);
  o.frequency.exponentialRampToValueAtTime(to, t0 + duration);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.02);
  g.gain.linearRampToValueAtTime(0, t0 + duration);
  o.connect(g);
  g.connect(ac.destination);
  o.start(t0);
  o.stop(t0 + duration + 0.05);
}

/** Filtered noise hit (snare roll strokes, cymbal crash). */
function noiseHit(delay: number, duration: number, gain: number, type: BiquadFilterType, freq: number): void {
  const ac = getCtx();
  const t0 = ac.currentTime + delay;
  const frames = Math.floor(ac.sampleRate * duration);
  const buffer = ac.createBuffer(1, frames, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
  src.connect(filter);
  filter.connect(g);
  g.connect(ac.destination);
  src.start(t0);
}

export const Sound = {
  /** clock tick for the time-travel loading screen; `pitch` 0..1 rises as it speeds up */
  tick(pitch = 0) {
    tone({ freq: 1400 + pitch * 900, duration: 0.012, type: 'square', gain: 0.05, release: 0.03 });
  },
  unlock() {
    getCtx();
  },

  chime() {
    tone({ freq: 880, duration: 0.12, type: 'sine', gain: 0.22 });
    tone({ freq: 1320, duration: 0.18, type: 'sine', gain: 0.16, delay: 0.04 });
  },

  pop() {
    tone({ freq: 600, duration: 0.06, type: 'triangle', gain: 0.3 });
    tone({ freq: 900, duration: 0.08, type: 'sine', gain: 0.2, delay: 0.02 });
  },

  chip() {
    noiseBurst(0.06, 0.18, 3500);
    tone({ freq: 180, duration: 0.04, type: 'square', gain: 0.12 });
  },

  snap() {
    tone({ freq: 1200, duration: 0.05, type: 'square', gain: 0.18 });
    tone({ freq: 800, duration: 0.1, type: 'sine', gain: 0.15, delay: 0.03 });
  },

  sparkle() {
    [1568, 1976, 2637].forEach((f, i) =>
      tone({ freq: f, duration: 0.15, type: 'sine', gain: 0.14, delay: i * 0.05 }),
    );
  },

  fanfare() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) =>
      tone({ freq: f, duration: 0.25, type: 'triangle', gain: 0.22, delay: i * 0.12 }),
    );
    tone({ freq: 1568, duration: 0.4, type: 'sine', gain: 0.2, delay: 0.5 });
  },

  whoosh() {
    noiseBurst(0.3, 0.1, 800);
  },

  /** The time portal opening: a rising shimmer over a low hum. */
  portalOpen() {
    sweep(70, 140, 1.6, 'sawtooth', 0.05);
    sweep(300, 1200, 0.9, 'sine', 0.08);
    noiseHit(0, 1.2, 0.08, 'bandpass', 600);
  },

  /** A piece jumping out of the bag. */
  boing() {
    sweep(260, 760, 0.18, 'square', 0.06);
  },

  /** A piece being sucked into the portal. */
  slurp() {
    sweep(1100, 140, 0.4, 'sine', 0.14);
    noiseHit(0, 0.35, 0.08, 'bandpass', 1500);
  },

  /** The museum reveal: a snare roll, then a brass "ta-da-da-DAAA!" with a cymbal crash and confetti pops. */
  celebrate() {
    const ROLL = 0.9;
    for (let t = 0; t < ROLL; t += 0.04) noiseHit(t, 0.05, 0.05 + (t / ROLL) * 0.12, 'bandpass', 1800);
    // ta - da - da - DAAA
    const midiF = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
    const T = ROLL + 0.05;
    brass(midiF(67), T, 0.13);
    brass(midiF(72), T + 0.16, 0.13);
    brass(midiF(76), T + 0.32, 0.13);
    [72, 76, 79, 84].forEach((n) => brass(midiF(n), T + 0.5, 1.1, 0.075));
    noiseHit(T + 0.5, 1.8, 0.16, 'highpass', 6000); // crash
    noiseHit(T + 0.5, 0.25, 0.3, 'lowpass', 150); // kick
    // confetti cannon pops
    [0.47, 0.52].forEach((d) => noiseHit(T + d, 0.12, 0.25, 'bandpass', 900));
    [1568, 2093, 2637, 3136].forEach((f, i) =>
      tone({ freq: f, duration: 0.18, type: 'sine', gain: 0.07, delay: T + 0.7 + i * 0.07 }),
    );
  },

  prompt() {
    tone({ freq: 660, duration: 0.1, type: 'sine', gain: 0.18 });
    tone({ freq: 990, duration: 0.14, type: 'sine', gain: 0.14, delay: 0.06 });
  },

  goodbye() {
    [784, 659, 523, 392].forEach((f, i) =>
      tone({ freq: f, duration: 0.2, type: 'triangle', gain: 0.2, delay: i * 0.15 }),
    );
  },
};

/* ───────────────────────── Background music ─────────────────────────
 * If public/assets/audio/music.mp3 exists it is looped. Otherwise a short
 * original tune (written for this game, free to use) is played with the
 * Web Audio synth below. Press M to mute/unmute.
 */
export const MUSIC_FILE = '/assets/audio/music.mp3';
/** overall music loudness, 0..1 (sound effects aren't affected) */
export const MUSIC_VOLUME = 0.35;

const BPM = 100;
const EIGHTH = 60 / BPM / 2;
const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

// Notes as MIDI numbers, one per eighth note; 0 = rest. 8 bars, C pentatonic.
// prettier-ignore
const MELODY = [
  76, 0, 79, 0, 81, 79, 76, 0,
  74, 0, 76, 74, 72, 0, 0, 0,
  76, 0, 79, 0, 81, 84, 81, 79,
  76, 0, 0, 0, 74, 0, 0, 0,
  69, 0, 72, 0, 74, 76, 74, 72,
  69, 0, 67, 0, 69, 0, 72, 0,
  74, 0, 76, 79, 76, 74, 72, 74,
  72, 0, 0, 0, 0, 0, 0, 0,
];
/** bass root per bar (plays on beats 1 and 3, fifth on 2 and 4) */
const BASS = [48, 43, 45, 40, 41, 48, 43, 48];
/** soft chord per bar */
const CHORDS = [
  [60, 64, 67], [59, 62, 67], [57, 60, 64], [55, 59, 64],
  [57, 60, 65], [55, 60, 64], [55, 59, 62], [55, 60, 64],
];

let musicBus: GainNode | null = null;
let musicTimer: number | null = null;
let musicStep = 0;
let musicNext = 0;
let musicMode: 'off' | 'file' | 'synth' = 'off';
let musicMuted = false;
let musicEl: HTMLAudioElement | null = null;

function bus(): GainNode {
  const ac = getCtx();
  if (!musicBus) {
    musicBus = ac.createGain();
    musicBus.gain.value = musicMuted ? 0 : MUSIC_VOLUME;
    musicBus.connect(ac.destination);
  }
  return musicBus;
}

/** kalimba-like pluck: fundamental + soft bell overtone, quick decay */
function pluck(freq: number, t: number, vol: number, decay = 0.55) {
  const ac = getCtx();
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  g.connect(bus());
  [
    { mult: 1, type: 'sine' as OscillatorType, v: 1 },
    { mult: 4, type: 'sine' as OscillatorType, v: 0.12 },
  ].forEach(({ mult, type, v }) => {
    const o = ac.createOscillator();
    const og = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq * mult, t);
    og.gain.value = v;
    o.connect(og);
    og.connect(g);
    o.start(t);
    o.stop(t + decay + 0.05);
  });
}

function shaker(t: number, vol: number) {
  const ac = getCtx();
  const len = Math.floor(ac.sampleRate * 0.05);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const hp = ac.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 6000;
  const g = ac.createGain();
  g.gain.value = vol;
  src.connect(hp);
  hp.connect(g);
  g.connect(bus());
  src.start(t);
}

function playStep(step: number, t: number) {
  const bar = Math.floor(step / 8);
  const pos = step % 8;
  const note = MELODY[step];
  if (note) pluck(midi(note), t, 0.22);
  if (pos % 2 === 0) {
    const root = BASS[bar];
    pluck(midi(pos === 0 || pos === 4 ? root : root + 7), t, 0.2, 0.4);
  }
  if (pos === 0) CHORDS[bar].forEach((n) => pluck(midi(n), t + 0.01, 0.05, 1.6));
  if (pos % 2 === 1) shaker(t, 0.05);
}

function startSynth() {
  if (musicMode !== 'off') return;
  musicMode = 'synth';
  const ac = getCtx();
  musicNext = ac.currentTime + 0.1;
  musicStep = 0;
  musicTimer = window.setInterval(() => {
    while (musicNext < ac.currentTime + 0.3) {
      playStep(musicStep, musicNext);
      musicNext += EIGHTH;
      musicStep = (musicStep + 1) % MELODY.length;
    }
  }, 100);
}

/**
 * Browsers only allow sound after the first tap or key press unless the
 * kiosk's browser is set to allow autoplay. Until then, wait for that first
 * touch and start right away.
 */
function onFirstGesture(fn: () => void) {
  const go = () => {
    window.removeEventListener('pointerdown', go, true);
    window.removeEventListener('keydown', go, true);
    fn();
  };
  window.addEventListener('pointerdown', go, true);
  window.addEventListener('keydown', go, true);
}

export const Music = {
  /** Start the music as soon as possible (called when the site opens). */
  start() {
    if (musicMode !== 'off' || musicEl) return;
    const el = new Audio(MUSIC_FILE);
    musicEl = el;
    el.loop = true;
    el.volume = musicMuted ? 0 : MUSIC_VOLUME;
    let settled = false;
    const useSynth = () => {
      if (settled) return;
      settled = true;
      el.pause();
      musicEl = null;
      startSynth();
      // a suspended audio context (no tap yet) resumes on the first touch
      if (getCtx().state !== 'running') onFirstGesture(() => void getCtx().resume());
    };
    el.addEventListener('error', useSynth, { once: true });
    el.play()
      .then(() => {
        if (settled) return;
        settled = true;
        musicMode = 'file';
      })
      .catch((err: DOMException) => {
        if (err?.name === 'NotAllowedError') {
          // the file is fine, the browser just wants a tap first
          onFirstGesture(() => {
            if (settled) return;
            el.play()
              .then(() => {
                settled = true;
                musicMode = 'file';
              })
              .catch(useSynth);
          });
        } else {
          useSynth();
        }
      });
    window.setTimeout(() => {
      // no answer at all (e.g. the file doesn't exist and the server returned a page)
      if (!settled && el.readyState === 0) useSynth();
    }, 2500);
  },

  toggleMute(): boolean {
    musicMuted = !musicMuted;
    if (musicBus) musicBus.gain.setTargetAtTime(musicMuted ? 0 : MUSIC_VOLUME, getCtx().currentTime, 0.05);
    if (musicEl) musicEl.volume = musicMuted ? 0 : MUSIC_VOLUME;
    return musicMuted;
  },

  stop() {
    if (musicTimer !== null) clearInterval(musicTimer);
    musicTimer = null;
    musicEl?.pause();
    musicEl = null;
    musicMode = 'off';
  },
};
