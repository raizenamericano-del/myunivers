'use client';

/**
 * Universe Audio Engine
 * ---------------------
 * Seluruh musik dan sound effect dibuat secara prosedural dengan Web Audio API.
 * Tidak ada file audio eksternal, jadi tidak ada aset pihak ketiga yang dipakai.
 *
 * - "musik" = pad ambient + arpeggio lonceng + drone rendah + angin luar angkasa
 * - "sfx"   = sparkle, heartbeat, shooting star, portal, fanfare, dll.
 */

export type SfxName =
  | 'sparkle'
  | 'click'
  | 'heartbeat'
  | 'whoosh'
  | 'portal'
  | 'fanfare'
  | 'wish'
  | 'error'
  | 'chime'
  | 'pop'
  | 'unlock'
  | 'pluck'
  | 'swish'
  | 'twinkle'
  | 'rustle'
  | 'bounce'
  | 'catch'
  | 'poof'
  | 'ink'
  | 'breath'
  | 'crack'
  | 'boom'
  | 'cork'
  | 'sparkleBig'
  | 'shutter'
  | 'stamp'
  | 'flip'
  | 'match';

const midiToFreq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

type Chord = { notes: number[]; dur: number };

const PROGRESSION: Chord[] = [
  { notes: [50, 57, 62, 66, 69], dur: 9 }, // Dmaj9
  { notes: [47, 54, 59, 62, 66], dur: 9 }, // Bm9
  { notes: [43, 50, 55, 59, 62], dur: 9 }, // Gmaj9
  { notes: [45, 52, 57, 61, 64], dur: 9 } // Aadd9
];

const PENTATONIC = [74, 76, 78, 81, 83, 86, 88];

class UniverseAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private duckGain: GainNode | null = null;
  private intensity = 0.35;
  private nextBeatTime = 0;
  private sfxBus: GainNode | null = null;
  private reverb: ConvolverNode | null = null;
  private reverbSend: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private loopTimer: number | null = null;
  private chordIndex = 0;
  private nextChordTime = 0;
  private nextBellTime = 0;
  private nextPulseTime = 0;
  private nextTwinkleTime = 0;
  private musicOn = false;

  private stirNodes: { gain: GainNode; filter: BiquadFilterNode } | null = null;
  private _volume = 0.7;
  private _muted = false;

  get ready() {
    return this.ctx !== null;
  }
  get playing() {
    return this.musicOn;
  }
  get volume() {
    return this._volume;
  }
  get muted() {
    return this._muted;
  }

  /* ------------------------------------------------------------ graph setup */
  private build(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (this.ctx) return this.ctx;

    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;

    const ctx = new Ctor();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = this._muted ? 0 : this._volume;
    master.connect(ctx.destination);
    this.master = master;

    // ducking: musik menyingkir sebentar saat ada bunyi besar
    const duckGain = ctx.createGain();
    duckGain.gain.value = 1;
    duckGain.connect(master);
    this.duckGain = duckGain;

    const musicBus = ctx.createGain();
    musicBus.gain.value = 0.0001;
    musicBus.connect(duckGain);
    this.musicBus = musicBus;

    const sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.85;
    sfxBus.connect(master);
    this.sfxBus = sfxBus;

    // reverb from generated impulse response
    const convolver = ctx.createConvolver();
    convolver.buffer = this.makeImpulse(ctx, 3.4, 2.6);
    const reverbSend = ctx.createGain();
    reverbSend.gain.value = 0.5;
    reverbSend.connect(convolver);
    convolver.connect(master);
    this.reverb = convolver;
    this.reverbSend = reverbSend;

    this.noiseBuffer = this.makeNoise(ctx, 2);
    return ctx;
  }

  private makeImpulse(ctx: AudioContext, seconds: number, decay: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const buffer = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay);
      }
    }
    return buffer;
  }

  private makeNoise(ctx: AudioContext, seconds: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const buffer = ctx.createBuffer(1, length, rate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  /** Panggil dari gesture user pertama. */
  async unlock(): Promise<void> {
    const ctx = this.build();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        /* ignore */
      }
    }
  }

  setVolume(v: number) {
    this._volume = Math.min(1, Math.max(0, v));
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(
        this._muted ? 0 : this._volume,
        this.ctx.currentTime,
        0.08
      );
    }
  }

  setMuted(m: boolean) {
    this._muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : this._volume, this.ctx.currentTime, 0.12);
    }
  }

  /* ------------------------------------------------------------------ music */
  async startMusic(): Promise<void> {
    const ctx = this.build();
    if (!ctx) return;
    await this.unlock();
    if (this.musicOn) return;
    this.musicOn = true;
    if (this.musicBus && ctx) {
      this.musicBus.gain.cancelScheduledValues(ctx.currentTime);
      this.musicBus.gain.setValueAtTime(Math.max(0.0001, this.musicBus.gain.value), ctx.currentTime);
      this.musicBus.gain.exponentialRampToValueAtTime(0.5, ctx.currentTime + 2.5);
    }
    this.startDrone();
    this.startWind();
    this.nextChordTime = ctx.currentTime + 0.4;
    this.nextBellTime = ctx.currentTime + 2.2;
    this.nextPulseTime = ctx.currentTime + 1.6;
    this.nextTwinkleTime = ctx.currentTime + 4.5;
    this.chordIndex = 0;
    this.schedulePad(true);

    if (this.loopTimer === null) {
      this.loopTimer = window.setInterval(() => this.tick(), 400);
    }
  }

  stopMusic(): void {
    const ctx = this.ctx;
    this.musicOn = false;
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (ctx && this.musicBus) {
      this.musicBus.gain.cancelScheduledValues(ctx.currentTime);
      this.musicBus.gain.setValueAtTime(Math.max(0.0001, this.musicBus.gain.value), ctx.currentTime);
      this.musicBus.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.6);
    }
  }

  toggleMusic(): boolean {
    if (this.musicOn) this.stopMusic();
    else void this.startMusic();
    return this.musicOn;
  }

  private tick() {
    const ctx = this.ctx;
    if (!ctx || !this.musicOn) return;
    if (ctx.state === 'suspended') return;
    const horizon = ctx.currentTime + 2;

    while (this.nextChordTime < horizon) {
      this.schedulePad(false);
    }
    while (this.nextBellTime < horizon) {
      const note = PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)];
      this.bell(midiToFreq(note + 12), this.nextBellTime, 0.1, 1.6 + Math.random() * 1.4);
      this.nextBellTime += 1.4 + Math.random() * 1.8;
    }
    // denyut jantung lembut sebagai "lantai" musik supaya tidak terasa sepi
    while (this.nextPulseTime < horizon) {
      this.tone(58, {
        bus: this.musicBus,
        type: 'sine',
        dur: 0.75,
        level: 0.05,
        when: this.nextPulseTime
      });
      this.tone(116, {
        bus: this.musicBus,
        type: 'sine',
        dur: 0.5,
        level: 0.018,
        when: this.nextPulseTime + 0.02
      });
      this.nextPulseTime += 3.4;
    }
    // lapisan perkusi lembut saat suasana sedang "ramai" (minigame)
    if (this.intensity > 0.45 && this.musicBus) {
      const step = 0.62;
      if (this.nextBeatTime < ctx.currentTime) this.nextBeatTime = ctx.currentTime + 0.1;
      while (this.nextBeatTime < horizon) {
        const lvl = (this.intensity - 0.45) * 0.16;
        this.tone(96, { bus: this.musicBus, type: 'sine', dur: 0.16, level: lvl, when: this.nextBeatTime });
        this.tone(420, {
          bus: this.musicBus,
          type: 'triangle',
          dur: 0.06,
          level: lvl * 0.35,
          when: this.nextBeatTime + step * 0.5
        });
        this.nextBeatTime += step;
      }
    }
    // kilau bintang sesekali di register tinggi
    while (this.nextTwinkleTime < horizon) {
      const note = PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)];
      this.bell(midiToFreq(note + 24), this.nextTwinkleTime, 0.035, 2.2);
      this.nextTwinkleTime += 3.2 + Math.random() * 3.6;
    }
  }

  private schedulePad(first: boolean) {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus) return;
    const chord = PROGRESSION[this.chordIndex % PROGRESSION.length];
    const start = this.nextChordTime;
    const attack = first ? 1.2 : 3.2;
    const release = 4.5;

    chord.notes.forEach((note, i) => {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.055 / (1 + i * 0.25), start + attack);
      gain.gain.setTargetAtTime(0.0001, start + chord.dur * 0.72, release / 3);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(760 + i * 220, start);
      filter.Q.value = 0.6;

      const detune = (i % 2 === 0 ? 1 : -1) * (3 + i);

      const oscA = ctx.createOscillator();
      oscA.type = 'sine';
      oscA.frequency.value = midiToFreq(note);
      oscA.detune.value = detune;

      const oscB = ctx.createOscillator();
      oscB.type = 'triangle';
      oscB.frequency.value = midiToFreq(note);
      oscB.detune.value = -detune * 1.6;
      const gainB = ctx.createGain();
      gainB.gain.value = 0.28;

      oscA.connect(filter);
      oscB.connect(gainB).connect(filter);
      filter.connect(gain);
      gain.connect(this.musicBus!);
      if (this.reverbSend) {
        const send = ctx.createGain();
        send.gain.value = 0.4;
        gain.connect(send).connect(this.reverbSend);
      }

      const stopAt = start + chord.dur + release;
      oscA.start(start);
      oscB.start(start);
      oscA.stop(stopAt + 0.2);
      oscB.stop(stopAt + 0.2);
      oscA.onended = () => {
        oscA.disconnect();
        oscB.disconnect();
        gain.disconnect();
      };
    });

    this.nextChordTime = start + chord.dur;
    this.chordIndex += 1;
  }

  private droneStarted = false;
  private startDrone() {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus || this.droneStarted) return;
    this.droneStarted = true;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 55;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.06;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.028;
    lfo.connect(lfoGain).connect(gain.gain);
    osc.connect(gain).connect(this.musicBus);
    osc.start();
    lfo.start();
  }

  private windStarted = false;
  private startWind() {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus || !this.noiseBuffer || this.windStarted) return;
    this.windStarted = true;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 620;
    bp.Q.value = 0.8;
    const gain = ctx.createGain();
    gain.gain.value = 0.022;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.045;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 380;
    lfo.connect(lfoGain).connect(bp.frequency);
    src.connect(bp).connect(gain).connect(this.musicBus);
    src.start();
    lfo.start();
  }

  private bell(freq: number, when: number, level = 0.12, decay = 1.8): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus) return;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = freq * 2.004;
    const g2 = ctx.createGain();
    g2.gain.value = 0.22;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(level, when + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + decay);

    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) pan.pan.value = Math.random() * 1.4 - 0.7;

    osc.connect(gain);
    osc2.connect(g2).connect(gain);
    if (pan) gain.connect(pan).connect(this.musicBus);
    else gain.connect(this.musicBus);
    if (this.reverbSend && pan) {
      const send = ctx.createGain();
      send.gain.value = 0.8;
      pan.connect(send).connect(this.reverbSend);
    }
    osc.start(when);
    osc2.start(when);
    osc.stop(when + decay + 0.1);
    osc2.stop(when + decay + 0.1);
    osc.onended = () => {
      osc.disconnect();
      osc2.disconnect();
      gain.disconnect();
    };
  }

  /* -------------------------------------------------------------------- sfx */
  private now(): number {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  private tone(
    freq: number,
    opts: {
      type?: OscillatorType;
      dur?: number;
      level?: number;
      when?: number;
      glideTo?: number;
      bus?: GainNode | null;
      reverb?: number;
    } = {}
  ) {
    const ctx = this.ctx;
    const bus = opts.bus ?? this.sfxBus;
    if (!ctx || !bus) return;
    const when = opts.when ?? this.now();
    const dur = opts.dur ?? 0.3;
    const osc = ctx.createOscillator();
    osc.type = opts.type ?? 'sine';
    osc.frequency.setValueAtTime(freq, when);
    if (opts.glideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.glideTo), when + dur);
    }
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(opts.level ?? 0.16, when + Math.min(0.03, dur / 3));
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(gain).connect(bus);
    if (this.reverbSend && opts.reverb) {
      const send = ctx.createGain();
      send.gain.value = opts.reverb;
      gain.connect(send).connect(this.reverbSend);
    }
    osc.start(when);
    osc.stop(when + dur + 0.05);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }

  private noiseBurst(
    opts: { dur?: number; level?: number; from?: number; to?: number; q?: number } = {}
  ) {
    const ctx = this.ctx;
    if (!ctx || !this.sfxBus || !this.noiseBuffer) return;
    const when = this.now();
    const dur = opts.dur ?? 0.6;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.playbackRate.value = 1;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = opts.q ?? 1.2;
    bp.frequency.setValueAtTime(opts.from ?? 500, when);
    bp.frequency.exponentialRampToValueAtTime(opts.to ?? 4200, when + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(opts.level ?? 0.09, when + dur * 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(bp).connect(gain).connect(this.sfxBus);
    if (this.reverbSend) {
      const send = ctx.createGain();
      send.gain.value = 0.7;
      gain.connect(send).connect(this.reverbSend);
    }
    src.start(when);
    src.stop(when + dur + 0.05);
    src.onended = () => {
      src.disconnect();
      gain.disconnect();
    };
  }

  /**
   * Suara "angin" yang mengikuti gerakan jari di chapter taman hati.
   * Intensitas 0..1 di-update terus-menerus (tanpa membuat node baru).
   */
  stir(intensity: number): void {
    const ctx = this.build();
    if (!ctx || !this.musicBus) return;
    if (!this.stirNodes) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.1;
      filter.frequency.value = 900;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      src.connect(filter).connect(gain).connect(this.sfxBus ?? this.musicBus);
      src.start();
      this.stirNodes = { gain, filter };
    }
    const v = Math.min(1, Math.max(0, intensity));
    const t = ctx.currentTime;
    this.stirNodes.gain.gain.setTargetAtTime(v * 0.11, t, 0.06);
    this.stirNodes.filter.frequency.setTargetAtTime(520 + v * 2600, t, 0.08);
  }

  /** Turunkan musik sebentar supaya bunyi besar terasa "nendang". */
  duck(amount = 0.5, seconds = 0.9): void {
    const ctx = this.ctx;
    if (!ctx || !this.duckGain) return;
    const g = this.duckGain.gain;
    const t = ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(Math.max(0.05, g.value), t);
    g.linearRampToValueAtTime(Math.max(0.08, 1 - amount), t + 0.08);
    g.linearRampToValueAtTime(1, t + Math.max(0.3, seconds));
  }

  /** 0..1 — seberapa "ramai" musiknya (minigame = ramai, surat = tenang). */
  setIntensity(v: number): void {
    this.intensity = Math.min(1, Math.max(0, v));
  }

  /** Ketukan pena/teks — dipakai saat teks muncul huruf demi huruf. */
  type(step = 0): void {
    if (typeof window === 'undefined') return;
    const ctx = this.build();
    if (!ctx) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const t = this.now();
    const base = 760 + ((step % 7) * 46) + Math.random() * 26;
    this.tone(base, { type: 'sine', dur: 0.075, level: 0.035, reverb: 0.25 });
    this.noiseBurst({ dur: 0.05, level: 0.016, from: 2400, to: 5400, q: 2.2 });
    void t;
  }

  /** Nada pentatonik naik — dipakai tombol hati di chapter "Hati Sinta". */
  note(step = 0, invert = false): void {
    if (typeof window === 'undefined') return;
    const ctx = this.build();
    if (!ctx) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const scale = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96, 98];
    const i = ((step % scale.length) + scale.length) % scale.length;
    const midi = scale[invert ? scale.length - 1 - i : i];
    const f = midiToFreq(midi);
    const t = this.now();
    this.tone(f, { type: 'sine', dur: 1.05, level: 0.12, reverb: 0.9 });
    this.tone(f * 2.002, { type: 'triangle', dur: 0.5, level: 0.042, reverb: 0.7 });
    this.tone(f * 0.5, { type: 'sine', dur: 1.3, level: 0.05, reverb: 0.5 });
  }

  play(name: SfxName): void {
    if (typeof window === 'undefined') return;
    const ctx = this.build();
    if (!ctx) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const t = this.now();

    switch (name) {
      case 'sparkle': {
        const notes = [1568, 2093, 2637, 3136];
        notes.forEach((f, i) =>
          this.tone(f, { type: 'sine', dur: 0.5, level: 0.07, when: t + i * 0.055, reverb: 0.7 })
        );
        break;
      }
      case 'click':
        this.tone(420, { type: 'triangle', dur: 0.1, level: 0.1, reverb: 0.2 });
        break;
      case 'pop':
        this.tone(740, { type: 'sine', dur: 0.16, level: 0.12, glideTo: 1180, reverb: 0.3 });
        break;
      case 'heartbeat':
        this.tone(58, { type: 'sine', dur: 0.28, level: 0.32 });
        this.tone(52, { type: 'sine', dur: 0.3, level: 0.22, when: t + 0.3 });
        break;
      case 'whoosh':
        this.noiseBurst({ dur: 0.8, level: 0.075, from: 340, to: 3400, q: 0.9 });
        this.tone(880, { type: 'sine', dur: 0.7, level: 0.03, glideTo: 220, reverb: 0.6 });
        break;
      case 'portal':
        this.tone(120, { type: 'sine', dur: 1.7, level: 0.16, glideTo: 960, reverb: 0.9 });
        this.tone(240, { type: 'triangle', dur: 1.5, level: 0.07, glideTo: 1440, reverb: 0.9 });
        this.noiseBurst({ dur: 1.8, level: 0.06, from: 220, to: 5200, q: 0.7 });
        break;
      case 'unlock':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
          this.tone(f, { type: 'sine', dur: 1.1, level: 0.1, when: t + i * 0.1, reverb: 0.8 })
        );
        break;
      case 'fanfare':
        [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5].forEach((f, i) =>
          this.tone(f, { type: 'triangle', dur: 1.4, level: 0.08, when: t + i * 0.08, reverb: 0.8 })
        );
        this.noiseBurst({ dur: 1.2, level: 0.05, from: 900, to: 6000 });
        break;
      case 'wish':
        this.tone(392, { type: 'sine', dur: 2.2, level: 0.1, glideTo: 1568, reverb: 1 });
        this.tone(587.33, { type: 'sine', dur: 2.4, level: 0.06, when: t + 0.25, reverb: 1 });
        break;
      case 'chime':
        this.bell(1046.5, t, 0.13, 2.4);
        break;
      case 'pluck':
        this.tone(1318.5, { type: 'triangle', dur: 0.28, level: 0.09, reverb: 0.6 });
        this.tone(2637, { type: 'sine', dur: 0.16, level: 0.04, reverb: 0.5 });
        break;
      case 'swish':
        this.noiseBurst({ dur: 0.32, level: 0.045, from: 520, to: 2600, q: 0.7 });
        break;
      case 'twinkle':
        this.tone(2093, { type: 'sine', dur: 0.5, level: 0.05, reverb: 0.9 });
        this.tone(3136, { type: 'sine', dur: 0.4, level: 0.03, when: t + 0.09, reverb: 0.9 });
        break;
      case 'bounce':
        this.tone(300, { type: 'sine', dur: 0.12, level: 0.09, glideTo: 190 });
        this.tone(150, { type: 'sine', dur: 0.16, level: 0.05 });
        break;
      case 'catch':
        this.bell(1568, t, 0.11, 1.1);
        this.tone(2093, { type: 'sine', dur: 0.3, level: 0.05, when: t + 0.06, reverb: 0.8 });
        break;
      case 'ink':
        this.tone(520, { type: 'sine', dur: 0.9, level: 0.06, glideTo: 220, reverb: 0.8 });
        this.noiseBurst({ dur: 0.5, level: 0.03, from: 900, to: 2200, q: 0.8 });
        break;
      case 'breath':
        this.noiseBurst({ dur: 1.4, level: 0.028, from: 320, to: 1400, q: 0.6 });
        break;
      case 'crack':
        this.noiseBurst({ dur: 0.28, level: 0.075, from: 2600, to: 700, q: 1.4 });
        this.tone(180, { type: 'triangle', dur: 0.22, level: 0.1, glideTo: 90 });
        [1568, 2093, 2637, 3136, 4186].forEach((f, i) =>
          this.tone(f, { type: 'sine', dur: 0.7, level: 0.035, when: t + 0.04 + i * 0.045, reverb: 0.9 })
        );
        this.duck(0.45, 1.1);
        break;
      case 'boom':
        this.tone(72, { type: 'sine', dur: 0.85, level: 0.2, glideTo: 40 });
        this.noiseBurst({ dur: 0.7, level: 0.09, from: 900, to: 160, q: 0.7 });
        [1046.5, 1318.5, 1568, 2093].forEach((f, i) =>
          this.tone(f, { type: 'triangle', dur: 0.7, level: 0.03, when: t + 0.03 + i * 0.03, reverb: 0.8 })
        );
        this.duck(0.35, 0.7);
        break;
      case 'cork':
        this.tone(660, { type: 'sine', dur: 0.1, level: 0.1, glideTo: 320 });
        this.noiseBurst({ dur: 0.12, level: 0.05, from: 1800, to: 600, q: 1.6 });
        break;
      case 'sparkleBig':
        [1318.5, 1568, 2093, 2637, 3136, 4186].forEach((f, i) =>
          this.tone(f, { type: 'sine', dur: 0.75, level: 0.05, when: t + i * 0.04, reverb: 0.9 })
        );
        this.noiseBurst({ dur: 0.6, level: 0.04, from: 2200, to: 7200, q: 0.8 });
        break;
      case 'shutter':
        // klik rana kamera: dua tick pendek + noise tipis
        this.noiseBurst({ dur: 0.05, level: 0.09, from: 2400, to: 900, q: 2.2 });
        this.tone(1180, { type: 'square', dur: 0.045, level: 0.05 });
        this.tone(720, { type: 'square', dur: 0.05, level: 0.04, when: t + 0.075 });
        break;
      case 'stamp':
        // cap kertas: thud rendah + desis kecil
        this.tone(96, { type: 'sine', dur: 0.16, level: 0.22, glideTo: 62 });
        this.tone(240, { type: 'triangle', dur: 0.08, level: 0.07 });
        this.noiseBurst({ dur: 0.1, level: 0.04, from: 900, to: 300, q: 1.4 });
        break;
      case 'flip':
        this.noiseBurst({ dur: 0.14, level: 0.035, from: 700, to: 2600, q: 1.1 });
        break;
      case 'match':
        this.bell(1318.5, t, 0.11, 1.6);
        this.tone(1975.5, { type: 'sine', dur: 0.32, level: 0.05, when: t + 0.05, reverb: 0.8 });
        break;
      case 'poof':
        this.noiseBurst({ dur: 0.26, level: 0.05, from: 1800, to: 300, q: 0.6 });
        this.tone(520, { type: 'sine', dur: 0.2, level: 0.06, glideTo: 240 });
        break;
      case 'rustle':
        this.noiseBurst({ dur: 0.42, level: 0.05, from: 1400, to: 5200, q: 0.5 });
        this.noiseBurst({ dur: 0.3, level: 0.03, from: 2600, to: 8000, q: 0.4 });
        break;
      case 'error':
        this.tone(196, { type: 'triangle', dur: 0.2, level: 0.1 });
        this.tone(155, { type: 'triangle', dur: 0.3, level: 0.09, when: t + 0.16 });
        break;
    }
  }
}

let instance: UniverseAudio | null = null;

export function getAudio(): UniverseAudio {
  if (!instance) instance = new UniverseAudio();
  return instance;
}

export type { UniverseAudio };
