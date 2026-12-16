export type MusicTrack = 'menu' | 'gameplay' | 'none';

const MUSIC_TRACK_URLS: Record<Exclude<MusicTrack, 'none'>, string> = {
  menu: '/assets/aistudio/Gothic_Surge_ddd55aaf.mp3',
  gameplay: '/assets/aistudio/Graveyard_Run_mapa_graveyard_1adaa6e6.mp3',
};

const MUSIC_NORMAL_VOLUME = 0.36;
const MUSIC_DUCKED_VOLUME = 0.14;

class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private backgrounded = false;
  private ducked = false;
  private lastHitTime = 0;
  private lastGemTime = 0;
  private gemStreak = 0;

  private activeTrack: MusicTrack = 'none';
  private musicElements: Partial<
    Record<Exclude<MusicTrack, 'none'>, HTMLAudioElement>
  > = {};

  private getOrCreateTrack(
    track: Exclude<MusicTrack, 'none'>
  ): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      return null;
    }
    let el = this.musicElements[track];
    if (!el) {
      el = new Audio(MUSIC_TRACK_URLS[track]);
      el.loop = true;
      el.preload = 'auto';
      el.volume = this.getTargetMusicVolume();
      this.musicElements[track] = el;
    }
    return el;
  }

  private getTargetMusicVolume(): number {
    if (this.muted || this.backgrounded) return 0;
    return this.ducked ? MUSIC_DUCKED_VOLUME : MUSIC_NORMAL_VOLUME;
  }

  private syncMusicPlayback() {
    const tracks: Exclude<MusicTrack, 'none'>[] = ['menu', 'gameplay'];
    const targetVol = this.getTargetMusicVolume();

    for (const key of tracks) {
      const el = this.musicElements[key];
      if (!el) continue;

      if (key !== this.activeTrack || this.muted || this.backgrounded) {
        if (!el.paused) {
          el.pause();
        }
        el.volume = targetVol;
      } else {
        el.volume = targetVol;
        if (el.paused) {
          el.play().catch(() => {
            // Browser/WebView autoplay policy: will start automatically on next user gesture via unlock()
          });
        }
      }
    }
  }

  playMusic(track: MusicTrack, restart = false) {
    if (this.activeTrack === track && !restart) {
      if (track !== 'none') {
        this.getOrCreateTrack(track);
      }
      this.syncMusicPlayback();
      return;
    }

    // Pause previously active track
    if (this.activeTrack !== 'none' && this.activeTrack !== track) {
      const prevEl = this.musicElements[this.activeTrack];
      if (prevEl) {
        prevEl.pause();
        prevEl.currentTime = 0;
      }
    }

    this.activeTrack = track;

    if (track !== 'none') {
      const el = this.getOrCreateTrack(track);
      if (el && restart) {
        el.currentTime = 0;
      }
    }

    this.syncMusicPlayback();
  }

  setMusicDucked(ducked: boolean) {
    if (this.ducked === ducked) return;
    this.ducked = ducked;
    if (this.activeTrack !== 'none') {
      const el = this.musicElements[this.activeTrack];
      if (el) {
        el.volume = this.getTargetMusicVolume();
      }
    }
  }

  setAppBackgrounded(hidden: boolean) {
    this.backgrounded = hidden;
    this.syncMusicPlayback();
    if (this.ctx) {
      if (hidden && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      } else if (!hidden && !this.muted && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    this.syncMusicPlayback();
  }

  isMuted(): boolean {
    return this.muted;
  }

  unlock() {
    if (this.muted || this.backgrounded) return;
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (this.activeTrack !== 'none') {
      this.getOrCreateTrack(this.activeTrack);
      this.syncMusicPlayback();
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    return this.ctx;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0
  ) {
    if (this.muted || this.backgrounded) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, freqEnd),
        now + duration
      );
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  playHit(isCrit = false) {
    const now = performance.now();
    if (now - this.lastHitTime < 45) return;
    this.lastHitTime = now;
    if (isCrit) {
      this.playTone(460, 210, 0.065, 'square', 0.055);
    } else {
      this.playTone(190, 95, 0.05, 'triangle', 0.045);
    }
  }

  playGem() {
    const now = performance.now();
    if (now - this.lastGemTime < 38) return;
    if (now - this.lastGemTime < 260) {
      this.gemStreak = Math.min(12, this.gemStreak + 1);
    } else {
      this.gemStreak = 0;
    }
    this.lastGemTime = now;
    const base = 520 + this.gemStreak * 55;
    this.playTone(base, base * 1.24, 0.06, 'sine', 0.05);
  }

  playGold() {
    this.playTone(920, 1280, 0.07, 'square', 0.045, 0);
    this.playTone(1280, 1620, 0.09, 'square', 0.04, 0.055);
  }

  playHeal() {
    this.playTone(440, 660, 0.1, 'sine', 0.06, 0);
    this.playTone(660, 880, 0.14, 'sine', 0.06, 0.08);
  }

  playWhip() {
    this.playTone(340, 110, 0.09, 'sawtooth', 0.04);
  }

  playLightning() {
    this.playTone(900, 140, 0.11, 'sawtooth', 0.045);
  }

  playPlayerHurt() {
    this.playTone(165, 65, 0.16, 'sawtooth', 0.09);
  }

  playLevelUp() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, i) => {
      this.playTone(n, n * 1.02, 0.14, 'triangle', 0.07, i * 0.065);
    });
  }

  playChest() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      this.playTone(n, n, 0.16, 'square', 0.055, i * 0.08);
    });
  }

  playBossSpawn() {
    this.playTone(130, 82, 0.36, 'sawtooth', 0.095, 0);
    this.playTone(123, 73, 0.45, 'sawtooth', 0.095, 0.34);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, n, 0.24, 'triangle', 0.08, i * 0.11);
    });
  }

  playGameOver() {
    const notes = [330, 293.66, 261.63, 196];
    notes.forEach((n, i) => {
      this.playTone(n, n * 0.96, 0.22, 'sawtooth', 0.065, i * 0.13);
    });
  }

  playUiClick() {
    this.playTone(620, 760, 0.045, 'triangle', 0.04);
  }
}

export const audio = new RetroAudioEngine();
