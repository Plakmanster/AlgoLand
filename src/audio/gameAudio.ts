// One audio engine for the entire game. Try autoplay, then retry on a trusted gesture.
export type MusicTrack = 'adventure' | 'awards';
export type SoundEffect = 'select' | 'gate' | 'correct' | 'retry' | 'reward' | 'page' | 'hover';
export type AudioPreferences = { muted: boolean; music: number; effects: number };
const files: Record<MusicTrack | SoundEffect, string> = {
  adventure: '12-enchanted-adventure.mp3', awards: '16-victory.mp3',
  select: '06-select.mp3', gate: '07-gate.mp3', hover: '14-portal-hover.mp3',
  correct: '08-correct.mp3', retry: '09-retry.mp3', reward: '10-reward.mp3', page: '11-page.mp3',
};
const storageKey = 'algoland.audio.v1';
const defaults: AudioPreferences = { muted: false, music: 0.28, effects: 0.55 };
const clamp = (value: unknown, fallback: number) => typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : fallback;
export function readAudioPreferences(): AudioPreferences {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    return { muted: saved.muted === true, music: clamp(saved.music, defaults.music), effects: clamp(saved.effects, defaults.effects) };
  } catch { return { ...defaults }; }
}

class GameAudio {
  private context: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private effectsGain: GainNode | null = null;
  private preferences = readAudioPreferences();
  private desired: MusicTrack = 'adventure';
  private current: { track: MusicTrack; source: AudioBufferSourceNode; gain: GainNode } | null = null;
  private pending: MusicTrack | null = null;
  private generation = 0;
  private buffers = new Map<string, Promise<AudioBuffer>>();
  private started = false;
  private lastHover = -Infinity;

  setPreferences(value: AudioPreferences) {
    this.preferences = value;
    try { localStorage.setItem(storageKey, JSON.stringify(value)); } catch { /* private browsing */ }
    this.applyVolume();
  }

  private applyVolume() {
    if (!this.context || !this.musicGain || !this.effectsGain) return;
    const now = this.context.currentTime;
    this.musicGain.gain.setTargetAtTime(this.preferences.muted ? 0 : this.preferences.music, now, 0.025);
    this.effectsGain.gain.setTargetAtTime(this.preferences.muted ? 0 : this.preferences.effects, now, 0.025);
  }

  // On mount, try autoplay. On trusted gestures, retry resume directly for mobile browsers.
  unlock() {
    if (document.hidden) return;
    try {
      if (!this.context) {
        const Constructor = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Constructor) return;
        const context = new Constructor();
        this.context = context;
        this.musicGain = context.createGain();
        this.effectsGain = context.createGain();
        this.musicGain.gain.value = this.preferences.muted ? 0 : this.preferences.music;
        this.effectsGain.gain.value = this.preferences.muted ? 0 : this.preferences.effects;
        this.musicGain.connect(context.destination);
        this.effectsGain.connect(context.destination);
        // Decode in advance, even if autoplay is blocked. A hover must feel immediate.
        for (const name of [this.desired, 'awards', 'hover', 'gate'] as const) {
          void this.load(name).catch(() => {});
        }
      }
      const context = this.context;
      if (context.state === 'running') {
        this.started = true;
        this.syncMusic();
      } else {
        void context.resume().then(() => {
          if (context.state !== 'running' || document.hidden) return;
          this.started = true;
          this.syncMusic();
        }).catch(() => { /* retry on next interaction */ });
      }
    } catch { /* audio is optional; never interrupt the game */ }
  }

  visibilityChanged() {
    const context = this.context;
    if (!context || !this.started) return;
    if (document.hidden) void context.suspend().catch(() => {});
    else this.unlock();
  }

  setTrack(track: MusicTrack) {
    if (this.desired !== track) {
      this.desired = track;
      this.generation++;
      this.pending = null;
    }
    this.syncMusic();
  }

  private load(name: MusicTrack | SoundEffect): Promise<AudioBuffer> {
    const cached = this.buffers.get(name);
    if (cached) return cached;
    const context = this.context!;
    const promise = fetch(`${import.meta.env.BASE_URL}assets/audio/${files[name]}`)
      .then(response => {
        if (!response.ok) throw new Error(`Audio HTTP ${response.status}`);
        return response.arrayBuffer();
      })
      .then(bytes => context.decodeAudioData(bytes))
      .catch(error => { this.buffers.delete(name); throw error; });
    this.buffers.set(name, promise);
    return promise;
  }

  private syncMusic() {
    const context = this.context;
    if (!context || context.state !== 'running' || document.hidden || !this.musicGain) return;
    const track = this.desired;
    if (this.current?.track === track || this.pending === track) return;
    this.pending = track;
    const generation = ++this.generation;
    void this.load(track).then(buffer => {
      if (generation !== this.generation) return;
      this.pending = null;
      if (document.hidden || context.state !== 'running') return;
      const now = context.currentTime;
      const source = context.createBufferSource();
      const gain = context.createGain();
      source.buffer = buffer;
      source.loop = true;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(1, now + 0.4);
      source.connect(gain).connect(this.musicGain!);
      source.start(now);
      const previous = this.current;
      this.current = { track, source, gain };
      if (previous) {
        if (typeof previous.gain.gain.cancelAndHoldAtTime === "function") previous.gain.gain.cancelAndHoldAtTime(now);
        else {
          const level = previous.gain.gain.value;
          previous.gain.gain.cancelScheduledValues(now);
          previous.gain.gain.setValueAtTime(level, now);
        }
        previous.gain.gain.linearRampToValueAtTime(0, now + 0.4);
        previous.source.onended = () => { previous.source.disconnect(); previous.gain.disconnect(); };
        previous.source.stop(now + 0.42);
      }
    }).catch(() => { if (generation === this.generation) this.pending = null; });
  }

  play(effect: SoundEffect) {
    if (this.preferences.muted || this.preferences.effects === 0 || document.hidden) return;
    if (effect === 'hover') {
      // Hover is not an autoplay-unlocking gesture. Avoid stacking rapid sweeps.
      if (this.context?.state !== 'running' || performance.now() - this.lastHover < 350) return;
      this.lastHover = performance.now();
    } else {
      this.unlock();
    }
    const context = this.context;
    if (!context || !this.effectsGain) return;
    const requested = performance.now();
    void this.load(effect).then(buffer => {
      if (document.hidden || this.preferences.muted || this.preferences.effects === 0 || context.state !== 'running' || performance.now() - requested > (effect === 'hover' ? 200 : 1500)) return;
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(this.effectsGain!);
      source.onended = () => source.disconnect();
      source.start();
    }).catch(() => {});
  }
}

export const gameAudio = new GameAudio();
export const playSound = (effect: SoundEffect) => gameAudio.play(effect);
