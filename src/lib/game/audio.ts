import { AUDIO_CONFIG } from './constants';

class AudioManager {
  private context: AudioContext | null = null;
  private sounds: Map<string, AudioBuffer> = new Map();
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicSource: AudioBufferSourceNode | null = null;

  initialize() {
    if (typeof window === 'undefined') return;
    this.context = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    this.musicGain = this.context.createGain();
    this.musicGain.gain.value = AUDIO_CONFIG.MUSIC_VOLUME;
    this.musicGain.connect(this.context.destination);

    this.sfxGain = this.context.createGain();
    this.sfxGain.gain.value = AUDIO_CONFIG.SFX_VOLUME;
    this.sfxGain.connect(this.context.destination);
  }

  private createTone(frequency: number, duration: number, type: OscillatorType = 'sine'): AudioBuffer {
    if (!this.context) return null as any;
    const sampleRate = this.context.sampleRate;
    const buffer = this.context.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate;
      const envelope = Math.exp(-t * 3);
      data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope;
    }
    return buffer;
  }

  playSFX(type: 'collect' | 'collision' | 'powerup' | 'combo') {
    if (!this.context || !this.sfxGain) return;

    const source = this.context.createOscillator();
    const gainNode = this.context.createGain();
    const now = this.context.currentTime;
    
    source.connect(gainNode);
    gainNode.connect(this.sfxGain);
    
    switch (type) {
      case 'collect':
        source.frequency.setValueAtTime(600, now);
        source.frequency.exponentialRampToValueAtTime(1200, now + 0.1);
        gainNode.gain.setValueAtTime(0.3, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        source.start(now);
        source.stop(now + 0.1);
        break;
      case 'collision':
        source.type = 'sawtooth';
        source.frequency.setValueAtTime(200, now);
        source.frequency.exponentialRampToValueAtTime(50, now + 0.3);
        gainNode.gain.setValueAtTime(0.5, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        source.start(now);
        source.stop(now + 0.3);
        break;
      case 'powerup':
        source.frequency.setValueAtTime(400, now);
        source.frequency.exponentialRampToValueAtTime(800, now + 0.05);
        source.frequency.exponentialRampToValueAtTime(1200, now + 0.15);
        gainNode.gain.setValueAtTime(0.3, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        source.start(now);
        source.stop(now + 0.2);
        break;
      case 'combo':
        source.frequency.setValueAtTime(800, now);
        source.frequency.exponentialRampToValueAtTime(1000, now + 0.08);
        gainNode.gain.setValueAtTime(0.25, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        source.start(now);
        source.stop(now + 0.1);
        break;
    }
  }

  playMusic() {
    if (!this.context || !this.musicGain || this.musicSource) return;
    
    const oscillator = this.context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = 220;
    
    const lfo = this.context.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.5;
    
    const lfoGain = this.context.createGain();
    lfoGain.gain.value = 10;
    
    lfo.connect(lfoGain);
    lfoGain.connect(oscillator.frequency);
    
    oscillator.connect(this.musicGain);
    oscillator.start();
    lfo.start();
  }

  stopMusic() {
    if (this.musicSource) {
      this.musicSource.stop();
      this.musicSource = null;
    }
  }

  setVolume(type: 'music' | 'sfx', volume: number) {
    if (type === 'music' && this.musicGain) {
      this.musicGain.gain.value = volume;
    } else if (type === 'sfx' && this.sfxGain) {
      this.sfxGain.gain.value = volume;
    }
  }
}

export const audioManager = new AudioManager();
