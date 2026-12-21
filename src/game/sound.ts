import type { AnimalType } from './types';

class FarmAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicMuted = false;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private unlocked = false;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  public isMusicMuted(): boolean {
    return this.musicMuted;
  }

  public setMusicMuted(muted: boolean): void {
    this.musicMuted = muted;
    if (muted) {
      this.stopMusic();
    } else if (this.unlocked) {
      this.startMusic();
    }
  }

  public toggleMusicMute(): boolean {
    this.setMusicMuted(!this.musicMuted);
    return this.musicMuted;
  }

  /** Unlock Web Audio context on the first user gesture (required by browsers & mobile WebViews). */
  public unlock(): void {
    if (typeof window === 'undefined') return;
    this.unlocked = true;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.musicMuted && this.musicTimer === null) {
      this.startMusic();
    }
  }

  private playMusicNote(freq: number, duration: number, volume: number, type: OscillatorType = 'triangle'): void {
    if (this.musicMuted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(type === 'triangle' ? 1200 : 1800, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  /** Gentle looping acoustic/country plucked melody (G – Em – C – D / C – Am – F – G). */
  public startMusic(): void {
    if (typeof window === 'undefined' || this.musicMuted || this.musicTimer !== null) return;
    // Relaxed 96 BPM eighth-note pattern (~312 ms per step)
    const chords: number[][] = [
      // G major
      [196.0, 293.66, 392.0, 493.88, 392.0, 293.66, 587.33, 493.88],
      // E minor
      [164.81, 246.94, 329.63, 392.0, 329.63, 246.94, 493.88, 392.0],
      // C major
      [130.81, 261.63, 329.63, 392.0, 329.63, 261.63, 523.25, 392.0],
      // D major
      [146.83, 293.66, 369.99, 440.0, 369.99, 293.66, 440.0, 369.99],
      // G major warm turnaround
      [196.0, 293.66, 392.0, 587.33, 493.88, 392.0, 293.66, 392.0],
      // B minor color
      [123.47, 246.94, 293.66, 369.99, 493.88, 369.99, 293.66, 246.94],
      // C major lift
      [130.81, 261.63, 329.63, 523.25, 493.88, 392.0, 329.63, 261.63],
      // D7 gentle resolve
      [146.83, 220.0, 293.66, 369.99, 523.25, 440.0, 369.99, 293.66],
    ];
    // Sparse sunlit top melody notes (0 = rest)
    const melody: number[] = [
      587.33, 0, 0, 659.25, 0, 587.33, 493.88, 0,
      392.0, 0, 493.88, 0, 587.33, 0, 0, 0,
      659.25, 0, 523.25, 0, 392.0, 0, 523.25, 0,
      587.33, 0, 0, 493.88, 440.0, 0, 0, 0,
      587.33, 0, 783.99, 0, 739.99, 0, 659.25, 0,
      587.33, 0, 0, 493.88, 587.33, 0, 0, 0,
      659.25, 0, 783.99, 0, 659.25, 0, 523.25, 0,
      587.33, 0, 440.0, 0, 392.0, 0, 0, 0,
    ];

    const stepMs = 340;
    this.musicTimer = window.setInterval(() => {
      if (this.musicMuted || !this.ctx || this.ctx.state !== 'running') return;
      const bar = Math.floor(this.musicStep / 8) % chords.length;
      const beat = this.musicStep % 8;
      const pluck = chords[bar][beat];
      // Warm soft bass on downbeats, lighter arpeggio pluck on offbeats
      if (beat === 0) {
        this.playMusicNote(pluck, 1.35, 0.036, 'sine');
      } else {
        this.playMusicNote(pluck, 0.72, 0.02, 'triangle');
      }
      const lead = melody[this.musicStep % melody.length];
      if (lead > 0) {
        this.playMusicNote(lead, 0.9, 0.022, 'sine');
      }
      this.musicStep = (this.musicStep + 1) % (chords.length * 8);
    }, stepMs);
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freq), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.014, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.025);
  }

  private playNoise(
    duration: number,
    filterFreq: number,
    volume: number,
    filterType: BiquadFilterType = 'bandpass',
    q = 1.2,
    endFreq?: number,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, ctx.currentTime);
    if (endFreq !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(60, endFreq), ctx.currentTime + duration);
    }
    filter.Q.value = q;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  }

  /** Earthy plow crunch (filtered noise burst + soil thump). */
  public playPlow(): void {
    this.playNoise(0.16, 420, 0.2, 'bandpass', 1.1, 180);
    this.playTone(140, 72, 0.13, 'triangle', 0.14);
  }

  /** Soft bouncy seed plant pop. */
  public playPlant(): void {
    this.playTone(280, 540, 0.09, 'sine', 0.12);
    this.playTone(430, 640, 0.08, 'triangle', 0.06, 0.04);
  }

  /** Gentle bubbling water sweep & splash. */
  public playWater(): void {
    this.playNoise(0.24, 1550, 0.085, 'bandpass', 1.6, 680);
    this.playTone(420, 720, 0.085, 'sine', 0.06, 0.02);
    this.playTone(580, 880, 0.09, 'sine', 0.055, 0.075);
    this.playTone(510, 940, 0.1, 'sine', 0.045, 0.135);
  }

  /** Warm ascending chime arpeggio for harvesting. */
  public playHarvest(): void {
    this.playTone(523.25, 659.25, 0.14, 'triangle', 0.13, 0);
    this.playTone(659.25, 783.99, 0.16, 'sine', 0.12, 0.055);
    this.playTone(1046.5, 1174.6, 0.24, 'sine', 0.09, 0.11);
  }

  /** Crisp coin collect ping. */
  public playCoin(): void {
    this.playTone(987.77, 1318.5, 0.11, 'sine', 0.11, 0);
    this.playTone(1318.5, 1567.98, 0.19, 'triangle', 0.07, 0.055);
  }

  /** Celebratory chord fanfare for unlocking land or quests. */
  public playUnlock(): void {
    this.playTone(392, 493.88, 0.14, 'triangle', 0.13, 0);
    this.playTone(523.25, 659.25, 0.16, 'triangle', 0.12, 0.08);
    this.playTone(783.99, 987.77, 0.3, 'sine', 0.12, 0.16);
  }

  /** Bright ascending fanfare for leveling up. */
  public playLevelUp(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 1.015, 0.28, idx % 2 === 0 ? 'triangle' : 'sine', 0.11, idx * 0.08);
    });
  }

  public playClick(): void {
    this.playTone(480, 380, 0.05, 'sine', 0.055);
  }

  public playFeed(): void {
    this.playTone(330, 440, 0.08, 'triangle', 0.1, 0);
    this.playTone(440, 560, 0.1, 'sine', 0.08, 0.06);
  }

  /** Soft playful chicken cluck. */
  public playChickenCluck(): void {
    this.playTone(620, 420, 0.055, 'triangle', 0.075, 0);
    this.playTone(760, 520, 0.065, 'triangle', 0.065, 0.08);
    this.playTone(680, 480, 0.055, 'sine', 0.05, 0.16);
  }

  /** Warm gentle cow moo-hum. */
  public playCowMoo(): void {
    this.playTone(175, 148, 0.28, 'sawtooth', 0.04, 0);
    this.playTone(175, 152, 0.34, 'triangle', 0.065, 0);
    this.playTone(152, 128, 0.24, 'sine', 0.055, 0.24);
  }

  /** Gentle pig grunt/oink. */
  public playPigOink(): void {
    this.playTone(230, 175, 0.09, 'sawtooth', 0.035, 0);
    this.playTone(260, 190, 0.1, 'triangle', 0.055, 0.095);
  }

  /** Soft sheep baa. */
  public playSheepBaa(): void {
    this.playTone(380, 345, 0.11, 'triangle', 0.055, 0);
    this.playTone(365, 325, 0.13, 'triangle', 0.048, 0.09);
  }

  /** Playful duck quack. */
  public playDuckQuack(): void {
    this.playTone(540, 320, 0.11, 'sawtooth', 0.045, 0);
    this.playTone(500, 300, 0.12, 'triangle', 0.06, 0.11);
  }

  /** Gentle beehive hum-buzz. */
  public playBeeBuzz(): void {
    this.playTone(220, 245, 0.18, 'sawtooth', 0.025, 0);
    this.playTone(245, 225, 0.18, 'triangle', 0.035, 0.12);
  }

  /** Short playful goat bleat. */
  public playGoatBleat(): void {
    this.playTone(430, 390, 0.08, 'triangle', 0.06, 0);
    this.playTone(420, 370, 0.08, 'sawtooth', 0.035, 0.07);
    this.playTone(405, 345, 0.11, 'triangle', 0.055, 0.14);
  }

  /** Soft gentle alpaca hum. */
  public playAlpacaHum(): void {
    this.playTone(290, 340, 0.18, 'sine', 0.06, 0);
    this.playTone(340, 310, 0.2, 'triangle', 0.045, 0.12);
  }

  /** Warm pony whinny/snort. */
  public playHorseWhinny(): void {
    this.playNoise(0.09, 620, 0.08, 'bandpass', 1.4, 240);
    this.playTone(620, 880, 0.11, 'triangle', 0.055, 0.06);
    this.playTone(880, 520, 0.18, 'triangle', 0.05, 0.16);
  }

  /** Soft organic rustle + shimmer when applying Rich Compost. */
  public playCompost(): void {
    this.playNoise(0.15, 520, 0.13, 'bandpass', 1.2, 260);
    this.playTone(440, 659.25, 0.11, 'sine', 0.08, 0.04);
    this.playTone(659.25, 880, 0.14, 'triangle', 0.06, 0.1);
  }

  /** Soft cute rabbit thump/squeak. */
  public playRabbitHop(): void {
    this.playTone(540, 720, 0.06, 'sine', 0.05, 0);
    this.playTone(680, 520, 0.055, 'triangle', 0.04, 0.07);
  }

  /** Playful turkey gobble warble. */
  public playTurkeyGobble(): void {
    this.playTone(460, 310, 0.06, 'triangle', 0.06, 0);
    this.playTone(510, 340, 0.055, 'triangle', 0.055, 0.065);
    this.playTone(490, 290, 0.07, 'triangle', 0.055, 0.13);
  }

  /** Deep booming ostrich chirp/boom. */
  public playOstrichBoom(): void {
    this.playTone(210, 140, 0.16, 'sine', 0.075, 0);
    this.playTone(320, 260, 0.09, 'triangle', 0.045, 0.14);
  }

  /** Low warm buffalo grunt. */
  public playBuffaloGrunt(): void {
    this.playTone(118, 92, 0.34, 'sawtooth', 0.036, 0);
    this.playTone(115, 88, 0.36, 'triangle', 0.068, 0);
  }

  /** Plays a cozy animal-specific vocal cue when feeding or collecting. */
  public playAnimalCue(type: AnimalType): void {
    if (type === 'chicken') this.playChickenCluck();
    else if (type === 'duck') this.playDuckQuack();
    else if (type === 'goose') {
      this.playTone(480, 290, 0.14, 'sawtooth', 0.045, 0);
      this.playTone(430, 250, 0.18, 'triangle', 0.06, 0.14);
    } else if (type === 'beehive') this.playBeeBuzz();
    else if (type === 'rabbit') this.playRabbitHop();
    else if (type === 'turkey') this.playTurkeyGobble();
    else if (type === 'pig') this.playPigOink();
    else if (type === 'sheep') this.playSheepBaa();
    else if (type === 'goat') this.playGoatBleat();
    else if (type === 'cow') this.playCowMoo();
    else if (type === 'donkey') {
      this.playTone(360, 560, 0.16, 'sawtooth', 0.036, 0);
      this.playTone(540, 260, 0.24, 'triangle', 0.055, 0.17);
    } else if (type === 'alpaca' || type === 'llama') this.playAlpacaHum();
    else if (type === 'ostrich' || type === 'emu') this.playOstrichBoom();
    else if (type === 'buffalo' || type === 'yak') this.playBuffaloGrunt();
    else if (type === 'horse') this.playHorseWhinny();
    else if (type === 'peacock') {
      this.playTone(980, 620, 0.14, 'triangle', 0.06, 0);
      this.playTone(1120, 680, 0.18, 'sine', 0.05, 0.12);
    } else if (type === 'reindeer') {
      this.playTone(1174, 1568, 0.12, 'sine', 0.05, 0);
      this.playTone(1568, 1760, 0.16, 'triangle', 0.04, 0.09);
    } else if (type === 'deer') {
      this.playTone(580, 740, 0.14, 'sine', 0.055, 0);
      this.playTone(720, 520, 0.14, 'triangle', 0.04, 0.12);
    } else if (type === 'fox') {
      this.playTone(680, 960, 0.09, 'triangle', 0.055, 0);
      this.playTone(840, 520, 0.1, 'sine', 0.045, 0.08);
    } else if (type === 'koi') {
      this.playTone(340, 620, 0.08, 'sine', 0.05, 0);
      this.playTone(520, 760, 0.1, 'sine', 0.04, 0.07);
    }
  }

  public playAnimalCollect(): void {
    this.playTone(659.25, 880, 0.12, 'triangle', 0.13, 0);
    this.playTone(880, 1174.6, 0.18, 'sine', 0.11, 0.07);
    this.playTone(1318.5, 1567.98, 0.2, 'sine', 0.07, 0.14);
  }

  public playPlaceBuilding(): void {
    this.playNoise(0.12, 260, 0.16);
    this.playTone(196, 293.66, 0.12, 'triangle', 0.13, 0);
    this.playTone(293.66, 392, 0.18, 'sine', 0.11, 0.08);
  }

  public playDecorPlace(): void {
    this.playNoise(0.08, 480, 0.09);
    this.playTone(392, 523.25, 0.09, 'triangle', 0.1, 0);
    this.playTone(587.33, 659.25, 0.12, 'sine', 0.08, 0.05);
  }

  public playOrderComplete(): void {
    this.playTone(523.25, 587.33, 0.12, 'triangle', 0.12, 0);
    this.playTone(659.25, 783.99, 0.14, 'triangle', 0.12, 0.07);
    this.playTone(1046.5, 1174.6, 0.24, 'sine', 0.11, 0.14);
    this.playCoin();
  }

  public playExpand(): void {
    this.playNoise(0.28, 360, 0.14, 'bandpass', 0.9, 140);
    this.playTone(392, 523.25, 0.18, 'triangle', 0.12, 0.04);
    this.playTone(523.25, 659.25, 0.2, 'triangle', 0.11, 0.12);
    this.playTone(783.99, 1046.5, 0.34, 'sine', 0.12, 0.2);
  }

  public playCraftStart(): void {
    this.playTone(440, 587.33, 0.09, 'triangle', 0.1, 0);
    this.playTone(587.33, 739.99, 0.12, 'sine', 0.08, 0.06);
  }

  public playCraftCollect(): void {
    this.playTone(587.33, 880, 0.12, 'triangle', 0.13, 0);
    this.playTone(880, 1174.6, 0.16, 'sine', 0.11, 0.06);
    this.playTone(1174.6, 1567.98, 0.24, 'sine', 0.09, 0.12);
  }

  public playHelp(): void {
    this.playTone(523.25, 783.99, 0.12, 'sine', 0.11, 0);
    this.playTone(783.99, 1046.5, 0.16, 'triangle', 0.1, 0.065);
  }

  public playMarketBuy(): void {
    this.playTone(783.99, 1046.5, 0.1, 'triangle', 0.12, 0);
    this.playTone(1046.5, 1318.5, 0.14, 'sine', 0.11, 0.055);
    this.playTone(1318.5, 1567.98, 0.2, 'sine', 0.08, 0.11);
  }

  public playError(): void {
    this.playTone(210, 150, 0.12, 'sawtooth', 0.06);
  }
}

export const farmAudio = new FarmAudioEngine();
