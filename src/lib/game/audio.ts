/**
 * Procedural audio manager using Web Audio API only  no audio files.
 * All sounds are synthesized via OscillatorNode, GainNode, and BiquadFilterNode.
 */

import type { SoundName } from "./types";
import { AUDIO_CONFIG } from "./constants";

class AudioManager {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private thrusterOsc: OscillatorNode | null = null;
  private thrusterGain: GainNode | null = null;
  private initialized = false;
  private tabVisible =
    typeof document !== "undefined" ? !document.hidden : true;

  initialize() {
    if (typeof window === "undefined" || this.initialized) return;
    this.initialized = true;

    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    this.context = new AudioCtx();

    // Master gain sits between everything and destination — muting this kills all audio instantly
    this.masterGain = this.context.createGain();
    this.masterGain.gain.value = this.tabVisible ? 1 : 0;
    this.masterGain.connect(this.context.destination);

    this.sfxGain = this.context.createGain();
    this.sfxGain.gain.value = AUDIO_CONFIG.SFX_VOLUME;
    this.sfxGain.connect(this.masterGain);

    this.musicGain = this.context.createGain();
    this.musicGain.gain.value = AUDIO_CONFIG.MUSIC_VOLUME;
    this.musicGain.connect(this.masterGain);

    const mute = () => {
      this.tabVisible = false;
      if (this.masterGain) this.masterGain.gain.value = 0;
    };
    const unmute = () => {
      this.tabVisible = true;
      if (this.masterGain) this.masterGain.gain.value = 1;
    };

    document.addEventListener("visibilitychange", () => {
      document.hidden ? mute() : unmute();
    });
    window.addEventListener("blur", mute);
    window.addEventListener("focus", unmute);
  }

  /** Resume context on first user gesture — browsers suspend AudioContext until interaction */
  async resumeContext() {
    if (this.context && this.context.state === "suspended") {
      await this.context.resume();
    }
  }

  /** Ramp gain to zero before stopping to prevent audible pops */
  private stopWithRamp(
    gain: GainNode,
    source: AudioNode & { stop: (when?: number) => void },
    ctx: AudioContext,
  ) {
    const now = ctx.currentTime;
    gain.gain.setTargetAtTime(0, now, 0.005);
    source.stop(now + 0.02);
  }

  playSound(name: SoundName, volume = 1.0) {
    if (!this.context || !this.sfxGain) return;
    const ctx = this.context;
    const now = ctx.currentTime;
    const masterVol = volume * AUDIO_CONFIG.MASTER_VOLUME;

    switch (name) {
      case "collect": {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.1);
        gain.gain.setValueAtTime(0.3 * masterVol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
        break;
      }
      case "collision": {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.3);
        gain.gain.setValueAtTime(0.5 * masterVol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.32);
        break;
      }
      case "powerup": {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.05);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.15);
        gain.gain.setValueAtTime(0.3 * masterVol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.22);
        break;
      }
      case "combo": {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(1000, now + 0.08);
        gain.gain.setValueAtTime(0.25 * masterVol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.12);
        break;
      }
      case "combo_increment": {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.linearRampToValueAtTime(800, now + 0.08);
        gain.gain.setValueAtTime(0.2 * masterVol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
        break;
      }
      case "combo_break": {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.linearRampToValueAtTime(200, now + 0.15);
        gain.gain.setValueAtTime(0.25 * masterVol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.18);
        break;
      }
      case "difficulty_up": {
        const freqs = [440, 550, 660];
        freqs.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.connect(gain);
          gain.connect(this.sfxGain!);
          osc.frequency.setValueAtTime(freq, now + i * 0.05);
          gain.gain.setValueAtTime(0.2 * masterVol, now + i * 0.05);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.3);
          osc.start(now + i * 0.05);
          osc.stop(now + i * 0.05 + 0.32);
        });
        break;
      }
      case "near_miss": {
        const bufferSize = ctx.sampleRate * 0.2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "highpass";
        filter.frequency.setValueAtTime(200, now);
        filter.frequency.linearRampToValueAtTime(2000, now + 0.2);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.15 * masterVol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        source.start(now);
        source.stop(now + 0.22);
        break;
      }
      case "asteroid_split": {
        [0, 0.08].forEach((offset) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(this.sfxGain!);
          osc.frequency.setValueAtTime(120, now + offset);
          gain.gain.setValueAtTime(0.3 * masterVol, now + offset);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.07);
          osc.start(now + offset);
          osc.stop(now + offset + 0.09);
        });
        break;
      }
      case "laser_warning": {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.frequency.setValueAtTime(880, now);
        gain.gain.setValueAtTime(0.2 * masterVol, now);
        gain.gain.setValueAtTime(0, now + 0.1);
        gain.gain.setValueAtTime(0.2 * masterVol, now + 0.3);
        gain.gain.setValueAtTime(0, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.42);
        break;
      }
      case "laser_hit": {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.3);
        gain.gain.setValueAtTime(0.5 * masterVol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.32);
        break;
      }
      case "speed_zone_enter": {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.5);
        gain.gain.setValueAtTime(0.25 * masterVol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.start(now);
        osc.stop(now + 0.52);
        break;
      }
      case "power_up_expire": {
        [0, 0.12, 0.24].forEach((offset, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(this.sfxGain!);
          osc.frequency.setValueAtTime(880 - i * 220, now + offset);
          gain.gain.setValueAtTime(0.2 * masterVol, now + offset);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.1);
          osc.start(now + offset);
          osc.stop(now + offset + 0.12);
        });
        break;
      }
    }
  }

  startThruster() {
    if (!this.context || !this.sfxGain || this.thrusterOsc) return;
    const ctx = this.context;
    const now = ctx.currentTime;

    this.thrusterOsc = ctx.createOscillator();
    this.thrusterGain = ctx.createGain();

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 2;
    lfoGain.gain.value = 5;
    lfo.connect(lfoGain);
    lfoGain.connect(this.thrusterOsc.frequency);

    this.thrusterOsc.type = "sawtooth";
    this.thrusterOsc.frequency.value = 80;
    this.thrusterGain.gain.value = 0.04;

    this.thrusterOsc.connect(this.thrusterGain);
    this.thrusterGain.connect(this.sfxGain);

    lfo.start(now);
    this.thrusterOsc.start(now);
  }

  stopThruster() {
    if (!this.context || !this.thrusterOsc || !this.thrusterGain) return;
    this.stopWithRamp(this.thrusterGain, this.thrusterOsc, this.context);
    this.thrusterOsc = null;
    this.thrusterGain = null;
  }

  setVolume(type: "music" | "sfx", volume: number) {
    if (type === "music" && this.musicGain) this.musicGain.gain.value = volume;
    if (type === "sfx" && this.sfxGain) this.sfxGain.gain.value = volume;
  }

  close() {
    this.stopThruster();
    if (this.context) {
      this.context.close();
      this.context = null;
    }
    this.initialized = false;
  }
}

export const audioManager = new AudioManager();
